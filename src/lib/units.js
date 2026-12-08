// Unit handling for inventory: every product has ONE base unit
// (piece / kg / gm / litre / ml / box). The stock-adjust drawer lets staff
// tap mixed-size presets (e.g. "1 kg" then "500 g") and we normalize
// everything to the product's stored unit before saving.

export const UNIT_OPTIONS = [
    { id: 'piece', label: 'Piece' },
    { id: 'kg', label: 'Kilogram (kg)' },
    { id: 'gm', label: 'Gram (g)' },
    { id: 'litre', label: 'Litre (L)' },
    { id: 'ml', label: 'Millilitre (ml)' },
    { id: 'box', label: 'Box' },
];

// Preset quick-add buttons shown in the stock drawer, per base unit.
// Each preset is { label, amount, unit } where `unit` may differ from the
// product's base unit (e.g. product is in kg, preset is "500 g") — we
// convert on add.
export const PRESETS_BY_UNIT = {
    kg: [
        { label: '250 g', amount: 250, unit: 'gm' },
        { label: '500 g', amount: 500, unit: 'gm' },
        { label: '1 kg', amount: 1, unit: 'kg' },
        { label: '3 kg', amount: 3, unit: 'kg' },
        { label: '5 kg', amount: 5, unit: 'kg' },
        { label: '10 kg', amount: 10, unit: 'kg' },
    ],
    gm: [
        { label: '50 g', amount: 50, unit: 'gm' },
        { label: '100 g', amount: 100, unit: 'gm' },
        { label: '250 g', amount: 250, unit: 'gm' },
        { label: '500 g', amount: 500, unit: 'gm' },
        { label: '1 kg', amount: 1, unit: 'kg' },
    ],
    litre: [
        { label: '250 ml', amount: 250, unit: 'ml' },
        { label: '500 ml', amount: 500, unit: 'ml' },
        { label: '1 L', amount: 1, unit: 'litre' },
        { label: '2 L', amount: 2, unit: 'litre' },
        { label: '5 L', amount: 5, unit: 'litre' },
    ],
    ml: [
        { label: '100 ml', amount: 100, unit: 'ml' },
        { label: '250 ml', amount: 250, unit: 'ml' },
        { label: '500 ml', amount: 500, unit: 'ml' },
        { label: '1 L', amount: 1, unit: 'litre' },
    ],
    piece: [
        { label: '1 pc', amount: 1, unit: 'piece' },
        { label: '5 pc', amount: 5, unit: 'piece' },
        { label: '10 pc', amount: 10, unit: 'piece' },
        { label: '20 pc', amount: 20, unit: 'piece' },
        { label: '50 pc', amount: 50, unit: 'piece' },
    ],
    box: [
        { label: '1 box', amount: 1, unit: 'box' },
        { label: '2 box', amount: 2, unit: 'box' },
        { label: '5 box', amount: 5, unit: 'box' },
        { label: '10 box', amount: 10, unit: 'box' },
    ],
};

// Convert `amount` of `fromUnit` into an equivalent amount of `toUnit`.
// Only unit families that make physical sense convert (mass<->mass,
// volume<->volume); everything else (piece, box) is 1:1 only within itself.
export function convertUnit(amount, fromUnit, toUnit) {
    if (fromUnit === toUnit) return amount;
    const massToGrams = { kg: 1000, gm: 1 };
    const volToMl = { litre: 1000, ml: 1 };

    if (massToGrams[fromUnit] && massToGrams[toUnit]) {
        return (amount * massToGrams[fromUnit]) / massToGrams[toUnit];
    }
    if (volToMl[fromUnit] && volToMl[toUnit]) {
        return (amount * volToMl[fromUnit]) / volToMl[toUnit];
    }
    // Incompatible units (e.g. piece -> kg) — no sensible conversion.
    return amount;
}

// Human-friendly display for a raw amount stored in `unit`.
// Picks the larger unit once the amount crosses a clean threshold, e.g.
// 1200 (gm) -> "1.2 kg", 250 (gm) -> "250 g".
export function formatQty(amount, unit) {
    const n = Number(amount) || 0;
    if (unit === 'gm' && n >= 1000) return `${trim(n / 1000)} kg`;
    if (unit === 'ml' && n >= 1000) return `${trim(n / 1000)} L`;
    const suffix = { piece: 'pc', kg: 'kg', gm: 'g', litre: 'L', ml: 'ml', box: 'box' }[unit] || unit;
    return `${trim(n)} ${suffix}`;
}

function trim(n) {
    return Math.round(n * 100) / 100;
}

// Stock status for the inventory list / badges.
export function stockStatus(currentStock, minStock) {
    if (currentStock <= 0) return 'out';
    if (currentStock <= minStock) return 'low';
    return 'good';
}

export const STATUS_STYLES = {
    good: { label: 'In stock', dot: 'bg-green-500', bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    low: { label: 'Low stock', dot: 'bg-yellow-500', bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200' },
    out: { label: 'Out of stock', dot: 'bg-red-500', bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
};
