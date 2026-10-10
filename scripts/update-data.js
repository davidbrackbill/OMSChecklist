import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

import { getHub, getCentral, parseHub, parseCentral, mergeCourses, consolidateDuplicates } from '../src/lib/fetch.js';

const COURSES_FILE = fileURLToPath(new URL('../src/lib/courses.generated.json', import.meta.url));
const META_FILE = fileURLToPath(new URL('../src/lib/data-meta.json', import.meta.url));
const SPECS_FILE = fileURLToPath(new URL('../src/lib/data.js', import.meta.url));
const SPECS_DECLARATION = 'export const specs';

const COURSE_CODE = '[A-Z]{2,5}-\\d{4}[A-Z0-9-]*';
const QUOTED_COURSE_CODE_PATTERN = new RegExp(`"(${COURSE_CODE})"`, 'g');
const SPEC_ENTRY_LINE_PATTERN = new RegExp(`^\\s*"(${COURSE_CODE})",?\\s*$`);

const NON_CREDIT_HOURS = 0;
const MIN_RETAINED_COURSE_RATIO = 0.8;
const COURSE_FIELDS = ['id', 'name', 'aliases', 'description', 'codes', 'numReviews', 'rating', 'difficulty', 'workload'];
const JSON_INDENT = 2;
const ISO_DATE_LENGTH = 10;

const allowShrinkingBelowSafetyRatio = process.argv.includes('--force');

const isUntakeable = (course) => course.creditHours === NON_CREDIT_HOURS || course.isDeprecated;

const readCoursesOrEmpty = () => {
  try {
    return JSON.parse(readFileSync(COURSES_FILE, 'utf8'));
  } catch {
    return {};
  }
};

const sortedByKey = (object) =>
  Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

const onlyCourseFields = (course) =>
  Object.fromEntries(COURSE_FIELDS.map(field => [field, course[field] ?? null]));

const specsSection = (fileText) => fileText.slice(fileText.indexOf(SPECS_DECLARATION));

const readSpecCourseCodes = () => {
  const matches = specsSection(readFileSync(SPECS_FILE, 'utf8')).matchAll(QUOTED_COURSE_CODE_PATTERN);
  return new Set([...matches].map(match => match[1]));
};

const removeSpecEntriesNotIn = (offeredCodes) => {
  const fileText = readFileSync(SPECS_FILE, 'utf8');
  const specsStart = fileText.indexOf(SPECS_DECLARATION);
  const removedCodes = new Set();

  const keptLines = fileText.slice(specsStart).split('\n').filter(line => {
    const code = line.match(SPEC_ENTRY_LINE_PATTERN)?.[1];
    const isRemoved = code && !offeredCodes.has(code);
    if (isRemoved) removedCodes.add(code);
    return !isRemoved;
  });

  if (removedCodes.size)
    writeFileSync(SPECS_FILE, fileText.slice(0, specsStart) + keptLines.join('\n'));

  return [...removedCodes].sort();
};

const todayIsoDate = () => new Date().toISOString().slice(0, ISO_DATE_LENGTH);

const idsOf = (courses) => courses.map(course => course.id);

const difference = (idsA, idsB) => idsA.filter(id => !idsB.has(id));

async function fetchMergedCourses() {
  const [hub, central] = await Promise.all([getHub(), getCentral()]);
  const hubCourses = parseHub(hub);
  const centralCourses = parseCentral(central);
  console.log(`OMSHub: ${hubCourses.length} courses, OMSCentral: ${centralCourses.length} courses`);
  return consolidateDuplicates(Object.values(mergeCourses(hubCourses, centralCourses)));
}

function assertNotSuspiciouslySmaller(newCount, previousCount) {
  const isTooSmall = previousCount && newCount < previousCount * MIN_RETAINED_COURSE_RATIO;
  if (isTooSmall && !allowShrinkingBelowSafetyRatio)
    throw new Error(`Merged ${newCount} courses vs ${previousCount} previously; refusing to write (--force to override)`);
}

async function main() {
  const previousIds = new Set(Object.keys(readCoursesOrEmpty()));
  const specCodes = readSpecCourseCodes();

  const mergedCourses = await fetchMergedCourses();
  const untakeable = mergedCourses.filter(isUntakeable);
  const untakeableButInSpecs = idsOf(untakeable.filter(course => specCodes.has(course.id)));
  const excludedIds = idsOf(untakeable.filter(course => !specCodes.has(course.id)));
  const excludedIdSet = new Set(excludedIds);

  const courses = sortedByKey(Object.fromEntries(
    mergedCourses
      .filter(course => !excludedIdSet.has(course.id))
      .map(course => [course.id, onlyCourseFields(course)])
  ));
  const currentIds = new Set(Object.keys(courses));

  assertNotSuspiciouslySmaller(currentIds.size, previousIds.size);

  const addedIds = difference([...currentIds], previousIds);
  const droppedIds = difference([...previousIds], currentIds);
  const addedIdsMissingFromSpecs = difference(addedIds, specCodes);

  const coursesJson = JSON.stringify(courses, null, JSON_INDENT) + '\n';
  const coursesChanged = coursesJson !== readFileSync(COURSES_FILE, 'utf8');
  writeFileSync(COURSES_FILE, coursesJson);
  if (coursesChanged) writeFileSync(META_FILE, JSON.stringify({ updatedAt: todayIsoDate() }, null, JSON_INDENT) + '\n');
  const removedSpecCodes = removeSpecEntriesNotIn(currentIds);

  console.log(`Wrote ${currentIds.size} courses to ${COURSES_FILE}`);
  if (addedIds.length) console.log('New courses:', addedIds.join(', '));
  if (droppedIds.length) console.log('Dropped courses:', droppedIds.join(', '));
  if (excludedIds.length) console.log(`Excluded ${excludedIds.length} non-credit or deprecated courses`);
  if (untakeableButInSpecs.length) console.log('Deprecated/non-credit but still in specs (review):', untakeableButInSpecs.join(', '));
  if (removedSpecCodes.length) console.log(`Removed ${removedSpecCodes.length} spec entries not offered online:`, removedSpecCodes.join(', '));
  if (addedIdsMissingFromSpecs.length) console.log('New courses not in any spec:', addedIdsMissingFromSpecs.join(', '));
}

main().catch(error => {
  console.error('Data update failed:', error.message);
  process.exit(1);
});
