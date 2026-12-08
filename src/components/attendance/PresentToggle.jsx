import React from 'react';
import { Check, X as XIcon } from 'lucide-react';

// Single segmented Present/Absent switch — replaces two separate floating
// icon buttons with one clear control that shows current state at a glance.
export default function PresentToggle({ present, onChange, size = 'md' }) {
    const pad = size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-sm';

    return (
        <div className="flex bg-gray-100 rounded-full p-1 shrink-0">
            <button
                onClick={() => onChange(true)}
                className={`flex items-center gap-1 rounded-full font-bold transition-colors ${pad} ${present === true ? 'bg-green-500 text-white shadow-sm' : 'text-gray-400'}`}
            >
                <Check size={14} /> Present
            </button>
            <button
                onClick={() => onChange(false)}
                className={`flex items-center gap-1 rounded-full font-bold transition-colors ${pad} ${present === false ? 'bg-red-500 text-white shadow-sm' : 'text-gray-400'}`}
            >
                <XIcon size={14} /> Absent
            </button>
        </div>
    );
}
