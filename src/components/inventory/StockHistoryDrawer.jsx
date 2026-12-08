import React, { useState, useEffect } from 'react';
import BottomDrawer from '../shared/BottomDrawer';
import { fetchStockHistory } from '../../lib/inventory';
import { formatQty } from '../../lib/units';

const TYPE_STYLES = {
    add: { label: 'Added', color: 'text-green-600', sign: '+' },
    reduce: { label: 'Reduced', color: 'text-red-600', sign: '-' },
    auto_deduct: { label: 'Order deduction', color: 'text-orange-600', sign: '-' },
};

export default function StockHistoryDrawer({ product, onClose }) {
    const [history, setHistory] = useState(null);

    useEffect(() => {
        fetchStockHistory(product.id).then(setHistory);
    }, [product.id]);

    return (
        <BottomDrawer title={`History — ${product.name}`} onClose={onClose}>
            {history === null ? (
                <p className="text-center text-gray-400 py-8">Loading...</p>
            ) : history.length === 0 ? (
                <p className="text-center text-gray-400 py-8">No stock movements yet.</p>
            ) : (
                <div className="space-y-2">
                    {history.map(row => {
                        const style = TYPE_STYLES[row.type] || TYPE_STYLES.add;
                        return (
                            <div key={row.id} className="flex justify-between items-center border-b py-2.5">
                                <div>
                                    <p className={`font-bold ${style.color}`}>
                                        {style.sign} {formatQty(row.qty, product.unit)}
                                    </p>
                                    <p className="text-xs text-gray-400">{style.label}{row.note ? ` · ${row.note}` : ''}</p>
                                </div>
                                <p className="text-xs text-gray-400 text-right">
                                    {new Date(row.created_at).toLocaleDateString([], { day: '2-digit', month: 'short' })}
                                    <br />
                                    {new Date(row.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        );
                    })}
                </div>
            )}
        </BottomDrawer>
    );
}
