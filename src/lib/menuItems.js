// Menu items now live in Supabase (`menu_items` table) instead of a static
// file + per-branch overrides — this is the single source of truth for
// name / category / price / image / active state, and it's what the
// Update Menu page does full CRUD against.
import { supabase } from '../config/supabase';

export async function fetchMenuItems({ includeInactive = false } = {}) {
    let query = supabase.from('menu_items').select('*').order('sort_order', { ascending: true });
    if (!includeInactive) query = query.eq('is_active', true);
    const { data, error } = await query;
    if (error) throw error;
    return data || [];
}

export async function createMenuItem(item) {
    const { data, error } = await supabase
        .from('menu_items')
        .insert({
            name: item.name,
            name_mr: item.name_mr || null,
            category: item.category,
            category_mr: item.category_mr || null,
            price: item.price,
            img_url: item.img_url || null,
            is_active: true,
        })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function updateMenuItem(id, patch) {
    const { data, error } = await supabase
        .from('menu_items')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function deleteMenuItem(id) {
    const { error } = await supabase.from('menu_items').delete().eq('id', id);
    if (error) throw error;
}

export async function toggleMenuItemActive(id, isActive) {
    return updateMenuItem(id, { is_active: isActive });
}

// "Fav" tab: how often each item has actually been ordered recently.
export async function fetchItemFrequency(days = 30) {
    try {
        const since = new Date();
        since.setDate(since.getDate() - days);

        const { data, error } = await supabase
            .from('completed_bills')
            .select('items')
            .gte('completed_at', since.toISOString());

        if (error) throw error;

        const counts = {};
        (data || []).forEach(row => {
            (row.items || []).forEach(item => {
                counts[item.name] = (counts[item.name] || 0) + (item.qty || 1);
            });
        });
        return counts;
    } catch (err) {
        console.error('Error fetching item frequency:', err);
        return {};
    }
}

