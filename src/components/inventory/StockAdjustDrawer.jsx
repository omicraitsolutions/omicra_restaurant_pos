import React, { useState } from 'react';
import { Package, Delete, Plus } from 'lucide-react';
import BottomDrawer from '../shared/BottomDrawer';
import { PRESETS_BY_UNIT, formatQty, convertUnit, stockStatus, STATUS_STYLES } from '../../lib/units';
import { applyStockMovement } from '../../lib/inventory';

// UPI/calculator-style stock entry: presets and a custom-amount input both
// ADD into a running total (shown big, like an amount-due screen); the
// total is only applied to the product's stock when "Add stock" /
// "Reduce stock" is confirmed.
export default function StockAdjustDrawer({ product, mode, onClose, onSettings, onDone }) {
    const [total, setTotal] = useState(0); // always stored in product.unit
    const [customAmount, setCustomAmount] = useState('');
    const [saving, setSaving] = useState(false);

    const presets = PRESETS_BY_UNIT[product.unit] || PRESETS_BY_UNIT.piece;
    const status = stockStatus(product.current_stock, product.min_stock);
    const style = STATUS_STYLES[status];

    const addPreset = (preset) => {
        const converted = convertUnit(preset.amount, preset.unit, product.unit);
        setTotal(t => Math.round((t + converted) * 1000) / 1000);
    };

    const addCustom = () => {
        const value = parseFloat(customAmount);
        if (isNaN(value) || value <= 0) return;
        setTotal(t => Math.round((t + value) * 1000) / 1000);
        setCustomAmount('');
    };

    const clearTotal = () => setTotal(0);

    const confirm = async () => {
        if (total <= 0) return;
        setSaving(true);
        try {
            const note = mode === 'add' ? 'Stock added' : 'Stock used/reduced';
            await applyStockMovement(product, total, mode, note);
            onDone();
        } catch (err) {
            console.error(err);
            alert('Failed to update stock. Please try again.');
        } finally {
            setSaving(false);
        }
    };

    return (
        <BottomDrawer
            title={mode === 'add' ? 'Add Stock' : 'Reduce Stock'}
            onClose={onClose}
            onSettings={() => onSettings(product)}
        >
            {/* Product summary */}
            <div className="flex items-center gap-3 mb-4">
                {product.img_url ? (
                    <img src={product.img_url} alt={product.name} className="w-14 h-14 rounded-xl object-cover" />
                ) : (
                    <div className="w-14 h-14 rounded-xl bg-orange-50 flex items-center justify-center text-orange-300">
                        <Package size={26} />
                    </div>
                )}
                <div>
                    <p className="font-bold text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-500">Current: {formatQty(product.current_stock, product.unit)}</p>
                    <span className={`inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${style.bg} ${style.text} border ${style.border}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} /> {style.label}
                    </span>
                </div>
            </div>

            {/* UPI-style total display */}
            <div className={`rounded-2xl p-6 text-center mb-4 ${mode === 'add' ? 'bg-green-50' : 'bg-red-50'}`}>
                <p className="text-xs uppercase tracking-wide text-gray-500 mb-1">
                    {mode === 'add' ? 'Adding' : 'Reducing'}
                </p>
                <p className={`text-4xl font-extrabold ${mode === 'add' ? 'text-green-600' : 'text-red-600'}`}>
                    {formatQty(total, product.unit)}
                </p>
                {total > 0 && (
                    <button onClick={clearTotal} className="mt-2 text-xs text-gray-400 flex items-center gap-1 mx-auto">
                        <Delete size={14} /> Clear
                    </button>
                )}
            </div>

            {/* Preset buttons */}
            <p className="text-xs font-semibold text-gray-500 mb-2">Quick add</p>
            <div className="grid grid-cols-3 gap-2 mb-4">
                {presets.map((preset) => (
                    <button
                        key={preset.label}
                        onClick={() => addPreset(preset)}
                        className="py-3 rounded-xl bg-gray-100 font-bold text-gray-700 active:bg-orange-100 active:text-orange-700"
                    >
                        + {preset.label}
                    </button>
                ))}
            </div>

            {/* Custom amount */}
            <p className="text-xs font-semibold text-gray-500 mb-2">Custom amount ({product.unit})</p>
            <div className="flex gap-2 mb-6">
                <input
                    type="number"
                    inputMode="decimal"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder={`Amount in ${product.unit}`}
                    className="flex-1 border rounded-xl px-3 py-2.5"
                />
                <button onClick={addCustom} className="px-4 rounded-xl bg-gray-800 text-white font-bold flex items-center gap-1">
                    <Plus size={16} /> Add
                </button>
            </div>

            <button
                onClick={confirm}
                disabled={total <= 0 || saving}
                className={`w-full py-3.5 rounded-xl font-bold text-white shadow-md disabled:opacity-40 ${mode === 'add' ? 'bg-green-600 active:bg-green-700' : 'bg-red-600 active:bg-red-700'}`}
            >
                {saving ? 'Saving...' : mode === 'add' ? 'Confirm Add Stock' : 'Confirm Reduce Stock'}
            </button>
        </BottomDrawer>
    );
}
