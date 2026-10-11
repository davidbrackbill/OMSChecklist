import { readFileSync } from 'fs';
import { describe, expect, it } from 'vitest';

import { mergeCourses, parseCentral, parseCentralHtml, parseHub } from '../src/lib/fetch.js';

const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8');

describe('parseCentralHtml', () => {
  const courses = parseCentralHtml(fixture('omscentral.html'));

  it('joins text chunks and extracts the courses array', () => {
    expect(courses.map((course) => course.name)).toEqual(['Graduate "Intro" to OS [GIOS]', 'Machine Learning']);
  });

  it('drops values serialized as $undefined', () => {
    expect(courses[0]).not.toHaveProperty('description');
  });

  it('throws when the payload has no courses array', () => {
    expect(() => parseCentralHtml('<html></html>')).toThrow('Failed to find the courses array');
  });
});

describe('parseCentral', () => {
  it('trims codes and uses the first as the id', () => {
    const [gios] = parseCentral(parseCentralHtml(fixture('omscentral.html')));
    expect(gios.id).toBe('CS-6200');
    expect(gios.codes).toEqual(['CS-6200', 'CS-6200-O']);
    expect(gios.numReviews).toBe(12);
  });
});

describe('parseHub', () => {
  const hub = {
    stats: { 'CS-6200': { numReviews: 10, avgOverall: 4, avgDifficulty: 3, avgWorkload: 12 } },
    courses: { 'CS-6200': { name: 'Operating Systems', aliases: ['GIOS'], isDeprecated: true } },
  };

  it('combines stats with course metadata', () => {
    expect(parseHub(hub)).toEqual([
      {
        id: 'CS-6200',
        name: 'Operating Systems',
        aliases: ['GIOS'],
        description: null,
        codes: ['CS-6200'],
        isDeprecated: true,
        numReviews: 10,
        rating: 4,
        difficulty: 3,
        workload: 12,
      },
    ]);
  });

  it('falls back to the id when the course has no metadata', () => {
    const [course] = parseHub({ stats: hub.stats, courses: {} });
    expect(course.name).toBe('CS-6200');
    expect(course.isDeprecated).toBe(false);
  });
});

describe('mergeCourses', () => {
  const [hubCourse] = parseHub({
    stats: { 'CS-6200': { numReviews: 3, avgOverall: 4, avgDifficulty: 4, avgWorkload: 10 } },
    courses: { 'CS-6200': { name: 'OS' } },
  });
  const centralCourse = {
    id: 'CS-6200',
    name: 'Operating Systems',
    aliases: [],
    description: 'desc',
    codes: ['CS-6200', 'CS-6200-O'],
    numReviews: 1,
    rating: 2,
    difficulty: 2,
    workload: 6,
    isDeprecated: false,
    creditHours: 3,
  };

  it('merges a hub course matched by any central code, weighting by reviews', () => {
    const merged = mergeCourses([hubCourse], [centralCourse]);
    expect(Object.keys(merged)).toEqual(['CS-6200']);
    expect(merged['CS-6200']).toMatchObject({ name: 'Operating Systems', numReviews: 4, rating: 3.5, workload: 9 });
  });

  it('keeps central-only courses', () => {
    const merged = mergeCourses([], [centralCourse]);
    expect(merged['CS-6200']).toBe(centralCourse);
  });
});
