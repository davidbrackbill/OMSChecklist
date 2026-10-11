import { beforeEach, describe, expect, it, vi } from 'vitest';

const createLocalStorageStub = (initial = {}) => {
  const entries = new Map(Object.entries(initial));
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, String(value)),
    removeItem: (key) => entries.delete(key),
    entries,
  };
};

const loadApp = async (storedValues = {}) => {
  const storage = createLocalStorageStub(
    Object.fromEntries(Object.entries(storedValues).map(([key, value]) => [key, JSON.stringify(value)])),
  );
  vi.stubGlobal('localStorage', storage);
  vi.resetModules();
  const { app } = await import('../src/lib/state.svelte.js');
  const { course_codes, specs } = await import('../src/lib/data.js');
  return { app, storage, course_codes, specs };
};

const storedValue = (storage, key) => JSON.parse(storage.entries.get(key));

describe('app state', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with no track and the tracks view', async () => {
    const { app } = await loadApp();
    expect(app.activeTrack).toBeNull();
    expect(app.isSemestersView).toBe(false);
  });

  it('restores a stored track', async () => {
    const { app } = await loadApp({ activeTrack: 'Robotics' });
    expect(app.activeTrack).toBe('Robotics');
  });

  it('ignores a stored track that no longer exists', async () => {
    const { app } = await loadApp({ activeTrack: 'Underwater Basket Weaving' });
    expect(app.activeTrack).toBeNull();
  });

  it('removes legacy tab keys', async () => {
    const { storage } = await loadApp({ activeSections: ['Robotics'], pinnedSections: ['Robotics'] });
    expect(storage.entries.has('activeSections')).toBe(false);
    expect(storage.entries.has('pinnedSections')).toBe(false);
  });

  it('selecting a track leaves the semesters view and persists both', async () => {
    const { app, storage } = await loadApp({ semestersView: true });
    app.selectTrack('Robotics');
    expect(app.activeTrack).toBe('Robotics');
    expect(app.isSemestersView).toBe(false);
    expect(storedValue(storage, 'activeTrack')).toBe('Robotics');
    expect(storedValue(storage, 'semestersView')).toBe(false);
  });

  it('toggling semesters keeps the selected track', async () => {
    const { app } = await loadApp();
    app.selectTrack('Robotics');
    app.toggleSemestersView();
    expect(app.isSemestersView).toBe(true);
    expect(app.activeTrack).toBe('Robotics');
    app.toggleSemestersView();
    expect(app.isSemestersView).toBe(false);
  });

  it('selecting a different track clears the requirement filter', async () => {
    const { app } = await loadApp();
    app.selectTrack('Robotics');
    app.toggleRows('Robotics', 'Algorithms');
    expect(app.activeReq).toEqual({ track: 'Robotics', req: 'Algorithms' });
    app.selectTrack('Robotics');
    expect(app.activeReq).toEqual({ track: 'Robotics', req: 'Algorithms' });
    app.selectTrack('Machine Learning');
    expect(app.activeReq).toEqual({});
  });

  it('toggling the same requirement twice clears the filter', async () => {
    const { app } = await loadApp();
    app.toggleRows('Robotics', 'Algorithms');
    app.toggleRows('Robotics', 'Algorithms');
    expect(app.activeReq).toEqual({});
  });

  it('ignores a stored filter for a requirement that no longer exists', async () => {
    const { app } = await loadApp({ activeReq: { track: 'Robotics', req: 'Nope' } });
    expect(app.activeReq).toEqual({});
  });

  it('shows every course when no filter is set and only the requirement courses otherwise', async () => {
    const { app, course_codes, specs } = await loadApp();
    expect(app.activeRows).toBe(course_codes);
    app.toggleRows('Robotics', 'Algorithms');
    expect(app.activeRows).toBe(specs.Robotics.Algorithms.courses);
  });

  it('drops stored courses that no longer exist', async () => {
    const { app } = await loadApp({ activeCourses: ['CS-6515', 'CS-0000'] });
    expect([...app.activeCourses]).toEqual(['CS-6515']);
  });

  it('toggles a course on and off and persists it', async () => {
    const { app, storage } = await loadApp();
    app.toggleCourse('CS-6515');
    expect(app.activeCourses.has('CS-6515')).toBe(true);
    expect(storedValue(storage, 'activeCourses')).toEqual(['CS-6515']);
    app.toggleCourse('CS-6515');
    expect(app.activeCourses.size).toBe(0);
    expect(storedValue(storage, 'activeCourses')).toEqual([]);
  });

  it('clears courses and the plan', async () => {
    const { app, storage } = await loadApp({
      activeCourses: ['CS-6515', 'CS-6601'],
      plan: { semesters: [['CS-6515'], ['CS-6601']] },
    });
    app.clearCourses();
    expect(app.activeCourses.size).toBe(0);
    expect(app.plan).toEqual({ semesters: [] });
    expect(storedValue(storage, 'plan')).toEqual({ semesters: [] });
  });
});

describe('plan state', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  const twoCourses = { activeCourses: ['CS-6515', 'CS-6601'], plan: { semesters: [['CS-6515'], ['CS-6601']] } };

  it('adds selected courses to the plan, each in its own semester', async () => {
    const { app, storage } = await loadApp();
    app.toggleCourse('CS-6515');
    app.toggleCourse('CS-6601');
    expect(app.plan).toEqual({ semesters: [['CS-6515'], ['CS-6601']] });
    expect(storedValue(storage, 'plan')).toEqual(app.plan);
  });

  it('removes a deselected course and its emptied semester', async () => {
    const { app } = await loadApp(twoCourses);
    app.toggleCourse('CS-6515');
    expect(app.plan).toEqual({ semesters: [['CS-6601']] });
  });

  it('restores the stored grouping and order', async () => {
    const stored = { semesters: [['CS-6601', 'CS-6515'], ['CS-7641']] };
    const { app } = await loadApp({ activeCourses: ['CS-6515', 'CS-6601', 'CS-7641'], plan: stored });
    expect(app.plan).toEqual(stored);
  });

  it('drops planned courses that are no longer selected', async () => {
    const { app } = await loadApp({ activeCourses: ['CS-6515'], plan: { semesters: [['CS-6515'], ['CS-6601']] } });
    expect(app.plan).toEqual({ semesters: [['CS-6515']] });
  });

  it('upgrades the earlier order-and-breaks plan', async () => {
    const { app, storage } = await loadApp({
      activeCourses: ['CS-6515', 'CS-6601', 'CS-7641'],
      plan: { order: ['CS-6601', 'CS-6515', 'CS-7641'], breaks: [2] },
    });
    expect(app.plan).toEqual({ semesters: [['CS-6601', 'CS-6515'], ['CS-7641']] });
    expect(storedValue(storage, 'plan')).toEqual(app.plan);
  });

  it('migrates the old semester buckets into the plan and removes the old key', async () => {
    const { app, storage } = await loadApp({
      activeCourses: ['CS-6515', 'CS-6601', 'CS-7641'],
      pinnedSemesters: { 0: ['CS-6601', 'CS-6515'], 3: ['CS-7641'] },
    });
    expect(app.plan).toEqual({ semesters: [['CS-6601', 'CS-6515'], ['CS-7641']] });
    expect(storedValue(storage, 'plan')).toEqual(app.plan);
    expect(storage.entries.has('pinnedSemesters')).toBe(false);
  });

  it('moves a course to a row and persists it', async () => {
    const { app, storage } = await loadApp(twoCourses);
    app.moveCourseToRow('CS-6515', 1);
    expect(app.plan).toEqual({ semesters: [[], ['CS-6601', 'CS-6515']] });
    expect(storedValue(storage, 'plan')).toEqual(app.plan);
  });

  it('moves a whole semester', async () => {
    const { app } = await loadApp(twoCourses);
    app.moveSemester(0, 1);
    expect(app.plan.semesters).toEqual([['CS-6601'], ['CS-6515']]);
  });

  it('resizes a semester by moving its boundary', async () => {
    const { app } = await loadApp(twoCourses);
    app.moveSemesterBoundary(0, 2);
    expect(app.plan.semesters).toEqual([['CS-6515', 'CS-6601']]);
  });

  it('pulls the next course into a semester and drops the emptied one', async () => {
    const { app, storage } = await loadApp(twoCourses);
    app.takeNextCourse(0);
    expect(app.plan.semesters).toEqual([['CS-6515', 'CS-6601']]);
    expect(storedValue(storage, 'plan')).toEqual(app.plan);
  });

  it('drops the empty semester left behind after a course is dragged away', async () => {
    const { app } = await loadApp(twoCourses);
    app.moveCourseToRow('CS-6515', 1);
    expect(app.plan.semesters).toEqual([[], ['CS-6601', 'CS-6515']]);
    app.dropEmptySemesters();
    expect(app.plan.semesters).toEqual([['CS-6601', 'CS-6515']]);
  });
});
