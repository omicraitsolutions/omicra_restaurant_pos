import React, { useState } from 'react';
import { Upload, Plus, X } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import { UNIT_OPTIONS } from '../../lib/units';
import { fileToDataUrl } from '../../lib/files';
import { createProduct, upsertMapping } from '../../lib/inventory';

export default function AddProductDrawer({ menuItems, onClose, onCreated }) {
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');
    const [unit, setUnit] = useState('kg');
    const [minStock, setMinStock] = useState('');
    const [initialStock, setInitialStock] = useState('');
    const [imgUrl, setImgUrl] = useState('');
    const [mappings, setMappings] = useState([]); // { menu_item_id, qty_per_order }
    const [saving, setSaving] = useState(false);

    const handleImage = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImgUrl(await fileToDataUrl(file));
    };

    const addMappingRow = () => setMappings(m => [...m, { menu_item_id: '', qty_per_order: '' }]);
    const updateMappingRow = (idx, field, value) =>
        setMappings(m => m.map((row, i) => i === idx ? { ...row, [field]: value } : row));
    const removeMappingRow = (idx) => setMappings(m => m.filter((_, i) => i !== idx));

    const submit = async () => {
        if (!name.trim() || !unit) {
            alert('Please fill in product name and unit.');
            return;
        }
        setSaving(true);
        try {
            const product = await createProduct({
                name: name.trim(),
                category: category.trim() || null,
                unit,
                min_stock: parseFloat(minStock) || 0,
                current_stock: parseFloat(initialStock) || 0,
                img_url: imgUrl || null,
            });

            for (const row of mappings) {
                const qty = parseFloat(row.qty_per_order);
                if (row.menu_item_id && !isNaN(qty) && qty > 0) {
                    await upsertMapping({ product_id: product.id, menu_item_id: row.menu_item_id, qty_per_order: qty });
                }
            }

            onCreated();
        } catch (err) {
            console.error(err);
            alert('Failed to add product.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <BottomDrawer title="Add Product" onClose={onClose} maxWidth="md:w-[32rem]">
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    {imgUrl ? (
                        <img src={imgUrl} className="w-16 h-16 rounded-xl object-cover" alt="" />
                    ) : (
                        <div className="w-16 h-16 rounded-xl bg-orange-50" />
                    )}
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium cursor-pointer">
                        <Upload size={16} /> Upload image
                        <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                    </label>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Product Name *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" placeholder="e.g. Pav" />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Category</label>
                    <input value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" placeholder="e.g. Bakery" />
                </div>

                <div className="grid grid-cols-2 gap-3">
                    <div>
                        <label className="text-xs font-semibold text-gray-500">Unit *</label>
                        <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1">
                            {UNIT_OPTIONS.map(u => <option key={u.id} value={u.id}>{u.label}</option>)}
                        </select>
                    </div>
                    <div>
                        <label className="text-xs font-semibold text-gray-500">Min Stock (alert)</label>
                        <input type="number" value={minStock} onChange={(e) => setMinStock(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
                    </div>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Starting stock (optional)</label>
                    <input type="number" value={initialStock} onChange={(e) => setInitialStock(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
                </div>

                <div className="pt-2 border-t">
                    <p className="font-bold text-gray-800 mb-1">Map to menu items (optional)</p>
                    <p className="text-xs text-gray-400 mb-3">How much of this product is used per order of a dish, e.g. 2 pavs per Misal Pav.</p>

                    <div className="space-y-2 mb-2">
                        {mappings.map((row, idx) => (
                            <div key={idx} className="flex gap-2">
                                <select value={row.menu_item_id} onChange={(e) => updateMappingRow(idx, 'menu_item_id', e.target.value)} className="flex-1 border rounded-lg px-2 py-2 text-sm">
                                    <option value="">Select menu item...</option>
                                    {menuItems.map(mi => <option key={mi.id} value={mi.id}>{mi.name}</option>)}
                                </select>
                                <input
                                    type="number"
                                    placeholder={`Qty (${unit})`}
                                    value={row.qty_per_order}
                                    onChange={(e) => updateMappingRow(idx, 'qty_per_order', e.target.value)}
                                    className="w-28 border rounded-lg px-2 py-2 text-sm"
                                />
                                <button onClick={() => removeMappingRow(idx)} className="px-2 text-red-500"><X size={18} /></button>
                            </div>
                        ))}
                    </div>
                    <button onClick={addMappingRow} className="text-sm text-orange-600 font-semibold flex items-center gap-1">
                        <Plus size={14} /> Add mapping
                    </button>
                </div>

                <button onClick={submit} disabled={saving} className="w-full py-3 rounded-xl bg-orange-500 text-white font-bold disabled:opacity-50">
                    {saving ? 'Saving...' : 'Add Product'}
                </button>
            </div>
        </BottomDrawer>
    );
}
