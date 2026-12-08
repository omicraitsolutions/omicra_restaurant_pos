import React, { useState } from 'react';
import { Upload, Trash2, Eye, EyeOff, Sparkles } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import TransliterateField from '../shared/TransliterateField';
import { fileToDataUrl } from '../../lib/files';
import { createMenuItem, updateMenuItem, deleteMenuItem, toggleMenuItemActive } from '../../lib/menuItems';

// Handles both "add new" (item === null) and "edit existing" in one drawer.
export default function MenuItemDrawer({ item, categories, onClose, onSaved, onDeleted }) {
    const isEdit = !!item;
    const [name, setName] = useState(item?.name || '');
    const [nameMr, setNameMr] = useState(item?.name_mr || '');
    const [category, setCategory] = useState(item?.category || categories[0] || '');
    const [categoryMr, setCategoryMr] = useState(item?.category_mr || '');
    const [price, setPrice] = useState(item?.price ?? '');
    const [imgUrl, setImgUrl] = useState(item?.img_url || '');
    const [saving, setSaving] = useState(false);

    const handleImage = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setImgUrl(await fileToDataUrl(file));
    };

    const submit = async () => {
        const priceVal = parseFloat(price);
        if (!name.trim() || !category.trim() || isNaN(priceVal) || priceVal < 0) {
            alert('Please fill in name, category and a valid price.');
            return;
        }
        setSaving(true);
        try {
            const payload = {
                name: name.trim(),
                name_mr: nameMr.trim() || null,
                category: category.trim(),
                category_mr: categoryMr.trim() || null,
                price: priceVal,
                img_url: imgUrl || null,
            };
            if (isEdit) {
                await updateMenuItem(item.id, payload);
            } else {
                await createMenuItem(payload);
            }
            onSaved();
        } catch (err) {
            console.error(err);
            alert('Failed to save menu item.');
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(`Delete "${item.name}" from the menu?`)) return;
        try {
            await deleteMenuItem(item.id);
            onDeleted();
        } catch (err) {
            console.error(err);
            alert('Failed to delete item.');
        }
    };

    const toggleActive = async () => {
        try {
            await toggleMenuItemActive(item.id, !item.is_active);
            onSaved();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <BottomDrawer title={isEdit ? 'Edit Menu Item' : 'Add Menu Item'} onClose={onClose}>
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    {imgUrl ? (
                        <img src={imgUrl} className="w-16 h-16 rounded-xl object-cover" alt="" />
                    ) : (
                        <div className="w-16 h-16 rounded-xl bg-orange-50" />
                    )}
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium cursor-pointer">
                        <Upload size={16} /> {imgUrl ? 'Change image' : 'Upload image'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                    </label>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Item Name *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
                </div>
                <div>
                    <label className="text-xs font-semibold text-gray-500">Name (Marathi)</label>
                    <TransliterateField value={nameMr} onChange={setNameMr} englishValue={name} placeholder="वस्तूचे नाव" />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Category *</label>
                    <input list="menu-categories" value={category} onChange={(e) => setCategory(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
                    <datalist id="menu-categories">
                        {categories.map(c => <option key={c} value={c} />)}
                    </datalist>
                </div>
                <div>
                    <label className="text-xs font-semibold text-gray-500">Category (Marathi)</label>
                    <TransliterateField value={categoryMr} onChange={setCategoryMr} englishValue={category} placeholder="विभाग" />
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Price (₹) *</label>
                    <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" />
                </div>

                <p className="text-xs text-gray-400 -mt-1">
                    Marathi fields are optional (falls back to English if blank). Type phonetically — e.g. "misal pav" —
                    and press space to accept a suggestion, tap a suggestion chip to pick a different one, tap{' '}
                    <Sparkles size={12} className="inline -mt-0.5" /> to auto-fill from the English name, or tap the
                    keyboard icon to turn suggestions off and type/paste Marathi directly.
                </p>

                <button onClick={submit} disabled={saving} className="w-full py-3 rounded-xl bg-orange-500 text-white font-bold disabled:opacity-50">
                    {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add to Menu'}
                </button>

                {isEdit && (
                    <div className="flex gap-2">
                        <button onClick={toggleActive} className="flex-1 py-2.5 rounded-xl bg-gray-100 text-gray-700 font-bold flex items-center justify-center gap-2">
                            {item.is_active ? <><EyeOff size={16} /> Hide from menu</> : <><Eye size={16} /> Unhide</>}
                        </button>
                        <button onClick={remove} className="flex-1 py-2.5 rounded-xl bg-red-50 text-red-600 font-bold flex items-center justify-center gap-2">
                            <Trash2 size={16} /> Delete
                        </button>
                    </div>
                )}
            </div>
        </BottomDrawer>
    );
}
