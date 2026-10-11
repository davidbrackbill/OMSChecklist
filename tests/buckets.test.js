import { describe, expect, it } from 'vitest';

import { assignToBuckets } from '../src/lib/buckets.js';

const requirements = {
  Core: { count: 1, courses: new Set(['A', 'B']) },
  Extra: { count: 2, courses: new Set(['B', 'C', 'D']) },
  Electives: { count: 3, courses: new Set(['A', 'B', 'C', 'D', 'E']) },
};

describe('assignToBuckets', () => {
  it('fills specific buckets before electives', () => {
    expect(assignToBuckets(['A', 'C'], requirements)).toEqual([['A'], ['C'], []]);
  });

  it('overflows a full bucket into the next matching one', () => {
    expect(assignToBuckets(['A', 'B'], requirements)).toEqual([['A'], ['B'], []]);
  });

  it('sends courses that fit nowhere else to electives', () => {
    expect(assignToBuckets(['C', 'D', 'E'], requirements)).toEqual([[], ['C', 'D'], ['E']]);
  });

  it('sends overflow beyond all bucket capacity to electives', () => {
    expect(assignToBuckets(['A', 'B', 'C', 'D'], requirements)).toEqual([['A'], ['B', 'C'], ['D']]);
  });

  it('drops courses when there is no electives bucket', () => {
    const noElectives = { Core: { count: 1, courses: new Set(['A']) } };
    expect(assignToBuckets(['A', 'Z'], noElectives)).toEqual([['A']]);
  });
});
