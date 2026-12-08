import React from 'react';
import { Search, Plus, SlidersHorizontal } from 'lucide-react';

// The recurring "search + filter + add" header row used by Inventory,
// Attendance and Update Menu list screens.
export default function SearchFilterAdd({
    search, onSearchChange, placeholder = 'Search...',
    filterOptions, filterValue, onFilterChange,
    onAdd, addLabel = 'Add',
}) {
    return (
        <div className="p-3 bg-white border-b space-y-2 sticky top-0 z-10">
            <div className="flex gap-2">
                <div className="flex-1 relative">
                    <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <input
                        value={search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        placeholder={placeholder}
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-gray-100 border border-gray-200 focus:outline-none focus:border-orange-400"
                    />
                </div>
                <button
                    onClick={onAdd}
                    className="shrink-0 flex items-center gap-1 px-4 py-2.5 rounded-xl bg-orange-500 text-white font-bold active:bg-orange-600"
                >
                    <Plus size={18} />
                    <span className="hidden sm:inline">{addLabel}</span>
                </button>
            </div>

            {filterOptions && (
                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                    <SlidersHorizontal size={16} className="text-gray-400 shrink-0 mt-2" />
                    <button
                        onClick={() => onFilterChange(null)}
                        className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap font-medium ${!filterValue ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                        All
                    </button>
                    {filterOptions.map(opt => (
                        <button
                            key={opt}
                            onClick={() => onFilterChange(opt)}
                            className={`px-3 py-1.5 rounded-full text-sm whitespace-nowrap font-medium ${filterValue === opt ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
