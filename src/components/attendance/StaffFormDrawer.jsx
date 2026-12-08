import React, { useState } from 'react';
import { Upload, Trash2 } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import StaffAvatar from './StaffAvatar';
import { fileToDataUrl } from '../../lib/files';
import { createStaff, updateStaff, deleteStaff } from '../../lib/staff';

// Handles both "add new" (staff === null) and "edit existing" in one drawer.
export default function StaffFormDrawer({ staff, onClose, onSaved, onDeleted }) {
    const isEdit = !!staff;
    const [name, setName] = useState(staff?.name || '');
    const [role, setRole] = useState(staff?.role || '');
    const [avatarUrl, setAvatarUrl] = useState(staff?.avatar_url || '');
    const [saving, setSaving] = useState(false);

    const handleImage = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        setAvatarUrl(await fileToDataUrl(file));
    };

    const submit = async () => {
        if (!name.trim()) { alert('Please enter a name.'); return; }
        setSaving(true);
        try {
            const payload = { name: name.trim(), role: role.trim() || null, avatar_url: avatarUrl || null };
            if (isEdit) await updateStaff(staff.id, payload);
            else await createStaff(payload);
            onSaved();
        } catch (err) {
            console.error(err);
            alert('Failed to save staff member.');
        } finally {
            setSaving(false);
        }
    };

    const remove = async () => {
        if (!window.confirm(`Remove ${staff.name} from staff list? Their past attendance history is kept.`)) return;
        try {
            await deleteStaff(staff.id);
            onDeleted();
        } catch (err) {
            console.error(err);
            alert('Failed to delete.');
        }
    };

    return (
        <BottomDrawer title={isEdit ? 'Edit Staff' : 'Add Staff'} onClose={onClose}>
            <div className="space-y-4">
                <div className="flex items-center gap-3">
                    <StaffAvatar staff={{ name: name || '?', avatar_url: avatarUrl }} size={64} />
                    <label className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 text-gray-700 font-medium cursor-pointer">
                        <Upload size={16} /> {avatarUrl ? 'Change photo' : 'Upload photo (optional)'}
                        <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
                    </label>
                </div>

                <div>
                    <label className="text-xs font-semibold text-gray-500">Name *</label>
                    <input value={name} onChange={(e) => setName(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" placeholder="Staff name" />
                </div>
                <div>
                    <label className="text-xs font-semibold text-gray-500">Role</label>
                    <input value={role} onChange={(e) => setRole(e.target.value)} className="w-full border rounded-lg px-3 py-2 mt-1" placeholder="e.g. Waiter, Cook, Cashier" />
                </div>

                <button onClick={submit} disabled={saving} className="w-full py-3 rounded-xl bg-orange-500 text-white font-bold disabled:opacity-50">
                    {saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Staff'}
                </button>

                {isEdit && (
                    <button onClick={remove} className="w-full py-2.5 rounded-xl bg-red-50 text-red-600 font-bold flex items-center justify-center gap-2">
                        <Trash2 size={16} /> Remove Staff
                    </button>
                )}
            </div>
        </BottomDrawer>
    );
}
