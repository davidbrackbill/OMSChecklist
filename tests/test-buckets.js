import assert from 'assert';

import { assignToBuckets } from '../src/lib/buckets.js';

const requirements = {
  Core: { count: 1, courses: new Set(['A', 'B']) },
  Extra: { count: 2, courses: new Set(['B', 'C', 'D']) },
  Electives: { count: 3, courses: new Set(['A', 'B', 'C', 'D', 'E']) },
};

const TESTS = {
  'fills specific buckets before electives': () => {
    assert.deepStrictEqual(assignToBuckets(['A', 'C'], requirements), [['A'], ['C'], []]);
  },
  'overflows a full bucket into the next matching one': () => {
    assert.deepStrictEqual(assignToBuckets(['A', 'B'], requirements), [['A'], ['B'], []]);
  },
  'sends courses that fit nowhere else to electives': () => {
    assert.deepStrictEqual(assignToBuckets(['C', 'D', 'E'], requirements), [[], ['C', 'D'], ['E']]);
  },
  'sends overflow beyond all bucket capacity to electives': () => {
    assert.deepStrictEqual(assignToBuckets(['A', 'B', 'C', 'D'], requirements), [['A'], ['B', 'C'], ['D']]);
  },
  'drops courses when there is no electives bucket': () => {
    const noElectives = { Core: { count: 1, courses: new Set(['A']) } };
    assert.deepStrictEqual(assignToBuckets(['A', 'Z'], noElectives), [['A']]);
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
