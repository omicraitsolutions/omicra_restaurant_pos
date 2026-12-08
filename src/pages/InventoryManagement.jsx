import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Boxes } from 'lucide-react';
import SearchFilterAdd from '../components/shared/SearchFilterAdd';
import ProductCard from '../components/inventory/ProductCard';
import AddProductDrawer from '../components/inventory/AddProductDrawer';
import StockAdjustDrawer from '../components/inventory/StockAdjustDrawer';
import ProductSettingsDrawer from '../components/inventory/ProductSettingsDrawer';
import StockHistoryDrawer from '../components/inventory/StockHistoryDrawer';
import { fetchProducts } from '../lib/inventory';
import { fetchMenuItems } from '../lib/menuItems';

export default function InventoryManagement() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [menuItems, setMenuItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(null);

    const [showAdd, setShowAdd] = useState(false);
    const [adjustState, setAdjustState] = useState(null); // { product, mode }
    const [settingsProduct, setSettingsProduct] = useState(null);
    const [historyProduct, setHistoryProduct] = useState(null);

    const load = async () => {
        setLoading(true);
        const [p, mi] = await Promise.all([fetchProducts(), fetchMenuItems({ includeInactive: true })]);
        setProducts(p);
        setMenuItems(mi);
        setLoading(false);
    };

    useEffect(() => { load(); }, []);

    const categories = useMemo(
        () => [...new Set(products.map(p => p.category).filter(Boolean))],
        [products]
    );

    const filtered = useMemo(() => {
        return products.filter(p => {
            if (category && p.category !== category) return false;
            if (search && !p.name.toLowerCase().includes(search.toLowerCase())) return false;
            return true;
        });
    }, [products, search, category]);

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            <header className="sticky top-0 z-30 bg-orange-500 text-white px-4 py-3 flex items-center gap-3 shadow-lg">
                <button onClick={() => navigate(-1)}><ArrowLeft size={22} /></button>
                <h1 className="text-lg font-bold flex items-center gap-2"><Boxes size={20} /> Inventory Management</h1>
            </header>

            <SearchFilterAdd
                search={search}
                onSearchChange={setSearch}
                placeholder="Search products..."
                filterOptions={categories}
                filterValue={category}
                onFilterChange={setCategory}
                onAdd={() => setShowAdd(true)}
                addLabel="Add Product"
            />

            <div className="flex-1 overflow-y-auto p-3 space-y-2 max-w-2xl w-full mx-auto">
                {loading ? (
                    <p className="text-center text-gray-400 py-10">Loading...</p>
                ) : filtered.length === 0 ? (
                    <p className="text-center text-gray-400 py-10">No products found.</p>
                ) : (
                    filtered.map(product => (
                        <ProductCard
                            key={product.id}
                            product={product}
                            onOpenSettings={setSettingsProduct}
                            onAdjust={(p, mode) => setAdjustState({ product: p, mode })}
                        />
                    ))
                )}
            </div>

            {showAdd && (
                <AddProductDrawer
                    menuItems={menuItems}
                    onClose={() => setShowAdd(false)}
                    onCreated={() => { setShowAdd(false); load(); }}
                />
            )}

            {adjustState && (
                <StockAdjustDrawer
                    product={adjustState.product}
                    mode={adjustState.mode}
                    onClose={() => setAdjustState(null)}
                    onSettings={(p) => { setAdjustState(null); setSettingsProduct(p); }}
                    onDone={() => { setAdjustState(null); load(); }}
                />
            )}

            {settingsProduct && (
                <ProductSettingsDrawer
                    product={settingsProduct}
                    menuItems={menuItems}
                    onClose={() => setSettingsProduct(null)}
                    onSaved={() => { setSettingsProduct(null); load(); }}
                    onDeleted={() => { setSettingsProduct(null); load(); }}
                    onViewHistory={(p) => { setSettingsProduct(null); setHistoryProduct(p); }}
                />
            )}

            {historyProduct && (
                <StockHistoryDrawer product={historyProduct} onClose={() => setHistoryProduct(null)} />
            )}
        </div>
    );
}
