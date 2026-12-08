import React, { useState, useEffect } from 'react';
import { Boxes, AlertTriangle, PackageX, PackageCheck } from 'lucide-react';
import { fetchProducts } from '../../lib/inventory';
import { formatQty, stockStatus, STATUS_STYLES } from '../../lib/units';

export default function InventoryTab() {
    const [products, setProducts] = useState(null);

    useEffect(() => { fetchProducts().then(setProducts); }, []);

    if (products === null) {
        return <p className="text-center text-gray-400 py-10">Loading inventory...</p>;
    }

    const low = products.filter(p => stockStatus(p.current_stock, p.min_stock) === 'low');
    const out = products.filter(p => stockStatus(p.current_stock, p.min_stock) === 'out');
    const good = products.filter(p => stockStatus(p.current_stock, p.min_stock) === 'good');

    const cards = [
        { label: 'Total Products', value: products.length, icon: Boxes, color: 'text-gray-700 bg-gray-100' },
        { label: 'In Stock', value: good.length, icon: PackageCheck, color: 'text-green-700 bg-green-50' },
        { label: 'Low Stock', value: low.length, icon: AlertTriangle, color: 'text-yellow-700 bg-yellow-50' },
        { label: 'Out of Stock', value: out.length, icon: PackageX, color: 'text-red-700 bg-red-50' },
    ];

    const attention = [...out, ...low];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {cards.map(c => {
                    const Icon = c.icon;
                    return (
                        <div key={c.label} className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
                            <div className={`w-10 h-10 rounded-full flex items-center justify-center ${c.color}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-2xl font-bold text-gray-800">{c.value}</p>
                                <p className="text-xs text-gray-500">{c.label}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-4">
                <h3 className="text-sm font-semibold text-gray-500 mb-3">Needs attention</h3>
                {attention.length === 0 ? (
                    <p className="text-sm text-gray-400">Everything is sufficiently stocked.</p>
                ) : (
                    <div className="space-y-2">
                        {attention.map(p => {
                            const status = stockStatus(p.current_stock, p.min_stock);
                            const style = STATUS_STYLES[status];
                            return (
                                <div key={p.id} className="flex items-center justify-between border-b py-2 last:border-0">
                                    <span className="font-medium text-gray-700">{p.name}</span>
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm text-gray-500">{formatQty(p.current_stock, p.unit)}</span>
                                        <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${style.bg} ${style.text} ${style.border}`}>
                                            {style.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
