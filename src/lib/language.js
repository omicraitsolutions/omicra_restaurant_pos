// Single-branch build: only language preference persists locally now.
const LANG_STORAGE_KEY = 'restaurant_language';

export function getSavedLanguage() {
    return localStorage.getItem(LANG_STORAGE_KEY) || 'en';
}

export function saveLanguage(lang) {
    localStorage.setItem(LANG_STORAGE_KEY, lang);
}
