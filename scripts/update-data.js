import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

import { getHub, getCentral, parseHub, parseCentral, mergeCourses } from '../src/lib/fetch.js';

const OUTPUT_FILE = fileURLToPath(new URL('../src/lib/courses.generated.json', import.meta.url));
const SPECS_FILE = fileURLToPath(new URL('../src/lib/data.js', import.meta.url));
// Abort rather than ship a partial scrape if a source returns far fewer courses than before
const MIN_COURSE_RATIO = 0.8;
const COURSE_CODE_PATTERN = /"([A-Z]{2,5}-\d{4}[A-Z0-9-]*)"/g;
const COURSE_FIELDS = ['id', 'name', 'aliases', 'description', 'codes', 'numReviews', 'rating', 'difficulty', 'workload'];

const readPrevious = () => {
  try {
    return JSON.parse(readFileSync(OUTPUT_FILE, 'utf8'));
  } catch {
    return {};
  }
};

const sortKeys = (obj) =>
  Object.fromEntries(Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)));

const pick = (course) => Object.fromEntries(COURSE_FIELDS.map(f => [f, course[f] ?? null]));

const SPECS_MARKER = 'export const specs';
// A spec course entry is a line holding only a quoted course code, e.g.   "CS-6505",
const SPEC_LINE_PATTERN = /^\s*"([A-Z]{2,5}-\d{4}[A-Z0-9-]*)",?\s*$/;

/** Course codes referenced by the hand-maintained specs in data.js */
const specCodes = () => {
  const text = readFileSync(SPECS_FILE, 'utf8');
  const specsText = text.slice(text.indexOf(SPECS_MARKER));
  return new Set([...specsText.matchAll(COURSE_CODE_PATTERN)].map(m => m[1]));
};

/** Drops spec entries for courses that aren't offered (absent from the fetched data). Returns the removed codes. */
const pruneSpecs = (validIds) => {
  const text = readFileSync(SPECS_FILE, 'utf8');
  const split = text.indexOf(SPECS_MARKER);
  const removed = new Set();
  const kept = text.slice(split).split('\n').filter(line => {
    const code = line.match(SPEC_LINE_PATTERN)?.[1];
    if (!code || validIds.has(code)) return true;
    removed.add(code);
    return false;
  });
  if (removed.size) writeFileSync(SPECS_FILE, text.slice(0, split) + kept.join('\n'));
  return [...removed].sort();
};

async function main() {
  const previous = readPrevious();
  const previousCount = Object.keys(previous).length;

  const [hub, central] = await Promise.all([getHub(), getCentral()]);
  const parsedHub = parseHub(hub);
  const parsedCentral = parseCentral(central);
  console.log(`OMSHub: ${parsedHub.length} courses, OMSCentral: ${parsedCentral.length} courses`);

  const merged = mergeCourses(parsedHub, parsedCentral);
  const courses = sortKeys(Object.fromEntries(
    Object.entries(merged).map(([id, course]) => [id, pick(course)])
  ));
  const count = Object.keys(courses).length;

  if (previousCount && count < previousCount * MIN_COURSE_RATIO)
    throw new Error(`Merged ${count} courses vs ${previousCount} previously; refusing to write`);

  const prevIds = new Set(Object.keys(previous));
  const nextIds = new Set(Object.keys(courses));
  const added = [...nextIds].filter(id => !prevIds.has(id));
  const removed = [...prevIds].filter(id => !nextIds.has(id));
  const unplaced = added.filter(id => !specCodes().has(id));

  writeFileSync(OUTPUT_FILE, JSON.stringify(courses, null, 2) + '\n');
  const pruned = pruneSpecs(nextIds);

  console.log(`Wrote ${count} courses to ${OUTPUT_FILE}`);
  if (added.length) console.log('New courses:', added.join(', '));
  if (removed.length) console.log('Dropped courses:', removed.join(', '));
  if (pruned.length) console.log(`Removed ${pruned.length} spec entries not offered online:`, pruned.join(', '));
  if (unplaced.length) console.log('New courses not in any spec:', unplaced.join(', '));
}

main().catch(error => {
  console.error('Data update failed:', error.message);
  process.exit(1);
});
