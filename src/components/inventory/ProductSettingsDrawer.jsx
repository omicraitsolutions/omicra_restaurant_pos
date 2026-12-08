import React, { useState, useEffect } from 'react';
import { Trash2, History, Upload, X, Plus } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import { UNIT_OPTIONS } from '../../lib/units';
import { fileToDataUrl } from '../../lib/files';
import {
    updateProduct, deleteProduct,
    fetchMappingsForProduct, upsertMapping, deleteMapping,
} from '../../lib/inventory';

export default function ProductSettingsDrawer({ product, menuItems, onClose, onSaved, onDeleted, onViewHistory }) {
    const [form, setForm] = useState({
        name: product.name,
        category: product.category || '',
        unit: product.unit,
        min_stock: product.min_stock,
        img_url: product.img_url || '',
    });
    const [saving, setSaving] = useState(false);
    const [mappings, setMappings] = useState([]);
    const [newMenuItemId, setNewMenuItemId] = useState('');
    const [newQty, setNewQty] = useState('');

    const loadMappings = () => fetchMappingsForProduct(product.id).then(setMappings);
    useEffect(() => { loadMappings(); }, [product.id]);

    const handleImage = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const dataUrl = await fileToDataUrl(file);
        setForm(f => ({ ...f, img_url: dataUrl }));
    };

    const save = async () => {
        setSaving(true);
        try {
            await updateProduct(product.id, {
                name: form.name.trim(),
                category: form.category.trim() || null,
                unit: form.unit,
                min_stock: parseFloat(form.min_stock) || 0,
                img_url: form.img_url || null,
            });
            onSaved();
        } catch (err) {
            console.error(err);
            alert('Failed to save product.');
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(`Delete "${product.name}" from inventory? This cannot be undone.`)) return;
        try {
            await deleteProduct(product.id);
            onDeleted();
        } catch (err) {
            console.error(err);
            alert('Failed to delete product.');
        }
    };

    const addMapping = async () => {
        const qty = parseFloat(newQty);
        if (!newMenuItemId || isNaN(qty) || qty <= 0) return;
        try {
            await upsertMapping({ product_id: product.id, menu_item_id: newMenuItemId, qty_per_order: qty });
            setNewMenuItemId('');
            setNewQty('');
            loadMappings();
        } catch (err) {
            console.error(err);
            alert('Failed to add mapping.');
        }
    };

    const removeMapping = async (id) => {
        try {
            await deleteMapping(id);
            loadMappings();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <BottomDrawer title="Product Settings" onClose={onClose} maxWidth="md:w-[32rem]">
            <div className="space-y-4">
                {/* Image */}
                <div className="flex items-center gap-3">
                    {form.img_url ? (
                        <img src={form.img_url} className="w-16 h-16 rounded-xl object-cover" alt="" />
                    ) : (
                        <div className="w-16 h-16 rounded-xl bg-orange-50" />
                    )}
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium cursor-pointer">
                        <Upload size={16} /> Change image
                        <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                    </label>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Product Name</label>
                    <input value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))} className="w-full border rounded-lg px-3 py-2 mt-1" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-semibold text-gray-500">Category</label>
                        <input value={form.category} onChange={(e) => setForm(f => ({ ...f, category: e.target.value }))} className="w-full border rounded-lg px-3 py-2 mt-1" />
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500">Unit</label>
                        <select value={form.unit} onChange={(e) => setForm(f => ({ ...f, unit: e.target.value }))} className="w-full border rounded-lg px-3 py-2 mt-1">
                            {UNIT_OPTIONS.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                        </select>
                    </div>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Minimum stock (low-stock alert)</label>
                    <input type="number" value={form.min_stock} onChange={(e) => setForm(f => ({ ...f, min_stock: e.target.value }))} className="w-full border rounded-lg px-3 py-2 mt-1" />
                </div>

                <div className="flex gap-2">
                    <button onClick={save} disabled={saving} className="flex-1 py-2.5 rounded-xl bg-orange-500 text-white font-bold disabled:opacity-50">
                        {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button onClick={() => onViewHistory(product)} className="px-4 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold flex items-center gap-1">
                        <History size={16} /> History
                    </button>
                </div>

                {/* Menu item mapping */}
                <div className="pt-3 border-t">
                    <p className="font-bold text-gray-800 mb-1">Used in menu items</p>
                    <p className="text-xs text-gray-400 mb-3">
                        e.g. "Pav" mapped to "Misal Pav" with qty 2 means 2 {form.unit} are deducted from stock every time a Misal Pav is ordered.
                    </p>

                    <div className="space-y-2 mb-3">
                        {mappings.map(m => (
                            <div key={m.id} className="flex items-center justify-between bg-gray-50 border rounded-lg px-3 py-2">
                                <span className="text-sm font-medium text-gray-700">
                                    {m.menu_items?.name || 'Menu item'} — {m.qty_per_order} {form.unit}
                                </span>
                                <button onClick={() => removeMapping(m.id)} className="text-red-500">
                                    <X size={16} />
                                </button>
                            </div>
                        ))}
                        {mappings.length === 0 && <p className="text-sm text-gray-400">Not mapped to any menu item yet.</p>}
                    </div>

                    <div className="flex gap-2">
                        <select value={newMenuItemId} onChange={(e) => setNewMenuItemId(e.target.value)} className="flex-1 border rounded-lg px-2 py-2 text-sm">
                            <option value="">Select menu item...</option>
                            {menuItems.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                        </select>
                        <input
                            type="number"
                            placeholder={`Qty (${form.unit})`}
                            value={newQty}
                            onChange={(e) => setNewQty(e.target.value)}
                            className="w-28 border rounded-lg px-2 py-2 text-sm"
                        />
                        <button onClick={addMapping} className="px-3 rounded-lg bg-gray-800 text-white">
                            <Plus size={16} />
                        </button>
                    </div>
                </div>

                <button onClick={remove} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold flex items-center justify-center gap-2">
                    <Trash2 size={16} /> Delete Product
                </button>
            </div>
        </BottomDrawer>
    );
}
