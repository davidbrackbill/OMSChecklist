import { describe, expect, it } from 'vitest';

import { kebabCase } from '../src/lib/urls.js';

const CASES = [
  ['Knowledge-Based AI', 'knowledge-based-ai'],
  ['Human-Computer Interaction', 'human-computer-interaction'],
  ['High-Performance Computer Architecture', 'high-performance-computer-architecture'],
  ['Introduction to Cyber-Physical Systems Security', 'introduction-to-cyber-physical-systems-security'],
  ['Cyber-Physical Security in Electric Energy Systems', 'cyber-physical-security-in-electric-energy-systems'],
  ['Special Topics: Compilers - Theory and Practice', 'special-topics-compilers-theory-and-practice'],
  ['Special Topics: High-Dimensional Data Analytics', 'special-topics-high-dimensional-data-analytics'],
  ['Introduction to Cyber-Physical Electric Energy Systems', 'introduction-to-cyber-physical-electric-energy-systems'],
  ['Course With  Multiple   Spaces', 'course-with-multiple-spaces'],
  ['Course--With--Hyphens', 'course-with-hyphens'],
  ['Course With Special!@#$%Characters', 'course-with-specialcharacters'],
  ['  Leading and Trailing Spaces  ', 'leading-and-trailing-spaces'],
  ['MixedCASE-and-hyphens', 'mixedcase-and-hyphens'],
  ['Machine Learning', 'machine-learning'],
  ['Artificial Intelligence', 'artificial-intelligence'],
  ['Graduate Introduction to Operating Systems', 'graduate-introduction-to-operating-systems'],
];

describe('kebabCase', () => {
  it.each(CASES)('formats %j as %j', (input, expected) => {
    expect(kebabCase(input)).toBe(expected);
  });
});
