import assert from 'assert';

import { averageOf, sumOf, compareNullsLast } from '../src/lib/stats.js';

const courses = [{ difficulty: 4, workload: 10 }, { difficulty: null, workload: null }, { difficulty: 2, workload: 6 }];

const TESTS = {
  'averages only courses that have a value': () => assert.strictEqual(averageOf(courses, 'difficulty'), 3),
  'average is null when no course has a value': () => assert.strictEqual(averageOf([{ difficulty: null }], 'difficulty'), null),
  'sums only courses that have a value': () => assert.strictEqual(sumOf(courses, 'workload'), 16),
  'sorts missing values last when ascending': () => {
    assert.deepStrictEqual([3, null, 1].sort((a, b) => compareNullsLast(a, b, 'asc')), [1, 3, null]);
  },
  'sorts missing values last when descending': () => {
    assert.deepStrictEqual([3, null, 1].sort((a, b) => compareNullsLast(a, b, 'desc')), [3, 1, null]);
  },
  'sorts strings alphabetically': () => {
    assert.deepStrictEqual(['b', 'a'].sort((a, b) => compareNullsLast(a, b, 'asc')), ['a', 'b']);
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
