import React, { useState, useEffect } from 'react';
import { Users2, UserCheck, UserX } from 'lucide-react';
import { fetchStaff, fetchAttendanceRange } from '../../lib/staff';
import { format, subDays } from 'date-fns';

export default function AttendanceTab({ dateRange }) {
    const [staff, setStaff] = useState(null);
    const [rows, setRows] = useState([]);

    useEffect(() => {
        const days = dateRange === 'last30days' ? 30 : dateRange === 'last7days' ? 7 : 1;
        const start = format(subDays(new Date(), days - 1), 'yyyy-MM-dd');
        const end = format(new Date(), 'yyyy-MM-dd');

        fetchStaff().then(setStaff);
        fetchAttendanceRange(start, end).then(setRows);
    }, [dateRange]);

    if (staff === null) {
        return <p className="text-center text-gray-400 py-10">Loading attendance...</p>;
    }

    const presentToday = rows.filter(r => r.date === format(new Date(), 'yyyy-MM-dd') && r.present).length;
    const totalMarks = rows.length;
    const presentMarks = rows.filter(r => r.present).length;
    const attendanceRate = totalMarks > 0 ? Math.round((presentMarks / totalMarks) * 100) : 0;

    // Per-staff summary within the range
    const byStaff = {};
    rows.forEach(r => {
        const id = r.staff_id;
        if (!byStaff[id]) byStaff[id] = { name: r.staff?.name || 'Staff', role: r.staff?.role, present: 0, total: 0 };
        byStaff[id].total += 1;
        if (r.present) byStaff[id].present += 1;
    });

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gray-100 text-gray-700 flex items-center justify-center"><Users2 size={20} /></div>
                    <div><p className="text-2xl font-bold text-gray-800">{staff.length}</p><p className="text-xs text-gray-500">Total Staff</p></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-green-50 text-green-700 flex items-center justify-center"><UserCheck size={20} /></div>
                    <div><p className="text-2xl font-bold text-gray-800">{presentToday}</p><p className="text-xs text-gray-500">Present Today</p></div>
                </div>
                <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-orange-50 text-orange-700 flex items-center justify-center"><UserX size={20} /></div>
                    <div><p className="text-2xl font-bold text-gray-800">{attendanceRate}%</p><p className="text-xs text-gray-500">Attendance Rate (range)</p></div>
                </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">Attendance by staff (selected range)</h3>
                {Object.keys(byStaff).length === 0 ? (
                    <p className="text-sm text-gray-400">No attendance marked in this range yet.</p>
                ) : (
                    <div className="space-y-2">
                        {Object.values(byStaff).map((s, i) => {
                            const pct = s.total > 0 ? Math.round((s.present / s.total) * 100) : 0;
                            return (
                                <div key={i} className="flex items-center justify-between border-b py-2 last:border-0">
                                    <div>
                                        <p className="font-medium text-gray-700">{s.name}</p>
                                        <p className="text-xs text-gray-400">{s.role || '—'}</p>
                                    </div>
                                    <span className="text-sm font-bold text-orange-600">{pct}% ({s.present}/{s.total})</span>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
