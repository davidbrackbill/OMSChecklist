import { SvelteSet } from 'svelte/reactivity';
import { specs, course_codes } from './data.js';
import { getFromStorage, setToStorage, removeFromStorage, STORAGE_KEYS, LEGACY_STORAGE_KEYS } from './storage.js';
import {
  moveBoundary,
  moveCourseToRow,
  moveSemesterTo,
  planFromLegacySemesters,
  syncPlan,
  takeNextCourse,
  validPlan,
  withoutEmptySemesters,
} from './plan.js';

const knownTracks = new Set(Object.keys(specs));

const requirementRows = ({ track, req } = {}) => specs[track]?.[req]?.courses;

const storedTrack = () => {
  const stored = getFromStorage(STORAGE_KEYS.activeTrack);
  return knownTracks.has(stored) ? stored : null;
};

const storedRequirement = () => {
  const stored = getFromStorage(STORAGE_KEYS.activeReq, {});
  return requirementRows(stored ?? {}) ? stored : {};
};

const storedCourses = () => {
  const stored = getFromStorage(STORAGE_KEYS.activeCourses);
  return new Set(Array.isArray(stored) ? stored.filter((code) => course_codes.has(code)) : []);
};

const storedPlan = () => {
  const stored = getFromStorage(STORAGE_KEYS.plan);
  return stored ? validPlan(stored) : planFromLegacySemesters(getFromStorage(LEGACY_STORAGE_KEYS.pinnedSemesters));
};

class AppState {
  activeTrack = $state(storedTrack());
  isSemestersView = $state(getFromStorage(STORAGE_KEYS.semestersView) === true);
  activeReq = $state(storedRequirement());
  activeCourses = $state(storedCourses());
  plan = $state(syncPlan(storedPlan(), this.activeCourses));

  get activeRows() {
    return requirementRows(this.activeReq) ?? course_codes;
  }

  constructor() {
    this.#setPlan(this.plan);
  }

  selectTrack(track) {
    if (this.activeReq.track !== track) this.clearFilter();
    this.activeTrack = track;
    this.isSemestersView = false;
    setToStorage(STORAGE_KEYS.activeTrack, track);
    setToStorage(STORAGE_KEYS.semestersView, false);
  }

  toggleSemestersView() {
    this.isSemestersView = !this.isSemestersView;
    setToStorage(STORAGE_KEYS.semestersView, this.isSemestersView);
  }

  toggleCourse(code) {
    const next = new SvelteSet(this.activeCourses);
    next.has(code) ? next.delete(code) : next.add(code);
    this.#setCourses(next);
  }

  clearCourses() {
    this.#setCourses(new Set());
  }

  toggleRows(track, req) {
    const isActive = this.activeReq.track === track && this.activeReq.req === req;
    this.#setReq(isActive ? {} : { track, req });
  }

  clearFilter() {
    this.#setReq({});
  }

  moveCourseToRow(code, row) {
    this.#setPlan(moveCourseToRow(this.plan, code, row));
  }

  moveSemester(from, to) {
    this.#setPlan(moveSemesterTo(this.plan, from, to));
  }

  moveSemesterBoundary(index, endIndex) {
    this.#setPlan(moveBoundary(this.plan, index, endIndex));
  }

  takeNextCourse(index) {
    this.#setPlan(takeNextCourse(this.plan, index));
  }

  dropEmptySemesters() {
    this.#setPlan(withoutEmptySemesters(this.plan));
  }

  #setCourses(courses) {
    this.activeCourses = courses;
    setToStorage(STORAGE_KEYS.activeCourses, [...courses]);
    this.#setPlan(syncPlan(this.plan, courses));
  }

  #setPlan(plan) {
    this.plan = plan;
    setToStorage(STORAGE_KEYS.plan, plan);
  }

  #setReq(request) {
    this.activeReq = request;
    setToStorage(STORAGE_KEYS.activeReq, request);
  }
}

export const app = new AppState();

Object.values(LEGACY_STORAGE_KEYS).forEach(removeFromStorage);
