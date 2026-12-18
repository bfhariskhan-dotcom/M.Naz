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
const REVIEWS_COLLECTION = "mnaz_reviews";
window.REVIEWS_COLLECTION = REVIEWS_COLLECTION;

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

// --- 4. INITIALIZE FIREBASE SERVICES (Auth, Storage & REST-backed Firestore Client) ---
let db = null;
let auth = null;
let storage = null;

try {
    if (typeof firebase !== "undefined") {
        if (!firebase.apps.length) {
            firebase.initializeApp(firebaseConfig);
        }
        auth = firebase.auth();
        if (typeof firebase.storage === "function") {
            storage = firebase.storage();
        }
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
window.allReviews = [];
window.deletedReviewIds = [];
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
    const savedReviews = localStorage.getItem("mnaz_v2_reviews");
    if (savedReviews) {
        const parsedReviews = JSON.parse(savedReviews);
        if (Array.isArray(parsedReviews)) {
            window.allReviews = parsedReviews;
        }
    }
    const savedDeletedReviews = localStorage.getItem("mnaz_v2_deleted_reviews");
    if (savedDeletedReviews) {
        const parsedDeleted = JSON.parse(savedDeletedReviews);
        if (Array.isArray(parsedDeleted)) {
            window.deletedReviewIds = parsedDeleted;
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

// --- 4B. FIRESTORE REST API ENCODER / DECODER & COMPAT CLIENT ---
// Uses standard HTTPS fetch() against Cloud Firestore v1 REST API instead of
// persistent WebChannel Listen/Write streams, preventing 10-second streaming
// timeouts behind proxies, iframes, and mobile networks.
const FIRESTORE_DOC_ROOT = `projects/${firebaseConfig.projectId}/databases/(default)/documents`;
const FIRESTORE_REST_BASE = `https://firestore.googleapis.com/v1/${FIRESTORE_DOC_ROOT}`;

function formatFirestoreFieldPath(key) {
    return /^[A-Za-z_][A-Za-z0-9_]*$/.test(key) ? key : "`" + String(key).replace(/`/g, "\\`") + "`";
}

function encodeFirestoreRestValue(val) {
    if (val === null || val === undefined) return { nullValue: null };
    if (typeof val === "boolean") return { booleanValue: val };
    if (typeof val === "number") {
        if (!Number.isFinite(val)) return { nullValue: null };
        if (Number.isInteger(val)) return { integerValue: String(val) };
        return { doubleValue: val };
    }
    if (typeof val === "string") return { stringValue: val };
    if (val instanceof Date) return { timestampValue: val.toISOString() };
    if (Array.isArray(val)) {
        return {
            arrayValue: {
                values: val.filter((v) => v !== undefined).map(encodeFirestoreRestValue)
            }
        };
    }
    if (typeof val === "object") {
        return {
            mapValue: {
                fields: encodeFirestoreFields(val)
            }
        };
    }
    return { stringValue: String(val) };
}

function encodeFirestoreFields(obj) {
    const fields = {};
    if (!obj || typeof obj !== "object") return fields;
    Object.keys(obj).forEach((k) => {
        if (obj[k] !== undefined) {
            fields[k] = encodeFirestoreRestValue(obj[k]);
        }
    });
    return fields;
}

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

function decodeFirestoreFields(doc) {
    const out = {};
    const fields = (doc && doc.fields) || {};
    Object.keys(fields).forEach((k) => {
        out[k] = decodeFirestoreRestValue(fields[k]);
    });
    return out;
}

function decodeFirestoreRestDoc(doc) {
    const out = decodeFirestoreFields(doc);
    if (doc && doc.name) {
        const parts = doc.name.split("/");
        out.id = decodeURIComponent(parts[parts.length - 1]);
    }
    return out;
}

async function getFirestoreRestHeaders(includeJsonContentType = false) {
    const headers = {
        "x-goog-api-key": firebaseConfig.apiKey
    };
    if (includeJsonContentType) {
        headers["Content-Type"] = "application/json";
    }
    try {
        if (auth && auth.currentUser && typeof auth.currentUser.getIdToken === "function") {
            const token = await auth.currentUser.getIdToken();
            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }
        }
    } catch (_) {}
    return headers;
}

async function parseFirestoreRestError(res) {
    let message = `Firestore HTTP ${res.status}`;
    let statusText = "";
    try {
        const json = await res.json();
        if (json && json.error) {
            message = json.error.message || message;
            statusText = json.error.status || "";
        }
    } catch (_) {}
    const err = new Error(message);
    if (res.status === 403 || statusText === "PERMISSION_DENIED") {
        err.code = "permission-denied";
    } else if (res.status === 404 || statusText === "NOT_FOUND") {
        err.code = "not-found";
    } else if (res.status === 401 || statusText === "UNAUTHENTICATED") {
        err.code = "unauthenticated";
    } else {
        err.code = "unavailable";
    }
    return err;
}

async function fetchCollectionViaRest(collectionName, pageSize = 100) {
    const headers = await getFirestoreRestHeaders(false);
    const docs = [];
    let pageToken = "";
    do {
        const qs = new URLSearchParams({ pageSize: String(pageSize) });
        if (pageToken) qs.set("pageToken", pageToken);
        const res = await fetch(`${FIRESTORE_REST_BASE}/${encodeURIComponent(collectionName)}?${qs.toString()}`, {
            headers,
            cache: "no-store"
        });
        if (res.status === 404) break;
        if (!res.ok) throw await parseFirestoreRestError(res);
        const json = await res.json();
        if (Array.isArray(json.documents)) {
            docs.push(...json.documents);
        }
        pageToken = json.nextPageToken || "";
    } while (pageToken);
    return docs;
}

function createFirestoreRestClient() {
    function makeDocRef(collectionName, docId) {
        const safeCol = encodeURIComponent(collectionName);
        const safeId = encodeURIComponent(docId);
        const docUrl = `${FIRESTORE_REST_BASE}/${safeCol}/${safeId}`;
        const resourcePath = `${FIRESTORE_DOC_ROOT}/${collectionName}/${docId}`;

        return {
            id: docId,
            _collection: collectionName,
            _resourcePath: resourcePath,
            async get() {
                const headers = await getFirestoreRestHeaders(false);
                const res = await fetch(docUrl, { headers, cache: "no-store" });
                if (res.status === 404) {
                    return { exists: false, id: docId, data: () => undefined };
                }
                if (!res.ok) throw await parseFirestoreRestError(res);
                const json = await res.json();
                const parsed = decodeFirestoreFields(json);
                return { exists: true, id: docId, data: () => parsed };
            },
            async set(data, options) {
                const fields = encodeFirestoreFields(data);
                const qs = new URLSearchParams();
                if (options && options.merge) {
                    Object.keys(fields).forEach((k) => {
                        qs.append("updateMask.fieldPaths", formatFirestoreFieldPath(k));
                    });
                }
                const queryStr = qs.toString();
                const url = queryStr ? `${docUrl}?${queryStr}` : docUrl;
                const headers = await getFirestoreRestHeaders(true);
                const res = await fetch(url, {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({ fields })
                });
                if (!res.ok) throw await parseFirestoreRestError(res);
                return true;
            },
            async update(data) {
                const fields = encodeFirestoreFields(data);
                const keys = Object.keys(fields);
                if (keys.length === 0) return true;
                const qs = new URLSearchParams();
                qs.set("currentDocument.exists", "true");
                keys.forEach((k) => {
                    qs.append("updateMask.fieldPaths", formatFirestoreFieldPath(k));
                });
                const headers = await getFirestoreRestHeaders(true);
                const res = await fetch(`${docUrl}?${qs.toString()}`, {
                    method: "PATCH",
                    headers,
                    body: JSON.stringify({ fields })
                });
                if (!res.ok) throw await parseFirestoreRestError(res);
                return true;
            },
            async delete() {
                const headers = await getFirestoreRestHeaders(false);
                const res = await fetch(docUrl, {
                    method: "DELETE",
                    headers
                });
                if (res.status === 404) return true;
                if (!res.ok) throw await parseFirestoreRestError(res);
                return true;
            }
        };
    }

    return {
        collection(collectionName) {
            return {
                doc(docId) {
                    return makeDocRef(collectionName, docId);
                },
                async get() {
                    const rawDocs = await fetchCollectionViaRest(collectionName, 100);
                    const docs = rawDocs.map((raw) => {
                        const parts = (raw.name || "").split("/");
                        const id = decodeURIComponent(parts[parts.length - 1] || "");
                        const parsed = decodeFirestoreFields(raw);
                        return { id, exists: true, data: () => parsed };
                    });
                    return {
                        empty: docs.length === 0,
                        size: docs.length,
                        docs,
                        forEach(cb) {
                            docs.forEach(cb);
                        }
                    };
                }
            };
        },
        batch() {
            const writes = [];
            return {
                set(docRef, data, options) {
                    const fields = encodeFirestoreFields(data);
                    const write = {
                        update: {
                            name: docRef._resourcePath,
                            fields
                        }
                    };
                    if (options && options.merge) {
                        write.updateMask = {
                            fieldPaths: Object.keys(fields).map(formatFirestoreFieldPath)
                        };
                    }
                    writes.push(write);
                },
                update(docRef, data) {
                    const fields = encodeFirestoreFields(data);
                    const keys = Object.keys(fields);
                    if (keys.length === 0) return;
                    writes.push({
                        update: {
                            name: docRef._resourcePath,
                            fields
                        },
                        updateMask: {
                            fieldPaths: keys.map(formatFirestoreFieldPath)
                        },
                        currentDocument: { exists: true }
                    });
                },
                delete(docRef) {
                    writes.push({
                        delete: docRef._resourcePath
                    });
                },
                async commit() {
                    if (writes.length === 0) return true;
                    const headers = await getFirestoreRestHeaders(true);
                    const res = await fetch(`${FIRESTORE_REST_BASE}:commit`, {
                        method: "POST",
                        headers,
                        body: JSON.stringify({ writes })
                    });
                    if (!res.ok) throw await parseFirestoreRestError(res);
                    return true;
                }
            };
        }
    };
}

db = createFirestoreRestClient();
window.db = db;

function isAdminContext() {
    if (typeof document !== "undefined" && document.getElementById("admin-view")) return true;
    if (typeof window !== "undefined" && window.location && window.location.pathname.includes("admin")) return true;
    return false;
}

let __mnazSyncInFlight = null;

async function syncFirestoreFromRest(options = {}) {
    if (__mnazSyncInFlight) return __mnazSyncInFlight;

    const includeOrders = options.includeOrders !== undefined ? Boolean(options.includeOrders) : isAdminContext();

    __mnazSyncInFlight = (async () => {
        try {
            const tasks = [
                fetchCollectionViaRest(CATEGORIES_COLLECTION, 50)
                    .then((rawCats) => {
                        if (rawCats.length > 0) {
                            const loadedCats = rawCats.map(decodeFirestoreRestDoc);
                            loadedCats.forEach((d) => {
                                if (d.sortOrder === undefined) d.sortOrder = 999;
                            });
                            loadedCats.sort((a, b) => a.sortOrder - b.sortOrder);
                            window.allCategories = loadedCats;
                            localStorage.setItem("mnaz_v2_categories", JSON.stringify(loadedCats));
                            if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
                        } else {
                            seedDefaultCategoriesToFirebase();
                            if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
                        }
                    })
                    .catch(() => {
                        if (typeof window.onCategoriesUpdated === "function") window.onCategoriesUpdated();
                    }),

                fetchCollectionViaRest(PRODUCTS_COLLECTION, 100)
                    .then((rawProds) => {
                        const loadedProds = rawProds.map((doc, idx) =>
                            normalizeProduct(decodeFirestoreRestDoc(doc), idx)
                        );
                        loadedProds.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
                        window.allProducts = loadedProds;
                        try {
                            localStorage.setItem("mnaz_v2_products", JSON.stringify(loadedProds));
                        } catch (_) {}
                        window.firebaseProductsLoaded = true;
                        if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
                    })
                    .catch((err) => {
                        window.firebaseProductsError = err && err.message ? err.message : "Sync unavailable";
                        if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
                    }),

                db.collection(SETTINGS_COLLECTION)
                    .doc("general")
                    .get()
                    .then((docSnap) => {
                        if (docSnap.exists) {
                            window.siteSettings = { ...DEFAULT_SITE_SETTINGS, ...docSnap.data() };
                            localStorage.setItem("mnaz_v2_settings", JSON.stringify(window.siteSettings));
                            if (typeof window.onSiteSettingsUpdated === "function") window.onSiteSettingsUpdated();
                        }
                    })
                    .catch(() => {}),

                fetchCollectionViaRest(REVIEWS_COLLECTION, 100)
                    .then((rawReviews) => {
                        const deletedIds = new Set(window.deletedReviewIds || []);
                        const cloudReviews = rawReviews
                            .map(decodeFirestoreRestDoc)
                            .filter((r) => r && r.id && !deletedIds.has(r.id))
                            .map((r) => ({ ...r, syncedToCloud: true }));
                        const cloudIds = new Set(cloudReviews.map((r) => r.id));
                        const pendingLocalReviews = (window.allReviews || []).filter(
                            (r) => r && r.id && r.localOnly && !cloudIds.has(r.id) && !deletedIds.has(r.id)
                        );
                        const mergedReviews = [...pendingLocalReviews, ...cloudReviews].sort(
                            (a, b) => (Number(b.createdAt) || 0) - (Number(a.createdAt) || 0)
                        );
                        window.allReviews = mergedReviews;
                        localStorage.setItem("mnaz_v2_reviews", JSON.stringify(mergedReviews));
                        if (typeof window.onReviewsUpdated === "function") window.onReviewsUpdated();
                    })
                    .catch(() => {
                        if (typeof window.onReviewsUpdated === "function") window.onReviewsUpdated();
                    })
            ];

            if (includeOrders) {
                tasks.push(
                    fetchCollectionViaRest(ORDERS_COLLECTION, 100)
                        .then((rawOrders) => {
                            const loadedOrders = rawOrders.map(decodeFirestoreRestDoc);
                            loadedOrders.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
                            window.allOrders = loadedOrders;
                            localStorage.setItem("mnaz_v2_orders", JSON.stringify(loadedOrders));
                            if (typeof window.onOrdersUpdated === "function") window.onOrdersUpdated();
                        })
                        .catch(() => {
                            if (typeof window.onOrdersUpdated === "function") window.onOrdersUpdated();
                        })
                );
            }

            await Promise.all(tasks);
        } finally {
            __mnazSyncInFlight = null;
        }
    })();

    return __mnazSyncInFlight;
}

async function syncFirestoreRestFallback() {
    return syncFirestoreFromRest();
}

window.refreshStoreFromFirestore = syncFirestoreFromRest;

// --- 5. FIREBASE DATA INITIALIZATION & SYNC ---
function initFirebaseListeners() {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
        if (!window.__mnazOnlineListenerAdded) {
            window.__mnazOnlineListenerAdded = true;
            window.addEventListener("online", () => {
                syncFirestoreFromRest();
            }, { once: true });
        }
        if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
        return;
    }

    syncFirestoreFromRest();

    if (window.__mnazListenersInitialized) return;
    window.__mnazListenersInitialized = true;

    // Keep admin dashboard fresh without opening long-lived WebChannel streams
    if (isAdminContext()) {
        setInterval(() => {
            if (typeof document === "undefined" || document.visibilityState === "visible") {
                if (typeof navigator === "undefined" || navigator.onLine !== false) {
                    syncFirestoreFromRest({ includeOrders: true });
                }
            }
        }, 25000);
    }

    if (typeof window !== "undefined") {
        window.addEventListener("focus", () => {
            if (typeof navigator === "undefined" || navigator.onLine !== false) {
                syncFirestoreFromRest();
            }
        });
    }
}

// --- 6. IMGBB IMAGE UPLOAD API INTEGRATION (WITH CLIENT OPTIMIZATION & CLOUD FALLBACK) ---
async function decodeFileToImageSource(file) {
    if (typeof createImageBitmap === "function") {
        try {
            const bitmap = await createImageBitmap(file);
            return {
                width: bitmap.width,
                height: bitmap.height,
                draw(ctx, w, h) {
                    ctx.drawImage(bitmap, 0, 0, w, h);
                },
                cleanup() {
                    if (typeof bitmap.close === "function") bitmap.close();
                }
            };
        } catch (_) {}
    }

    const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
        reader.onerror = () => reject(new Error("Could not read selected image file."));
        reader.readAsDataURL(file);
    });

    const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Unsupported or corrupted image file."));
        el.src = dataUrl;
    });

    return {
        width: img.naturalWidth || img.width || 800,
        height: img.naturalHeight || img.height || 800,
        draw(ctx, w, h) {
            ctx.drawImage(img, 0, 0, w, h);
        },
        cleanup() {}
    };
}

async function normalizeImageToJpegBlob(file, maxDimension = 1280, quality = 0.86) {
    if (typeof document === "undefined") return file;
    let source = null;
    try {
        source = await decodeFileToImageSource(file);
        const scale = Math.min(1, maxDimension / Math.max(source.width || 1, source.height || 1));
        const targetW = Math.max(1, Math.round((source.width || 800) * scale));
        const targetH = Math.max(1, Math.round((source.height || 800) * scale));

        const canvas = document.createElement("canvas");
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext("2d");
        if (!ctx) return file;

        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, targetW, targetH);
        source.draw(ctx, targetW, targetH);

        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
        return blob || file;
    } catch (_) {
        return file;
    } finally {
        if (source && typeof source.cleanup === "function") source.cleanup();
    }
}

async function compressImageToFirestoreDataUrl(file, maxDataUrlChars = 240000) {
    const readOriginalDataUrl = () =>
        new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(typeof reader.result === "string" ? reader.result : "");
            reader.onerror = () => reject(new Error("Failed reading image file."));
            reader.readAsDataURL(file);
        });

    if (typeof document === "undefined") {
        const rawUrl = await readOriginalDataUrl();
        if (rawUrl && rawUrl.length <= maxDataUrlChars) return rawUrl;
        throw new Error("Image file is too large to save without an image host.");
    }

    let source = null;
    try {
        source = await decodeFileToImageSource(file);
        const attempts = [
            [1080, 0.84],
            [960, 0.78],
            [840, 0.72],
            [720, 0.64],
            [600, 0.56],
            [480, 0.48]
        ];
        let smallestUrl = "";

        for (const [maxDim, quality] of attempts) {
            const scale = Math.min(1, maxDim / Math.max(source.width || 1, source.height || 1));
            const targetW = Math.max(1, Math.round((source.width || 800) * scale));
            const targetH = Math.max(1, Math.round((source.height || 800) * scale));

            const canvas = document.createElement("canvas");
            canvas.width = targetW;
            canvas.height = targetH;
            const ctx = canvas.getContext("2d");
            if (!ctx) break;

            ctx.fillStyle = "#FFFFFF";
            ctx.fillRect(0, 0, targetW, targetH);
            source.draw(ctx, targetW, targetH);

            const dataUrl = canvas.toDataURL("image/jpeg", quality);
            if (!smallestUrl || dataUrl.length < smallestUrl.length) {
                smallestUrl = dataUrl;
            }
            if (dataUrl.length <= maxDataUrlChars) {
                return dataUrl;
            }
        }

        if (smallestUrl && smallestUrl.length <= 760000) {
            return smallestUrl;
        }
        throw new Error("Image could not be compressed enough for database storage.");
    } catch (err) {
        const rawUrl = await readOriginalDataUrl();
        if (rawUrl && rawUrl.length <= maxDataUrlChars) {
            return rawUrl;
        }
        throw err;
    } finally {
        if (source && typeof source.cleanup === "function") source.cleanup();
    }
}

async function blobToRawBase64(blob) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
            const res = reader.result;
            const rawBase64 = typeof res === "string" ? (res.split(",")[1] || res) : "";
            resolve(rawBase64);
        };
        reader.onerror = (e) => reject(new Error("Failed reading image file: " + e));
        reader.readAsDataURL(blob);
    });
}

async function tryImgBBRequest(apiKey, uploadBlob, cleanName) {
    let lastError = "ImgBB upload unavailable";

    // Attempt 1: Clean multipart FormData with normalized JPEG Blob + explicit ASCII filename
    try {
        const formData = new FormData();
        formData.append("image", uploadBlob, `${cleanName}.jpg`);
        formData.append("name", cleanName);

        const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
            method: "POST",
            body: formData
        });
        const rawText = await response.text();
        let json = null;
        try {
            json = JSON.parse(rawText);
        } catch (_) {}

        if (response.ok && json && json.success && json.data) {
            const url = json.data.url || json.data.display_url || (json.data.image && json.data.image.url);
            if (url) return url;
        }
        lastError = (json && json.error && json.error.message) || (json && json.status_txt) || `HTTP ${response.status}`;
    } catch (err) {
        lastError = err && err.message ? err.message : "Network error";
    }

    // Attempt 2: application/x-www-form-urlencoded raw Base64 payload
    try {
        const rawBase64 = await blobToRawBase64(uploadBlob);
        if (rawBase64) {
            const body = new URLSearchParams();
            body.set("key", apiKey);
            body.set("image", rawBase64);
            body.set("name", cleanName);

            const response = await fetch("https://api.imgbb.com/1/upload", {
                method: "POST",
                body
            });
            const rawText = await response.text();
            let json = null;
            try {
                json = JSON.parse(rawText);
            } catch (_) {}

            if (response.ok && json && json.success && json.data) {
                const url = json.data.url || json.data.display_url || (json.data.image && json.data.image.url);
                if (url) return url;
            }
            lastError = (json && json.error && json.error.message) || (json && json.status_txt) || `HTTP ${response.status}`;
        }
    } catch (err) {
        lastError = err && err.message ? err.message : lastError;
    }

    throw new Error(`ImgBB API Error: ${lastError}`);
}

async function uploadImageToImgBB(file, options = {}) {
    if (!file) {
        throw new Error("No image file selected for upload.");
    }

    // Preserve already-hosted or encoded image URLs untouched
    if (
        typeof file === "string" &&
        (file.startsWith("http://") || file.startsWith("https://") || file.startsWith("data:image/"))
    ) {
        return file;
    }

    if (file.size && file.size > 32 * 1024 * 1024) {
        throw new Error(`Image "${file.name || "File"}" exceeds maximum 32MB limit.`);
    }

    const apiKey = (window.siteSettings && window.siteSettings.imgbbApiKey) || IMGBB_API_KEY;
    const cleanName = "mnaz_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
    const preparedBlob = await normalizeImageToJpegBlob(file, 1280, 0.86);

    let imgbbError = null;
    if (apiKey) {
        try {
            return await tryImgBBRequest(apiKey, preparedBlob, cleanName);
        } catch (err) {
            imgbbError = err;
            console.warn("ImgBB upload failed, trying fallback:", err.message || err);
        }
    } else {
        imgbbError = new Error("ImgBB API Key is missing.");
    }

    if (options.allowFallback === false) {
        throw imgbbError;
    }

    // Optional Firebase Storage fallback if user is authenticated with Firebase Auth
    if (storage && auth && auth.currentUser) {
        try {
            const safeName = Date.now() + "_" + (file.name || "image.jpg").replace(/[^a-zA-Z0-9._-]/g, "");
            const ref = storage.ref(`products/${safeName}`);
            const snapshot = await ref.put(preparedBlob);
            const downloadUrl = await snapshot.ref.getDownloadURL();
            if (downloadUrl) return downloadUrl;
        } catch (storageErr) {
            console.warn("Firebase Storage fallback skipped:", storageErr.message || storageErr);
        }
    }

    // Built-in Firestore-safe compressed Data URL fallback so new products always save reliably
    const maxFallbackChars = options.maxFallbackChars || 240000;
    return await compressImageToFirestoreDataUrl(file, maxFallbackChars);
}

// Upload Image Helper (ImgBB primary, with Storage & compressed Firestore fallback)
async function uploadImageToFirebaseStorage(file, folder = "products", options = {}) {
    return await uploadImageToImgBB(file, options);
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

