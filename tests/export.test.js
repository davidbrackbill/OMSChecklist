import { describe, expect, it } from 'vitest';

import { courses } from '../src/lib/data.js';
import { semesterPlan } from '../src/lib/export.js';

describe('semesterPlan', () => {
  const [first, second, third] = Object.keys(courses);

  it('numbers the non-empty semesters in plan order and summarises each one', () => {
    const result = semesterPlan({ semesters: [[first, second], [], [third]] });
    expect(Object.keys(result)).toEqual(['Semester 1', 'Semester 2']);
    expect(result['Semester 1'].courses).toEqual([courses[first].name, courses[second].name]);
    expect(result['Semester 1'].courseCount).toBe(2);
    expect(result['Semester 2'].courses).toEqual([courses[third].name]);
  });

  it('is empty for an empty plan', () => {
    expect(semesterPlan({ semesters: [] })).toEqual({});
  });
});
