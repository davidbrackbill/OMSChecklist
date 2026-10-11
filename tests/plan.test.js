import { describe, expect, it } from 'vitest';

import {
  emptyPlan, moveBoundary, moveCourse, planFromLegacySemesters, semesterEnds, semestersOf, syncPlan, validPlan,
} from '../src/lib/plan.js';

const plan = (order, breaks = []) => ({ order, breaks });

describe('syncPlan', () => {
  it('puts each newly selected course in its own semester, in selection order', () => {
    expect(syncPlan(emptyPlan(), new Set(['A', 'B', 'C']))).toEqual(plan(['A', 'B', 'C'], [1, 2]));
  });

  it('appends a new course after the existing ones without disturbing them', () => {
    expect(syncPlan(plan(['A', 'B'], []), new Set(['A', 'B', 'C']))).toEqual(plan(['A', 'B', 'C'], [2]));
  });

  it('removes unselected courses and keeps the remaining groups', () => {
    const grouped = plan(['A', 'B', 'C', 'D'], [2]);
    expect(syncPlan(grouped, new Set(['A', 'C', 'D']))).toEqual(plan(['A', 'C', 'D'], [1]));
  });

  it('drops a semester when its only course is removed', () => {
    const separate = plan(['A', 'B', 'C'], [1, 2]);
    expect(syncPlan(separate, new Set(['A', 'C']))).toEqual(plan(['A', 'C'], [1]));
  });

  it('drops a trailing break when the last course is removed', () => {
    expect(syncPlan(plan(['A', 'B', 'C'], [2]), new Set(['A', 'B']))).toEqual(plan(['A', 'B'], []));
  });

  it('keeps the break when the first course of a semester is removed', () => {
    expect(syncPlan(plan(['A', 'B', 'C', 'D'], [2]), new Set(['A', 'B', 'D']))).toEqual(plan(['A', 'B', 'D'], [2]));
  });

  it('empties the plan when nothing is selected', () => {
    expect(syncPlan(plan(['A', 'B'], [1]), new Set())).toEqual(emptyPlan());
  });

  it('does not modify its input', () => {
    const original = plan(['A', 'B'], [1]);
    syncPlan(original, new Set(['B', 'C']));
    expect(original).toEqual(plan(['A', 'B'], [1]));
  });
});

describe('semestersOf and semesterEnds', () => {
  it('groups the order by breaks', () => {
    expect(semestersOf(plan(['A', 'B', 'C', 'D'], [1, 3]))).toEqual([['A'], ['B', 'C'], ['D']]);
  });

  it('is one semester when there are no breaks', () => {
    expect(semestersOf(plan(['A', 'B']))).toEqual([['A', 'B']]);
  });

  it('is empty for an empty plan', () => {
    expect(semestersOf(emptyPlan())).toEqual([]);
    expect(semesterEnds(emptyPlan())).toEqual([]);
  });

  it('lists where each semester ends', () => {
    expect(semesterEnds(plan(['A', 'B', 'C', 'D'], [1, 3]))).toEqual([1, 3, 4]);
  });
});

describe('moveCourse', () => {
  it('swaps a course with its neighbour', () => {
    expect(moveCourse(plan(['A', 'B', 'C'], [1]), 1, 1).order).toEqual(['A', 'C', 'B']);
    expect(moveCourse(plan(['A', 'B', 'C'], [1]), 1, -1).order).toEqual(['B', 'A', 'C']);
  });

  it('keeps the semester boundaries in place', () => {
    expect(moveCourse(plan(['A', 'B', 'C'], [1]), 0, 1).breaks).toEqual([1]);
  });

  it('does nothing past either end', () => {
    const original = plan(['A', 'B']);
    expect(moveCourse(original, 0, -1)).toBe(original);
    expect(moveCourse(original, 1, 1)).toBe(original);
  });
});

describe('moveBoundary', () => {
  const separate = plan(['A', 'B', 'C', 'D'], [1, 2, 3]);

  it('absorbs the next course when dragged down one row', () => {
    expect(semestersOf(moveBoundary(separate, 0, 2))).toEqual([['A', 'B'], ['C'], ['D']]);
  });

  it('absorbs whole following semesters when dragged far down', () => {
    expect(semestersOf(moveBoundary(separate, 0, 4))).toEqual([['A', 'B', 'C', 'D']]);
  });

  it('keeps tracking the same handle after absorbing a semester', () => {
    const afterFirst = moveBoundary(separate, 0, 3);
    expect(semestersOf(afterFirst)).toEqual([['A', 'B', 'C'], ['D']]);
    expect(semestersOf(moveBoundary(afterFirst, 0, 4))).toEqual([['A', 'B', 'C', 'D']]);
  });

  it('pushes courses to the next semester when dragged up', () => {
    const grouped = plan(['A', 'B', 'C', 'D'], [3]);
    expect(semestersOf(moveBoundary(grouped, 0, 2))).toEqual([['A', 'B'], ['C', 'D']]);
  });

  it('never empties the semester being resized', () => {
    expect(semestersOf(moveBoundary(plan(['A', 'B', 'C'], [2]), 0, 0))).toEqual([['A'], ['B', 'C']]);
    expect(semestersOf(moveBoundary(plan(['A', 'B', 'C'], [1, 2]), 1, 0))).toEqual([['A'], ['B'], ['C']]);
  });

  it('splits off the tail when the last handle is dragged up', () => {
    expect(semestersOf(moveBoundary(plan(['A', 'B', 'C', 'D']), 0, 2))).toEqual([['A', 'B'], ['C', 'D']]);
  });

  it('merges the tail back when the last handle is dragged to the end', () => {
    const split = plan(['A', 'B', 'C'], [1]);
    expect(semestersOf(moveBoundary(split, 1, 3))).toEqual([['A'], ['B', 'C']]);
    const tail = moveBoundary(plan(['A', 'B', 'C'], [1, 2]), 1, 3);
    expect(semestersOf(tail)).toEqual([['A'], ['B', 'C']]);
  });

  it('ignores a drag past the end of the list', () => {
    expect(semestersOf(moveBoundary(plan(['A', 'B']), 0, 99))).toEqual([['A', 'B']]);
  });
});

describe('validPlan', () => {
  it('accepts a well-formed stored plan', () => {
    expect(validPlan({ order: ['A', 'B', 'C'], breaks: [1] })).toEqual(plan(['A', 'B', 'C'], [1]));
  });

  it('falls back to an empty plan for malformed data', () => {
    expect(validPlan(null)).toEqual(emptyPlan());
    expect(validPlan({ order: 'A', breaks: [] })).toEqual(emptyPlan());
    expect(validPlan({ order: ['A'], breaks: ['x'] })).toEqual(emptyPlan());
  });

  it('drops out-of-range and duplicate breaks and duplicate courses', () => {
    expect(validPlan({ order: ['A', 'A', 'B'], breaks: [0, 1, 1, 7] })).toEqual(plan(['A', 'B'], [1]));
  });
});

describe('planFromLegacySemesters', () => {
  it('flattens semesters in numeric order and keeps the grouping', () => {
    const legacy = { 10: ['E'], 0: ['A', 'B'], 2: ['C', 'D'] };
    expect(semestersOf(planFromLegacySemesters(legacy))).toEqual([['A', 'B'], ['C', 'D'], ['E']]);
  });

  it('skips empty semesters', () => {
    expect(semestersOf(planFromLegacySemesters({ 0: ['A'], 1: [], 2: ['B'] }))).toEqual([['A'], ['B']]);
  });

  it('is empty for missing data', () => {
    expect(planFromLegacySemesters(null)).toEqual(emptyPlan());
  });
});
