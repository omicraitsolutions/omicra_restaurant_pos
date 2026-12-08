import React from 'react';
import { X, Settings } from 'lucide-react';

// Shared bottom-sheet (mobile) / centered-modal (desktop) drawer used by
// every CRUD screen (Inventory, Attendance, Update Menu). `onSettings` is
// optional — pass it to show the top-right settings icon used to jump into
// a record's edit/delete/history view from an action drawer.
export default function BottomDrawer({ title, onClose, onSettings, children, maxWidth = 'md:w-[28rem]' }) {
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-end md:items-center justify-center">
            <div className={`bg-white w-full ${maxWidth} rounded-t-2xl md:rounded-2xl max-h-[92vh] flex flex-col`}>
                <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white rounded-t-2xl">
                    <h2 className="text-lg font-bold text-gray-800">{title}</h2>
                    <div className="flex items-center gap-1">
                        {onSettings && (
                            <button onClick={onSettings} className="p-2 rounded-full hover:bg-gray-100" title="Settings">
                                <Settings size={20} />
                            </button>
                        )}
                        <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                            <X size={22} />
                        </button>
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-4">{children}</div>
            </div>
        </div>
    );
}
