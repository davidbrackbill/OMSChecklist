const FIRST_INDEX = 0;
const MIN_SEMESTER_SIZE = 1;

export const emptyPlan = () => ({ order: [], breaks: [] });

const isStringList = (value) => Array.isArray(value) && value.every((item) => typeof item === 'string');
const isIndexList = (value) => Array.isArray(value) && value.every(Number.isInteger);

const normalizeBreaks = (breaks, length) =>
  [...new Set(breaks)].filter((index) => index > FIRST_INDEX && index < length).sort((a, b) => a - b);

const makePlan = (order, breaks) => ({ order, breaks: normalizeBreaks(breaks, order.length) });

const withoutIndex = ({ order, breaks }, index) =>
  makePlan(
    order.filter((_, position) => position !== index),
    breaks.map((start) => (start > index ? start - 1 : start))
  );

export function validPlan(stored) {
  const isValid = stored && isStringList(stored.order) && isIndexList(stored.breaks);
  return isValid ? makePlan([...new Set(stored.order)], stored.breaks) : emptyPlan();
}

export function planFromLegacySemesters(legacySemesters) {
  const semesters = Object.entries(legacySemesters ?? {})
    .sort(([a], [b]) => Number(a) - Number(b))
    .map(([, codes]) => codes)
    .filter((codes) => isStringList(codes) && codes.length > 0);

  const breaks = semesters.slice(0, -1).reduce((starts, codes) => [...starts, (starts.at(-1) ?? FIRST_INDEX) + codes.length], []);
  return validPlan({ order: semesters.flat(), breaks });
}

export function syncPlan(plan, selectedCourses) {
  const selected = new Set(selectedCourses);

  const kept = [...plan.order]
    .map((code, index) => ({ code, index }))
    .filter(({ code }) => !selected.has(code))
    .map(({ index }) => index)
    .reverse()
    .reduce(withoutIndex, plan);

  const keptCodes = new Set(kept.order);
  const added = [...selected].filter((code) => !keptCodes.has(code));

  return added.reduce(
    (current, code) => makePlan([...current.order, code], [...current.breaks, current.order.length]),
    kept
  );
}

export function semestersOf({ order, breaks }) {
  const starts = [FIRST_INDEX, ...breaks];
  return starts.map((start, index) => order.slice(start, starts[index + 1] ?? order.length)).filter((codes) => codes.length > 0);
}

export function semesterEnds({ order, breaks }) {
  return order.length ? [...breaks, order.length] : [];
}

export function moveCourse(plan, index, delta) {
  const target = index + delta;
  const isOutOfRange = target < FIRST_INDEX || target >= plan.order.length;
  if (isOutOfRange) return plan;

  const order = [...plan.order];
  [order[index], order[target]] = [order[target], order[index]];
  return { order, breaks: plan.breaks };
}

export function moveBoundary(plan, boundary, toIndex) {
  const { order, breaks } = plan;
  const isLast = boundary === breaks.length;
  const semesterStart = boundary > 0 ? breaks[boundary - 1] : FIRST_INDEX;
  const clamped = Math.min(Math.max(toIndex, semesterStart + MIN_SEMESTER_SIZE), order.length);

  const before = breaks.slice(0, boundary);
  const after = breaks.slice(boundary + 1).filter((start) => start > clamped);
  return makePlan(order, [...before, clamped, ...(isLast ? [] : after)]);
}
