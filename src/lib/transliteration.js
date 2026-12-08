// Phonetic Roman -> Devanagari (Marathi) transliteration suggestions,
// powered by the same public endpoint Google's own "Input Tools" phonetic
// keyboards use. No API key, no cost.
//
// It's an unofficial/undocumented endpoint though, so treat it as a nice-
// to-have: every call is wrapped so a network failure / CORS block / rate
// limit just returns no suggestions and the field behaves like a normal
// text input — it never breaks the form.

const ENDPOINT = 'https://inputtools.google.com/request';

// Suggestions for a single word, best guess first.
export async function fetchWordSuggestions(word, lang = 'mr') {
    if (!word || !word.trim()) return [];
    const url = `${ENDPOINT}?text=${encodeURIComponent(word)}&itc=${lang}-t-i0-und&num=5&cp=0&cs=1&ie=utf-8&oe=utf-8`;
    try {
        const res = await fetch(url);
        if (!res.ok) return [];
        const data = await res.json();
        // Response shape: ["SUCCESS", [[queryWord, [candidate1, candidate2, ...], [], {}]]]
        if (!Array.isArray(data) || data[0] !== 'SUCCESS') return [];
        return data[1]?.[0]?.[1] || [];
    } catch (err) {
        console.warn('Transliteration suggestion unavailable (offline or endpoint unreachable):', err);
        return [];
    }
}

// Transliterates a whole phrase word-by-word, taking each word's top
// candidate — used for the one-click "Auto-fill from English name" action.
export async function transliteratePhrase(text, lang = 'mr') {
    const words = (text || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return '';
    const results = await Promise.all(words.map(w => fetchWordSuggestions(w, lang)));
    return words.map((w, i) => results[i]?.[0] || w).join(' ');
}

// True if `word` already contains Devanagari characters — used to skip
// fetching suggestions for text that's already Marathi (typed via a system
// keyboard, pasted, or already committed).
export function isDevanagari(word) {
    return /[\u0900-\u097F]/.test(word || '');
}
