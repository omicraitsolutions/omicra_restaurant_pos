import { supabase } from '../config/supabase';

const todayStr = () => new Date().toISOString().split('T')[0];

export async function fetchStaff() {
    const { data, error } = await supabase.from('staff').select('*').eq('is_active', true).order('name');
    if (error) throw error;
    return data || [];
}

export async function createStaff(staff) {
    const { data, error } = await supabase
        .from('staff')
        .insert({ name: staff.name, role: staff.role || null, avatar_url: staff.avatar_url || null })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function updateStaff(id, patch) {
    const { data, error } = await supabase
        .from('staff')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    return data;
}

// Soft-delete so historical attendance rows stay meaningful.
export async function deleteStaff(id) {
    const { error } = await supabase.from('staff').update({ is_active: false }).eq('id', id);
    if (error) throw error;
}

// Today's attendance map: { [staff_id]: true|false }
export async function fetchTodayAttendance(date = todayStr()) {
    const { data, error } = await supabase.from('attendance').select('*').eq('date', date);
    if (error) throw error;
    const map = {};
    (data || []).forEach(row => { map[row.staff_id] = row.present; });
    return map;
}

export async function markAttendance(staffId, present, date = todayStr()) {
    const { data, error } = await supabase
        .from('attendance')
        .upsert({ staff_id: staffId, date, present }, { onConflict: 'staff_id,date' })
        .select()
        .single();
    if (error) throw error;
    return data;
}

// Bulk-mark every given staff id present for one date — powers "Mark all present".
export async function markAllPresent(staffIds, date = todayStr()) {
    const rows = staffIds.map(staff_id => ({ staff_id, date, present: true }));
    const { error } = await supabase.from('attendance').upsert(rows, { onConflict: 'staff_id,date' });
    if (error) throw error;
}

export async function fetchAttendanceRange(startDate, endDate) {
    const { data, error } = await supabase
        .from('attendance')
        .select('*, staff(name, role)')
        .gte('date', startDate)
        .lte('date', endDate)
        .order('date', { ascending: false });
    if (error) throw error;
    return data || [];
}

// One staff member's attendance history, most recent first — powers the
// per-staff performance/profile view.
export async function fetchAttendanceForStaff(staffId, days = 30) {
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    const startDate = start.toISOString().split('T')[0];

    const { data, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('staff_id', staffId)
        .gte('date', startDate)
        .order('date', { ascending: false });
    if (error) throw error;
    return data || [];
}
