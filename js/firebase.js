/* ==========================================================================
   M-NAZ FABRICS — FIREBASE CONFIGURATION & DATABASE LAYER (js/firebase.js)
   Connected exclusively to the M-Naz Fabrics Firebase Project (mnazfabrics)
   ========================================================================== */

// --- 1. OFFICIAL M-NAZ FABRICS FIREBASE CONFIGURATION ---
const firebaseConfig = {
    apiKey: "AIzaSyBPczceDuXYjkOSTmHhp7S6C_JfYIc8a-8",
    authDomain: "mnazfabrics.firebaseapp.com",
    projectId: "mnazfabrics",
    storageBucket: "mnazfabrics.firebasestorage.app",
    messagingSenderId: "869707737350",
    appId: "1:869707737350:web:df481242fe1911f010d687",
    measurementId: "G-37RV9ZFQ57"
};

// ImgBB API Key for hosted product image uploads
const IMGBB_API_KEY = "bd00302a227b9a78705f078442d39a73";

// Firestore Collection Names
const PRODUCTS_COLLECTION = "mnaz_products";
const CATEGORIES_COLLECTION = "mnaz_categories";
const ORDERS_COLLECTION = "mnaz_orders";
const SETTINGS_COLLECTION = "mnaz_settings";

// Brand Constants
const BRAND_INFO = {
    name: "M-Naz Collection",
    website: "mnazcollection.com",
    mainPhone: "03054590070",
    secondPhone: "03224647871",
    whatsappNumber: "923054590070",
    whatsappLink: "https://wa.me/923054590070",
    email: "info@mnazcollection.com",
    address: "M-Naz Collection Store, Pakistan",
    businessHours: "Mon - Sun: 10:00 AM - 10:00 PM",
    logo: "https://i.postimg.cc/gknNRp7G/Whats-App-Image-2026-10-01-at-6-43-20-PM.jpg",
    socials: {
        tiktok: "https://www.tiktok.com/@ghulammustfa814",
        instagram: "https://www.instagram.com/reel/Ddxu0CNsCx1/?stkn=MTI2ZjVxejF5amdmOA==",
        facebook: "https://www.facebook.com/mustafa.amin.686832/",
        youtube: "https://www.youtube.com/@MNazCollection"
    }
};

// Default Website Content & Delivery Settings
const DEFAULT_SITE_SETTINGS = {
    deliveryCharges: 250,
    freeDeliveryThreshold: 10000,
    topBarText: "M-NAZ COLLECTION — QUALITY YOU CAN TRUST | NATIONWIDE DELIVERY ACROSS PAKISTAN | WHATSAPP: 0305-4590070",
    promoTitle: "Upgrade Your Wardrobe With M-Naz Collection",
    promoSubtitle: "Explore our latest Unstitched, Stitched, 2-Piece, 3-Piece, and Seasonal Collections with special discounts and fast delivery across Pakistan.",
    promoDiscountTag: "SPECIAL SEASONAL OFFERS",
    contactEmail: "info@mnazcollection.com",
    contactAddress: "M-Naz Collection Store, Pakistan",
    businessHours: "Monday – Sunday: 10:00 AM – 10:00 PM",
    imgbbApiKey: "bd00302a227b9a78705f078442d39a73"
};

// --- 2. MAIN PRODUCT CATEGORIES (12 Required Categories) ---
const DEFAULT_MNAZ_CATEGORIES = [
    {
        id: "cat-unstitched",
        name: "Unstitched",
        image: "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg",
        sortOrder: 0
    },
    {
        id: "cat-stitched",
        name: "Stitched",
        image: "https://i.postimg.cc/8zwp3NKq/Whats-App-Image-2026-09-27-at-1-13-16-PM.jpg",
        sortOrder: 1
    },
    {
        id: "cat-2-piece",
        name: "2-Piece",
        image: "https://i.postimg.cc/kg7MfBsn/Whats-App-Image-2026-09-27-at-1-13-17-PM.jpg",
        sortOrder: 2
    },
    {
        id: "cat-3-piece",
        name: "3-Piece",
        image: "https://i.postimg.cc/52p4Gb7T/Whats-App-Image-2026-09-27-at-1-13-18-PM.jpg",
        sortOrder: 3
    },
    {
        id: "cat-shirts",
        name: "Shirts",
        image: "https://i.postimg.cc/3x986YfT/Whats-App-Image-2026-09-27-at-1-13-19-PM.jpg",
        sortOrder: 4
    },
    {
        id: "cat-trousers",
        name: "Trousers",
        image: "https://i.postimg.cc/0yZk3PX8/Whats-App-Image-2026-09-27-at-1-13-20-PM.jpg",
        sortOrder: 5
    },
    {
        id: "cat-dupattas",
        name: "Dupattas",
        image: "https://i.postimg.cc/L8v972Qm/Whats-App-Image-2026-09-27-at-1-13-20-PM-(1).jpg",
        sortOrder: 6
    },
    {
        id: "cat-men",
        name: "Men",
        image: "https://i.postimg.cc/52p4Gb7T/Whats-App-Image-2026-09-27-at-1-13-18-PM.jpg",
        sortOrder: 7
    },
    {
        id: "cat-women",
        name: "Women",
        image: "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg",
        sortOrder: 8
    },
    {
        id: "cat-kids",
        name: "Kids",
        image: "https://i.postimg.cc/8zwp3NKq/Whats-App-Image-2026-09-27-at-1-13-16-PM.jpg",
        sortOrder: 9
    },
    {
        id: "cat-new-arrivals",
        name: "New Arrivals",
        image: "https://i.postimg.cc/0yZk3PX8/Whats-App-Image-2026-09-27-at-1-13-20-PM.jpg",
        sortOrder: 10
    },
    {
        id: "cat-sale",
        name: "Sale / Discount",
        image: "https://i.postimg.cc/L8v972Qm/Whats-App-Image-2026-09-27-at-1-13-20-PM-(1).jpg",
        sortOrder: 11
    }
];

// --- 3. INITIAL AUTHENTIC PRODUCTS (Provided M-Naz Collection Images) ---
const INITIAL_MNAZ_PRODUCTS = [
    {
        id: "mnaz-prod-101",
        articleCode: "MNZ-101",
        name: "M-Naz Royal Embroidered Unstitched 3-Piece",
        brand: "M-Naz Collection",
        category: "Unstitched",
        price: 4100,
        salePrice: 3450,
        oldPrice: 4100,
        discountType: "fixed",
        discountValue: 650,
        colors: ["Emerald", "Black", "Ivory"],
        sizes: ["Unstitched"],
        fabric: "Premium Lawn",
        stockQty: 25,
        soldQty: 4,
        enabled: true,
        featured: true,
        isNewArrival: true,
        isSale: true,
        thumbnail: "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg",
        images: [
            "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg",
            "https://i.postimg.cc/8zwp3NKq/Whats-App-Image-2026-09-27-at-1-13-16-PM.jpg"
        ],
        desc: "Exquisite unstitched 3-piece suit crafted from pure lawn fabric. Features intricate neckline embroidery, printed dupatta, and dyed trousers.",
        sortOrder: 0
    },
    {
        id: "mnaz-prod-102",
        articleCode: "MNZ-102",
        name: "M-Naz Classic Soft Cotton 2-Piece Suit",
        brand: "M-Naz Collection",
        category: "2-Piece",
        price: 3850,
        salePrice: 3250,
        oldPrice: 3850,
        discountType: "fixed",
        discountValue: 600,
        colors: ["Ivory", "Beige", "Olive"],
        sizes: ["Unstitched", "S", "M", "L"],
        fabric: "100% Soft Cotton",
        stockQty: 30,
        soldQty: 6,
        enabled: true,
        featured: true,
        isNewArrival: false,
        isSale: true,
        thumbnail: "https://i.postimg.cc/8zwp3NKq/Whats-App-Image-2026-09-27-at-1-13-16-PM.jpg",
        images: [
            "https://i.postimg.cc/8zwp3NKq/Whats-App-Image-2026-09-27-at-1-13-16-PM.jpg",
            "https://i.postimg.cc/kg7MfBsn/Whats-App-Image-2026-09-27-at-1-13-17-PM.jpg"
        ],
        desc: "Breathable all-season pure cotton 2-piece set with subtle woven textures. Perfect for daily wear and relaxed formal events.",
        sortOrder: 1
    },
    {
        id: "mnaz-prod-103",
        articleCode: "MNZ-103",
        name: "M-Naz Heritage Festive Printed Ensemble",
        brand: "M-Naz Collection",
        category: "3-Piece",
        price: 4600,
        salePrice: 3950,
        oldPrice: 4600,
        discountType: "fixed",
        discountValue: 650,
        colors: ["Mustard Gold", "Navy Blue", "Rust"],
        sizes: ["Unstitched", "M", "L"],
        fabric: "Jacquard Lawn",
        stockQty: 18,
        soldQty: 5,
        enabled: true,
        featured: true,
        isNewArrival: true,
        isSale: false,
        thumbnail: "https://i.postimg.cc/kg7MfBsn/Whats-App-Image-2026-09-27-at-1-13-17-PM.jpg",
        images: [
            "https://i.postimg.cc/kg7MfBsn/Whats-App-Image-2026-09-27-at-1-13-17-PM.jpg",
            "https://i.postimg.cc/52p4Gb7T/Whats-App-Image-2026-09-27-at-1-13-18-PM.jpg"
        ],
        desc: "Festive unstitched ensemble featuring rich floral and geometric patterns with an opulent zari-infused border.",
        sortOrder: 2
    },
    {
        id: "mnaz-prod-104",
        articleCode: "MNZ-104",
        name: "M-Naz Contemporary Stitched Ready-to-Wear Shirt",
        brand: "M-Naz Collection",
        category: "Stitched",
        price: 2950,
        salePrice: 2450,
        oldPrice: 2950,
        discountType: "fixed",
        discountValue: 500,
        colors: ["Charcoal", "Teal", "White"],
        sizes: ["S", "M", "L", "XL"],
        fabric: "Slub Cotton",
        stockQty: 22,
        soldQty: 9,
        enabled: true,
        featured: true,
        isNewArrival: true,
        isSale: true,
        thumbnail: "https://i.postimg.cc/52p4Gb7T/Whats-App-Image-2026-09-27-at-1-13-18-PM.jpg",
        images: [
            "https://i.postimg.cc/52p4Gb7T/Whats-App-Image-2026-09-27-at-1-13-18-PM.jpg",
            "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg"
        ],
        desc: "Modern silhouette ready-to-wear kurta tailored to perfection. Lightweight, breathable, and designed with contemporary details.",
        sortOrder: 3
    }
];

const DEFAULT_MNAZ_PRODUCTS = INITIAL_MNAZ_PRODUCTS;

// --- 4. INITIALIZE FIREBASE SERVICES (Firestore, Auth, Storage) ---
let db = null;
let auth = null;
let storage = null;

try {
    if (typeof firebase !== "undefined") {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        db = firebase.firestore();
        if (db && typeof db.settings === "function") {
            try {
                // Force HTTP long-polling so WebChannel never hangs for 10s behind proxies or iframes
                db.settings({
                    experimentalForceLongPolling: true,
                    merge: true
                });
            } catch (settingsErr) {
                console.warn("Firestore transport settings notice:", settingsErr);
            }
        }
        auth = firebase.auth();
        if (typeof firebase.storage === "function") {
            storage = firebase.storage();
        }
        window.db = db;
        window.auth = auth;
        window.storage = storage;
    }
} catch (err) {
    console.warn("Firebase initialization notice:", err);
}

// Global Application Data State
window.allProducts = [];
window.allCategories = [...DEFAULT_MNAZ_CATEGORIES];
window.allOrders = [];
window.siteSettings = { ...DEFAULT_SITE_SETTINGS };

// Load cached state from localStorage
try {
    const savedCats = localStorage.getItem("mnaz_v2_categories");
    if (savedCats) {
        const parsedCats = JSON.parse(savedCats);
        if (Array.isArray(parsedCats) && parsedCats.length > 0) {
            window.allCategories = parsedCats;
        }
    }
    const savedProds = localStorage.getItem("mnaz_v2_products");
    if (savedProds) {
        const parsedProds = JSON.parse(savedProds);
        if (Array.isArray(parsedProds)) {
            window.allProducts = parsedProds;
        }
    } else {
        // Initialize once on first install with the authentic initial products
        window.allProducts = INITIAL_MNAZ_PRODUCTS.map((p, i) => normalizeProduct(p, i));
        localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    }
    const savedOrders = localStorage.getItem("mnaz_v2_orders");
    if (savedOrders) {
        const parsedOrders = JSON.parse(savedOrders);
        if (Array.isArray(parsedOrders)) {
            window.allOrders = parsedOrders;
        }
    }
    const savedSettings = localStorage.getItem("mnaz_v2_settings");
    if (savedSettings) {
        window.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(savedSettings) };
    }
} catch (e) {
    console.warn("Cache read skipped:", e);
}

// Helper to normalize product fields
function normalizeProduct(p, index = 0) {
    const regularPrice = Number(p.regularPrice || p.oldPrice || p.price) || 0;
    const salePrice = p.salePrice !== undefined && p.salePrice !== null && p.salePrice !== "" ? Number(p.salePrice) : null;
    const effectivePrice = salePrice && salePrice < regularPrice ? salePrice : (Number(p.price) || regularPrice);
    const oldPrice = salePrice && salePrice < regularPrice ? regularPrice : (Number(p.oldPrice) || null);

    // Normalize images array
    let imagesArr = [];
    if (Array.isArray(p.images) && p.images.length > 0) {
        imagesArr = p.images.filter(Boolean);
    } else if (p.thumbnail) {
        imagesArr = [p.thumbnail];
    } else {
        imagesArr = ["https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg"];
    }

    return {
        id: p.id || "mnaz-prod-" + Date.now() + "-" + index,
        articleCode: p.articleCode || `MNZ-${101 + index}`,
        name: p.name || "M-Naz Collection Ensemble",
        brand: p.brand || "M-Naz Collection",
        category: p.category || "Unstitched",
        price: effectivePrice,
        regularPrice: regularPrice || effectivePrice,
        salePrice: salePrice,
        oldPrice: oldPrice,
        discountType: p.discountType || "none",
        discountValue: Number(p.discountValue) || 0,
        colors: Array.isArray(p.colors) && p.colors.length > 0 ? p.colors : ["Standard"],
        sizes: Array.isArray(p.sizes) && p.sizes.length > 0 ? p.sizes : ["Unstitched"],
        fabric: p.fabric || "Premium Fabric",
        stockQty: p.stockQty !== undefined ? Number(p.stockQty) : 20,
        soldQty: p.soldQty !== undefined ? Number(p.soldQty) : 0,
        enabled: p.enabled !== false,
        featured: Boolean(p.featured),
        isNewArrival: Boolean(p.isNewArrival),
        isSale: Boolean(p.isSale || (oldPrice && oldPrice > effectivePrice)),
        thumbnail: imagesArr[0],
        images: imagesArr,
        desc: p.desc || "Premium quality fabric by M-Naz Collection.",
        sortOrder: p.sortOrder !== undefined ? Number(p.sortOrder) : index,
        updatedAt: p.updatedAt || Date.now()
    };
}

window.allProducts = window.allProducts.map((p, i) => normalizeProduct(p, i));

// Helper to decode Firestore REST value objects when falling back to REST API
function decodeFirestoreRestValue(val) {
    if (!val || typeof val !== "object") return val;
    if ("stringValue" in val) return val.stringValue;
    if ("integerValue" in val) return Number(val.integerValue);
    if ("doubleValue" in val) return Number(val.doubleValue);
    if ("booleanValue" in val) return Boolean(val.booleanValue);
    if ("nullValue" in val) return null;
    if ("timestampValue" in val) return Date.parse(val.timestampValue) || val.timestampValue;
    if ("arrayValue" in val) {
        return Array.isArray(val.arrayValue.values)
            ? val.arrayValue.values.map(decodeFirestoreRestValue)
            : [];
    }
    if ("mapValue" in val) {
        const obj = {};
        const fields = val.mapValue.fields || {};
        Object.keys(fields).forEach((k) => {
            obj[k] = decodeFirestoreRestValue(fields[k]);
        });
        return obj;
    }
    return null;
}

function decodeFirestoreRestDoc(doc) {
    const out = {};
    const fields = doc.fields || {};
    Object.keys(fields).forEach((k) => {
        out[k] = decodeFirestoreRestValue(fields[k]);
    });
    if (doc.name) {
        const parts = doc.name.split("/");
        out.id = parts[parts.length - 1];
    }
    return out;
}

async function syncFirestoreRestFallback() {
    if (window.firebaseProductsLoaded) return;
    const baseUrl = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents`;
    try {
        const [prodRes, catRes] = await Promise.all([
            fetch(`${baseUrl}/${PRODUCTS_COLLECTION}?pageSize=100`),
            fetch(`${baseUrl}/${CATEGORIES_COLLECTION}?pageSize=50`)
        ]);
        if (catRes.ok) {
            const catJson = await catRes.json();
            if (Array.isArray(catJson.documents) && catJson.documents.length > 0) {
                const loadedCats = catJson.documents.map(decodeFirestoreRestDoc);
                loadedCats.forEach((d) => {
                    if (d.sortOrder === undefined) d.sortOrder = 999;
                });
                loadedCats.sort((a, b) => a.sortOrder - b.sortOrder);
                window.allCategories = loadedCats;
                localStorage.setItem("mnaz_v2_categories", JSON.stringify(loadedCats));
                if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
            }
        }
        if (prodRes.ok) {
            const prodJson = await prodRes.json();
            if (Array.isArray(prodJson.documents)) {
                const loadedProds = prodJson.documents.map((doc, idx) =>
                    normalizeProduct(decodeFirestoreRestDoc(doc), idx)
                );
                loadedProds.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                window.allProducts = loadedProds;
                localStorage.setItem("mnaz_v2_products", JSON.stringify(loadedProds));
                window.firebaseProductsLoaded = true;
                if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
            }
        }
    } catch (restErr) {
        console.warn("Firestore REST sync notice:", restErr.message || restErr);
    }
}

// --- 5. REAL-TIME FIREBASE LISTENERS ---
function initFirebaseListeners() {
    if (!db) {
        console.warn("Firebase Firestore not initialized. Using cached data.");
        if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
        return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (!window.__mnazOnlineListenerAdded) {
            window.__mnazOnlineListenerAdded = true;
            window.addEventListener("online", () => {
                initFirebaseListeners();
            }, { once: true });
        }
        if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
        return;
    }

    if (window.__mnazListenersInitialized) return;
    window.__mnazListenersInitialized = true;

    // 1. Categories Listener
    db.collection(CATEGORIES_COLLECTION).onSnapshot(
        (snap) => {
            if (!snap.empty) {
                const loadedCats = [];
                snap.forEach((doc) => {
                    const d = doc.data();
                    d.id = doc.id;
                    if (d.sortOrder === undefined) d.sortOrder = 999;
                    loadedCats.push(d);
                });
                loadedCats.sort((a, b) => a.sortOrder - b.sortOrder);
                window.allCategories = loadedCats;
                localStorage.setItem("mnaz_v2_categories", JSON.stringify(loadedCats));
            } else if (!snap.metadata || !snap.metadata.fromCache) {
                seedDefaultCategoriesToFirebase();
            }
            if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
        },
        (err) => {
            console.warn("Categories listener notice:", err.message);
            if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
        }
    );

    // 2. Products Listener (Pure Firestore data — does not force fake demo items)
    db.collection(PRODUCTS_COLLECTION).onSnapshot(
        (snap) => {
            if (snap.empty && snap.metadata && snap.metadata.fromCache) {
                return;
            }
            const loadedProds = [];
            let idx = 0;
            snap.forEach((doc) => {
                const d = doc.data();
                d.id = doc.id;
                loadedProds.push(normalizeProduct(d, idx++));
            });
            loadedProds.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
            window.allProducts = loadedProds;
            localStorage.setItem("mnaz_v2_products", JSON.stringify(loadedProds));
            window.firebaseProductsLoaded = true;
            if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
        },
        (err) => {
            console.warn("Products Firestore listener notice:", err.message);
            window.firebaseProductsError = err.message;
            syncFirestoreRestFallback();
            if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
        }
    );

    // 3. Orders Listener
    db.collection(ORDERS_COLLECTION).onSnapshot(
        (snap) => {
            if (!snap.empty) {
                const loadedOrders = [];
                snap.forEach((doc) => {
                    const d = doc.data();
                    d.id = doc.id;
                    loadedOrders.push(d);
                });
                loadedOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                window.allOrders = loadedOrders;
                localStorage.setItem("mnaz_v2_orders", JSON.stringify(loadedOrders));
            }
            if (typeof window.onOrdersUpdated === "function") window.onOrdersUpdated();
        },
        (err) => {
            console.warn("Orders listener notice:", err.message);
        }
    );

    // 4. Website Settings Listener
    db.collection(SETTINGS_COLLECTION).doc("general").onSnapshot(
        (docSnap) => {
            if (docSnap.exists) {
                window.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...docSnap.data() };
                localStorage.setItem("mnaz_v2_settings", JSON.stringify(window.siteSettings));
                if (typeof window.onSiteSettingsUpdated === "function") window.onSiteSettingsUpdated();
            }
        },
        () => {}
    );

    // Safety REST fallback if streaming listener hasn't resolved after 4 seconds
    setTimeout(() => {
        if (!window.firebaseProductsLoaded) {
            syncFirestoreRestFallback();
        }
    }, 4000);
}

// --- 6. IMGBB IMAGE UPLOAD API INTEGRATION ---
// Direct, robust upload to ImgBB API with automatic Base64 fallback for browser reliability
async function uploadImageToImgBB(file) {
    if (!file) {
        throw new Error("No image file selected for upload.");
    }

    // If already a hosted URL, return as-is
    if (typeof file === "string" && (file.startsWith("http://") || file.startsWith("https://"))) {
        return file;
    }

    if (file.size && file.size > 32 * 1024 * 1024) {
        throw new Error(`Image "${file.name || "File"}" exceeds maximum 32MB limit.`);
    }

    const apiKey = (window.siteSettings && window.siteSettings.imgbbApiKey) || IMGBB_API_KEY;
    if (!apiKey) {
        throw new Error("ImgBB API Key is missing. Please set your ImgBB API key in Website Settings.");
    }

    // Method A: Direct multipart/form-data with File object
    try {
        const formData = new FormData();
        formData.append("image", file);
        if (file.name) {
            formData.append("name", file.name.replace(/\.[^/.]+$/, ""));
        }

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            body: formData
        });

        if (response.ok) {
            const json = await response.json();
            if (json && json.success && json.data) {
                const url = json.data.url || json.data.display_url || (json.data.image && json.data.image.url);
                if (url) return url;
            }
        }
    } catch (directErr) {
        console.warn("ImgBB direct upload attempt failed, trying base64 fallback:", directErr);
    }

    // Method B: Convert to Base64 and upload (100% CORS and buffer compatible)
    try {
        const base64String = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                const res = reader.result;
                const rawBase64 = typeof res === "string" ? (res.split(",")[1] || res) : "";
                resolve(rawBase64);
            };
            reader.onerror = (e) => reject(new Error("Failed reading image file: " + e));
            reader.readAsDataURL(file);
        });

        if (!base64String) {
            throw new Error("Could not process image file into Base64 format.");
        }

        const formData = new FormData();
        formData.append("image", base64String);
        if (file.name) {
            formData.append("name", file.name.replace(/\.[^/.]+$/, ""));
        }

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            body: formData
        });

        const json = await response.json();
        if (response.ok && json && json.success && json.data) {
            const url = json.data.url || json.data.display_url || (json.data.image && json.data.image.url);
            if (url) return url;
        }

        const errDetail = (json && json.error && json.error.message) || (json && json.status_txt) || `HTTP ${response.status}`;
        throw new Error(`ImgBB API Error: ${errDetail}`);
    } catch (b64Err) {
        throw new Error(b64Err.message || "Failed uploading image to ImgBB.");
    }
}

// Upload Image Helper (ImgBB primary, with Storage fallback if active)
async function uploadImageToFirebaseStorage(file, folder = "products") {
    try {
        return await uploadImageToImgBB(file);
    } catch (imgbbErr) {
        console.warn("ImgBB upload error:", imgbbErr.message);
        if (storage && auth && auth.currentUser) {
            try {
                const safeName = Date.now() + "_" + (file.name || "image").replace(/[^a-zA-Z0-9._-]/g, "");
                const ref = storage.ref(`${folder}/${safeName}`);
                const snapshot = await ref.put(file);
                const downloadUrl = await snapshot.ref.getDownloadURL();
                if (downloadUrl) return downloadUrl;
            } catch (storageErr) {
                console.warn("Firebase Storage fallback also failed:", storageErr.message);
            }
        }
        throw imgbbErr;
    }
}

// Attach helpers to window
window.uploadImageToImgBB = uploadImageToImgBB;
window.uploadImageToFirebaseStorage = uploadImageToFirebaseStorage;

async function seedDefaultCategoriesToFirebase() {
    if (!db) return;
    try {
        const batch = db.batch();
        const catsToSeed = (window.allCategories && window.allCategories.length > 0)
            ? window.allCategories
            : DEFAULT_MNAZ_CATEGORIES;

        catsToSeed.forEach((cat) => {
            const ref = db.collection(CATEGORIES_COLLECTION).doc(cat.id);
            batch.set(ref, {
                name: cat.name,
                image: cat.image,
                sortOrder: cat.sortOrder ?? 0,
                updatedAt: Date.now()
            }, { merge: true });
        });
        await batch.commit();
    } catch (e) {
        console.warn("Category seed notice:", e.message);
    }
}

window.normalizeProduct = normalizeProduct;

