import { describe, expect, it } from 'vitest';

import {
  courseCountAbove,
  emptyPlan,
  moveBoundary,
  moveCourseToRow,
  moveSemesterTo,
  orderOf,
  planFromLegacySemesters,
  rowsOf,
  semesterIndexAt,
  syncPlan,
  takeNextCourse,
  validPlan,
  withoutEmptySemesters,
} from '../src/lib/plan.js';

const plan = (...semesters) => ({ semesters });

describe('syncPlan', () => {
  it('puts each newly selected course in its own semester, in selection order', () => {
    expect(syncPlan(emptyPlan(), new Set(['A', 'B', 'C']))).toEqual(plan(['A'], ['B'], ['C']));
  });

  it('appends a new course as its own semester without disturbing the rest', () => {
    expect(syncPlan(plan(['A', 'B']), new Set(['A', 'B', 'C']))).toEqual(plan(['A', 'B'], ['C']));
  });

  it('removes unselected courses from their groups', () => {
    expect(syncPlan(plan(['A', 'B'], ['C', 'D']), new Set(['A', 'C', 'D']))).toEqual(plan(['A'], ['C', 'D']));
  });

  it('drops a semester whose courses were all removed', () => {
    expect(syncPlan(plan(['A'], ['B'], ['C']), new Set(['A', 'C']))).toEqual(plan(['A'], ['C']));
  });

  it('drops semesters that are empty', () => {
    expect(syncPlan(plan(['A'], [], ['B']), new Set(['A', 'B']))).toEqual(plan(['A'], ['B']));
  });

  it('empties the plan when nothing is selected', () => {
    expect(syncPlan(plan(['A'], ['B']), new Set())).toEqual(emptyPlan());
  });

  it('does not modify its input', () => {
    const original = plan(['A'], ['B']);
    syncPlan(original, new Set(['B', 'C']));
    expect(original).toEqual(plan(['A'], ['B']));
  });
});

describe('rowsOf and courseCountAbove', () => {
  const sample = plan(['A', 'B'], [], ['C']);

  it('lists a row per course and one placeholder row per empty semester', () => {
    expect(rowsOf(sample)).toEqual([
      { semester: 0, code: 'A' },
      { semester: 0, code: 'B' },
      { semester: 1, code: null },
      { semester: 2, code: 'C' },
    ]);
  });

  it('counts only courses above a row', () => {
    const rows = rowsOf(sample);
    expect([0, 1, 2, 3, 4].map((row) => courseCountAbove(rows, row))).toEqual([0, 1, 2, 2, 3]);
  });

  it('flattens to the course order', () => {
    expect(orderOf(sample)).toEqual(['A', 'B', 'C']);
  });
});

describe('moveCourseToRow', () => {
  const grouped = plan(['A', 'B'], ['C'], ['D', 'E']);

  it('reorders within a semester', () => {
    expect(moveCourseToRow(grouped, 'A', 1).semesters).toEqual([['B', 'A'], ['C'], ['D', 'E']]);
    expect(moveCourseToRow(grouped, 'B', 0).semesters).toEqual([['B', 'A'], ['C'], ['D', 'E']]);
  });

  it('moves a course down into another semester, after the course it lands on', () => {
    expect(moveCourseToRow(grouped, 'A', 3).semesters).toEqual([['B'], ['C'], ['D', 'A', 'E']]);
  });

  it('moves a course up into another semester, before the course it lands on', () => {
    expect(moveCourseToRow(grouped, 'E', 0).semesters).toEqual([['E', 'A', 'B'], ['C'], ['D']]);
  });

  it('keeps the row count steady so drags stay stable', () => {
    expect(rowsOf(moveCourseToRow(grouped, 'A', 3)).length).toBe(rowsOf(grouped).length);
  });

  it('moves a course onto an empty semester', () => {
    const withEmpty = plan(['A', 'B'], []);
    expect(moveCourseToRow(withEmpty, 'A', 2).semesters).toEqual([['B'], ['A']]);
  });

  it('leaves an empty semester behind when its only course moves out', () => {
    expect(moveCourseToRow(plan(['A'], ['B', 'C']), 'A', 2).semesters).toEqual([[], ['B', 'C', 'A']]);
  });

  it('does nothing for the same row, an unknown course or an out-of-range row', () => {
    expect(moveCourseToRow(grouped, 'A', 0)).toBe(grouped);
    expect(moveCourseToRow(grouped, 'Z', 1)).toBe(grouped);
    expect(moveCourseToRow(grouped, 'A', 99)).toBe(grouped);
  });

  it('does not modify its input', () => {
    moveCourseToRow(grouped, 'A', 3);
    expect(grouped).toEqual(plan(['A', 'B'], ['C'], ['D', 'E']));
  });
});

describe('moveSemesterTo', () => {
  const grouped = plan(['A'], ['B', 'C'], ['D', 'E']);

  it('moves a whole group below the next one', () => {
    expect(moveSemesterTo(grouped, 0, 1).semesters).toEqual([['B', 'C'], ['A'], ['D', 'E']]);
  });

  it('moves a whole group above the previous one', () => {
    expect(moveSemesterTo(grouped, 2, 1).semesters).toEqual([['A'], ['D', 'E'], ['B', 'C']]);
  });

  it('moves a group several places', () => {
    expect(moveSemesterTo(grouped, 0, 2).semesters).toEqual([['B', 'C'], ['D', 'E'], ['A']]);
  });

  it('moves an empty semester too', () => {
    expect(moveSemesterTo(plan(['A'], []), 1, 0).semesters).toEqual([[], ['A']]);
  });

  it('does nothing for the same or a missing position', () => {
    expect(moveSemesterTo(grouped, 1, 1)).toBe(grouped);
    expect(moveSemesterTo(grouped, 0, 9)).toBe(grouped);
  });
});

describe('semesterIndexAt', () => {
  const sizes = plan(['A'], ['B', 'C', 'D']);

  it('stays put until the pointer passes the middle of the neighbour', () => {
    expect(semesterIndexAt(sizes, 0, 1.2)).toBe(0);
    expect(semesterIndexAt(sizes, 0, 2.4)).toBe(0);
  });

  it('moves down once the pointer passes the middle of the next group', () => {
    expect(semesterIndexAt(sizes, 0, 2.6)).toBe(1);
  });

  it('does not bounce back after moving past a larger group', () => {
    expect(semesterIndexAt(moveSemesterTo(sizes, 0, 1), 1, 2.6)).toBe(1);
  });

  it('moves back up only after the pointer passes the middle of the previous group', () => {
    const moved = moveSemesterTo(sizes, 0, 1);
    expect(semesterIndexAt(moved, 1, 1.6)).toBe(1);
    expect(semesterIndexAt(moved, 1, 1.4)).toBe(0);
  });

  it('can jump several groups in one move', () => {
    const separate = plan(['A'], ['B'], ['C'], ['D']);
    expect(semesterIndexAt(separate, 0, 3.9)).toBe(3);
    expect(semesterIndexAt(separate, 3, 0.1)).toBe(0);
  });

  it('treats an empty semester as one row', () => {
    expect(semesterIndexAt(plan(['A'], []), 0, 1.6)).toBe(1);
  });

  it('stays on a single group', () => {
    expect(semesterIndexAt(plan(['A', 'B']), 0, 5)).toBe(0);
  });
});

describe('takeNextCourse', () => {
  const grouped = plan(['A', 'B'], ['C', 'D'], ['E']);

  it('takes the first course of the next semester', () => {
    expect(takeNextCourse(grouped, 0).semesters).toEqual([['A', 'B', 'C'], ['D'], ['E']]);
  });

  it('removes the next semester when it runs out of courses', () => {
    expect(takeNextCourse(grouped, 1).semesters).toEqual([
      ['A', 'B'],
      ['C', 'D', 'E'],
    ]);
    expect(takeNextCourse(plan(['A'], ['B']), 0).semesters).toEqual([['A', 'B']]);
  });

  it('does nothing for the last semester', () => {
    expect(takeNextCourse(grouped, 2)).toBe(grouped);
  });

  it('does not modify its input', () => {
    takeNextCourse(grouped, 0);
    expect(grouped).toEqual(plan(['A', 'B'], ['C', 'D'], ['E']));
  });
});

describe('withoutEmptySemesters', () => {
  it('removes empty semesters and keeps the rest in order', () => {
    expect(withoutEmptySemesters(plan(['A'], [], ['B'], [])).semesters).toEqual([['A'], ['B']]);
  });
});

describe('moveBoundary', () => {
  const separate = plan(['A'], ['B'], ['C'], ['D']);

  it('absorbs the next course when the end is dragged down one course', () => {
    expect(moveBoundary(separate, 0, 2).semesters).toEqual([['A', 'B'], ['C'], ['D']]);
  });

  it('absorbs several following semesters in one move', () => {
    expect(moveBoundary(separate, 0, 4).semesters).toEqual([['A', 'B', 'C', 'D']]);
  });

  it('absorbs part of a larger following semester', () => {
    expect(moveBoundary(plan(['A'], ['B', 'C', 'D']), 0, 2).semesters).toEqual([
      ['A', 'B'],
      ['C', 'D'],
    ]);
  });

  it('pushes courses into the next semester when the end is dragged up', () => {
    expect(moveBoundary(plan(['A', 'B', 'C'], ['D']), 0, 1).semesters).toEqual([['A'], ['B', 'C', 'D']]);
  });

  it('fills an empty next semester when the end is dragged up', () => {
    expect(moveBoundary(plan(['A', 'B'], []), 0, 1).semesters).toEqual([['A'], ['B']]);
  });

  it('never empties the semester being resized', () => {
    expect(moveBoundary(plan(['A', 'B'], ['C']), 0, 0).semesters).toEqual([['A'], ['B', 'C']]);
  });

  it('splits off a new semester when the last end is dragged up', () => {
    expect(moveBoundary(plan(['A', 'B', 'C', 'D']), 0, 2).semesters).toEqual([
      ['A', 'B'],
      ['C', 'D'],
    ]);
  });

  it('drops empty semesters it passes over', () => {
    expect(moveBoundary(plan(['A'], [], ['B'], ['C']), 0, 2).semesters).toEqual([['A', 'B'], ['C']]);
  });

  it('ignores a drag past the end, an empty semester, or a no-op', () => {
    expect(moveBoundary(plan(['A', 'B']), 0, 99).semesters).toEqual([['A', 'B']]);
    const withEmpty = plan(['A'], []);
    expect(moveBoundary(withEmpty, 1, 1)).toBe(withEmpty);
    const unchanged = plan(['A', 'B'], ['C']);
    expect(moveBoundary(unchanged, 0, 2)).toBe(unchanged);
  });

  it('keeps every course exactly once', () => {
    expect(orderOf(moveBoundary(separate, 1, 3)).sort()).toEqual(['A', 'B', 'C', 'D']);
  });
});

describe('validPlan', () => {
  it('accepts a well-formed stored plan, empty semesters included', () => {
    expect(validPlan({ semesters: [['A'], [], ['B', 'C']] })).toEqual(plan(['A'], [], ['B', 'C']));
  });

  it('falls back to an empty plan for malformed data', () => {
    expect(validPlan(null)).toEqual(emptyPlan());
    expect(validPlan({ semesters: 'A' })).toEqual(emptyPlan());
    expect(validPlan({ semesters: [['A'], [3]] })).toEqual(emptyPlan());
  });

  it('removes duplicate courses', () => {
    expect(
      validPlan({
        semesters: [
          ['A', 'B'],
          ['B', 'C'],
        ],
      }),
    ).toEqual(plan(['A', 'B'], ['C']));
  });

  it('converts the earlier order-and-breaks format', () => {
    expect(validPlan({ order: ['A', 'B', 'C'], breaks: [1] })).toEqual(plan(['A'], ['B', 'C']));
    expect(validPlan({ order: ['A', 'B'], breaks: [0, 1, 1, 7] })).toEqual(plan(['A'], ['B']));
  });
});

describe('planFromLegacySemesters', () => {
  it('orders semesters numerically and keeps their grouping', () => {
    expect(planFromLegacySemesters({ 10: ['E'], 0: ['A', 'B'], 2: ['C', 'D'] }).semesters).toEqual([
      ['A', 'B'],
      ['C', 'D'],
      ['E'],
    ]);
  });

  it('skips empty semesters', () => {
    expect(planFromLegacySemesters({ 0: ['A'], 1: [], 2: ['B'] }).semesters).toEqual([['A'], ['B']]);
  });

  it('is empty for missing data', () => {
    expect(planFromLegacySemesters(null)).toEqual(emptyPlan());
  });
});
