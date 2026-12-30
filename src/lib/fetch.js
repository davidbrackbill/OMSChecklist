const OMSHUB_STATIC_DATA_URL = 'https://raw.githubusercontent.com/omshub/data/main/static';
const OMSCENTRAL_URL = 'https://www.omscentral.com';
const OMSCENTRAL_COURSES_KEY = '"courses":';
const NEXT_SERIALIZED_UNDEFINED = '$undefined';
const REQUEST_HEADERS = { 'User-Agent': 'OMSChecklist data refresh (https://omscheck.davidbrackbill.com)' };
const MAX_RATING = 5;
const NAME_PREFIX_PATTERN = /^(special topics|seminar):?\s*/;
const NAME_FILLER_PATTERN = /\bthe\b/g;
const NON_ALPHANUMERIC_PATTERN = /[^a-z0-9]+/g;

const NEXT_PAYLOAD_CHUNK_PATTERN = /self\.__next_f\.push\((\[.*?\])\)<\/script>/gs;
const NEXT_TEXT_CHUNK_TYPE = 1;
const NEXT_CHUNK_TYPE_INDEX = 0;
const NEXT_CHUNK_TEXT_INDEX = 1;

async function fetchSuccessfully(url) {
  const response = await fetch(url, { headers: REQUEST_HEADERS });
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status} ${response.statusText}`);
  return response;
}

export async function getHub() {
  const [stats, courses] = await Promise.all([
    fetchSuccessfully(`${OMSHUB_STATIC_DATA_URL}/course-stats.json`).then((response) => response.json()),
    fetchSuccessfully(`${OMSHUB_STATIC_DATA_URL}/courses.json`).then((response) => response.json()),
  ]);

  const isObject = (value) => value && typeof value === 'object';
  if (!isObject(stats) || !isObject(courses)) throw new Error('Unexpected OMSHub data shape');

  return { stats, courses };
}

function dropNextSerializedUndefined(_key, value) {
  return value === NEXT_SERIALIZED_UNDEFINED ? undefined : value;
}

function findMatchingBracketEnd(text, openingBracketIndex) {
  let depth = 0;
  let insideString = false;
  let escaped = false;

  for (let i = openingBracketIndex; i < text.length; i++) {
    const char = text[i];

    if (insideString) {
      if (escaped) escaped = false;
      else if (char === '\\') escaped = true;
      else if (char === '"') insideString = false;
      continue;
    }

    if (char === '"') insideString = true;
    else if (char === '[') depth++;
    else if (char === ']' && --depth === 0) return i;
  }

  return -1;
}

function extractJsonArrayAfterKey(text, key) {
  const keyIndex = text.indexOf(`${key}[`);
  if (keyIndex < 0) return null;

  const arrayStart = keyIndex + key.length;
  const arrayEnd = findMatchingBracketEnd(text, arrayStart);
  if (arrayEnd < 0) return null;

  return JSON.parse(text.slice(arrayStart, arrayEnd + 1), dropNextSerializedUndefined);
}

function parseJsonOrNull(text) {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

function joinNextTextChunks(html) {
  return [...html.matchAll(NEXT_PAYLOAD_CHUNK_PATTERN)]
    .map((match) => parseJsonOrNull(match[1]))
    .filter((chunk) => chunk?.[NEXT_CHUNK_TYPE_INDEX] === NEXT_TEXT_CHUNK_TYPE)
    .map((chunk) => chunk[NEXT_CHUNK_TEXT_INDEX])
    .join('');
}

export function parseCentralHtml(html) {
  const courses = extractJsonArrayAfterKey(joinNextTextChunks(html), OMSCENTRAL_COURSES_KEY);
  if (!Array.isArray(courses)) throw new Error('Failed to find the courses array in the OMSCentral payload');

  return courses;
}

export async function getCentral() {
  const html = await fetchSuccessfully(OMSCENTRAL_URL).then((response) => response.text());
  return parseCentralHtml(html);
}

export function parseHub({ stats, courses }) {
  return Object.entries(stats).map(([id, stat]) => {
    const course = courses[id] || {};
    return {
      id,
      name: course.name || id,
      aliases: course.aliases || [],
      description: null,
      codes: [id],
      isDeprecated: course.isDeprecated ?? false,
      numReviews: stat.numReviews,
      rating: stat.avgOverall,
      difficulty: stat.avgDifficulty,
      workload: stat.avgWorkload,
    };
  });
}

export function parseCentral(centralData) {
  return centralData.map((course) => ({
    id: course.codes[0].trim(),
    name: course.name,
    aliases: course.tags || [],
    description: course.description,
    codes: (course.codes || []).map((code) => code.trim()),
    numReviews: course.reviewCount,
    rating: course.rating,
    difficulty: course.difficulty,
    workload: course.workload,
    isDeprecated: course.isDeprecated ?? false,
    creditHours: course.creditHours,
  }));
}

const missingToZero = (value) => (isNaN(value) ? 0 : (value ?? 0));

const clampToRatingScale = (value) => Math.max(0, Math.min(MAX_RATING, value));

function weightedAverage(valueA, valueB, weightA, weightB) {
  const [a, b, wa, wb] = [valueA, valueB, weightA, weightB].map(missingToZero);
  const totalWeight = wa + wb;
  return totalWeight === 0 ? 0 : (a * wa + b * wb) / totalWeight;
}

function mergeCourse(hubCourse, centralCourse) {
  const reviewWeightedAverage = (field) =>
    weightedAverage(hubCourse[field], centralCourse[field], hubCourse.numReviews, centralCourse.numReviews);
  const union = (field) => Array.from(new Set([...hubCourse[field], ...centralCourse[field]]));

  return {
    id: centralCourse.id,
    name: centralCourse.name || hubCourse.name,
    aliases: union('aliases'),
    description: centralCourse.description,
    codes: union('codes'),
    numReviews: (hubCourse.numReviews || 0) + (centralCourse.numReviews || 0),
    rating: clampToRatingScale(reviewWeightedAverage('rating')),
    difficulty: clampToRatingScale(reviewWeightedAverage('difficulty')),
    workload: reviewWeightedAverage('workload'),
    isDeprecated: Boolean(hubCourse.isDeprecated || centralCourse.isDeprecated),
    creditHours: centralCourse.creditHours,
  };
}

export function mergeCourses(hubData, centralData) {
  const coursesById = new Map(hubData.map((course) => [course.id, course]));

  centralData.forEach((centralCourse) => {
    const hubId = [centralCourse.id, ...centralCourse.codes].find((code) => coursesById.has(code));

    if (hubId === undefined) {
      coursesById.set(centralCourse.id, centralCourse);
      return;
    }

    const hubCourse = coursesById.get(hubId);
    coursesById.delete(hubId);
    coursesById.set(centralCourse.id, mergeCourse(hubCourse, centralCourse));
  });

  return Object.fromEntries(coursesById);
}

const normalizedName = (name) =>
  name
    .toLowerCase()
    .replace(NAME_PREFIX_PATTERN, '')
    .replace(NAME_FILLER_PATTERN, ' ')
    .replace(NON_ALPHANUMERIC_PATTERN, ' ')
    .trim();

const byShortestCode = (a, b) =>
  a.id.length - b.id.length || (b.numReviews || 0) - (a.numReviews || 0) || a.id.localeCompare(b.id);

function combineDuplicates(primary, duplicate) {
  const totalReviews = (primary.numReviews || 0) + (duplicate.numReviews || 0);
  const reviewWeightedAverage = (field) => {
    if (totalReviews === 0) return primary[field] ?? duplicate[field] ?? null;
    return weightedAverage(primary[field], duplicate[field], primary.numReviews, duplicate.numReviews);
  };
  const union = (field) => Array.from(new Set([...primary[field], ...duplicate[field]]));
  const ratingOrNull = (value) => (value === null ? null : clampToRatingScale(value));

  return {
    id: primary.id,
    name: primary.name,
    aliases: union('aliases'),
    description: primary.description ?? duplicate.description,
    codes: Array.from(new Set([primary.id, duplicate.id, ...primary.codes, ...duplicate.codes])),
    numReviews: totalReviews,
    rating: ratingOrNull(reviewWeightedAverage('rating')),
    difficulty: ratingOrNull(reviewWeightedAverage('difficulty')),
    workload: reviewWeightedAverage('workload'),
    isDeprecated: Boolean(primary.isDeprecated && duplicate.isDeprecated),
    creditHours: primary.creditHours ?? duplicate.creditHours,
  };
}

export function consolidateDuplicates(courses) {
  const groups = new Map();
  courses.forEach((course) => {
    const key = normalizedName(course.name);
    groups.set(key, [...(groups.get(key) || []), course]);
  });

  return [...groups.values()].map((group) => {
    const [primary, ...duplicates] = [...group].sort(byShortestCode);
    return duplicates.reduce(combineDuplicates, primary);
  });
}
