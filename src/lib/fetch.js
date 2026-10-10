
const HUB_DATA_URL = 'https://raw.githubusercontent.com/omshub/data/main/static';
const CENTRAL_URL = 'https://www.omscentral.com';
const CENTRAL_COURSES_KEY = '"courses":';
const NEXT_UNDEFINED = '$undefined'; // how Next.js flight data serializes undefined
const FETCH_HEADERS = { 'User-Agent': 'OMSChecklist data refresh (https://omschecklist.vercel.app)' };

async function fetchOk(url) {
  const res = await fetch(url, { headers: FETCH_HEADERS });
  if (!res.ok)
    throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
  return res;
}

/** Published by OMSHub at github.com/omshub/data (the site itself is behind a bot challenge). */
export async function getHub() {
  const [stats, courses] = await Promise.all([
    fetchOk(`${HUB_DATA_URL}/course-stats.json`).then(r => r.json()),
    fetchOk(`${HUB_DATA_URL}/courses.json`).then(r => r.json()),
  ]);

  if (!stats || !courses || typeof stats !== 'object' || typeof courses !== 'object')
    throw new Error('Unexpected OMSHub data shape');

  return { stats, courses };
}

/** Returns the JSON array that follows `key`, found by bracket matching (string-aware). */
function extractArray(text, key) {
  const idx = text.indexOf(`${key}[`);
  if (idx < 0) return null;
  const start = idx + key.length;
  let depth = 0, inStr = false, esc = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inStr) {
      if (esc) esc = false;
      else if (ch === '\\') esc = true;
      else if (ch === '"') inStr = false;
      continue;
    }
    if (ch === '"') inStr = true;
    else if (ch === '[') depth++;
    else if (ch === ']' && --depth === 0) return JSON.parse(text.slice(start, i + 1), (_, value) => value === NEXT_UNDEFINED ? undefined : value);
  }
  return null;
}

/** OMSCentral is a Next.js app: course data is embedded in self.__next_f.push([1, "..."]) chunks. */
export async function getCentral() {
  const html = await fetchOk(CENTRAL_URL).then(r => r.text());

  const payload = [...html.matchAll(/self\.__next_f\.push\((\[.*?\])\)<\/script>/gs)]
    .map(m => { try { return JSON.parse(m[1]); } catch { return null; } })
    .filter(chunk => chunk?.[0] === 1)
    .map(chunk => chunk[1])
    .join('');

  const data = extractArray(payload, CENTRAL_COURSES_KEY);
  if (!Array.isArray(data))
    throw new Error('Failed to find the courses array in the OMSCentral payload');

  return data;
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
      workload: stat.avgWorkload
    };
  });
}

export function parseCentral(centralData) {
  return centralData.map(course => ({
    id: course.codes[0].trim(),
    name: course.name,
    aliases: course.tags || [],
    description: course.description,
    codes: (course.codes || []).map(code => code.trim()),
    numReviews: course.reviewCount,
    rating: course.rating,
    difficulty: course.difficulty,
    workload: course.workload,
    isDeprecated: course.isDeprecated ?? false,
  }));
}

export function mergeCourses(hubData, centralData) {

  const courses = new Map();
  hubData.forEach(course => {
    courses.set(course.id, course);
  });

  const toZero = (value) => (isNaN(value) ? 0 : (value ?? 0))

  const clamp = (value) => Math.max(0, Math.min(5, value));

  const weighted = (A, B, WA, WB) => {
    const a = toZero(A);
    const b = toZero(B);
    const wa = toZero(WA);
    const wb = toZero(WB);
    const total = wa + wb;
    if (total === 0) return 0;
    return (a * wa + b * wb) / total;
  };


  centralData.forEach(centralCourse => {
    const existingId = [centralCourse.id, ...centralCourse.codes].find(code => courses.has(code));
    const existing = courses.get(existingId);
    if (!existing) {
      courses.set(centralCourse.id, centralCourse);
      return;
    }

    // Prefer Central class info to Hub's
    const name = centralCourse.name || existing.name;
    const aliases = Array.from(new Set([...existing.aliases, ...centralCourse.aliases]));
    const codes = Array.from(new Set([...existing.codes, ...centralCourse.codes]));

    // Combine Central + Hub ratings
    const numReviews = (existing.numReviews || 0) + (centralCourse.numReviews || 0);
    const rating = clamp(
      weighted(
        existing.rating,
        centralCourse.rating,
        existing.numReviews,
        centralCourse.numReviews)
    );
    const difficulty = clamp(
      weighted(
        existing.difficulty,
        centralCourse.difficulty,
        existing.numReviews,
        centralCourse.numReviews)
    );
    const workload = weighted(
      existing.workload,
      centralCourse.workload,
      existing.numReviews,
      centralCourse.numReviews
    );


    const merged = {
      id: centralCourse.id,
      name,
      aliases,
      description: centralCourse.description,
      codes,
      numReviews,
      rating,
      difficulty,
      workload,
    };

    courses.delete(existingId);
    courses.set(centralCourse.id, merged);
  });

  return Object.fromEntries(courses);
}
