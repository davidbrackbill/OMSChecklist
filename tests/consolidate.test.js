import { describe, expect, it } from 'vitest';

import { consolidateDuplicates } from '../src/lib/fetch.js';

const course = (overrides) => ({
  id: 'CS-0000',
  name: 'Example',
  aliases: [],
  description: null,
  codes: [],
  numReviews: 0,
  rating: null,
  difficulty: null,
  workload: null,
  isDeprecated: false,
  ...overrides,
});

describe('consolidateDuplicates', () => {
  it('keeps the shorter code and unions codes', () => {
    const result = consolidateDuplicates([
      course({ id: 'CS-8803-O21', name: 'GPU Hardware and Software', numReviews: 3, rating: 4 }),
      course({ id: 'CS-7295', name: 'GPU Hardware and Software', numReviews: 5, rating: 2, description: 'GPUs' }),
    ]);
    expect(result.map((c) => c.id)).toEqual(['CS-7295']);
    expect([...result[0].codes].sort()).toEqual(['CS-7295', 'CS-8803-O21']);
    expect(result[0].description).toBe('GPUs');
  });

  it('weights ratings by review count', () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'CS-1000', name: 'Same', numReviews: 3, rating: 4, difficulty: 4, workload: 10 }),
      course({ id: 'CS-1000-OA', name: 'Same', numReviews: 1, rating: 2, difficulty: 2, workload: 6 }),
    ]);
    expect(merged.numReviews).toBe(4);
    expect(merged.rating).toBe(3.5);
    expect(merged.workload).toBe(9);
  });

  it('ignores special topics prefix and "the" when matching names', () => {
    const result = consolidateDuplicates([
      course({ id: 'CS-8803-O13', name: 'Special Topics: Quantum Computing' }),
      course({ id: 'CS-7400', name: 'Quantum Computing' }),
      course({ id: 'CS-9000', name: 'Computer Graphics in the AI Era' }),
      course({ id: 'CS-8803', name: 'Computer Graphics in AI Era' }),
    ]);
    expect(result.map((c) => c.id).sort()).toEqual(['CS-7400', 'CS-8803']);
  });

  it('leaves ratings null when neither duplicate has reviews', () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'ECE-6150', name: 'Cyber Physical' }),
      course({ id: 'ECE-8803a', name: 'Cyber Physical' }),
    ]);
    expect(merged.rating).toBeNull();
    expect(merged.workload).toBeNull();
  });

  it('is deprecated only when every duplicate is deprecated', () => {
    const [stillOffered] = consolidateDuplicates([
      course({ id: 'CS-7400', name: 'Quantum Computing' }),
      course({ id: 'CS-8803-O13', name: 'Quantum Computing', isDeprecated: true }),
    ]);
    expect(stillOffered.isDeprecated).toBe(false);
  });

  it('breaks code length ties by review count', () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'ECE-8803', name: 'Energy', numReviews: 1 }),
      course({ id: 'ECE-8853', name: 'Energy', numReviews: 4 }),
    ]);
    expect(merged.id).toBe('ECE-8853');
  });
});
