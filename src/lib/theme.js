import { writable } from 'svelte/store';
import { getFromStorage, setToStorage, STORAGE_KEYS } from './state.js';

export const THEMES = { light: 'light', dark: 'dark' };

const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const storedTheme = getFromStorage(STORAGE_KEYS.theme);
const hasExplicitChoice = Object.values(THEMES).includes(storedTheme);

function systemTheme() {
	return systemPrefersDark.matches ? THEMES.dark : THEMES.light;
}

export const theme = writable(hasExplicitChoice ? storedTheme : systemTheme());

theme.subscribe(current => {
	document.documentElement.dataset.theme = current;
});

systemPrefersDark.addEventListener('change', () => {
	if (!Object.values(THEMES).includes(getFromStorage(STORAGE_KEYS.theme))) theme.set(systemTheme());
});

export function toggleTheme() {
	theme.update(current => {
		const next = current === THEMES.dark ? THEMES.light : THEMES.dark;
		setToStorage(STORAGE_KEYS.theme, next);
		return next;
	});
}
