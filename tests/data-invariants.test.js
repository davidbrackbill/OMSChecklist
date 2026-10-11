import { describe, expect, it } from 'vitest';

import { course_codes, specs } from '../src/lib/data.js';

const buckets = Object.entries(specs).flatMap(([track, trackBuckets]) =>
  Object.entries(trackBuckets).map(([name, bucket]) => ({ label: `${track} / ${name}`, bucket })),
);

describe('spec data', () => {
  it('defines at least one track with buckets', () => {
    expect(buckets.length).toBeGreaterThan(0);
  });

  it.each(buckets)('$label only lists courses that exist', ({ bucket }) => {
    const unknownCodes = [...bucket.courses].filter((code) => !course_codes.has(code));
    expect(unknownCodes).toEqual([]);
  });

  it.each(buckets)('$label has enough courses to satisfy its pick count', ({ bucket }) => {
    expect(bucket.courses.size).toBeGreaterThanOrEqual(bucket.count);
  });

  it.each(buckets)('$label has a positive integer pick count', ({ bucket }) => {
    expect(Number.isInteger(bucket.count) && bucket.count > 0).toBe(true);
  });
});
