import { describe, expect, it } from 'vitest';

import { pruneSpecs, specCourseCodes } from '../src/lib/prune-specs.js';

const specsData = {
  Track: {
    Core: { count: 1, courses: ['A', 'B'] },
    Extra: { count: 1, tooltip: 'Pick one', courses: ['B', 'C'] },
    Electives: { count: 2, anyCourse: true },
  },
};

describe('specCourseCodes', () => {
  it('collects every listed code once and ignores any-course buckets', () => {
    expect([...specCourseCodes(specsData)].sort()).toEqual(['A', 'B', 'C']);
  });
});

describe('pruneSpecs', () => {
  it('removes codes that are not offered and reports them', () => {
    const { specs, removedCodes } = pruneSpecs(specsData, new Set(['A', 'C']));
    expect(specs.Track.Core.courses).toEqual(['A']);
    expect(specs.Track.Extra.courses).toEqual(['C']);
    expect(removedCodes).toEqual(['B']);
  });

  it('keeps other requirement fields and any-course buckets', () => {
    const { specs } = pruneSpecs(specsData, new Set(['A']));
    expect(specs.Track.Extra.tooltip).toBe('Pick one');
    expect(specs.Track.Electives).toEqual({ count: 2, anyCourse: true });
  });

  it('reports nothing and changes nothing when every code is offered', () => {
    const { specs, removedCodes } = pruneSpecs(specsData, new Set(['A', 'B', 'C']));
    expect(removedCodes).toEqual([]);
    expect(specs).toEqual(specsData);
  });

  it('does not modify its input', () => {
    pruneSpecs(specsData, new Set());
    expect(specsData.Track.Core.courses).toEqual(['A', 'B']);
  });
});
