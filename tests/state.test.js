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

const loadState = async (storedValues = {}) => {
  const storage = createLocalStorageStub(
    Object.fromEntries(Object.entries(storedValues).map(([key, value]) => [key, JSON.stringify(value)]))
  );
  vi.stubGlobal('localStorage', storage);
  vi.resetModules();
  const state = await import('../src/lib/state.js');
  return { ...state, storage };
};

const valueOf = async (store) => (await import('svelte/store')).get(store);

describe('state', () => {
  beforeEach(() => {
    vi.unstubAllGlobals();
  });

  it('starts with no track and the tracks view', async () => {
    const { activeTrack, isSemestersView } = await loadState();
    expect(await valueOf(activeTrack)).toBeNull();
    expect(await valueOf(isSemestersView)).toBe(false);
  });

  it('restores a stored track', async () => {
    const { activeTrack } = await loadState({ activeTrack: 'Robotics' });
    expect(await valueOf(activeTrack)).toBe('Robotics');
  });

  it('ignores a stored track that no longer exists', async () => {
    const { activeTrack } = await loadState({ activeTrack: 'Underwater Basket Weaving' });
    expect(await valueOf(activeTrack)).toBeNull();
  });

  it('removes legacy tab keys', async () => {
    const { storage } = await loadState({ activeSections: ['Robotics'], pinnedSections: ['Robotics'] });
    expect(storage.entries.has('activeSections')).toBe(false);
    expect(storage.entries.has('pinnedSections')).toBe(false);
  });

  it('selecting a track leaves the semesters view', async () => {
    const { activeTrack, isSemestersView, selectTrack } = await loadState({ semestersView: true });
    selectTrack('Robotics');
    expect(await valueOf(activeTrack)).toBe('Robotics');
    expect(await valueOf(isSemestersView)).toBe(false);
  });

  it('toggling semesters keeps the selected track', async () => {
    const { activeTrack, isSemestersView, selectTrack, toggleSemestersView } = await loadState();
    selectTrack('Robotics');
    toggleSemestersView();
    expect(await valueOf(isSemestersView)).toBe(true);
    expect(await valueOf(activeTrack)).toBe('Robotics');
    toggleSemestersView();
    expect(await valueOf(isSemestersView)).toBe(false);
  });

  it('selecting a different track clears the requirement filter', async () => {
    const { activeReq, selectTrack } = await loadState();
    activeReq.set({ track: 'Robotics', req: 'Algorithms' });
    selectTrack('Robotics');
    expect(await valueOf(activeReq)).toEqual({ track: 'Robotics', req: 'Algorithms' });
    selectTrack('Machine Learning');
    expect(await valueOf(activeReq)).toEqual({});
  });

  it('drops stored courses that no longer exist', async () => {
    const { activeCourses } = await loadState({ activeCourses: ['CS-6515', 'CS-0000'] });
    expect([...(await valueOf(activeCourses))]).toEqual(['CS-6515']);
  });

  it('clears courses and the semester placement', async () => {
    const { activeCourses, clearCourses, storage } = await loadState({
      activeCourses: ['CS-6515'],
      pinnedSemesters: { 0: ['CS-6515'] },
    });
    clearCourses();
    expect((await valueOf(activeCourses)).size).toBe(0);
    expect(storage.entries.has('pinnedSemesters')).toBe(false);
  });
});
