const FIRST_INDEX = 0;
const MIN_SEMESTER_SIZE = 1;
const EMPTY_SEMESTER_ROWS = 1;

export const emptyPlan = () => ({ semesters: [] });

const isStringList = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');
const isIndexList = (value) => Array.isArray(value) && value.every(Number.isInteger);

const rowCountOf = (codes) => Math.max(codes.length, EMPTY_SEMESTER_ROWS);

function withoutDuplicates(semesters) {
  const seen = new Set();
  return semesters.map((codes) =>
    codes.filter((code) => {
      const isNew = !seen.has(code);
      seen.add(code);
      return isNew;
    }),
  );
}

function planFromOrderAndBreaks(order, breaks) {
  const starts = [
    FIRST_INDEX,
    ...[...new Set(breaks)].filter((index) => index > FIRST_INDEX && index < order.length).sort((a, b) => a - b),
  ];
  const semesters = starts.map((start, index) => order.slice(start, starts[index + 1] ?? order.length));
  return { semesters: withoutDuplicates(semesters).filter((codes) => codes.length > 0) };
}

export function validPlan(stored) {
  if (stored && Array.isArray(stored.semesters) && stored.semesters.every(isStringList)) {
    return { semesters: withoutDuplicates(stored.semesters) };
  }
  if (stored && isStringList(stored.order) && isIndexList(stored.breaks)) {
    return planFromOrderAndBreaks(stored.order, stored.breaks);
  }
  return emptyPlan();
}

export function planFromLegacySemesters(legacySemesters) {
  const semesters = Object.entries(legacySemesters ?? {})
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, codes]) => codes)
    .filter((codes) => isStringList(codes) && codes.length > 0);
  return validPlan({ semesters });
}

export const orderOf = ({ semesters }) => semesters.flat();

export function syncPlan(plan, selectedCourses) {
  const selected = new Set(selectedCourses);

  const kept = plan.semesters
    .map((codes) => codes.filter((code) => selected.has(code)))
    .filter((codes) => codes.length > 0);

  const planned = new Set(kept.flat());
  const added = [...selected].filter((code) => !planned.has(code)).map((code) => [code]);
  return { semesters: [...kept, ...added] };
}

export function rowsOf({ semesters }) {
  return semesters.flatMap((codes, semester) =>
    codes.length ? codes.map((code) => ({ semester, code })) : [{ semester, code: null }],
  );
}

export const courseCountAbove = (rows, rowIndex) =>
  rows.slice(FIRST_INDEX, rowIndex).filter((row) => row.code !== null).length;

export function moveCourseToRow(plan, code, targetRow) {
  const rows = rowsOf(plan);
  const fromRow = rows.findIndex((row) => row.code === code);
  const target = rows[targetRow];
  if (fromRow === -1 || !target || fromRow === targetRow) return plan;

  const semesters = plan.semesters.map((codes) => codes.filter((existing) => existing !== code));

  if (target.code === null) {
    semesters[target.semester] = [code];
    return { semesters };
  }

  const targetPosition = semesters[target.semester].indexOf(target.code);
  const insertAt = targetRow < fromRow ? targetPosition : targetPosition + 1;
  semesters[target.semester].splice(insertAt, 0, code);
  return { semesters };
}

export function moveSemesterTo(plan, from, to) {
  const isInvalid = from === to || !plan.semesters[from] || !plan.semesters[to];
  if (isInvalid) return plan;

  const semesters = [...plan.semesters];
  const [moved] = semesters.splice(from, 1);
  semesters.splice(to, 0, moved);
  return { semesters };
}

export function semesterIndexAt(plan, from, position) {
  const sizes = plan.semesters.map(rowCountOf);
  const startOf = (index) => sizes.slice(0, index).reduce((total, size) => total + size, 0);
  const midpointOf = (index) => startOf(index) + sizes[index] / 2;

  const direction = (index) => {
    if (index < sizes.length - 1 && position > midpointOf(index + 1)) return 1;
    if (index > 0 && position < midpointOf(index - 1)) return -1;
    return 0;
  };

  let current = from;
  for (let step = direction(current); step !== 0; step = direction(current)) {
    const neighbour = current + step;
    [sizes[current], sizes[neighbour]] = [sizes[neighbour], sizes[current]];
    current = neighbour;
  }
  return current;
}

export const withoutEmptySemesters = ({ semesters }) => ({ semesters: semesters.filter((codes) => codes.length > 0) });

export function takeNextCourse(plan, index) {
  const semesters = plan.semesters.map((codes) => [...codes]);
  const donor = semesters[index + 1];
  if (!semesters[index] || !donor?.length) return plan;

  semesters[index].push(donor.shift());
  return withoutEmptySemesters({ semesters });
}

export function moveBoundary(plan, index, endIndex) {
  const semesters = plan.semesters.map((codes) => [...codes]);
  const semester = semesters[index];
  if (!semester?.length) return plan;

  const start = semesters.slice(0, index).reduce((total, codes) => total + codes.length, 0);
  const currentEnd = start + semester.length;
  const total = semesters.reduce((sum, codes) => sum + codes.length, 0);
  const end = Math.min(Math.max(endIndex, start + MIN_SEMESTER_SIZE), total);

  if (end > currentEnd) return { semesters: absorbFollowing(semesters, index, end - currentEnd) };
  if (end < currentEnd) return { semesters: pushToFollowing(semesters, index, currentEnd - end) };
  return plan;
}

function absorbFollowing(semesters, index, count) {
  let remaining = count;
  let next = index + 1;
  while (remaining > 0 && next < semesters.length) {
    const taken = semesters[next].splice(0, remaining);
    semesters[index].push(...taken);
    remaining -= taken.length;
    next += 1;
  }
  return [
    ...semesters.slice(0, index + 1),
    ...semesters.slice(index + 1).filter((codes, position) => index + 1 + position >= next || codes.length > 0),
  ];
}

function pushToFollowing(semesters, index, count) {
  const pushed = semesters[index].splice(semesters[index].length - count, count);
  if (index === semesters.length - 1) return [...semesters, pushed];
  semesters[index + 1] = [...pushed, ...semesters[index + 1]];
  return semesters;
}
