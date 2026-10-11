import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';

import { pruneSpecs, specCourseCodes } from '../src/lib/prune-specs.js';
import { getHub, getCentral, parseHub, parseCentral, mergeCourses, consolidateDuplicates } from '../src/lib/fetch.js';

const COURSES_FILE = fileURLToPath(new URL('../src/lib/courses.generated.json', import.meta.url));
const META_FILE = fileURLToPath(new URL('../src/lib/data-meta.json', import.meta.url));
const SPECS_FILE = fileURLToPath(new URL('../src/lib/specs.json', import.meta.url));

const NON_CREDIT_HOURS = 0;
const MIN_RETAINED_COURSE_RATIO = 0.8;
const COURSE_FIELDS = [
  'id',
  'name',
  'aliases',
  'description',
  'codes',
  'numReviews',
  'rating',
  'difficulty',
  'workload',
];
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

const sortedByKey = (object) => Object.fromEntries(Object.entries(object).sort(([a], [b]) => a.localeCompare(b)));

const onlyCourseFields = (course) => Object.fromEntries(COURSE_FIELDS.map((field) => [field, course[field] ?? null]));

const readSpecs = () => JSON.parse(readFileSync(SPECS_FILE, 'utf8'));

const removeSpecEntriesNotIn = (offeredCodes) => {
  const { specs, removedCodes } = pruneSpecs(readSpecs(), offeredCodes);
  if (removedCodes.length) writeFileSync(SPECS_FILE, JSON.stringify(specs, null, JSON_INDENT) + '\n');
  return removedCodes;
};

const todayIsoDate = () => new Date().toISOString().slice(0, ISO_DATE_LENGTH);

const idsOf = (courses) => courses.map((course) => course.id);

const difference = (idsA, idsB) => idsA.filter((id) => !idsB.has(id));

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
    throw new Error(
      `Merged ${newCount} courses vs ${previousCount} previously; refusing to write (--force to override)`,
    );
}

async function main() {
  const previousIds = new Set(Object.keys(readCoursesOrEmpty()));
  const specCodes = specCourseCodes(readSpecs());

  const mergedCourses = await fetchMergedCourses();
  const untakeable = mergedCourses.filter(isUntakeable);
  const untakeableButInSpecs = idsOf(untakeable.filter((course) => specCodes.has(course.id)));
  const excludedIds = idsOf(untakeable.filter((course) => !specCodes.has(course.id)));
  const excludedIdSet = new Set(excludedIds);

  const courses = sortedByKey(
    Object.fromEntries(
      mergedCourses
        .filter((course) => !excludedIdSet.has(course.id))
        .map((course) => [course.id, onlyCourseFields(course)]),
    ),
  );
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
  if (untakeableButInSpecs.length)
    console.log('Deprecated/non-credit but still in specs (review):', untakeableButInSpecs.join(', '));
  if (removedSpecCodes.length)
    console.log(`Removed ${removedSpecCodes.length} spec entries not offered online:`, removedSpecCodes.join(', '));
  if (addedIdsMissingFromSpecs.length) console.log('New courses not in any spec:', addedIdsMissingFromSpecs.join(', '));
}

main().catch((error) => {
  console.error('Data update failed:', error.message);
  process.exit(1);
});
