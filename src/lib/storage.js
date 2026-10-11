export const STORAGE_KEYS = {
  activeCourses: 'activeCourses',
  activeTrack: 'activeTrack',
  semestersView: 'semestersView',
  activeReq: 'activeReq',
  plan: 'plan',
  tableSort: 'tableSort',
  leftPanelWidth: 'leftPanelWidth',
  theme: 'theme',
};

export const LEGACY_STORAGE_KEYS = {
  activeSections: 'activeSections',
  pinnedSections: 'pinnedSections',
  pinnedSemesters: 'pinnedSemesters',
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

export function removeFromStorage(key) {
  try {
    localStorage.removeItem(key);
  } catch (error) {
    console.warn(`Failed to remove ${key} from localStorage:`, error);
  }
}
