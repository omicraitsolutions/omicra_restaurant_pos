import React, { useState, useEffect, useMemo } from 'react';
import { CalendarCheck, TrendingUp } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import StaffAvatar from './StaffAvatar';
import { fetchAttendanceForStaff } from '../../lib/staff';

const RANGES = [
    { id: 7, label: '7 days' },
    { id: 30, label: '30 days' },
    { id: 90, label: '90 days' },
];

// Per-staff performance view: attendance rate + recent history. This is
// what opens when you tap a staff member (not straight into edit) —
// "Edit" is reached from the settings icon in the header.
export default function StaffProfileDrawer({ staff, onClose, onEdit }) {
    const [range, setRange] = useState(30);
    const [history, setHistory] = useState(null);

    useEffect(() => {
        setHistory(null);
        fetchAttendanceForStaff(staff.id, range).then(setHistory);
    }, [staff.id, range]);

    const stats = useMemo(() => {
        if (!history) return null;
        const total = history.length;
        const present = history.filter(h => h.present).length;
        return {
            total,
            present,
            absent: total - present,
            rate: total > 0 ? Math.round((present / total) * 100) : 0,
        };
    }, [history]);

    return (
        <BottomDrawer title="Staff Performance" onClose={onClose} onSettings={() => onEdit(staff)}>
            <div className="flex items-center gap-3 mb-5">
                <StaffAvatar staff={staff} size={56} />
                <div>
                    <p className="font-bold text-gray-800 text-lg">{staff.name}</p>
                    <p className="text-sm text-gray-500">{staff.role || 'No role set'}</p>
                </div>
            </div>

            <div className="flex gap-2 mb-4">
                {RANGES.map(r => (
                    <button
                        key={r.id}
                        onClick={() => setRange(r.id)}
                        className={`px-3 py-1.5 rounded-full text-sm font-semibold ${range === r.id ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                        {r.label}
                    </button>
                ))}
            </div>

            {!stats ? (
                <p className="text-center text-gray-400 py-8">Loading...</p>
            ) : (
                <>
                    <div className="grid grid-cols-3 gap-2 mb-5">
                        <div className="bg-gray-50 rounded-xl p-3 text-center">
                            <p className="text-2xl font-bold text-gray-800 flex items-center justify-center gap-1">
                                <TrendingUp size={18} className="text-orange-500" /> {stats.rate}%
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">Attendance</p>
                        </div>
                        <div className="bg-green-50 rounded-xl p-3 text-center">
                            <p className="text-2xl font-bold text-green-600">{stats.present}</p>
                            <p className="text-xs text-gray-500 mt-0.5">Present</p>
                        </div>
                        <div className="bg-red-50 rounded-xl p-3 text-center">
                            <p className="text-2xl font-bold text-red-600">{stats.absent}</p>
                            <p className="text-xs text-gray-500 mt-0.5">Absent</p>
                        </div>
                    </div>

                    <p className="text-xs font-semibold text-gray-500 mb-2 flex items-center gap-1">
                        <CalendarCheck size={14} /> Recent history
                    </p>
                    {history.length === 0 ? (
                        <p className="text-sm text-gray-400">No attendance marked in this range yet.</p>
                    ) : (
                        <div className="space-y-1.5">
                            {history.map(row => (
                                <div key={row.id} className="flex items-center justify-between border-b py-2 last:border-0">
                                    <span className="text-sm text-gray-700">
                                        {new Date(row.date).toLocaleDateString([], { weekday: 'short', day: '2-digit', month: 'short' })}
                                    </span>
                                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${row.present ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'}`}>
                                        {row.present ? 'Present' : 'Absent'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}
        </BottomDrawer>
    );
}
