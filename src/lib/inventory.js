import { supabase } from '../config/supabase';

/* ---------------- Products ---------------- */

export async function fetchProducts() {
    const { data, error } = await supabase.from('products').select('*').order('name');
    if (error) throw error;
    return data || [];
}

export async function createProduct(product) {
    const { data, error } = await supabase
        .from('products')
        .insert({
            name: product.name,
            img_url: product.img_url || null,
            category: product.category || null,
            unit: product.unit,
            current_stock: product.current_stock || 0,
            min_stock: product.min_stock || 0,
        })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function updateProduct(id, patch) {
    const { data, error } = await supabase
        .from('products')
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function deleteProduct(id) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (error) throw error;
}

/* ---------------- Stock movements ---------------- */

// Applies a stock change (`type: 'add'`, or `'reduce'`/'auto_deduct') and logs
// it in ONE database call (adjust_stock), using the stock currently in the
// database rather than the copy on screen, so two people adjusting at once
// can't overwrite each other. `qty` is always positive, in the product's unit.
// Stock never goes below 0. Returns the new stock.
export async function applyStockMovement(product, qty, type, note = null) {
    const { data, error } = await supabase.rpc('adjust_stock', {
        p_product_id: product.id, p_qty: qty, p_type: type, p_note: note,
    });
    if (error) throw error;
    return Number(data);
}

export async function fetchStockHistory(productId, limit = 50) {
    const { data, error } = await supabase
        .from('stock_movements')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false })
        .limit(limit);
    if (error) throw error;
    return data || [];
}

/* ---------------- Product <-> Menu item mapping ---------------- */

export async function fetchMappingsForProduct(productId) {
    const { data, error } = await supabase
        .from('product_menu_map')
        .select('*, menu_items(name)')
        .eq('product_id', productId);
    if (error) throw error;
    return data || [];
}

export async function fetchAllMappings() {
    const { data, error } = await supabase
        .from('product_menu_map')
        .select('*, products(name, unit)');
    if (error) throw error;
    return data || [];
}

export async function upsertMapping({ id, product_id, menu_item_id, qty_per_order }) {
    const { data, error } = await supabase
        .from('product_menu_map')
        .upsert({ id, product_id, menu_item_id, qty_per_order }, { onConflict: 'product_id,menu_item_id' })
        .select()
        .single();
    if (error) throw error;
    return data;
}

export async function deleteMapping(id) {
    const { error } = await supabase.from('product_menu_map').delete().eq('id', id);
    if (error) throw error;
}

/* ---------------- Auto-deduction on bill completion ---------------- */

// Recipe stock is deducted INSIDE the database by pay_bill() (see
// supabase/schema.sql), in the same transaction that saves the paid bill —
// so a paid bill and its stock deduction can never get out of step.
