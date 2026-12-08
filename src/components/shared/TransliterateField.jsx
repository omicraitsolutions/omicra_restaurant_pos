import React, { useState, useRef, useEffect } from 'react';
import { Sparkles, Keyboard, Loader2 } from 'lucide-react';
import { fetchWordSuggestions, transliteratePhrase, isDevanagari } from '../../lib/transliteration';

// Replaces the last (currently-being-typed) word of `text` with `replacement`.
// If `text` already ends in whitespace, the previous word is already
// "committed" so there's nothing to replace.
function replaceLastWord(text, replacement) {
    if (/\s$/.test(text) || text === '') return text;
    const idx = text.search(/\S+$/);
    if (idx === -1) return replacement;
    return text.slice(0, idx) + replacement;
}

function lastWord(text) {
    const match = text.match(/\S+$/);
    return match ? match[0] : '';
}

// A text field that behaves like a phonetic Marathi keyboard: type in Roman
// letters (e.g. "misal"), live Devanagari suggestions appear, and pressing
// Space (or tapping a suggestion) commits the top match and moves on —
// exactly like Google's own transliteration input boxes.
//
// Auto-suggest can be switched off with the keyboard icon, both for typing
// Devanagari directly (a system Marathi keyboard, or pasting) and as the
// "just let me type it manually" escape hatch when a suggestion is wrong.
export default function TransliterateField({ value, onChange, englishValue, placeholder }) {
    const [suggestions, setSuggestions] = useState([]);
    const [autoSuggest, setAutoSuggest] = useState(true);
    const [autoFilling, setAutoFilling] = useState(false);
    const debounceRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => () => clearTimeout(debounceRef.current), []);

    const requestSuggestionsFor = (word) => {
        clearTimeout(debounceRef.current);
        if (!autoSuggest || !word || isDevanagari(word)) {
            setSuggestions([]);
            return;
        }
        debounceRef.current = setTimeout(async () => {
            const results = await fetchWordSuggestions(word);
            setSuggestions(results);
        }, 250);
    };

    const handleChange = (e) => {
        const newVal = e.target.value;
        onChange(newVal);
        requestSuggestionsFor(lastWord(newVal));
    };

    // Space commits the top suggestion instead of just inserting a space,
    // the same way phonetic transliteration keyboards behave.
    const handleKeyDown = (e) => {
        if (e.key === ' ' && autoSuggest && suggestions.length > 0) {
            e.preventDefault();
            onChange(replaceLastWord(value, suggestions[0]) + ' ');
            setSuggestions([]);
        }
    };

    const pickSuggestion = (word) => {
        onChange(replaceLastWord(value, word) + ' ');
        setSuggestions([]);
        inputRef.current?.focus();
    };

    const autoFillFromEnglish = async () => {
        if (!englishValue?.trim()) return;
        setAutoFilling(true);
        try {
            const result = await transliteratePhrase(englishValue);
            onChange(result);
            setSuggestions([]);
        } finally {
            setAutoFilling(false);
        }
    };

    return (
        <div className="relative">
            <div className="flex gap-1.5">
                <input
                    ref={inputRef}
                    value={value}
                    onChange={handleChange}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setTimeout(() => setSuggestions([]), 150)}
                    placeholder={placeholder}
                    className="flex-1 border rounded-lg px-3 py-2 mt-1"
                />
                <button
                    type="button"
                    onClick={autoFillFromEnglish}
                    disabled={!englishValue?.trim() || autoFilling}
                    title="Auto-fill from English name"
                    className="mt-1 shrink-0 w-9 h-9 rounded-lg bg-orange-50 text-orange-600 flex items-center justify-center disabled:opacity-40"
                >
                    {autoFilling ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />}
                </button>
                <button
                    type="button"
                    onClick={() => { setAutoSuggest(a => !a); setSuggestions([]); }}
                    title={autoSuggest ? 'Auto-suggest on — click to type manually' : 'Auto-suggest off — typing manually'}
                    className={`mt-1 shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${autoSuggest ? 'bg-gray-100 text-gray-500' : 'bg-gray-700 text-white'}`}
                >
                    <Keyboard size={16} />
                </button>
            </div>

            {autoSuggest && suggestions.length > 0 && (
                <div className="absolute z-10 left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-1.5 flex flex-wrap gap-1.5">
                    {suggestions.map((s, i) => (
                        <button
                            key={s + i}
                            type="button"
                            onMouseDown={(e) => e.preventDefault()} // keep focus so onBlur doesn't fire first
                            onClick={() => pickSuggestion(s)}
                            className={`px-2.5 py-1 rounded-full text-sm ${i === 0 ? 'bg-orange-500 text-white font-semibold' : 'bg-gray-100 text-gray-700'}`}
                        >
                            {s}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
