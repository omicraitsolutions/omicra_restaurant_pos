import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Users2, CheckCheck } from 'lucide-react';
import SearchFilterAdd from '../components/shared/SearchFilterAdd';
import PresentToggle from '../components/attendance/PresentToggle';
import StaffAvatar from '../components/attendance/StaffAvatar';
import StaffFormDrawer from '../components/attendance/StaffFormDrawer';
import StaffProfileDrawer from '../components/attendance/StaffProfileDrawer';
import { fetchStaff, fetchTodayAttendance, markAttendance, markAllPresent } from '../lib/staff';

export default function Attendance() {
    const navigate = useNavigate();
    const [staff, setStaff] = useState([]);
    const [attendanceMap, setAttendanceMap] = useState({});
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [showAdd, setShowAdd] = useState(false);
    const [profileStaff, setProfileStaff] = useState(null);
    const [editingStaff, setEditingStaff] = useState(null);

    const load = async () => {
        setLoading(true);
        const [s, a] = await Promise.all([fetchStaff(), fetchTodayAttendance()]);
        setStaff(s);
        setAttendanceMap(a);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const toggleAttendance = async (staffId, present) => {
        setAttendanceMap(m => ({ ...m, [staffId]: present })); // optimistic
        try {
            await markAttendance(staffId, present);
        } catch (err) {
            console.error(err);
            load(); // revert on failure
        }
    };

    const markAllPresentNow = async () => {
        if (staff.length === 0) return;
        const ids = staff.map(s => s.id);
        setAttendanceMap(m => {
            const next = { ...m };
            ids.forEach(id => { next[id] = true; });
            return next;
        });
        try {
            await markAllPresent(ids);
        } catch (err) {
            console.error(err);
            load();
        }
    };

    const filtered = useMemo(
        () => staff.filter(s => !search || s.name.toLowerCase().includes(search.toLowerCase())),
        [staff, search]
    );

    const presentCount = staff.filter(s => attendanceMap[s.id]).length;

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="sticky top-0 z-30 bg-orange-500 text-white px-4 py-3 flex items-center gap-3 shadow-lg">
                <button onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
                <h1 className="text-lg font-bold flex items-center gap-2"><Users2 size={20} /> Attendance</h1>
                <span className="ml-auto text-sm bg-orange-600 px-2.5 py-1 rounded-full font-semibold">
                    {presentCount}/{staff.length} present today
                </span>
            </header>

            <SearchFilterAdd
                search={search}
                onSearchChange={setSearch}
                placeholder="Search staff..."
                onAdd={() => setShowAdd(true)}
                addLabel="Add Staff"
            />

            {staff.length > 0 && (
                <div className="px-3 pt-3">
                    <button
                        onClick={markAllPresentNow}
                        className="w-full max-w-2xl mx-auto flex items-center justify-center gap-2 py-2.5 rounded-xl bg-green-50 text-green-700 font-bold border border-green-200 active:bg-green-100"
                    >
                        <CheckCheck size={18} /> Mark all present
                    </button>
                </div>
            )}

            <div className="flex-1 overflow-y-auto p-3 space-y-2 max-w-2xl w-full mx-auto">
                {loading ? (
                    <p className="text-center text-gray-400 py-10">Loading...</p>
                ) : filtered.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No staff found.</p>
                ) : (
                    filtered.map(s => {
                        const present = attendanceMap[s.id];
                        return (
                            <div key={s.id} className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-3">
                                <button onClick={() => setProfileStaff(s)} className="flex items-center gap-3 flex-1 text-left min-w-0">
                                    <StaffAvatar staff={s} />
                                    <div className="min-w-0">
                                        <p className="font-bold text-gray-800 truncate">{s.name}</p>
                                        <p className="text-sm text-gray-500 truncate">{s.role || 'No role set'}</p>
                                    </div>
                                </button>
                                <PresentToggle present={present} onChange={(val) => toggleAttendance(s.id, val)} size="sm" />
                            </div>
                        );
                    })
                )}
            </div>

            {showAdd && (
                <StaffFormDrawer
                    staff={null}
                    onClose={() => setShowAdd(false)}
                    onSaved={() => { setShowAdd(false); load(); }}
                    onDeleted={() => { setShowAdd(false); load(); }}
                />
            )}

            {profileStaff && (
                <StaffProfileDrawer
                    staff={profileStaff}
                    onClose={() => setProfileStaff(null)}
                    onEdit={(s) => { setProfileStaff(null); setEditingStaff(s); }}
                />
            )}

            {editingStaff && (
                <StaffFormDrawer
                    staff={editingStaff}
                    onClose={() => setEditingStaff(null)}
                    onSaved={() => { setEditingStaff(null); load(); }}
                    onDeleted={() => { setEditingStaff(null); load(); }}
                />
            )}
        </div>
    );
}
