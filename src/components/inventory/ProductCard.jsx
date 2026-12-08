import React from 'react';
import { Minus, Plus, Package } from 'lucide-react';
import { formatQty, stockStatus, STATUS_STYLES } from '../../lib/units';

export default function ProductCard({ product, onOpenSettings, onAdjust }) {
    const status = stockStatus(product.current_stock, product.min_stock);
    const style = STATUS_STYLES[status];

    return (
        <div className="bg-white border border-gray-200 rounded-xl p-3 flex items-center gap-3">
            <button onClick={() => onOpenSettings(product)} className="shrink-0">
                {product.img_url ? (
                    <img src={product.img_url} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                ) : (
                    <div className="w-12 h-12 rounded-lg bg-orange-50 flex items-center justify-center text-orange-300">
                        <Package size={22} />
                    </div>
                )}
            </button>

            <button onClick={() => onOpenSettings(product)} className="flex-1 text-left min-w-0">
                <p className="font-bold text-gray-800 truncate">{product.name}</p>
                <p className="text-sm text-gray-500">{formatQty(product.current_stock, product.unit)}</p>
                <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${style.bg} ${style.text} ${style.border} border`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                    {style.label}
                </span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
                <button
                    onClick={() => onAdjust(product, 'reduce')}
                    className="w-9 h-9 rounded-full bg-red-50 text-red-600 flex items-center justify-center active:bg-red-100"
                    aria-label="Reduce stock"
                >
                    <Minus size={18} />
                </button>
                <button
                    onClick={() => onAdjust(product, 'add')}
                    className="w-9 h-9 rounded-full bg-green-50 text-green-600 flex items-center justify-center active:bg-green-100"
                    aria-label="Add stock"
                >
                    <Plus size={18} />
                </button>
            </div>
        </div>
    );
}
