import { writable, get } from 'svelte/store';
import { specs, course_codes } from "./data.js";

const SEMESTERS_SECTION = 'Semesters';
const knownSections = new Set([...Object.keys(specs), SEMESTERS_SECTION]);

export const STORAGE_KEYS = {
	activeCourses: 'activeCourses',
	activeSections: 'activeSections',
	pinnedSections: 'pinnedSections',
	activeReq: 'activeReq',
	pinnedSemesters: 'pinnedSemesters',
	tableSort: 'tableSort',
	leftPanelWidth: 'leftPanelWidth',
	theme: 'theme',
};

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
export const activeSections = persistedSet(STORAGE_KEYS.activeSections, name => knownSections.has(name));
export const pinnedSections = persistedSet(STORAGE_KEYS.pinnedSections, name => knownSections.has(name));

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

export function toggleSection(section) {
	activeSections.update(sections => {
		const next = new Set(get(pinnedSections));
		if (!sections.has(section)) next.add(section);
		return next;
	});
}

export function pinSection(section) {
	const wasPinned = get(pinnedSections).has(section);

	pinnedSections.update(pinned => {
		const next = new Set(pinned);
		wasPinned ? next.delete(section) : next.add(section);
		return next;
	});

	activeSections.update(active => {
		const pinned = get(pinnedSections);
		const next = new Set(pinned);
		const nonPinnedActive = Array.from(active).filter(name => !pinned.has(name));
		const keepsNonPinnedActive = nonPinnedActive.length > 0
			&& (wasPinned || !nonPinnedActive.includes(section));
		if (keepsNonPinnedActive) next.add(nonPinnedActive[0]);
		return next;
	});
}

export function clearCourses() {
	activeCourses.set(new Set());
	removeFromStorage(STORAGE_KEYS.pinnedSemesters);
}

export function clearSpecs() {
	activeSections.set(new Set());
	pinnedSections.set(new Set());
	activeReq.set({});
}

export function toggleRows(track, req) {
	const isActive = get(activeReq).track === track && get(activeReq).req === req;
	activeReq.set(isActive ? {} : { track, req });
}
