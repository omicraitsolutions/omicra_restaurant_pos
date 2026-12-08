// Simple, dependency-free i18n setup.
// Add more languages later by adding another key to UI_STRINGS / ITEM_NAME_MR / CATEGORY_MR.
// ITEM_NAME_MR / CATEGORY_MR are left empty as an example — fill in this
// client's own menu item / category names if Marathi support is needed.

export const LANGUAGES = [
    { code: 'en', label: 'English' },
    { code: 'mr', label: 'मराठी' },
];

export const UI_STRINGS = {
    en: {
        appName: 'Omicra Restaurant', // change to the client's restaurant name for a client deployment
        selectTable: 'Select Table',
        tableLabel: 'Table',
        cart: 'Cart',
        all: 'All',
        fav: 'Fav',
        home: 'Home',
        allTables: 'All Tables',
        total: 'Total',
        billPaid: 'Bill Paid',
        cancelOrder: 'Cancel Order',
        noItemsAdded: 'No items added',
        billFor: 'Bill - Table',
        billSelectTable: 'Bill - Select a Table',
        rate: 'Rate',
        each: 'each',
        installApp: '📱 Install App',
        installNow: 'Install Now',
        loading: 'Loading...',
        settings: 'Settings',
        language: 'Language',
        updateMenu: 'Update Menu',
        orderHistory: 'Order History',
        close: 'Close',
        confirm: 'Confirm',
        addNewItem: 'Add New Item',
        itemName: 'Item Name',
        category: 'Category',
        price: 'Price',
        save: 'Save',
        cancel: 'Cancel',
        hide: 'Hide',
        unhide: 'Unhide',
        hidden: 'Hidden',
        deleteItem: 'Delete',
        newItemAdded: 'New item added to the menu.',
        fillAllFields: 'Please fill in all required fields.',
        confirmDeleteCustomItem: 'Remove this item from the menu?',
        savingChanges: 'Saving...',
        noFavoritesYet: 'No favorites yet — items ordered most often will show up here.',
        addMore: 'Add More',
        shiftTable: 'Shift Table',
        shiftToTable: 'Shift Order To...',
        shiftInstructions: 'Pick an empty table to move this order to.',
        occupiedClearFirst: 'Occupied — clear first',
        destinationOccupied: 'already has an order — clear that bill first before shifting here.',
        parcel: 'Parcel',
        switchToMarathi: 'मराठी',
        switchToEnglish: 'English',
    },
    mr: {
        appName: 'ओमिक्रा रेस्टॉरंट',
        selectTable: 'टेबल निवडा',
        tableLabel: 'टेबल',
        cart: 'कार्ट',
        all: 'सर्व',
        fav: 'आवडते',
        home: 'होम',
        allTables: 'सर्व टेबल्स',
        total: 'एकूण',
        billPaid: 'बिल भरले',
        cancelOrder: 'ऑर्डर रद्द करा',
        noItemsAdded: 'कोणतीही वस्तू जोडलेली नाही',
        billFor: 'बिल - टेबल',
        billSelectTable: 'बिल - टेबल निवडा',
        rate: 'दर',
        each: 'प्रत्येकी',
        installApp: '📱 अ‍ॅप इंस्टॉल करा',
        installNow: 'आता इंस्टॉल करा',
        loading: 'लोड होत आहे...',
        settings: 'सेटिंग्ज',
        language: 'भाषा',
        updateMenu: 'मेनू अपडेट करा',
        orderHistory: 'ऑर्डर इतिहास',
        close: 'बंद करा',
        confirm: 'निश्चित करा',
        addNewItem: 'नवीन वस्तू जोडा',
        itemName: 'वस्तूचे नाव',
        category: 'विभाग',
        price: 'किंमत',
        save: 'सेव्ह करा',
        cancel: 'रद्द करा',
        hide: 'लपवा',
        unhide: 'दाखवा',
        hidden: 'लपवलेले',
        deleteItem: 'काढून टाका',
        newItemAdded: 'मेनूमध्ये नवीन वस्तू जोडली.',
        fillAllFields: 'कृपया सर्व आवश्यक माहिती भरा.',
        confirmDeleteCustomItem: 'ही वस्तू मेनूमधून काढून टाकायची का?',
        savingChanges: 'सेव्ह होत आहे...',
        noFavoritesYet: 'अजून आवडते काहीच नाही — वारंवार मागवलेल्या वस्तू इथे दिसतील.',
        addMore: 'आणखी जोडा',
        shiftTable: 'टेबल बदला',
        shiftToTable: 'ऑर्डर या टेबलवर हलवा...',
        shiftInstructions: 'ऑर्डर हलवण्यासाठी रिकामे टेबल निवडा.',
        occupiedClearFirst: 'व्याप्त — आधी क्लिअर करा',
        destinationOccupied: 'वर आधीच ऑर्डर आहे — इथे हलवण्यापूर्वी ते बिल आधी क्लिअर करा.',
        parcel: 'पार्सल',
        switchToMarathi: 'मराठी',
        switchToEnglish: 'English',
    },
};

export function t(key, lang) {
    const dict = UI_STRINGS[lang] || UI_STRINGS.en;
    return dict[key] ?? UI_STRINGS.en[key] ?? key;
}

// Menu item names/categories are admin-editable per client (see Update Menu),
// so their Marathi translations live on the menu_items row itself
// (name_mr / category_mr) rather than in a hardcoded map here. Falls back to
// the English value whenever a Marathi one hasn't been filled in.

// `item` is a menu_items row (or a bill line item carrying the same shape).
export function translateItemName(item, lang) {
    if (!item) return '';
    if (lang !== 'mr') return item.name;
    return item.name_mr?.trim() || item.name;
}

// `categoryMrMap` is { category -> category_mr }, built from the current
// menu item list (see buildCategoryTranslationMap below) since category is
// just a free-text field repeated across items, not its own table.
export function translateCategory(category, lang, categoryMrMap = {}) {
    if (lang !== 'mr') return category;
    return categoryMrMap[category]?.trim() || category;
}

export function buildCategoryTranslationMap(menuItems) {
    const map = {};
    (menuItems || []).forEach(item => {
        if (item.category_mr?.trim() && !map[item.category]) {
            map[item.category] = item.category_mr.trim();
        }
    });
    return map;
}