import { writable, get } from 'svelte/store';
import { specs, course_codes } from "./data.js";

const knownTracks = new Set(Object.keys(specs));

export const STORAGE_KEYS = {
	activeCourses: 'activeCourses',
	activeTrack: 'activeTrack',
	semestersView: 'semestersView',
	activeReq: 'activeReq',
	pinnedSemesters: 'pinnedSemesters',
	tableSort: 'tableSort',
	leftPanelWidth: 'leftPanelWidth',
	theme: 'theme',
};

const LEGACY_STORAGE_KEYS = ['activeSections', 'pinnedSections'];

export function getFromStorage(key, defaultValue = null) {
	try {
		const stored = localStorage.getItem(key);
		return stored ? JSON.parse(stored) : defaultValue;
	} catch (error) {
		console.warn(`Failed to load ${key} from localStorage:`, error);
		return defaultValue;
	}
}

export function setToStorage(key, value) {
	try {
		localStorage.setItem(key, JSON.stringify(value));
	} catch (error) {
		console.warn(`Failed to save ${key} to localStorage:`, error);
	}
}

function removeFromStorage(key) {
	try {
		localStorage.removeItem(key);
	} catch (error) {
		console.warn(`Failed to remove ${key} from localStorage:`, error);
	}
}

function persistedSet(key, isValid) {
	const stored = getFromStorage(key);
	const initial = Array.isArray(stored) ? stored.filter(isValid) : [];
	const store = writable(new Set(initial));
	store.subscribe(set => setToStorage(key, Array.from(set)));
	return store;
}

export const activeCourses = persistedSet(STORAGE_KEYS.activeCourses, code => course_codes.has(code));
LEGACY_STORAGE_KEYS.forEach(removeFromStorage);

const storedTrack = getFromStorage(STORAGE_KEYS.activeTrack);
export const activeTrack = writable(knownTracks.has(storedTrack) ? storedTrack : null);
activeTrack.subscribe(track => setToStorage(STORAGE_KEYS.activeTrack, track));

export const isSemestersView = writable(getFromStorage(STORAGE_KEYS.semestersView) === true);
isSemestersView.subscribe(isShown => setToStorage(STORAGE_KEYS.semestersView, isShown));

export const activeRows = writable(course_codes);

function requirementRows({ track, req } = {}) {
	return specs[track]?.[req]?.courses;
}

function validRequirement(stored) {
	return requirementRows(stored ?? {}) ? stored : {};
}

export const activeReq = writable(validRequirement(getFromStorage(STORAGE_KEYS.activeReq, {})));

activeReq.subscribe(request => {
	setToStorage(STORAGE_KEYS.activeReq, request);
	activeRows.set(requirementRows(request) ?? course_codes);
});

export function toggleCourse(course) {
	activeCourses.update(courses => {
		const next = new Set(courses);
		next.has(course) ? next.delete(course) : next.add(course);
		return next;
	});
}

export function selectTrack(track) {
	if (get(activeReq).track !== track) activeReq.set({});
	activeTrack.set(track);
	isSemestersView.set(false);
}

export function toggleSemestersView() {
	isSemestersView.update(isShown => !isShown);
}

export function clearCourses() {
	activeCourses.set(new Set());
	removeFromStorage(STORAGE_KEYS.pinnedSemesters);
}

export function toggleRows(track, req) {
	const isActive = get(activeReq).track === track && get(activeReq).req === req;
	activeReq.set(isActive ? {} : { track, req });
}
