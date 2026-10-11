import { getFromStorage, setToStorage, STORAGE_KEYS } from './storage.js';

export const THEMES = { light: 'light', dark: 'dark' };

const isTheme = (value) => Object.values(THEMES).includes(value);

const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)');
const systemTheme = () => (systemPrefersDark.matches ? THEMES.dark : THEMES.light);

const storedTheme = getFromStorage(STORAGE_KEYS.theme);

class ThemeState {
  current = $state(isTheme(storedTheme) ? storedTheme : systemTheme());

  constructor() {
    $effect.root(() => {
      $effect(() => {
        document.documentElement.dataset.theme = this.current;
      });
    });

    systemPrefersDark.addEventListener('change', () => {
      if (!isTheme(getFromStorage(STORAGE_KEYS.theme))) this.current = systemTheme();
    });
  }

  get isDark() {
    return this.current === THEMES.dark;
  }

  toggle() {
    this.current = this.isDark ? THEMES.light : THEMES.dark;
    setToStorage(STORAGE_KEYS.theme, this.current);
  }
}

export const theme = new ThemeState();
