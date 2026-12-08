import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ClipboardList, UtensilsCrossed } from 'lucide-react';
import SearchFilterAdd from '../components/shared/SearchFilterAdd';
import MenuItemDrawer from '../components/menu/MenuItemDrawer';
import { fetchMenuItems } from '../lib/menuItems';

export default function MenuManager() {
    const navigate = useNavigate();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(null);
    const [showAdd, setShowAdd] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const load = async () => {
        setLoading(true);
        const data = await fetchMenuItems({ includeInactive: true });
        setItems(data);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const categories = useMemo(() => [...new Set(items.map(i => i.category))], [items]);

    const filtered = useMemo(() => {
        return items.filter(i => {
            if (category && i.category !== category) return false;
            if (search && !i.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [items, search, category]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="sticky top-0 z-30 bg-orange-500 text-white px-4 py-3 flex items-center gap-3 shadow-lg">
                <button onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
                <h1 className="text-lg font-bold flex items-center gap-2"><ClipboardList size={20} /> Update Menu</h1>
            </header>

            <SearchFilterAdd
                search={search}
                onSearchChange={setSearch}
                placeholder="Search menu items..."
                filterOptions={categories}
                filterValue={category}
                onFilterChange={setCategory}
                onAdd={() => setShowAdd(true)}
                addLabel="Add Item"
            />

            <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 sm:grid-cols-3 gap-2 max-w-3xl w-full mx-auto content-start">
                {loading ? (
                    <p className="col-span-full text-center text-gray-400 py-10">Loading...</p>
                ) : filtered.length === 0 ? (
                    <p className="col-span-full text-center text-gray-400 py-10">No menu items found.</p>
                ) : (
                    filtered.map(item => (
                        <button
                            key={item.id}
                            onClick={() => setEditingItem(item)}
                            className={`bg-white border rounded-xl overflow-hidden text-left ${item.is_active ? 'border-gray-200' : 'border-gray-200 opacity-50'}`}
                        >
                            {item.img_url ? (
                                <img src={item.img_url} className="w-full h-20 object-cover" alt="" />
                            ) : (
                                <div className="w-full h-20 bg-orange-50 flex items-center justify-center text-orange-300">
                                    <UtensilsCrossed size={22} />
                                </div>
                            )}
                            <div className="p-2">
                                <p className="font-bold text-xs line-clamp-2">{item.name}</p>
                                <div className="flex justify-between items-center mt-1">
                                    <span className="text-orange-600 font-bold text-sm">₹{item.price}</span>
                                    {!item.is_active && <span className="text-[10px] bg-gray-200 text-gray-600 px-1.5 py-0.5 rounded-full">Hidden</span>}
                                </div>
                            </div>
                        </button>
                    ))
                )}
            </div>

            {showAdd && (
                <MenuItemDrawer
                    item={null}
                    categories={categories}
                    onClose={() => setShowAdd(false)}
                    onSaved={() => { setShowAdd(false); load(); }}
                    onDeleted={() => { setShowAdd(false); load(); }}
                />
            )}

            {editingItem && (
                <MenuItemDrawer
                    item={editingItem}
                    categories={categories}
                    onClose={() => setEditingItem(null)}
                    onSaved={() => { setEditingItem(null); load(); }}
                    onDeleted={() => { setEditingItem(null); load(); }}
                />
            )}
        </div>
    );
}
