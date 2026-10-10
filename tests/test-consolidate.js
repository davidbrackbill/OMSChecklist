import assert from 'assert';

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

const byId = (courses) => Object.fromEntries(courses.map(c => [c.id, c]));

const TESTS = {
  'keeps the shorter code and unions codes': () => {
    const result = consolidateDuplicates([
      course({ id: 'CS-8803-O21', name: 'GPU Hardware and Software', numReviews: 3, rating: 4 }),
      course({ id: 'CS-7295', name: 'GPU Hardware and Software', numReviews: 5, rating: 2, description: 'GPUs' }),
    ]);
    assert.deepStrictEqual(Object.keys(byId(result)), ['CS-7295']);
    assert.deepStrictEqual(result[0].codes.sort(), ['CS-7295', 'CS-8803-O21']);
    assert.strictEqual(result[0].description, 'GPUs');
  },

  'weights ratings by review count': () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'CS-1000', name: 'Same', numReviews: 3, rating: 4, difficulty: 4, workload: 10 }),
      course({ id: 'CS-1000-OA', name: 'Same', numReviews: 1, rating: 2, difficulty: 2, workload: 6 }),
    ]);
    assert.strictEqual(merged.numReviews, 4);
    assert.strictEqual(merged.rating, 3.5);
    assert.strictEqual(merged.workload, 9);
  },

  'ignores special topics prefix and "the" when matching names': () => {
    const result = consolidateDuplicates([
      course({ id: 'CS-8803-O13', name: 'Special Topics: Quantum Computing' }),
      course({ id: 'CS-7400', name: 'Quantum Computing' }),
      course({ id: 'CS-9000', name: 'Computer Graphics in the AI Era' }),
      course({ id: 'CS-8803', name: 'Computer Graphics in AI Era' }),
    ]);
    assert.deepStrictEqual(result.map(c => c.id).sort(), ['CS-7400', 'CS-8803']);
  },

  'leaves ratings null when neither duplicate has reviews': () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'ECE-6150', name: 'Cyber Physical' }),
      course({ id: 'ECE-8803a', name: 'Cyber Physical' }),
    ]);
    assert.strictEqual(merged.rating, null);
    assert.strictEqual(merged.workload, null);
  },

  'is deprecated only when every duplicate is deprecated': () => {
    const [stillOffered] = consolidateDuplicates([
      course({ id: 'CS-7400', name: 'Quantum Computing' }),
      course({ id: 'CS-8803-O13', name: 'Quantum Computing', isDeprecated: true }),
    ]);
    assert.strictEqual(stillOffered.isDeprecated, false);
  },

  'breaks code length ties by review count': () => {
    const [merged] = consolidateDuplicates([
      course({ id: 'ECE-8803', name: 'Energy', numReviews: 1 }),
      course({ id: 'ECE-8853', name: 'Energy', numReviews: 4 }),
    ]);
    assert.strictEqual(merged.id, 'ECE-8853');
  },
};

let failures = 0;
for (const [name, run] of Object.entries(TESTS)) {
  try {
    run();
    console.log(`✅ ${name}`);
  } catch (error) {
    failures++;
    console.log(`❌ ${name}\n   ${error.message}`);
  }
}
process.exit(failures ? 1 : 0);
