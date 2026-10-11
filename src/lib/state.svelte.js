import { specs, course_codes } from './data.js';
import { getFromStorage, setToStorage, removeFromStorage, STORAGE_KEYS, LEGACY_STORAGE_KEYS } from './storage.js';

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
	return new Set(Array.isArray(stored) ? stored.filter(code => course_codes.has(code)) : []);
};

class AppState {
	activeTrack = $state(storedTrack());
	isSemestersView = $state(getFromStorage(STORAGE_KEYS.semestersView) === true);
	activeReq = $state(storedRequirement());
	activeCourses = $state(storedCourses());

	get activeRows() {
		return requirementRows(this.activeReq) ?? course_codes;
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
		const next = new Set(this.activeCourses);
		next.has(code) ? next.delete(code) : next.add(code);
		this.#setCourses(next);
	}

	clearCourses() {
		this.#setCourses(new Set());
		removeFromStorage(STORAGE_KEYS.pinnedSemesters);
	}

	toggleRows(track, req) {
		const isActive = this.activeReq.track === track && this.activeReq.req === req;
		this.#setReq(isActive ? {} : { track, req });
	}

	clearFilter() {
		this.#setReq({});
	}

	#setCourses(courses) {
		this.activeCourses = courses;
		setToStorage(STORAGE_KEYS.activeCourses, [...courses]);
	}

	#setReq(request) {
		this.activeReq = request;
		setToStorage(STORAGE_KEYS.activeReq, request);
	}
}

LEGACY_STORAGE_KEYS.forEach(removeFromStorage);

export const app = new AppState();
