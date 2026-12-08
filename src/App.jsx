import React, { useState, useEffect, useRef, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { X, ShoppingCart, Ban, CheckCircle2, Plus, Minus, Home, Grid3x3, Settings, Globe, UtensilsCrossed, Languages, LayoutGrid, Boxes, Users2, History, ClipboardList, BarChart3, PlusCircle, ArrowRightLeft, Package, PackageCheck } from 'lucide-react';
import { supabase, SCHEMA, TIME_ZONE } from './config/supabase';
import { fetchMenuItems, fetchItemFrequency } from './lib/menuItems';
import InstallButton from './pwa/InstallButton';
import { OmicraMark, PoweredByOmicra } from './brand/Omicra';
import { signOut } from './auth/AuthGate';
import { t, translateCategory, translateItemName, buildCategoryTranslationMap, LANGUAGES } from './i18n/translations';
import { getSavedLanguage, saveLanguage } from './lib/language';

/* ---------------- Header ---------------- */

const Header = ({ onCartClick, cartItemCount, currentTab, onSettingsClick, onAdminClick, onHomeClick, lang }) => (
    <header className="sticky top-0 z-50 bg-orange-500 text-white py-3 px-4 shadow-lg">
        <div className="flex justify-between items-center">
            <h1 className="flex items-center gap-2 text-lg md:text-2xl font-bold">
                <OmicraMark size={26} ring="#FFFFFF" title="Omicra Restaurant" />
                <span>{t('appName', lang)}</span>
            </h1>

            <div className="flex items-center gap-2">
                <InstallButton compact label={t('installNow', lang)} className="flex items-center gap-1.5 bg-orange-600 p-2 md:px-3 rounded-full text-sm font-semibold" />
                {currentTab === 'home' && (
                    <button onClick={onCartClick} className="relative md:hidden bg-orange-600 p-2 rounded-full">
                        <ShoppingCart size={24} />
                        {cartItemCount > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                {cartItemCount}
                            </span>
                        )}
                    </button>
                )}

                {/* Admin icon lives in the top bar on desktop (no bottom nav there).
                    Toggles: Home -> Admin, and back Admin/AllTables -> Home. */}
                <button
                    onClick={currentTab === 'home' ? onAdminClick : onHomeClick}
                    aria-label={currentTab === 'home' ? 'Admin' : 'Back to Billing'}
                    className="hidden md:flex bg-orange-600 p-2 rounded-full"
                >
                    {currentTab === 'home' ? <LayoutGrid size={22} /> : <Home size={22} />}
                </button>

                <button
                    onClick={onSettingsClick}
                    aria-label={t('settings', lang)}
                    className="bg-orange-600 p-2 rounded-full"
                >
                    <Settings size={22} />
                </button>
            </div>
        </div>
    </header>
);

/* ---------------- Table Selector (Mobile) ---------------- */

const TableSelectorModal = ({ tables, selectedTable, onSelectTable, onClose, lang }) => (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-end md:items-center justify-center">
        <div className="bg-white w-full md:w-96 rounded-t-2xl max-h-[70vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white">
                <h2 className="text-xl font-bold">{t('selectTable', lang)}</h2>
                <button onClick={onClose}><X size={24} /></button>
            </div>

            <div className="grid grid-cols-3 gap-3 p-4 overflow-y-auto">
                {tables.map(num => (
                    <button
                        key={num}
                        onClick={() => { onSelectTable(num); onClose(); }}
                        className={`p-6 rounded-xl text-lg font-bold transition-all ${selectedTable === num
                            ? 'bg-orange-500 text-white'
                            : 'bg-gray-100 text-gray-800'
                            }`}
                    >
                        T{num}
                    </button>
                ))}
            </div>
        </div>
    </div>
);

/* ---------------- Shift Table Picker (Mobile cart drawer) ---------------- */

const ShiftTableModal = ({ tables, sourceTable, bills, onSelectDestination, onClose, lang }) => (
    <div className="fixed inset-0 bg-black/50 z-[65] flex items-end md:items-center justify-center">
        <div className="bg-white w-full md:w-96 rounded-t-2xl md:rounded-2xl max-h-[75vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white">
                <h2 className="text-xl font-bold">{t('shiftToTable', lang)}</h2>
                <button onClick={onClose}><X size={24} /></button>
            </div>
            <p className="px-4 pt-3 text-sm text-gray-500">{t('shiftInstructions', lang)}</p>

            <div className="grid grid-cols-3 gap-3 p-4 overflow-y-auto">
                {tables.filter(num => num !== sourceTable).map(num => {
                    const occupied = (bills[num] || []).length > 0;
                    return (
                        <button
                            key={num}
                            disabled={occupied}
                            onClick={() => onSelectDestination(num)}
                            className={`p-5 rounded-xl text-lg font-bold transition-all ${occupied
                                ? 'bg-red-50 text-red-400 border border-red-200 cursor-not-allowed'
                                : 'bg-green-50 text-green-700 border border-green-200 active:bg-green-100'
                                }`}
                        >
                            T{num}
                            {occupied && (
                                <span className="block text-[10px] font-normal mt-1 leading-tight">
                                    {t('occupiedClearFirst', lang)}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </div>
    </div>
);

const CategoryPills = ({ categories, selectedCategory, onSelectCategory, lang, categoryMrMap }) => (
    <div className="sticky top-0 z-40 bg-white border-b px-4 py-3 flex gap-2 overflow-x-auto">
        <button
            onClick={() => onSelectCategory(null)}
            className={`px-4 py-2 rounded-full ${selectedCategory === null ? 'bg-orange-500 text-white' : 'bg-gray-100'}`}
        >
            {t('fav', lang)}
        </button>

        {categories.map(cat => (
            <button
                key={cat}
                onClick={() => onSelectCategory(cat)}
                className={`px-4 py-2 rounded-full whitespace-nowrap ${selectedCategory === cat ? 'bg-orange-500 text-white' : 'bg-gray-100'}`}
            >
                {translateCategory(cat, lang, categoryMrMap)}
            </button>
        ))}
    </div>
);

/* ---------------- Menu Item Card ---------------- */
// No portion system: one price per item. Cards are compact (3-4 per row)
// since there's no second row of portion buttons to make room for.
const MenuItem = ({ item, onAddItem, currentQty, lang }) => {
    const displayName = translateItemName(item, lang);

    return (
        <button
            onClick={() => onAddItem(item)}
            className="relative bg-white rounded-lg border border-gray-300 overflow-hidden flex flex-col text-left active:bg-gray-50 w-full h-[128px] sm:h-[148px]"
        >
            {item.img_url ? (
                <img src={item.img_url} alt={displayName} className="w-full h-16 sm:h-20 object-cover shrink-0" />
            ) : (
                <div className="w-full h-16 sm:h-20 bg-orange-50 flex items-center justify-center shrink-0">
                    <UtensilsCrossed size={20} className="text-orange-300" />
                </div>
            )}

            <div className="p-1.5 sm:p-2 flex-1 flex flex-col justify-between min-h-0">
                <h3 className="font-bold text-[11px] sm:text-xs leading-tight line-clamp-2">{displayName}</h3>
                <div className="flex justify-between items-center">
                    <span className="text-orange-600 font-bold text-xs sm:text-sm">₹{item.price}</span>
                    {currentQty > 0 && (
                        <span className="bg-orange-500 text-white px-1.5 py-0.5 rounded-full text-[10px] font-bold">
                            {currentQty}x
                        </span>
                    )}
                </div>
            </div>
        </button>
    );
};

/* ---------------- Cart Drawer (Mobile) ---------------- */

const CartDrawer = ({ selectedTable, currentBill, total, onChangeQuantity, onCancelOrder, onMarkPaid, onAddMore, onShiftTable, isParcel, onToggleParcel, onClose, lang }) => {
    const [cartLang, setCartLang] = useState(lang);

    return (
        <div className="fixed inset-0 bg-black/50 z-50">
            <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[85vh] flex flex-col">
                <div className="flex justify-between items-center p-4 border-b sticky top-0 bg-white">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        {selectedTable ? `${t('tableLabel', cartLang)} ${selectedTable}` : t('cart', cartLang)}
                        {isParcel && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                                {t('parcel', cartLang)}
                            </span>
                        )}
                    </h2>
                    <button onClick={onClose} aria-label={t('close', cartLang)}><X size={24} /></button>
                </div>

                {/* Action row: equal-width, icon + label, color-coded so they're
                    easy to tell apart and hard to mis-tap on a phone. */}
                <div className="grid grid-cols-4 gap-2 p-3 border-b bg-gray-50 sticky top-[65px] z-10">
                    <button
                        onClick={onAddMore}
                        className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-green-50 text-green-700 border border-green-200 active:bg-green-100"
                    >
                        <PlusCircle size={20} />
                        <span className="text-[11px] font-bold leading-none">{t('addMore', cartLang)}</span>
                    </button>
                    <button
                        onClick={onShiftTable}
                        className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 active:bg-blue-100"
                    >
                        <ArrowRightLeft size={20} />
                        <span className="text-[11px] font-bold leading-none">{t('shiftTable', cartLang)}</span>
                    </button>
                    <button
                        onClick={onToggleParcel}
                        className={`flex flex-col items-center gap-1 py-2.5 rounded-xl border ${isParcel
                            ? 'bg-purple-600 text-white border-purple-600'
                            : 'bg-purple-50 text-purple-700 border-purple-200 active:bg-purple-100'
                            }`}
                    >
                        {isParcel ? <PackageCheck size={20} /> : <Package size={20} />}
                        <span className="text-[11px] font-bold leading-none">{t('parcel', cartLang)}</span>
                    </button>
                    <button
                        onClick={() => setCartLang(l => l === 'en' ? 'mr' : 'en')}
                        className="flex flex-col items-center gap-1 py-2.5 rounded-xl bg-gray-100 text-gray-600 border border-gray-200 active:bg-gray-200"
                    >
                        <Languages size={20} />
                        <span className="text-[11px] font-bold leading-none">{cartLang === 'en' ? 'मराठी' : 'English'}</span>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4">
                    {currentBill.length === 0 ? (
                        <div className="text-center py-12 text-gray-400">
                            <ShoppingCart size={48} className="mx-auto mb-2 opacity-50" />
                            <p>{t('noItemsAdded', cartLang)}</p>
                        </div>
                    ) : (
                        currentBill.map((item, idx) => (
                            <div key={idx} className="flex justify-between items-center py-3 border-b">
                                <div>
                                    <p className="font-medium">
                                        <span className="text-gray-400 font-normal mr-1">{idx + 1}.</span>
                                        {translateItemName(item, cartLang)}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        <span className="text-orange-600 font-medium">₹{item.price} {t('each', cartLang)}</span>
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <button
                                        onClick={() => onChangeQuantity(idx, item.qty - 1)}
                                        className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center active:bg-gray-200"
                                    >
                                        <Minus size={16} />
                                    </button>
                                    <span className="font-bold w-8 text-center text-gray-800">{item.qty}</span>
                                    <button
                                        onClick={() => onChangeQuantity(idx, item.qty + 1)}
                                        className="w-9 h-9 rounded-full bg-orange-500 text-white flex items-center justify-center active:bg-orange-600"
                                    >
                                        <Plus size={16} />
                                    </button>
                                    <span className="font-bold w-16 text-right text-gray-800">₹{item.price * item.qty}</span>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                <div className="border-t p-4 space-y-3">
                    <div className="flex justify-between font-bold text-xl">
                        <span>{t('total', cartLang)}</span>
                        <span className="text-orange-600">₹{total}</span>
                    </div>
                    <div className="flex gap-3">
                        <button onClick={onCancelOrder} className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white active:bg-red-600 shadow-md flex items-center justify-center gap-2">
                            <Ban size={20} />
                            {t('cancelOrder', cartLang)}
                        </button>
                        <button onClick={onMarkPaid} className="flex-1 py-3 rounded-xl font-bold bg-green-600 text-white active:bg-green-700 shadow-md flex items-center justify-center gap-2">
                            <CheckCircle2 size={20} />
                            {t('billPaid', cartLang)}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};

/* ---------------- All Tables / Bottom Nav / Desktop Grid ---------------- */

const AllTablesGrid = ({ tables, bills, parcelTables, onTableClick }) => {
    const getTableTotal = (n) => (bills[n] || []).reduce((s, i) => s + i.price * i.qty, 0);
    const isTableEmpty = (n) => (bills[n] || []).length === 0;

    return (
        <div className="flex-1 overflow-y-auto bg-white p-4">
            <div className="grid grid-cols-3 gap-3">
                {tables.map(num => {
                    const total = getTableTotal(num);
                    const empty = isTableEmpty(num);
                    const isParcel = !empty && parcelTables[num];
                    return (
                        <button
                            key={num}
                            onClick={() => onTableClick(num)}
                            className="relative aspect-square bg-gray-50 border-2 border-gray-200 rounded-xl p-3 flex flex-col items-center justify-center transition-all active:bg-gray-100 active:scale-95"
                        >
                            {isParcel && (
                                <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center">
                                    <Package size={11} />
                                </span>
                            )}
                            <span className="text-lg font-bold text-gray-700 mb-2">T{num}</span>
                            {empty ? <span className="text-sm text-gray-400">—</span> : <span className="text-xl font-bold text-orange-600">₹{total}</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

// Admin hub: grid of links to every back-of-house feature.
const ADMIN_LINKS = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3, path: '/dashboard' },
    { id: 'inventory', label: 'Inventory', icon: Boxes, path: '/inventory' },
    { id: 'attendance', label: 'Attendance', icon: Users2, path: '/attendance' },
    { id: 'history', label: 'Order History', icon: History, path: '/history' },
    { id: 'menu', label: 'Update Menu', icon: ClipboardList, path: '/menu-manager' },
];

const AdminGrid = ({ navigate, onBackToBilling }) => (
    <div className="flex-1 overflow-y-auto bg-gray-50 p-4">
        <button
            onClick={onBackToBilling}
            className="mb-4 flex items-center gap-2 text-orange-600 font-bold"
        >
            <Home size={18} /> Back to Billing
        </button>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {ADMIN_LINKS.map(link => {
                const Icon = link.icon;
                return (
                    <button
                        key={link.id}
                        onClick={() => navigate(link.path)}
                        className="bg-white border border-gray-200 rounded-2xl p-5 flex flex-col items-center gap-2 shadow-sm active:bg-gray-100"
                    >
                        <div className="w-12 h-12 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center">
                            <Icon size={24} />
                        </div>
                        <span className="font-bold text-gray-700 text-sm text-center">{link.label}</span>
                    </button>
                );
            })}
        </div>
    </div>
);

const BottomNavigation = ({ activeTab, onTabChange, lang }) => (
    <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 shadow-lg z-40">
        <div className="grid grid-cols-3">
            <button onClick={() => onTabChange('home')} className={`flex flex-col items-center justify-center py-3 ${activeTab === 'home' ? 'text-orange-500 bg-orange-50' : 'text-gray-600'}`}>
                <Home size={22} />
                <span className="text-xs mt-1 font-medium">{t('home', lang)}</span>
            </button>
            <button onClick={() => onTabChange('allTables')} className={`flex flex-col items-center justify-center py-3 ${activeTab === 'allTables' ? 'text-orange-500 bg-orange-50' : 'text-gray-600'}`}>
                <Grid3x3 size={22} />
                <span className="text-xs mt-1 font-medium">{t('allTables', lang)}</span>
            </button>
            <button onClick={() => onTabChange('admin')} className={`flex flex-col items-center justify-center py-3 ${activeTab === 'admin' ? 'text-orange-500 bg-orange-50' : 'text-gray-600'}`}>
                <LayoutGrid size={22} />
                <span className="text-xs mt-1 font-medium">Admin</span>
            </button>
        </div>
    </div>
);

const DesktopTableGrid = ({ tables, bills, parcelTables, selectedTable, onSelectTable }) => {
    const getTotal = (n) => (bills[n] || []).reduce((s, i) => s + i.price * i.qty, 0);
    return (
        <div className="hidden md:block w-[18%] bg-white p-3 border-r border-gray-200 overflow-y-auto">
            <div className="grid grid-cols-2 gap-2">
                {tables.map(num => {
                    const total = getTotal(num);
                    const isSelected = selectedTable === num;
                    const isParcel = total > 0 && parcelTables[num];
                    return (
                        <button
                            key={num}
                            onClick={() => onSelectTable(num)}
                            className={`relative aspect-square rounded-xl border p-2 flex flex-col items-center justify-center transition-all duration-150 select-none ${isSelected ? 'bg-orange-500 text-white border-orange-500 shadow-lg scale-[1.04]' : total > 0 ? 'bg-orange-50 text-gray-800 border-orange-200 shadow-sm hover:bg-orange-100' : 'bg-gray-50 text-gray-500 border-gray-300 hover:bg-gray-300 shadow-sm'}`}
                        >
                            {isParcel && (
                                <span className={`absolute top-1 right-1 w-5 h-5 rounded-full flex items-center justify-center ${isSelected ? 'bg-white text-purple-600' : 'bg-purple-600 text-white'}`}>
                                    <Package size={11} />
                                </span>
                            )}
                            <span className="text-base font-semibold">T{num}</span>
                            {total > 0 ? <span className="text-2xl font-bold mt-1">₹{total}</span> : <span className="text-xs font-bold mt-1">Empty</span>}
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

const BillSection = ({ selectedTable, currentBill, total, onChangeQuantity, onCancelOrder, onMarkPaid, lang }) => {
    const [billLang, setBillLang] = useState(lang);
    useEffect(() => { setBillLang(lang); }, [lang]);

    return (
        <div className="hidden md:flex w-[25%] bg-white p-4 flex-col border-l border-gray-400 bill-section-fixed">
            <h3 className="text-center text-xl font-bold text-gray-700 mb-3">
                {selectedTable ? `${t('billFor', billLang)} ${selectedTable}` : t('billSelectTable', billLang)}
            </h3>
            <div className="bill-scroll-area mb-3 overflow-y-auto">
                {currentBill.map((item, idx) => (
                    <div key={idx} className="flex justify-between items-center py-2 border-b border-gray-300">
                        <span className="flex-1 text-gray-800">
                            <span className="text-gray-400 mr-1">{idx + 1}.</span>
                            {translateItemName(item, billLang)}
                            <span className="block text-xs text-orange-600 font-medium">₹{item.price} {t('each', billLang)}</span>
                        </span>
                        <div className="flex items-center gap-3">
                            <button onClick={() => onChangeQuantity(idx, item.qty - 1)} className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center hover:bg-gray-300">
                                <Minus size={14} />
                            </button>
                            <span className="font-bold w-6 text-center">{item.qty}</span>
                            <button onClick={() => onChangeQuantity(idx, item.qty + 1)} className="w-8 h-8 rounded-full bg-orange-500 text-white flex items-center justify-center hover:bg-orange-600">
                                <Plus size={14} />
                            </button>
                            <span className="font-bold w-14 text-right">₹{item.price * item.qty}</span>
                        </div>
                    </div>
                ))}
            </div>
            <div className="border-t pt-3 space-y-3">
                <div className="flex justify-between font-bold text-xl">
                    <span>{t('total', billLang)}</span>
                    <span className="text-orange-600">₹{total}</span>
                </div>
                <div className="flex gap-3">
                    <button onClick={onCancelOrder} className="flex-1 py-3 rounded-xl font-bold bg-red-500 text-white hover:bg-red-600 shadow-md flex items-center justify-center gap-2">
                        <Ban size={18} /> {t('cancelOrder', billLang)}
                    </button>
                    <button onClick={onMarkPaid} className="flex-1 py-3 rounded-xl font-bold bg-green-600 text-white hover:bg-green-700 shadow-md flex items-center justify-center gap-2">
                        <CheckCircle2 size={18} /> {t('billPaid', billLang)}
                    </button>
                </div>
            </div>
        </div>
    );
};

/* ---------------- Settings Modal (trimmed: language only now) ---------------- */

const SettingsModal = ({ lang, onChangeLang, onClose }) => (
    <div className="fixed inset-0 bg-black/50 z-[55] flex items-end md:items-center justify-center">
        <div className="bg-white w-full md:w-96 rounded-t-2xl md:rounded-2xl max-h-[80vh] flex flex-col">
            <div className="flex justify-between items-center p-4 border-b">
                <h2 className="text-xl font-bold">{t('settings', lang)}</h2>
                <button onClick={onClose}><X size={24} /></button>
            </div>
            <div className="p-4 space-y-4">
                <div>
                    <p className="text-sm text-gray-500 mb-2 flex items-center gap-1"><Globe size={16} /> {t('language', lang)}</p>
                    <div className="flex gap-2">
                        {LANGUAGES.map(l => (
                            <button
                                key={l.code}
                                onClick={() => onChangeLang(l.code)}
                                className={`flex-1 py-2 rounded-lg font-bold border ${lang === l.code ? 'bg-orange-500 text-white border-orange-500' : 'bg-gray-50 text-gray-700 border-gray-200'}`}
                            >
                                {l.label}
                            </button>
                        ))}
                    </div>
                </div>
                <p className="text-xs text-gray-400">Inventory, Attendance, Order History and Update Menu have moved to the Admin tab.</p>
                <button onClick={signOut} className="w-full py-2.5 rounded-lg border border-gray-300 font-semibold text-gray-700 hover:bg-gray-50">
                    Sign out
                </button>
                <div className="flex justify-center"><PoweredByOmicra className="text-gray-500" /></div>
            </div>
        </div>
    </div>
);

/* ---------------- Main App ---------------- */

export default function RestaurantBillGenerator() {
    const navigate = useNavigate();
    const tables = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];

    const [bills, setBills] = useState({});
    const billsRef = useRef({});
    useEffect(() => { billsRef.current = bills; }, [bills]);

    // Parallel to `bills`: whether each table's current order is a
    // takeaway/parcel order. Kept separate (rather than folded into the
    // bills shape) to avoid touching every items-focused call site.
    const [parcelTables, setParcelTables] = useState({});
    const parcelTablesRef = useRef({});
    useEffect(() => { parcelTablesRef.current = parcelTables; }, [parcelTables]);

    const saveQueueRef = useRef({});
    const enqueueSave = (tableNumber, items, addToQueue = true) => {
        const prevInQueue = saveQueueRef.current[tableNumber] || Promise.resolve();
        const nextInQueue = prevInQueue.catch(() => { }).then(() => saveBillToSupabase(tableNumber, items, addToQueue));
        saveQueueRef.current[tableNumber] = nextInQueue;
        return nextInQueue;
    };

    const [selectedTable, setSelectedTable] = useState(null);
    const [selectedCategory, setSelectedCategory] = useState(null);
    const [showTableModal, setShowTableModal] = useState(false);
    const [showCartDrawer, setShowCartDrawer] = useState(false);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState(localStorage.getItem('activeTab') || 'home');
    const [viewingTableFromAllTables, setViewingTableFromAllTables] = useState(null);
    const [pendingSaves, setPendingSaves] = useState([]);
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [lang, setLang] = useState(getSavedLanguage());
    const [showSettings, setShowSettings] = useState(false);
    const [showShiftModal, setShowShiftModal] = useState(false);

    const [menuItems, setMenuItems] = useState([]);
    const [itemFrequency, setItemFrequency] = useState({});
    const refreshItemFrequency = () => fetchItemFrequency().then(setItemFrequency);
    const refreshMenuItems = () => fetchMenuItems().then(setMenuItems);

    useEffect(() => {
        refreshMenuItems();
        refreshItemFrequency();
        loadBillsFromSupabase();

        const savedTable = localStorage.getItem('selectedTable');
        if (savedTable) setSelectedTable(parseInt(savedTable));

        // Refresh menu whenever the tab regains focus (e.g. coming back from
        // Update Menu in the Admin section).
        const onFocus = () => refreshMenuItems();
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, []);

    useEffect(() => {
        const handleOnline = () => { setIsOnline(true); retryPendingSaves(); };
        const handleOffline = () => setIsOnline(false);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    useEffect(() => {
        const channel = supabase
            .channel('bills-realtime')
            .on('postgres_changes', { event: '*', schema: SCHEMA, table: 'bills' }, (payload) => {
                const row = payload.new || payload.old;
                if (!row || !row.table_number) return;
                // A bill leaving 'active' (Bill Paid / Cancel Order) means that
                // table is now empty everywhere — don't just ignore the event,
                // or other devices keep showing the stale items until refresh.
                const isActive = !(row.status && row.status !== 'active');
                const items = isActive ? (row.items || []) : [];
                setBills(prev => ({ ...prev, [row.table_number]: items }));
                setParcelTables(prev => ({ ...prev, [row.table_number]: isActive ? !!row.is_parcel : false }));
            })
            .subscribe();
        return () => supabase.removeChannel(channel);
    }, []);

    useEffect(() => { localStorage.setItem('activeTab', activeTab); }, [activeTab]);
    useEffect(() => { if (selectedTable) localStorage.setItem('selectedTable', selectedTable.toString()); }, [selectedTable]);

    const retryPendingSaves = async () => {
        if (pendingSaves.length === 0) return;
        for (const save of pendingSaves) await enqueueSave(save.tableNumber, save.items, false);
        setPendingSaves([]);
        alert('✅ Synced offline changes!');
    };

    const loadBillsFromSupabase = async () => {
        try {
            setLoading(true);
            const { data, error } = await supabase.from('bills').select('*').eq('status', 'active');
            if (error) throw error;

            const loadedBills = {};
            const loadedParcel = {};
            tables.forEach(num => {
                const tableBill = data.find(b => b.table_number === num);
                loadedBills[num] = tableBill ? tableBill.items : [];
                loadedParcel[num] = tableBill ? !!tableBill.is_parcel : false;
            });
            setBills(loadedBills);
            setParcelTables(loadedParcel);
        } catch (error) {
            console.error('Error loading bills:', error);
            const initialBills = {};
            tables.forEach(num => { initialBills[num] = []; });
            setBills(initialBills);
        } finally {
            setLoading(false);
        }
    };

    const saveBillToSupabase = async (tableNumber, items, addToQueue = true) => {
        try {
            // One atomic call: creates the table's open bill or replaces its items
            // (the database guarantees a single open bill per table).
            const isParcel = !!parcelTablesRef.current[tableNumber];
            const { error } = await supabase.rpc('save_table_bill', {
                p_table_number: tableNumber, p_items: items, p_is_parcel: isParcel,
            });
            if (error) throw error;
            await new Promise(resolve => setTimeout(resolve, 100));
        } catch (error) {
            console.error('❌ Save failed:', error);
            if (!navigator.onLine || error.message.includes('Failed to fetch')) {
                setPendingSaves(prev => [...prev, { tableNumber, items }]);
                return;
            }
            alert('Failed to save bill. Please try again.');
        }
    };

    const categories = [...new Set(menuItems.map(item => item.category))];
    const categoryMrMap = useMemo(() => buildCategoryTranslationMap(menuItems), [menuItems]);

    const favoriteItems = useMemo(() => {
        const byName = {};
        menuItems.forEach(it => { byName[it.name] = it; });
        const rankedNames = Object.entries(itemFrequency)
            .sort((a, b) => b[1] - a[1])
            .map(([name]) => name)
            .filter(name => byName[name]);
        if (rankedNames.length === 0) return menuItems.slice(0, 12);
        return rankedNames.slice(0, 16).map(name => byName[name]);
    }, [itemFrequency, menuItems]);

    const filteredMenu = useMemo(() => {
        return selectedCategory ? menuItems.filter(i => i.category === selectedCategory) : favoriteItems;
    }, [selectedCategory, menuItems, favoriteItems]);

    const addItemToBill = async (item) => {
        if (!selectedTable) { setShowTableModal(true); return; }

        const newBills = { ...billsRef.current };
        const bill = [...(newBills[selectedTable] || [])];
        const existingIndex = bill.findIndex(b => b.menu_item_id === item.id);

        if (existingIndex >= 0) {
            bill[existingIndex] = { ...bill[existingIndex], qty: bill[existingIndex].qty + 1 };
        } else {
            bill.push({ menu_item_id: item.id, name: item.name, name_mr: item.name_mr || null, price: item.price, qty: 1 });
        }

        newBills[selectedTable] = bill;
        billsRef.current = newBills;
        setBills(newBills);
        await enqueueSave(selectedTable, bill);
    };

    const changeQuantity = async (index, value) => {
        const tableToUpdate = viewingTableFromAllTables || selectedTable;
        if (!tableToUpdate) return;

        const newBills = { ...billsRef.current };
        const bill = [...(newBills[tableToUpdate] || [])];
        const qty = parseInt(value);

        if (isNaN(qty) || qty <= 0) bill.splice(index, 1);
        else bill[index] = { ...bill[index], qty };

        newBills[tableToUpdate] = bill;
        billsRef.current = newBills;
        setBills(newBills);
        await enqueueSave(tableToUpdate, bill);
    };

    const markBillPaid = async () => {
        const tableToUpdate = viewingTableFromAllTables || selectedTable;
        if (!tableToUpdate) return;

        const billItems = billsRef.current[tableToUpdate];
        if (!billItems || billItems.length === 0) { alert('No items to bill'); return; }

        if (window.confirm(`Mark Table ${tableToUpdate}'s bill as paid?`)) {
            try {
                const isParcel = !!parcelTablesRef.current[tableToUpdate];
                // Let any pending save for this table reach the database first.
                await (saveQueueRef.current[tableToUpdate] || Promise.resolve()).catch(() => { });

                // One transaction in the database: saves the paid bill (with hour/day in
                // the restaurant's time zone), closes the table and deducts recipe stock.
                // A second device paying the same table at the same time is refused.
                const { error: payError } = await supabase.rpc('pay_bill', {
                    p_table_number: tableToUpdate, p_items: billItems, p_is_parcel: isParcel, p_time_zone: TIME_ZONE,
                });
                if (payError) throw payError;

                billsRef.current = { ...billsRef.current, [tableToUpdate]: [] };
                setBills(prev => ({ ...prev, [tableToUpdate]: [] }));
                parcelTablesRef.current = { ...parcelTablesRef.current, [tableToUpdate]: false };
                setParcelTables(prev => ({ ...prev, [tableToUpdate]: false }));
                setShowCartDrawer(false);
                setViewingTableFromAllTables(null);
                refreshItemFrequency();
            } catch (error) {
                console.error('Error marking bill paid:', error);
                alert(`Failed to save bill: ${error.message || 'please try again.'}`);
            }
        }
    };

    // Cancels/removes an order WITHOUT saving it anywhere (no completed_bills
    // row, no stock deduction) — for mistaken/empty orders, not for billing.
    const cancelOrder = async () => {
        const tableToUpdate = viewingTableFromAllTables || selectedTable;
        if (!tableToUpdate) return;

        const billItems = billsRef.current[tableToUpdate];
        if (!billItems || billItems.length === 0) { alert('No items to cancel'); return; }

        if (window.confirm(`Cancel this order for Table ${tableToUpdate}? This will NOT be saved to reports.`)) {
            try {
                billsRef.current = { ...billsRef.current, [tableToUpdate]: [] };
                setBills(prev => ({ ...prev, [tableToUpdate]: [] }));
                parcelTablesRef.current = { ...parcelTablesRef.current, [tableToUpdate]: false };
                setParcelTables(prev => ({ ...prev, [tableToUpdate]: false }));
                await enqueueSave(tableToUpdate, []);
                setShowCartDrawer(false);
                setViewingTableFromAllTables(null);
            } catch (error) {
                console.error('Error cancelling order:', error);
                alert('Failed to cancel order. Please try again.');
            }
        }
    };

    const handleAllTablesTableClick = (tableNum) => { setViewingTableFromAllTables(tableNum); setShowCartDrawer(true); };
    const handleCloseDrawer = () => { setShowCartDrawer(false); setViewingTableFromAllTables(null); };
    const handleChangeLang = (code) => { saveLanguage(code); setLang(code); };

    // Moves the current order to another table. Re-checks occupancy against
    // billsRef (the freshest known state) at the moment of the tap, not a
    // snapshot from when the picker opened, in case another device changed
    // things in the meantime.
    const shiftOrderToTable = async (destTable) => {
        const sourceTable = viewingTableFromAllTables || selectedTable;
        if (!sourceTable || destTable === sourceTable) return;

        const destItems = billsRef.current[destTable] || [];
        if (destItems.length > 0) {
            alert(`${t('tableLabel', lang)} ${destTable} ${t('destinationOccupied', lang)}`);
            return;
        }

        const sourceItems = billsRef.current[sourceTable] || [];
        if (sourceItems.length === 0) { setShowShiftModal(false); return; }

        const sourceIsParcel = !!parcelTablesRef.current[sourceTable];

        const newBills = { ...billsRef.current, [destTable]: sourceItems, [sourceTable]: [] };
        billsRef.current = newBills;
        setBills(newBills);
        parcelTablesRef.current = { ...parcelTablesRef.current, [destTable]: sourceIsParcel, [sourceTable]: false };
        setParcelTables(prev => ({ ...prev, [destTable]: sourceIsParcel, [sourceTable]: false }));
        setShowShiftModal(false);

        // The cart view follows the order to its new table.
        if (selectedTable === sourceTable) setSelectedTable(destTable);
        if (viewingTableFromAllTables === sourceTable) setViewingTableFromAllTables(destTable);

        await Promise.all([
            enqueueSave(sourceTable, []),
            enqueueSave(destTable, sourceItems),
        ]);
    };

    // One-tap shortcut from the cart drawer (opened via All Tables or Home):
    // select this table, switch to Home, and close the drawer so staff can
    // add items immediately instead of closing, reselecting, then adding.
    const addMoreToTable = () => {
        const table = viewingTableFromAllTables || selectedTable;
        if (!table) return;
        setSelectedTable(table);
        setActiveTab('home');
        setShowCartDrawer(false);
        setViewingTableFromAllTables(null);
    };

    // Marks/unmarks the currently open table's order as a parcel (takeaway)
    // order. Persisted via the same save queue as items, and carried into
    // completed_bills on Bill Paid for analytics.
    const toggleParcelForTable = async () => {
        const table = viewingTableFromAllTables || selectedTable;
        if (!table) return;
        const next = !parcelTablesRef.current[table];
        parcelTablesRef.current = { ...parcelTablesRef.current, [table]: next };
        setParcelTables(prev => ({ ...prev, [table]: next }));
        await enqueueSave(table, billsRef.current[table] || []);
    };

    const currentBill = selectedTable ? bills[selectedTable] || [] : [];
    const total = currentBill.reduce((sum, item) => sum + item.price * item.qty, 0);
    const cartItemCount = currentBill.reduce((sum, item) => sum + item.qty, 0);

    const viewingBill = viewingTableFromAllTables ? bills[viewingTableFromAllTables] || [] : currentBill;
    const viewingTotal = viewingBill.reduce((sum, item) => sum + item.price * item.qty, 0);

    const getItemQty = (itemId) => {
        if (!selectedTable) return 0;
        const item = currentBill.find(b => b.menu_item_id === itemId);
        return item ? item.qty : 0;
    };

    if (loading) {
        return <div className="flex items-center justify-center h-screen"><div className="text-xl">{t('loading', lang)}</div></div>;
    }

    return (
        <div className="flex flex-col h-screen bg-gray-50">

            <Header
                onCartClick={() => setShowCartDrawer(true)}
                cartItemCount={cartItemCount}
                currentTab={activeTab}
                onSettingsClick={() => setShowSettings(true)}
                onAdminClick={() => setActiveTab('admin')}
                onHomeClick={() => setActiveTab('home')}
                lang={lang}
            />

            {activeTab === 'home' && (
                <>
                    <div className="md:hidden sticky top-14 z-40 bg-white border-b px-4 py-2">
                        <button
                            onClick={() => setShowTableModal(true)}
                            className="w-full py-3 bg-orange-500 text-white rounded-xl font-bold text-lg active:bg-orange-600 flex justify-between items-center px-6"
                        >
                            <span>{selectedTable ? `${t('tableLabel', lang)} ${selectedTable}` : t('selectTable', lang)}</span>
                            {selectedTable && total > 0 && <span className="bg-white text-black px-3 py-1 rounded-xl font-bold text-lg">₹{total}</span>}
                        </button>
                    </div>
                    <div className="md:hidden">
                        <CategoryPills categories={categories} selectedCategory={selectedCategory} onSelectCategory={setSelectedCategory} lang={lang} categoryMrMap={categoryMrMap} />
                    </div>
                </>
            )}

            <main className="flex flex-1 overflow-hidden pb-16 md:pb-0">
                {activeTab === 'home' ? (
                    <>
                        <DesktopTableGrid tables={tables} bills={bills} parcelTables={parcelTables} selectedTable={selectedTable} onSelectTable={setSelectedTable} />

                        <div className="flex flex-col w-full md:w-[57%] border-r border-gray-300">
                            <div className="hidden md:block sticky top-0 z-10 bg-white border-b px-4 py-3">
                                <div className="flex gap-2 overflow-x-auto scrollbar-hide">
                                    <button
                                        onClick={() => setSelectedCategory(null)}
                                        className={`px-4 py-2 rounded-full whitespace-nowrap font-medium ${selectedCategory === null ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                    >
                                        {t('fav', lang)}
                                    </button>
                                    {categories.map(cat => (
                                        <button
                                            key={cat}
                                            onClick={() => setSelectedCategory(cat)}
                                            className={`px-4 py-2 rounded-full whitespace-nowrap font-medium ${selectedCategory === cat ? 'bg-orange-500 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
                                        >
                                            {translateCategory(cat, lang, categoryMrMap)}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Fixed-size cards, 3 per row, content-start so a short list doesn't stretch to fill the panel */}
                            <div className="flex-1 grid grid-cols-3 auto-rows-min content-start gap-2 md:gap-3 p-3 md:p-4 overflow-y-auto bg-white w-full">
                                {filteredMenu.map((item) => (
                                    <MenuItem
                                        key={item.id}
                                        item={item}
                                        onAddItem={addItemToBill}
                                        currentQty={getItemQty(item.id)}
                                        lang={lang}
                                    />
                                ))}
                            </div>
                        </div>

                        <BillSection
                            selectedTable={selectedTable}
                            currentBill={currentBill}
                            total={total}
                            onChangeQuantity={changeQuantity}
                            onCancelOrder={cancelOrder}
                            onMarkPaid={markBillPaid}
                            lang={lang}
                        />
                    </>
                ) : activeTab === 'allTables' ? (
                    <AllTablesGrid tables={tables} bills={bills} parcelTables={parcelTables} onTableClick={handleAllTablesTableClick} />
                ) : (
                    <AdminGrid navigate={navigate} onBackToBilling={() => setActiveTab('home')} />
                )}
            </main>

            <BottomNavigation activeTab={activeTab} onTabChange={setActiveTab} lang={lang} />

            {showTableModal && (
                <TableSelectorModal tables={tables} selectedTable={selectedTable} onSelectTable={setSelectedTable} onClose={() => setShowTableModal(false)} lang={lang} />
            )}

            {showCartDrawer && (
                <CartDrawer
                    selectedTable={viewingTableFromAllTables || selectedTable}
                    currentBill={viewingBill}
                    total={viewingTotal}
                    onChangeQuantity={changeQuantity}
                    onCancelOrder={cancelOrder}
                    onMarkPaid={markBillPaid}
                    onAddMore={addMoreToTable}
                    onShiftTable={() => setShowShiftModal(true)}
                    isParcel={!!parcelTables[viewingTableFromAllTables || selectedTable]}
                    onToggleParcel={toggleParcelForTable}
                    onClose={handleCloseDrawer}
                    lang={lang}
                />
            )}

            {showShiftModal && (
                <ShiftTableModal
                    tables={tables}
                    sourceTable={viewingTableFromAllTables || selectedTable}
                    bills={bills}
                    onSelectDestination={shiftOrderToTable}
                    onClose={() => setShowShiftModal(false)}
                    lang={lang}
                />
            )}

            {showSettings && (
                <SettingsModal lang={lang} onChangeLang={handleChangeLang} onClose={() => setShowSettings(false)} />
            )}
        </div>
    );
}