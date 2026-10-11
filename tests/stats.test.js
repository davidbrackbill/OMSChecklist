import { describe, expect, it } from 'vitest';

import { averageOf, compareNullsLast, sumOf } from '../src/lib/stats.js';

const courses = [
  { difficulty: 4, workload: 10 },
  { difficulty: null, workload: null },
  { difficulty: 2, workload: 6 },
];
const sortedWith = (values, direction) => [...values].sort((a, b) => compareNullsLast(a, b, direction));

describe('stats', () => {
  it('averages only courses that have a value', () => {
    expect(averageOf(courses, 'difficulty')).toBe(3);
  });

  it('has a null average when no course has a value', () => {
    expect(averageOf([{ difficulty: null }], 'difficulty')).toBeNull();
  });

  it('sums only courses that have a value', () => {
    expect(sumOf(courses, 'workload')).toBe(16);
  });

  it('sorts missing values last when ascending', () => {
    expect(sortedWith([3, null, 1], 'asc')).toEqual([1, 3, null]);
  });

  it('sorts missing values last when descending', () => {
    expect(sortedWith([3, null, 1], 'desc')).toEqual([3, 1, null]);
  });

  it('sorts strings alphabetically', () => {
    expect(sortedWith(['b', 'a'], 'asc')).toEqual(['a', 'b']);
  });
});
