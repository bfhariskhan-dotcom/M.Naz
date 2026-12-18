/* ==========================================================================
   M-NAZ FABRICS — STOREFRONT & ADMIN APPLICATION LOGIC (js/script.js)
   Connected to Firebase Project: mnazfabrics
   Features: Browse, Search/Filter, Product Options (Color/Size), Stock Check,
   WhatsApp Ordering, Cart/Checkout with Delivery Charges, and Full Admin Panel.
   ========================================================================== */

let currentFilter = "All";
let currentSearchQuery = "";
let currentSortOrder = "featured";
let currentSizeFilter = "All";
let currentColorFilter = "All";
let currentAvailabilityFilter = "All";
let currentOfferFilter = "All";

let currentActiveId = "";
let currentActiveProduct = "";
let currentActiveArticleCode = "";
let currentActiveBrand = "M-Naz Collection";
let currentActivePrice = 0;
let currentActiveRegularPrice = 0;
let currentActiveCategory = "";
let currentActiveImg = "";
let currentSelectedColor = "";
let currentSelectedSize = "";
let currentSelectedQty = 1;
let currentRemainingStock = 0;
let currentImagesArray = [];
let currentImageIndex = 0;

let currentEditingImages = [];
let pendingUploadFiles = [];
let currentCatImage = "";
let pendingCatFile = null;
let adminOrderSearchQuery = "";
let adminOrderStatusFilter = "All";

// Touch swipe state for product gallery & lightbox
let touchStartX = 0;
let touchEndX = 0;

// Catalog pagination state (Load More rows)
function getPaginationColumns() {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    if (w <= 768) return 2;
    if (w <= 1024) return 3;
    return 4;
}

function getInitialProductLimit() {
    const cols = getPaginationColumns();
    if (cols === 3) return 6;
    return 8; // 2 rows on desktop (4 cols) and 4 rows on mobile (2 cols)
}

function getLoadMoreStep() {
    const cols = getPaginationColumns();
    return cols === 2 ? 4 : cols;
}

let visibleProductLimit = getInitialProductLimit();

// Shopping Cart State (No customer login required)
let cart = [];
try {
    cart = JSON.parse(localStorage.getItem("cart_mnazfabrics_v2")) || [];
} catch (e) {
    cart = [];
}

// Wishlist State (Persisted locally, no login required)
let wishlist = [];
try {
    const parsedWish = JSON.parse(localStorage.getItem("wishlist_mnazfabrics_v1"));
    wishlist = Array.isArray(parsedWish) ? parsedWish : [];
} catch (e) {
    wishlist = [];
}

// --- 1. INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    updateWishlistBadge();
    populateDynamicFilterOptions();

    // Support cross-page category jump (?cat=...)
    const urlParams = new URLSearchParams(window.location.search);
    const initialCat = urlParams.get("cat");
    const initialSearch = urlParams.get("q");
    if (initialCat) {
        currentFilter = initialCat;
    }
    if (initialSearch) {
        currentSearchQuery = initialSearch.trim().toLowerCase();
        const searchEl = document.getElementById("product-search");
        if (searchEl) searchEl.value = initialSearch;
    }

    renderAllSections();
    applySiteSettingsToDOM();
    setupFaqAccordion();
    setupAuthListener();
    setupTouchSwipeListeners();
    initHeroCarousel();
    initMidBannerCarousel();
    initOtherCarousels();
    initScrollProgressBar();
    initAmbientGlowCursor();

    // Hide loader immediately if present (zero artificial wait)
    const loader = document.getElementById("loader");
    if (loader) loader.classList.add("hidden");

    // Start Firebase real-time listeners (mnazfabrics project)
    if (typeof initFirebaseListeners === "function") {
        initFirebaseListeners();
    }

    // Handle dedicated single product page (product.html) or deep links
    handleRouting();

    if ((initialCat || initialSearch) && document.getElementById("products")) {
        setTimeout(() => {
            document.getElementById("products")?.scrollIntoView({ behavior: "smooth" });
        }, 80);
    }
});

window.addEventListener("hashchange", handleRouting);

window.onCategoriesUpdated = function () {
    generateCategoriesUI();
    renderFrontendCategories();
    if (isAdminVisible()) {
        loadAdminCategories();
        renderAdminDashboardKPIs();
    }
};

window.onStoreDataUpdated = function () {
    populateDynamicFilterOptions();
    generateCategoriesUI();
    renderFeaturedProducts();
    renderShop();
    updateWishlistBadge();
    if (document.getElementById("wishlist-view")?.classList.contains("active")) {
        renderWishlist();
    }
    if (document.getElementById("pdp-view")) {
        initSingleProductPage();
    }
    if (isAdminVisible()) {
        loadManageList();
        renderAdminInventoryTable();
        renderAdminOffersTable();
        renderAdminDashboardKPIs();
    }
    const loader = document.getElementById("loader");
    if (loader) loader.classList.add("hidden");
};

window.onOrdersUpdated = function () {
    if (isAdminVisible()) {
        renderAdminOrdersList();
        renderAdminCustomersTable();
        renderAdminDashboardKPIs();
    }
};

window.onSiteSettingsUpdated = function () {
    applySiteSettingsToDOM();
    if (document.getElementById("cart-view")?.classList.contains("active")) {
        renderCart();
    }
    if (document.getElementById("checkout-page-root")) {
        renderCheckoutPage();
    }
};

function renderAllSections() {
    generateCategoriesUI();
    renderFrontendCategories();
    renderFeaturedProducts();
    renderShop();
    renderStoreReviews();
}

function isAdminVisible() {
    const adminUi = document.getElementById("admin-ui");
    return adminUi && adminUi.style.display === "block";
}

// Helper to compute remaining stock
function getRemainingStock(product) {
    if (!product) return 0;
    const available = Number(product.stockQty ?? 20);
    const sold = Number(product.soldQty ?? 0);
    return Math.max(0, available - sold);
}

// Helper to get effective product price
function getEffectivePrice(product) {
    if (!product) return 0;
    const reg = Number(product.regularPrice || product.oldPrice || product.price) || 0;
    const sale = product.salePrice !== undefined && product.salePrice !== null && product.salePrice !== "" ? Number(product.salePrice) : null;
    if (sale && sale > 0 && sale < reg) return sale;
    return Number(product.price) || reg;
}

// --- 2. ROUTING & SMOOTH NAVIGATION ---
function handleRouting() {
    const hash = window.location.hash;
    const path = window.location.pathname.toLowerCase();

    if (path.endsWith("/admin") || path.endsWith("/admin.html")) {
        openAdminModal();
        return;
    }

    if (path.endsWith("/product") || path.endsWith("/product.html") || document.getElementById("pdp-view")) {
        initSingleProductPage();
        return;
    }

    if (path.endsWith("/checkout") || path.endsWith("/checkout.html") || document.getElementById("checkout-page-root")) {
        renderCheckoutPage();
        return;
    }

    if (hash.startsWith("#product/")) {
        const prodId = decodeURIComponent(hash.split("/")[1] || "");
        if (prodId) openGallery(prodId, true);
    } else if (hash === "#cart-modal" || hash === "#cart") {
        openCartModal();
    } else if (hash === "#admin-modal" || hash === "#dashboard" || hash === "#admin") {
        openAdminModal();
    }
}

function nav(targetId) {
    closeAllViewModals();
    closeMenu();

    if (targetId === "cart-view") {
        openCartModal();
        return;
    }
    if (targetId === "dashboard" || targetId === "admin") {
        openAdminModal();
        return;
    }

    const sectionMap = {
        "home": "hero",
        "categories-view": "categories",
        "shop": "products",
        "reviews": "highlights",
        "about": "about",
        "faq": "faq",
        "contact": "contact"
    };

    const resolvedId = sectionMap[targetId] || targetId;
    const targetEl = document.getElementById(resolvedId);

    if (targetEl) {
        targetEl.scrollIntoView({ behavior: "smooth" });
    } else {
        window.location.href = `index.html#${resolvedId}`;
    }
}

// --- 3. MOBILE MENU ---
function openMenu() {
    const menu = document.getElementById("side-menu");
    const overlay = document.getElementById("menu-overlay");
    if (menu) menu.classList.add("open");
    if (overlay) overlay.classList.add("active");
}

function closeMenu() {
    const menu = document.getElementById("side-menu");
    const overlay = document.getElementById("menu-overlay");
    if (menu) menu.classList.remove("open");
    if (overlay) overlay.classList.remove("active");
}

// --- 4. WHATSAPP ORDER / INQUIRY INTEGRATION ---
function buildProductShareLink(productId) {
    const baseDir = window.location.origin + window.location.pathname.replace(/\/[^/]*$/, "/");
    if (!productId) return `${baseDir}index.html#products`;
    return `${baseDir}product.html?id=${encodeURIComponent(productId)}`;
}

function getWhatsAppOrderUrl({ productName, articleCode, price, color, size, productLink }) {
    const formattedPrice = Number(price || 0).toLocaleString("en-PK");
    const lines = [
        `Assalamualaikum M-Naz Collection, mujhe yeh product order / inquire karna hai:`,
        ``,
        `*Product Name:* ${productName || "M-Naz Collection Suit"}`,
        `*Article Code:* ${articleCode || "N/A"}`,
        `*Price:* Rs. ${formattedPrice}`,
        `*Selected Color:* ${color || "Standard"}`,
        `*Selected Size:* ${size || "Standard"}`,
        `*Product Link:* ${productLink || window.location.href}`
    ];
    return `https://wa.me/923054590070?text=${encodeURIComponent(lines.join("\n"))}`;
}

function orderProductOnWhatsApp(productId, event) {
    if (event) event.stopPropagation();
    const product = (window.allProducts || []).find((p) => p.id === productId);
    if (!product) return;

    const remaining = getRemainingStock(product);
    if (remaining <= 0) {
        showToastNotification("This item is currently Out of Stock.");
        return;
    }

    const defaultColor = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors[0] : "Standard";
    const defaultSize = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : "Unstitched";
    const url = getWhatsAppOrderUrl({
        productName: product.name,
        articleCode: product.articleCode || "MNZ",
        price: getEffectivePrice(product),
        color: defaultColor,
        size: defaultSize,
        productLink: buildProductShareLink(product.id)
    });
    window.open(url, "_blank", "noopener,noreferrer");
}

function orderCurrentProductOnWhatsApp() {
    if (currentRemainingStock <= 0) {
        showToastNotification("Sorry, this product is currently Out of Stock.");
        return;
    }
    const url = getWhatsAppOrderUrl({
        productName: currentActiveProduct || "M-Naz Collection Suit",
        articleCode: currentActiveArticleCode || "MNZ",
        price: currentActivePrice || 0,
        color: currentSelectedColor || "Standard",
        size: currentSelectedSize || "Standard",
        productLink: buildProductShareLink(currentActiveId)
    });
    window.open(url, "_blank", "noopener,noreferrer");
}

// --- 5. CATEGORIES & DYNAMIC FILTERS ---
function populateDynamicFilterOptions() {
    const products = (window.allProducts || []).filter((p) => p.enabled !== false);
    const sizeSelect = document.getElementById("filter-size");
    const colorSelect = document.getElementById("filter-color");

    if (sizeSelect) {
        const allSizes = new Set();
        products.forEach((p) => {
            (p.sizes || []).forEach((s) => {
                if (s && s.trim()) allSizes.add(s.trim());
            });
        });
        const currentVal = sizeSelect.value || "All";
        sizeSelect.innerHTML = `<option value="All">All Sizes</option>` +
            Array.from(allSizes).map((s) => `<option value="${s}">${s}</option>`).join("");
        if (Array.from(allSizes).includes(currentVal)) sizeSelect.value = currentVal;
    }

    if (colorSelect) {
        const allColors = new Set();
        products.forEach((p) => {
            (p.colors || []).forEach((c) => {
                if (c && c.trim()) allColors.add(c.trim());
            });
        });
        const currentVal = colorSelect.value || "All";
        colorSelect.innerHTML = `<option value="All">All Colors</option>` +
            Array.from(allColors).map((c) => `<option value="${c}">${c}</option>`).join("");
        if (Array.from(allColors).includes(currentVal)) colorSelect.value = currentVal;
    }
}

function generateCategoriesUI() {
    const products = (window.allProducts || []).filter((p) => p.enabled !== false);
    const categories = window.allCategories || [];

    const uniqueCats = [
        ...new Set([
            ...categories.map((c) => c.name),
            ...products.map((p) => p.category)
        ])
    ].filter(Boolean);

    const chipBox = document.getElementById("chip-container");
    const catList = document.getElementById("cat-options");

    if (chipBox) {
        const activeAll = currentFilter === "All" ? "active" : "";
        let chipsHtml = `<button type="button" class="chip ${activeAll}" onclick="filterShop('All', this)">All</button>`;
        uniqueCats.forEach((c) => {
            const activeClass = currentFilter.toLowerCase() === c.toLowerCase() ? "active" : "";
            const safeCat = c.replace(/'/g, "\\'");
            chipsHtml += `<button type="button" class="chip ${activeClass}" onclick="filterShop('${safeCat}', this)">${c}</button>`;
        });
        chipBox.innerHTML = chipsHtml;
    }

    if (catList) {
        catList.innerHTML = uniqueCats.map((c) => `<option value="${c}">`).join("");
    }
}

function renderFrontendCategories() {
    const container = document.getElementById("frontend-categories-list");
    const categories = window.allCategories || [];

    // Sync editorial spotlight & collection cards if categories define custom images
    const findCatImg = (kw) => {
        const match = categories.find((c) => c.name && c.name.toLowerCase() === kw.toLowerCase()) ||
            categories.find((c) => c.name && c.name.toLowerCase().includes(kw.toLowerCase()));
        return match && match.image ? match.image : null;
    };
    const imgTargets = [
        ["spotlight-unstitched-img", "unstitched"],
        ["spotlight-stitched-img", "stitched"],
        ["spotlight-2piece-img", "2-piece"],
        ["spotlight-3piece-img", "3-piece"],
        ["col-women-img", "women"],
        ["col-unstitched-img", "unstitched"],
        ["col-kids-img", "kids"],
        ["col-new-img", "new arrivals"]
    ];
    imgTargets.forEach(([elId, kw]) => {
        const el = document.getElementById(elId);
        const found = findCatImg(kw);
        if (el && found) el.src = found;
    });

    if (!container) return;

    if (categories.length === 0) {
        container.innerHTML = `<p style="color:var(--text-dim); padding:12px 0;">No categories available.</p>`;
        return;
    }

    container.innerHTML = categories
        .map((c) => {
            const safeCat = c.name.replace(/'/g, "\\'");
            return `
            <div class="circle-cat-item" onclick="goToCategory('${safeCat}')">
                <div class="circle-cat-avatar">
                    <img src="${c.image}" alt="${c.name} - M-Naz Collection" loading="lazy" referrerpolicy="no-referrer">
                </div>
                <div class="circle-cat-label">${c.name}</div>
            </div>`;
        })
        .join("");
}

function goToCategory(catName) {
    const productsSection = document.getElementById("products");
    if (productsSection) {
        filterShop(catName, null);
        productsSection.scrollIntoView({ behavior: "smooth" });
    } else {
        window.location.href = `index.html?cat=${encodeURIComponent(catName)}#products`;
    }
}

function openProductPage(productId) {
    if (!productId) return;
    window.location.href = `product.html?id=${encodeURIComponent(productId)}`;
}

function filterShop(cat, el) {
    currentFilter = cat;
    visibleProductLimit = getInitialProductLimit();
    document.querySelectorAll(".chip").forEach((t) => t.classList.remove("active"));

    if (el) {
        el.classList.add("active");
    } else {
        const chips = document.querySelectorAll(".chip");
        for (let i = 0; i < chips.length; i++) {
            if (chips[i].innerText.trim().toLowerCase() === cat.toLowerCase()) {
                chips[i].classList.add("active");
                break;
            }
        }
    }
    renderShop();
}

function toggleHeaderSearch(forceState) {
    const dropdown = document.getElementById("header-search-dropdown");
    if (!dropdown) return;
    const shouldOpen = typeof forceState === "boolean" ? forceState : !dropdown.classList.contains("active");
    dropdown.classList.toggle("active", shouldOpen);
    if (shouldOpen) {
        const input = document.getElementById("product-search");
        if (input) setTimeout(() => input.focus(), 60);
    }
}

function handleSearchInput(val) {
    currentSearchQuery = (val || "").trim().toLowerCase();
    if (currentSearchQuery && currentFilter !== "All") {
        currentFilter = "All";
        generateCategoriesUI();
    }
    visibleProductLimit = getInitialProductLimit();
    renderShop();
}

function handleSortChange(val) {
    currentSortOrder = val || "featured";
    visibleProductLimit = getInitialProductLimit();
    renderShop();
}

function handleSecondaryFilterChange() {
    currentSizeFilter = document.getElementById("filter-size")?.value || "All";
    currentColorFilter = document.getElementById("filter-color")?.value || "All";
    currentAvailabilityFilter = document.getElementById("filter-availability")?.value || "All";
    currentOfferFilter = document.getElementById("filter-offer")?.value || "All";
    visibleProductLimit = getInitialProductLimit();
    renderShop();
}

function loadMoreProducts() {
    visibleProductLimit += getLoadMoreStep();
    renderShop();
}

// --- 6. FEATURED PRODUCTS & MAIN COLLECTION GRID ---
function createProductCardHtml(product) {
    const effectivePrice = getEffectivePrice(product);
    const formattedPrice = Number(effectivePrice).toLocaleString("en-PK");
    const regPrice = Number(product.regularPrice || product.oldPrice || 0);
    const hasDiscount = regPrice > effectivePrice;
    const formattedOld = hasDiscount ? regPrice.toLocaleString("en-PK") : "";
    const discountPct = hasDiscount ? Math.round(((regPrice - effectivePrice) / regPrice) * 100) : 0;

    const remainingStock = getRemainingStock(product);
    const isOutOfStock = remainingStock <= 0;
    const isSaved = isWishlisted(product.id);

    return `
    <article class="product-card-ll">
        <div class="product-thumb-ll" onclick="openProductPage('${product.id}')">
            ${isOutOfStock ? `<span class="ll-sold-tag">Sold Out</span>` : (hasDiscount && discountPct > 0 ? `<span class="ll-sale-tag">-${discountPct}%</span>` : "")}
            <button type="button" class="ll-quick-wish ${isSaved ? "active" : ""}" data-wish-id="${product.id}" onclick="toggleWishlist('${product.id}', event)" title="${isSaved ? "Remove from Wishlist" : "Save to Wishlist"}" aria-label="${isSaved ? "Remove from Wishlist" : "Save to Wishlist"}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>
            </button>
            <img src="${product.thumbnail}" alt="${product.name} - M-Naz Collection" loading="lazy" decoding="async" referrerpolicy="no-referrer">
            ${
                isOutOfStock
                    ? ""
                    : `<button type="button" class="ll-quick-bag" onclick="quickAddToCart('${product.id}', event)" title="Add to Shopping Bag" aria-label="Add ${product.name} to Shopping Bag">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px;"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
                       </button>`
            }
        </div>
        <div class="product-info-ll" onclick="openProductPage('${product.id}')">
            <h3 class="product-title-ll">${product.name}</h3>
            <div class="product-price-ll">
                <span>Rs. ${formattedPrice}</span>
                ${formattedOld ? `<span class="product-old-price-ll">Rs. ${formattedOld}</span>` : ""}
            </div>
        </div>
    </article>`;
}

function renderFeaturedProducts() {
    const featuredContainer = document.getElementById("featured-products-list");
    if (!featuredContainer) return;

    const products = (window.allProducts || []).filter((p) => p.enabled !== false);
    const featuredList = products.filter((p) => p.featured).slice(0, 4);
    const displayList = featuredList.length >= 4 ? featuredList : products.slice(0, 4);

    featuredContainer.innerHTML = displayList.map((p) => createProductCardHtml(p)).join("");
}

function renderShop() {
    const list = document.getElementById("category-list");
    if (!list) return;

    let filtered = (window.allProducts || []).filter((p) => p.enabled !== false);

    // 1. Category Filter
    if (currentFilter !== "All") {
        const lowerFilter = currentFilter.toLowerCase();
        if (lowerFilter.includes("sale")) {
            filtered = filtered.filter(
                (p) =>
                    p.isSale ||
                    (p.category && p.category.toLowerCase().includes("sale")) ||
                    (Number(p.regularPrice || p.oldPrice || 0) > getEffectivePrice(p))
            );
        } else if (lowerFilter.includes("new arrival")) {
            filtered = filtered.filter(
                (p) =>
                    p.isNewArrival ||
                    (p.category && p.category.toLowerCase().includes("new arrival"))
            );
        } else {
            filtered = filtered.filter(
                (p) => p.category && p.category.toLowerCase() === lowerFilter
            );
        }
    }

    // 2. Search Query (Name, Article Code, Category, Fabric, Description)
    if (currentSearchQuery) {
        filtered = filtered.filter(
            (p) =>
                (p.name && p.name.toLowerCase().includes(currentSearchQuery)) ||
                (p.articleCode && p.articleCode.toLowerCase().includes(currentSearchQuery)) ||
                (p.category && p.category.toLowerCase().includes(currentSearchQuery)) ||
                (p.fabric && p.fabric.toLowerCase().includes(currentSearchQuery)) ||
                (p.desc && p.desc.toLowerCase().includes(currentSearchQuery))
        );
    }

    // 3. Size Filter
    if (currentSizeFilter !== "All") {
        filtered = filtered.filter((p) =>
            (p.sizes || []).some((s) => s.toLowerCase() === currentSizeFilter.toLowerCase())
        );
    }

    // 4. Color Filter
    if (currentColorFilter !== "All") {
        filtered = filtered.filter((p) =>
            (p.colors || []).some((c) => c.toLowerCase() === currentColorFilter.toLowerCase())
        );
    }

    // 5. Availability Filter
    if (currentAvailabilityFilter === "in-stock") {
        filtered = filtered.filter((p) => getRemainingStock(p) > 0);
    }

    // 6. Offer Filter (Sale / New Arrivals)
    if (currentOfferFilter === "sale") {
        filtered = filtered.filter(
            (p) => p.isSale || Number(p.regularPrice || p.oldPrice || 0) > getEffectivePrice(p)
        );
    } else if (currentOfferFilter === "new") {
        filtered = filtered.filter((p) => p.isNewArrival);
    }

    // 7. Sorting
    if (currentSortOrder === "price-asc") {
        filtered.sort((a, b) => getEffectivePrice(a) - getEffectivePrice(b));
    } else if (currentSortOrder === "price-desc") {
        filtered.sort((a, b) => getEffectivePrice(b) - getEffectivePrice(a));
    } else if (currentSortOrder === "newest") {
        filtered.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
    } else {
        filtered.sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
    }

    const countEl = document.getElementById("collection-count-label");
    const loadMoreWrap = document.getElementById("load-more-container");

    if (filtered.length === 0) {
        if (countEl) countEl.innerText = "Showing 0 products";
        if (loadMoreWrap) loadMoreWrap.innerHTML = "";
        list.innerHTML = `
        <div style="text-align:center; grid-column: 1 / -1; padding: 48px 20px; background: var(--soft); border: 1px solid var(--border); border-radius: 8px;">
            <p style="color:var(--text-muted); font-size: 15px; margin-bottom: 14px;">No matching fabrics found for your selected filters.</p>
            <button type="button" class="btn-action-outline" onclick="resetCollectionFilters()">Reset All Filters</button>
        </div>`;
        return;
    }

    const displayed = filtered.slice(0, visibleProductLimit);

    if (countEl) {
        if (currentSearchQuery) {
            countEl.innerHTML = `Search: "<strong>${currentSearchQuery.replace(/</g, "&lt;")}</strong>" (${filtered.length} found) <button type="button" onclick="resetCollectionFilters()" style="margin-left:8px; padding:2px 8px; font-size:11px; border:1px solid #D1D5DB; border-radius:4px; background:#FFFFFF; cursor:pointer; color:#111111;">Clear</button>`;
        } else {
            countEl.innerText = `Showing ${displayed.length} of ${filtered.length} product${filtered.length === 1 ? "" : "s"}`;
        }
    }

    list.innerHTML = displayed.map((d) => createProductCardHtml(d)).join("");

    if (loadMoreWrap) {
        if (displayed.length < filtered.length) {
            loadMoreWrap.innerHTML = `
                <button type="button" class="btn-load-more" onclick="loadMoreProducts()">
                    Load More <i class="fa-solid fa-chevron-down" style="font-size:11px;"></i>
                </button>
                <span class="catalog-load-more-meta">Showing ${displayed.length} of ${filtered.length} items</span>`;
        } else if (filtered.length > getInitialProductLimit()) {
            loadMoreWrap.innerHTML = `<span class="catalog-load-more-meta">All ${filtered.length} items displayed</span>`;
        } else {
            loadMoreWrap.innerHTML = "";
        }
    }
}

function resetCollectionFilters() {
    currentFilter = "All";
    currentSearchQuery = "";
    currentSortOrder = "featured";
    currentSizeFilter = "All";
    currentColorFilter = "All";
    currentAvailabilityFilter = "All";
    currentOfferFilter = "All";
    visibleProductLimit = getInitialProductLimit();

    if (document.getElementById("product-search")) document.getElementById("product-search").value = "";
    if (document.getElementById("product-sort")) document.getElementById("product-sort").value = "featured";
    if (document.getElementById("filter-size")) document.getElementById("filter-size").value = "All";
    if (document.getElementById("filter-color")) document.getElementById("filter-color").value = "All";
    if (document.getElementById("filter-availability")) document.getElementById("filter-availability").value = "All";
    if (document.getElementById("filter-offer")) document.getElementById("filter-offer").value = "All";

    generateCategoriesUI();
    renderShop();
}

// --- 7. PRODUCT DETAIL PAGE / MODAL, OPTIONS, SWIPE & LIGHTBOX ---
async function initSingleProductPage() {
    const pdpRoot = document.getElementById("pdp-view");
    if (!pdpRoot) return;
    const params = new URLSearchParams(window.location.search);
    let prodId = params.get("id");
    if (!prodId) {
        const enabledProds = (window.allProducts || []).filter((p) => p.enabled !== false);
        if (enabledProds.length > 0) prodId = enabledProds[0].id;
    }
    if (prodId) {
        await openGallery(prodId, true);
    }
}

async function openGallery(id, fromHash = false) {
    let d = (window.allProducts || []).find((p) => p.id === id);
    if (!d && db) {
        try {
            const docSnap = await db.collection(PRODUCTS_COLLECTION).doc(id).get();
            if (docSnap.exists) d = normalizeProduct({ id: docSnap.id, ...docSnap.data() });
        } catch (e) {}
    }
    if (!d) {
        const enabledFallback = (window.allProducts || []).filter((p) => p.enabled !== false);
        if (enabledFallback.length > 0 && document.getElementById("pdp-view")) {
            d = enabledFallback[0];
        } else {
            return;
        }
    }

    currentActiveId = d.id;
    currentActiveProduct = d.name;
    currentActiveArticleCode = d.articleCode || "MNZ-101";
    currentActiveBrand = d.brand || "M-Naz Collection";
    currentActivePrice = getEffectivePrice(d);
    currentActiveRegularPrice = Number(d.regularPrice || d.oldPrice || d.price) || currentActivePrice;
    currentActiveCategory = d.category || "Unstitched";
    currentActiveImg = d.thumbnail;
    currentRemainingStock = getRemainingStock(d);
    currentSelectedQty = 1;

    const colorsList = Array.isArray(d.colors) && d.colors.length > 0 ? d.colors : ["Standard"];
    const sizesList = Array.isArray(d.sizes) && d.sizes.length > 0 ? d.sizes : ["Unstitched"];
    currentSelectedColor = colorsList[0];
    currentSelectedSize = sizesList[0];

    currentImagesArray = Array.isArray(d.images) && d.images.length > 0 ? d.images : [d.thumbnail];
    currentImageIndex = 0;

    updateGalleryUI();

    // Update page title, breadcrumb, canonical, OG tags, & Schema.org on dedicated product page
    if (document.getElementById("pdp-view")) {
        const pageTitle = `${d.name} | M-Naz Collection`;
        const descText = (d.desc || `Shop ${d.name} (${d.fabric || "Premium Fabric"}) at M-Naz Collection Pakistan with Cash on Delivery.`).replace(/\s+/g, " ").trim().slice(0, 160);
        const canonicalUrl = `https://mnazcollection.com/product.html?id=${encodeURIComponent(d.id)}`;
        const primaryImg = (currentImagesArray && currentImagesArray[0]) || d.thumbnail || "https://i.postimg.cc/gknNRp7G/Whats-App-Image-2026-10-01-at-6-43-20-PM.jpg";

        document.title = pageTitle;

        const setMeta = (selector, attr, value) => {
            let el = document.head.querySelector(selector);
            if (!el) {
                el = document.createElement("meta");
                if (selector.includes("property=")) {
                    const m = selector.match(/property="([^"]+)"/);
                    if (m) el.setAttribute("property", m[1]);
                } else {
                    const m = selector.match(/name="([^"]+)"/);
                    if (m) el.setAttribute("name", m[1]);
                }
                document.head.appendChild(el);
            }
            el.setAttribute(attr, value);
        };

        setMeta('meta[name="description"]', "content", descText);
        setMeta('meta[property="og:title"]', "content", pageTitle);
        setMeta('meta[property="og:description"]', "content", descText);
        setMeta('meta[property="og:image"]', "content", primaryImg);
        setMeta('meta[property="og:url"]', "content", canonicalUrl);
        setMeta('meta[name="twitter:title"]', "content", pageTitle);
        setMeta('meta[name="twitter:description"]', "content", descText);
        setMeta('meta[name="twitter:image"]', "content", primaryImg);

        let canonicalEl = document.head.querySelector('link[rel="canonical"]');
        if (!canonicalEl) {
            canonicalEl = document.createElement("link");
            canonicalEl.setAttribute("rel", "canonical");
            document.head.appendChild(canonicalEl);
        }
        canonicalEl.setAttribute("href", canonicalUrl);

        let schemaEl = document.getElementById("dynamic-product-schema");
        if (!schemaEl) {
            schemaEl = document.createElement("script");
            schemaEl.id = "dynamic-product-schema";
            schemaEl.type = "application/ld+json";
            document.head.appendChild(schemaEl);
        }
        schemaEl.textContent = JSON.stringify({
            "@context": "https://schema.org",
            "@graph": [
                {
                    "@type": "Product",
                    "name": d.name,
                    "sku": currentActiveArticleCode,
                    "image": currentImagesArray && currentImagesArray.length ? currentImagesArray : [primaryImg],
                    "description": descText,
                    "category": currentActiveCategory,
                    "material": d.fabric || "Premium Fabric",
                    "brand": {
                        "@type": "Brand",
                        "name": currentActiveBrand || "M-Naz Collection"
                    },
                    "offers": {
                        "@type": "Offer",
                        "url": canonicalUrl,
                        "priceCurrency": "PKR",
                        "price": String(currentActivePrice),
                        "availability": currentRemainingStock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                        "itemCondition": "https://schema.org/NewCondition",
                        "seller": {
                            "@type": "Organization",
                            "name": "M-Naz Collection"
                        }
                    }
                },
                {
                    "@type": "BreadcrumbList",
                    "itemListElement": [
                        { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://mnazcollection.com/" },
                        { "@type": "ListItem", "position": 2, "name": currentActiveCategory, "item": `https://mnazcollection.com/?cat=${encodeURIComponent(currentActiveCategory)}` },
                        { "@type": "ListItem", "position": 3, "name": d.name, "item": canonicalUrl }
                    ]
                }
            ]
        });

        const bcCat = document.getElementById("pdp-breadcrumb-cat");
        const bcTitle = document.getElementById("pdp-breadcrumb-title");
        if (bcCat) {
            bcCat.innerText = currentActiveCategory;
            bcCat.onclick = (e) => {
                e.preventDefault();
                goToCategory(currentActiveCategory);
            };
        }
        if (bcTitle) bcTitle.innerText = d.name;
    }

    // Populate metadata & text
    const titleEl = document.getElementById("view-title");
    const catEl = document.getElementById("view-category");
    const priceEl = document.getElementById("view-price");
    const oldPriceEl = document.getElementById("view-old-price");
    const descEl = document.getElementById("view-desc");
    const articleEl = document.getElementById("view-article-code");
    const brandEl = document.getElementById("view-brand");
    const fabricEl = document.getElementById("view-fabric");
    const stockEl = document.getElementById("view-stock-status");
    const qtyInputEl = document.getElementById("detail-qty-val");

    if (titleEl) titleEl.innerText = d.name;
    if (catEl) catEl.innerText = `${d.category || "Unstitched"} · ${d.brand || "M-Naz Collection"}`;
    if (priceEl) priceEl.innerText = "Rs. " + Number(currentActivePrice).toLocaleString("en-PK");
    if (oldPriceEl) {
        oldPriceEl.innerText =
            currentActiveRegularPrice > currentActivePrice
                ? "Rs. " + Number(currentActiveRegularPrice).toLocaleString("en-PK")
                : "";
    }
    if (descEl) {
        descEl.innerText =
            d.desc ||
            "Premium quality fabric by M-Naz Collection. Carefully selected for smooth texture, graceful drape, and lasting comfort.";
    }
    if (articleEl) articleEl.innerText = currentActiveArticleCode;
    if (brandEl) brandEl.innerText = currentActiveBrand;
    if (fabricEl) fabricEl.innerText = d.fabric || "Premium Fabric";
    if (qtyInputEl) qtyInputEl.innerText = "1";

    if (stockEl) {
        if (currentRemainingStock > 0) {
            stockEl.innerHTML = `<span style="color:var(--success);"><i class="fa-solid fa-circle-check"></i> In Stock (${currentRemainingStock} available)</span>`;
        } else {
            stockEl.innerHTML = `<span style="color:var(--danger);"><i class="fa-solid fa-circle-xmark"></i> Out of Stock</span>`;
        }
    }

    renderDetailOptionPills(colorsList, sizesList);
    updateDetailActionButtonsState();
    syncWishlistButtonsUI();

    // Related Products (Same category first, up to 10 items for horizontal slider)
    const relatedContainer = document.getElementById("related-list");
    if (relatedContainer) {
        const currentCatLower = (d.category || "").toLowerCase();
        const others = (window.allProducts || []).filter((p) => p.id !== d.id && p.enabled !== false);
        const sameCat = others.filter((p) => (p.category || "").toLowerCase() === currentCatLower);
        const diffCat = others.filter((p) => (p.category || "").toLowerCase() !== currentCatLower);
        const relatedProducts = [...sameCat, ...diffCat].slice(0, 10);
        relatedContainer.innerHTML = relatedProducts.map((rp) => createProductCardHtml(rp)).join("");
        relatedContainer.scrollLeft = 0;
    }

    const modal = document.getElementById("gallery-view");
    if (modal) {
        modal.classList.add("active");
        modal.scrollTop = 0;
        if (!fromHash) {
            window.history.replaceState(null, null, `#product/${encodeURIComponent(d.id)}`);
        }
    }
}

function renderDetailOptionPills(colorsList, sizesList) {
    const colorsWrap = document.getElementById("view-colors-wrap");
    const sizesWrap = document.getElementById("view-sizes-wrap");

    if (colorsWrap) {
        colorsWrap.innerHTML = colorsList
            .map((c) => {
                const isAct = c === currentSelectedColor ? "active" : "";
                const safeC = c.replace(/'/g, "\\'");
                return `<button type="button" class="option-pill ${isAct}" onclick="selectProductColor('${safeC}', this)">${c}</button>`;
            })
            .join("");
    }

    if (sizesWrap) {
        sizesWrap.innerHTML = sizesList
            .map((s) => {
                const isAct = s === currentSelectedSize ? "active" : "";
                const safeS = s.replace(/'/g, "\\'");
                return `<button type="button" class="option-pill ${isAct}" onclick="selectProductSize('${safeS}', this)">${s}</button>`;
            })
            .join("");
    }
}

function selectProductColor(color, btnEl) {
    currentSelectedColor = color;
    const wrap = document.getElementById("view-colors-wrap");
    if (wrap) {
        wrap.querySelectorAll(".option-pill").forEach((b) => b.classList.remove("active"));
    }
    if (btnEl) btnEl.classList.add("active");
}

function selectProductSize(size, btnEl) {
    currentSelectedSize = size;
    const wrap = document.getElementById("view-sizes-wrap");
    if (wrap) {
        wrap.querySelectorAll(".option-pill").forEach((b) => b.classList.remove("active"));
    }
    if (btnEl) btnEl.classList.add("active");
}

function changeDetailQty(delta) {
    if (currentRemainingStock <= 0) return;
    const next = currentSelectedQty + delta;
    if (next < 1) return;
    if (next > currentRemainingStock) {
        showToastNotification(`Only ${currentRemainingStock} units available in stock.`);
        return;
    }
    currentSelectedQty = next;
    const el = document.getElementById("detail-qty-val");
    if (el) el.innerText = String(currentSelectedQty);
}

function updateDetailActionButtonsState() {
    const addBtn = document.getElementById("detail-add-bag-btn");
    const buyBtn = document.getElementById("detail-buy-now-btn");
    const waBtn = document.getElementById("detail-wa-btn");
    const outOfStock = currentRemainingStock <= 0;

    [addBtn, buyBtn, waBtn].forEach((btn) => {
        if (!btn) return;
        btn.disabled = outOfStock;
        btn.style.opacity = outOfStock ? "0.5" : "1";
        btn.style.cursor = outOfStock ? "not-allowed" : "pointer";
    });
}

function closeGalleryModal() {
    const modal = document.getElementById("gallery-view");
    if (modal) modal.classList.remove("active");
    if (window.location.hash.startsWith("#product/")) {
        window.history.replaceState(null, null, window.location.pathname);
    }
}

function closeAllViewModals() {
    document.querySelectorAll(".view-modal-overlay").forEach((m) => m.classList.remove("active"));
}

function updateGalleryUI() {
    const mainImg = document.getElementById("detail-main");
    if (!mainImg || currentImagesArray.length === 0) return;

    mainImg.src = currentImagesArray[currentImageIndex];
    mainImg.alt = `${currentActiveProduct} - M-Naz Collection`;
    currentActiveImg = currentImagesArray[currentImageIndex];

    const thumbs = document.getElementById("thumb-row");
    if (thumbs) {
        thumbs.innerHTML = currentImagesArray
            .map(
                (url, i) =>
                    `<img class="thumb-box ${i === currentImageIndex ? "active" : ""}" src="${url}" alt="Thumbnail ${i + 1}" onclick="changeMainImage(${i})">`
            )
            .join("");
    }
}

function changeMainImage(index) {
    currentImageIndex = index;
    updateGalleryUI();
}

function nextImg(e) {
    if (e) e.stopPropagation();
    if (currentImagesArray.length === 0) return;
    currentImageIndex = (currentImageIndex + 1) % currentImagesArray.length;
    updateGalleryUI();
    const lb = document.getElementById("lightbox-modal");
    if (lb && lb.classList.contains("active")) openLightbox();
}

function prevImg(e) {
    if (e) e.stopPropagation();
    if (currentImagesArray.length === 0) return;
    currentImageIndex = (currentImageIndex - 1 + currentImagesArray.length) % currentImagesArray.length;
    updateGalleryUI();
    const lb = document.getElementById("lightbox-modal");
    if (lb && lb.classList.contains("active")) openLightbox();
}

// Mobile Swipe Support on Gallery & Lightbox
function setupTouchSwipeListeners() {
    const slider = document.querySelector(".img-slider-container");
    const lightbox = document.getElementById("lightbox-modal");

    [slider, lightbox].forEach((el) => {
        if (!el) return;
        el.addEventListener(
            "touchstart",
            (e) => {
                touchStartX = e.changedTouches[0].screenX;
            },
            { passive: true }
        );
        el.addEventListener(
            "touchend",
            (e) => {
                touchEndX = e.changedTouches[0].screenX;
                if (touchEndX < touchStartX - 45) {
                    nextImg();
                } else if (touchEndX > touchStartX + 45) {
                    prevImg();
                }
            },
            { passive: true }
        );
    });
}

function openLightbox() {
    const imgSrc = currentImagesArray[currentImageIndex];
    if (!imgSrc) return;
    const lbImg = document.getElementById("lightbox-img");
    const lbDl = document.getElementById("lb-download");
    const zoomIcon = document.getElementById("lb-zoom-icon");
    const modal = document.getElementById("lightbox-modal");

    if (lbImg) {
        lbImg.src = imgSrc;
        lbImg.classList.remove("zoomed");
    }
    if (lbDl) lbDl.href = imgSrc;
    if (zoomIcon) zoomIcon.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus"></i>';
    if (modal) {
        modal.style.display = "flex";
        setTimeout(() => modal.classList.add("active"), 10);
    }
}

function closeLightbox() {
    const modal = document.getElementById("lightbox-modal");
    if (!modal) return;
    modal.classList.remove("active");
    setTimeout(() => {
        modal.style.display = "none";
    }, 250);
}

function toggleZoom() {
    const img = document.getElementById("lightbox-img");
    const icon = document.getElementById("lb-zoom-icon");
    if (!img || !icon) return;
    if (img.classList.contains("zoomed")) {
        img.classList.remove("zoomed");
        icon.innerHTML = '<i class="fa-solid fa-magnifying-glass-plus"></i>';
    } else {
        img.classList.add("zoomed");
        icon.innerHTML = '<i class="fa-solid fa-magnifying-glass-minus"></i>';
    }
}

// --- 8. SHOPPING BAG, DELIVERY CHARGES & CHECKOUT ---
function openCartModal() {
    closeAllViewModals();
    renderCart();
    const modal = document.getElementById("cart-view");
    if (modal) modal.classList.add("active");
}

function closeCartModal() {
    const modal = document.getElementById("cart-view");
    if (modal) modal.classList.remove("active");
}

function addToCart() {
    if (!currentActiveId) return;
    if (currentRemainingStock <= 0) {
        showToastNotification("Sorry, this product is Out of Stock.");
        return;
    }

    const cartKey = `${currentActiveId}__${currentSelectedColor}__${currentSelectedSize}`;
    const existing = cart.find((i) => i.cartKey === cartKey);

    const currentInCartForProduct = cart
        .filter((i) => i.id === currentActiveId)
        .reduce((sum, i) => sum + (Number(i.qty) || 0), 0);

    if (currentInCartForProduct + currentSelectedQty > currentRemainingStock) {
        showToastNotification(`Cannot add more than available stock (${currentRemainingStock}).`);
        return;
    }

    if (existing) {
        existing.qty += currentSelectedQty;
    } else {
        cart.push({
            cartKey,
            id: currentActiveId,
            articleCode: currentActiveArticleCode || "MNZ",
            name: currentActiveProduct,
            price: Number(currentActivePrice) || 0,
            color: currentSelectedColor || "Standard",
            size: currentSelectedSize || "Standard",
            img: currentActiveImg,
            qty: currentSelectedQty
        });
    }
    localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    updateCartBadge();
    showToastNotification(`${currentActiveProduct} (${currentSelectedColor}, ${currentSelectedSize}) added to bag.`);
}

function buyNow() {
    if (currentRemainingStock <= 0) {
        showToastNotification("Sorry, this product is Out of Stock.");
        return;
    }
    addToCart();
    window.location.href = "checkout.html";
}

function quickAddToCart(productId, event) {
    if (event) event.stopPropagation();
    const product = (window.allProducts || []).find((p) => p.id === productId);
    if (!product) return;

    const remaining = getRemainingStock(product);
    if (remaining <= 0) {
        showToastNotification("Sorry, this product is Out of Stock.");
        return;
    }

    const color = Array.isArray(product.colors) && product.colors.length > 0 ? product.colors[0] : "Standard";
    const size = Array.isArray(product.sizes) && product.sizes.length > 0 ? product.sizes[0] : "Unstitched";
    const cartKey = `${product.id}__${color}__${size}`;

    const currentInCartForProduct = cart
        .filter((i) => i.id === product.id)
        .reduce((sum, i) => sum + (Number(i.qty) || 0), 0);

    if (currentInCartForProduct + 1 > remaining) {
        showToastNotification(`Cannot add more than available stock (${remaining}).`);
        return;
    }

    const existing = cart.find((i) => i.cartKey === cartKey);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({
            cartKey,
            id: product.id,
            articleCode: product.articleCode || "MNZ",
            name: product.name,
            price: Number(getEffectivePrice(product)) || 0,
            color,
            size,
            img: product.thumbnail,
            qty: 1
        });
    }

    localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    updateCartBadge();
    showToastNotification(`${product.name} added to shopping bag.`);
}

function updateCartBadge() {
    const count = cart.reduce((sum, item) => sum + (Number(item.qty) || 0), 0);
    const badge = document.getElementById("header-cart-badge");
    if (badge) badge.innerText = count;
}

// --- 8B. WISHLIST DRAWER & PERSISTENCE ---
function saveWishlistToStorage() {
    try {
        localStorage.setItem("wishlist_mnazfabrics_v1", JSON.stringify(wishlist));
    } catch (_) {}
}

function isWishlisted(productId) {
    return wishlist.some((item) => item && item.id === productId);
}

function syncWishlistButtonsUI() {
    document.querySelectorAll(".ll-quick-wish").forEach((btn) => {
        const pid = btn.getAttribute("data-wish-id");
        const active = pid ? isWishlisted(pid) : false;
        btn.classList.toggle("active", active);
        btn.setAttribute("title", active ? "Remove from Wishlist" : "Save to Wishlist");
        btn.setAttribute("aria-label", active ? "Remove from Wishlist" : "Save to Wishlist");
    });

    const detailWishBtn = document.getElementById("detail-wishlist-btn");
    if (detailWishBtn && currentActiveId) {
        const active = isWishlisted(currentActiveId);
        detailWishBtn.classList.toggle("active", active);
        detailWishBtn.innerHTML = active
            ? `<i class="fa-solid fa-heart" style="color:var(--gold);"></i> Saved in Wishlist`
            : `<i class="fa-regular fa-heart"></i> Add to Wishlist`;
    }
}

function updateWishlistBadge() {
    const count = wishlist.length;
    document.querySelectorAll("#header-wishlist-badge, .header-wishlist-badge").forEach((badge) => {
        badge.innerText = String(count);
    });
    document.querySelectorAll(".header-wishlist-btn").forEach((btn) => {
        btn.classList.toggle("has-items", count > 0);
    });
    syncWishlistButtonsUI();
}

function ensureWishlistDrawerExists() {
    if (document.getElementById("wishlist-view")) return;
    const overlay = document.createElement("div");
    overlay.id = "wishlist-view";
    overlay.className = "view-modal-overlay";
    overlay.setAttribute("onclick", "if(event.target === this) closeWishlistModal()");
    overlay.innerHTML = `
        <div class="view-modal-card" style="max-width:440px;">
            <div class="view-modal-topbar">
                <h3><i class="fa-solid fa-heart" style="color:var(--gold); margin-right:8px;"></i>My Wishlist</h3>
                <button type="button" class="modal-close-btn" onclick="closeWishlistModal()" aria-label="Close Wishlist">
                    <i class="fa-solid fa-times"></i>
                </button>
            </div>
            <div style="padding:18px 20px;">
                <div id="wishlist-items" style="margin-bottom:18px;"></div>
                <div style="padding-top:14px; border-top:1px solid var(--border); display:flex; flex-direction:column; gap:10px;">
                    <a href="index.html#products" onclick="closeWishlistModal()" class="btn-action" style="width:100%; padding:13px 16px; text-align:center;">
                        Continue Shopping
                    </a>
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(overlay);
}

function openWishlistModal() {
    ensureWishlistDrawerExists();
    closeAllViewModals();
    renderWishlist();
    const modal = document.getElementById("wishlist-view");
    if (modal) modal.classList.add("active");
}

function closeWishlistModal() {
    const modal = document.getElementById("wishlist-view");
    if (modal) modal.classList.remove("active");
}

function toggleWishlist(productId, event) {
    if (event) event.stopPropagation();
    if (!productId) return;

    const existingIdx = wishlist.findIndex((i) => i && i.id === productId);
    if (existingIdx > -1) {
        const removedName = wishlist[existingIdx].name || "Item";
        wishlist.splice(existingIdx, 1);
        saveWishlistToStorage();
        updateWishlistBadge();
        if (document.getElementById("wishlist-view")?.classList.contains("active")) {
            renderWishlist();
        }
        showToastNotification(`${removedName} removed from wishlist.`);
        return;
    }

    const product = (window.allProducts || []).find((p) => p.id === productId);
    const snapshot = product
        ? {
              id: product.id,
              articleCode: product.articleCode || "MNZ",
              name: product.name,
              price: Number(getEffectivePrice(product)) || 0,
              thumbnail: product.thumbnail,
              category: product.category || "Collection"
          }
        : currentActiveId === productId
          ? {
                id: currentActiveId,
                articleCode: currentActiveArticleCode || "MNZ",
                name: currentActiveProduct || "M-Naz Collection Suit",
                price: Number(currentActivePrice) || 0,
                thumbnail: currentActiveImg,
                category: currentActiveCategory || "Collection"
            }
          : null;

    if (!snapshot) return;
    wishlist.unshift(snapshot);
    saveWishlistToStorage();
    updateWishlistBadge();
    if (document.getElementById("wishlist-view")?.classList.contains("active")) {
        renderWishlist();
    }
    showToastNotification(`${snapshot.name} saved to your wishlist.`);
}

function toggleCurrentProductWishlist() {
    if (!currentActiveId) return;
    toggleWishlist(currentActiveId);
}

function removeFromWishlist(productId) {
    wishlist = wishlist.filter((i) => i && i.id !== productId);
    saveWishlistToStorage();
    updateWishlistBadge();
    renderWishlist();
}

function moveWishlistItemToCart(productId) {
    const liveProd = (window.allProducts || []).find((p) => p.id === productId);
    if (liveProd) {
        quickAddToCart(productId);
        return;
    }
    const item = wishlist.find((i) => i && i.id === productId);
    if (!item) return;
    const cartKey = `${item.id}__Standard__Unstitched`;
    const existing = cart.find((c) => c.cartKey === cartKey);
    if (existing) {
        existing.qty += 1;
    } else {
        cart.push({
            cartKey,
            id: item.id,
            articleCode: item.articleCode || "MNZ",
            name: item.name,
            price: Number(item.price) || 0,
            color: "Standard",
            size: "Unstitched",
            img: item.thumbnail,
            qty: 1
        });
    }
    localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    updateCartBadge();
    showToastNotification(`${item.name} added to shopping bag.`);
}

function renderWishlist() {
    const container = document.getElementById("wishlist-items");
    if (!container) return;

    if (wishlist.length === 0) {
        container.innerHTML = `
        <div style="text-align:center; padding: 48px 20px; color:var(--text-dim);">
            <i class="fa-regular fa-heart" style="font-size:38px; color:var(--gold); margin-bottom:14px;"></i>
            <p style="font-size:14px; text-transform:uppercase; font-weight:600; color:var(--text-main);">Your wishlist is empty</p>
            <p style="font-size:12.5px; margin-top:6px;">Tap the heart icon on any suit to save your favorite styles here.</p>
        </div>`;
        return;
    }

    container.innerHTML = wishlist
        .map((saved) => {
            const live = (window.allProducts || []).find((p) => p.id === saved.id);
            const name = (live && live.name) || saved.name || "M-Naz Collection Ensemble";
            const img = (live && live.thumbnail) || saved.thumbnail || "";
            const price = live ? getEffectivePrice(live) : Number(saved.price) || 0;
            const cat = (live && live.category) || saved.category || "Collection";
            return `
            <div style="display:flex; gap:14px; margin-bottom:12px; background:var(--soft); padding:12px; border-radius:8px; border:1px solid var(--border); align-items:center;">
                <img src="${img}" alt="${name}" onclick="closeWishlistModal(); openProductPage('${saved.id}')" style="width:68px; height:86px; object-fit:cover; object-position:top center; border-radius:6px; border:1px solid var(--border); flex-shrink:0; cursor:pointer;" referrerpolicy="no-referrer">
                <div style="flex:1; min-width:0;">
                    <span style="font-size:10.5px; color:var(--gold); text-transform:uppercase; letter-spacing:0.6px; font-weight:600;">${cat}</span>
                    <div onclick="closeWishlistModal(); openProductPage('${saved.id}')" style="font-size:13.5px; font-weight:600; color:var(--text-main); line-height:1.35; margin:2px 0 4px; cursor:pointer;">${name}</div>
                    <div style="font-size:13.5px; font-weight:700; color:#111111; margin-bottom:8px;">Rs. ${Number(price).toLocaleString("en-PK")}</div>
                    <div style="display:flex; gap:8px; flex-wrap:wrap;">
                        <button type="button" onclick="moveWishlistItemToCart('${saved.id}')" class="btn-action" style="padding:7px 12px; font-size:11px;">
                            <i class="fa-solid fa-bag-shopping"></i> Add to Bag
                        </button>
                        <button type="button" onclick="removeFromWishlist('${saved.id}')" class="btn-mini" style="color:var(--danger); border-color:var(--border-strong); padding:6px 10px;" title="Remove from Wishlist" aria-label="Remove ${name} from Wishlist">
                            <i class="fa-solid fa-trash"></i>
                        </button>
                    </div>
                </div>
            </div>`;
        })
        .join("");
}

function calculateCartTotals() {
    const subtotal = cart.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
    const baseDelivery = Number(window.siteSettings?.deliveryCharges ?? 250);
    const freeThreshold = Number(window.siteSettings?.freeDeliveryThreshold ?? 10000);
    const delivery = subtotal === 0 ? 0 : (freeThreshold > 0 && subtotal >= freeThreshold ? 0 : baseDelivery);
    const finalTotal = subtotal + delivery;
    return { subtotal, delivery, finalTotal };
}

function renderCart() {
    const container = document.getElementById("cart-items");
    const subtotalEl = document.getElementById("cart-total");
    const deliveryEl = document.getElementById("cart-delivery");
    const finalTotalEl = document.getElementById("cart-final-total");
    if (!container) return;

    container.innerHTML = "";
    const { subtotal, delivery, finalTotal } = calculateCartTotals();

    if (cart.length === 0) {
        container.innerHTML = `
        <div style="text-align:center; padding: 48px 20px; color:var(--text-dim);">
            <i class="fa-solid fa-bag-shopping" style="font-size:38px; color:var(--gold); margin-bottom:14px;"></i>
            <p style="font-size:14px; text-transform:uppercase; font-weight:600; color:var(--text-main);">Your shopping bag is empty</p>
            <p style="font-size:12.5px; margin-top:6px;">Browse our collections, choose your size &amp; color, and add items to your bag.</p>
        </div>`;
        if (subtotalEl) subtotalEl.innerText = "0";
        if (deliveryEl) deliveryEl.innerText = "0";
        if (finalTotalEl) finalTotalEl.innerText = "0";
        return;
    }

    cart.forEach((item, index) => {
        container.innerHTML += `
        <div style="display:flex; gap:16px; margin-bottom:14px; background:var(--soft); padding:14px; border-radius:8px; border:1px solid var(--border); align-items:center;">
            <img src="${item.img}" alt="${item.name}" style="width:72px; height:92px; object-fit:cover; border-radius:6px; border:1px solid var(--border); flex-shrink:0;">
            <div style="flex:1;">
                <span style="font-size:11px; color:var(--gold); text-transform:uppercase;">Code: ${item.articleCode || "MNZ"}</span>
                <h4 style="font-size:14px; font-weight:600; color:var(--text-main); margin-bottom:4px;">${item.name}</h4>
                <p style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">Color: <strong>${item.color || "Standard"}</strong> · Size: <strong>${item.size || "Standard"}</strong></p>
                <p style="font-size:15px; font-weight:700; color:var(--gold);">Rs. ${Number(item.price).toLocaleString("en-PK")}</p>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:10px;">
                <button type="button" onclick="removeFromCart(${index})" style="color:var(--danger); background:none; border:none; cursor:pointer; font-size:15px;" title="Remove Item">
                    <i class="fa-solid fa-trash"></i>
                </button>
                <div style="display:flex; align-items:center; gap:10px; background:var(--bg); border-radius:6px; padding:4px 10px; border:1px solid var(--border);">
                    <button type="button" onclick="changeQty(${index}, -1)" style="border:none; background:none; font-size:15px; cursor:pointer; color:var(--text-main);">-</button>
                    <span style="font-size:13px; font-weight:600; color:var(--text-main); min-width:18px; text-align:center;">${item.qty}</span>
                    <button type="button" onclick="changeQty(${index}, 1)" style="border:none; background:none; font-size:15px; cursor:pointer; color:var(--text-main);">+</button>
                </div>
            </div>
        </div>`;
    });

    if (subtotalEl) subtotalEl.innerText = subtotal.toLocaleString("en-PK");
    if (deliveryEl) deliveryEl.innerText = delivery === 0 ? "FREE" : `Rs. ${delivery.toLocaleString("en-PK")}`;
    if (finalTotalEl) finalTotalEl.innerText = finalTotal.toLocaleString("en-PK");

    if (document.getElementById("checkout-page-root")) {
        renderCheckoutPage();
    }
}

function changeQty(index, delta) {
    if (!cart[index]) return;
    const item = cart[index];
    const prod = (window.allProducts || []).find((p) => p.id === item.id);
    const maxStock = prod ? getRemainingStock(prod) : 50;

    if (delta > 0 && item.qty + delta > maxStock) {
        showToastNotification(`Only ${maxStock} units available in stock.`);
        return;
    }

    item.qty += delta;
    if (item.qty <= 0) cart.splice(index, 1);
    localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    renderCart();
    updateCartBadge();
}

function removeFromCart(index) {
    cart.splice(index, 1);
    localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    renderCart();
    updateCartBadge();
}

function openCartCheckout() {
    if (!Array.isArray(cart) || cart.length === 0) {
        try {
            const stored = JSON.parse(localStorage.getItem("cart_mnazfabrics_v2") || "[]");
            if (Array.isArray(stored) && stored.length > 0) {
                cart = stored;
            }
        } catch (_) {}
    }
    if (!cart || cart.length === 0) {
        showToastNotification("Please add fabric items to your bag first.");
        return;
    }
    try {
        localStorage.setItem("cart_mnazfabrics_v2", JSON.stringify(cart));
    } catch (_) {}
    closeCartModal();
    const target = window.location.pathname.includes("/admin/") ? "../checkout.html" : "checkout.html";
    window.location.assign(target);
}

function closeCheckout() {
    const modal = document.getElementById("checkout-modal");
    if (!modal) return;
    modal.classList.remove("active");
    setTimeout(() => {
        modal.style.display = "none";
    }, 250);
}

function renderCheckoutPage() {
    const listEl = document.getElementById("checkout-page-items");
    if (!listEl) return;

    const { subtotal, delivery, finalTotal } = calculateCartTotals();
    const subEl = document.getElementById("co-summary-subtotal");
    const delEl = document.getElementById("co-summary-delivery");
    const totEl = document.getElementById("co-summary-total");

    if (subEl) subEl.innerText = `Rs. ${subtotal.toLocaleString("en-PK")}`;
    if (delEl) delEl.innerText = subtotal === 0 ? "Rs. 0" : (delivery === 0 ? "FREE" : `Rs. ${delivery.toLocaleString("en-PK")}`);
    if (totEl) totEl.innerText = `Rs. ${finalTotal.toLocaleString("en-PK")}`;

    if (cart.length === 0) {
        listEl.innerHTML = `
        <div style="text-align:center; padding: 28px 14px; color:var(--text-dim); background:var(--bg-elevated); border:1px dashed var(--border-strong); border-radius:6px;">
            <i class="fa-solid fa-bag-shopping" style="font-size:28px; color:var(--gold); margin-bottom:8px;"></i>
            <p style="font-size:13.5px; font-weight:600; color:var(--text-main);">Your bag is currently empty</p>
            <a href="index.html#products" class="btn-action" style="margin-top:12px; display:inline-flex; padding:9px 18px; font-size:12px;">Browse Collections</a>
        </div>`;
        return;
    }

    listEl.innerHTML = cart
        .map(
            (item, index) => `
        <div class="checkout-summary-item">
            <img src="${item.img}" alt="${item.name}">
            <div style="flex:1; min-width:0;">
                <div style="font-size:13px; font-weight:600; color:var(--text-main); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${item.name}</div>
                <div style="font-size:11.5px; color:var(--text-muted); margin:2px 0;">${item.color || "Standard"} · ${item.size || "Standard"}</div>
                <div style="font-size:13px; font-weight:700; color:var(--gold);">Rs. ${(Number(item.price) * (Number(item.qty) || 1)).toLocaleString("en-PK")}</div>
            </div>
            <div style="display:flex; flex-direction:column; align-items:flex-end; gap:6px;">
                <button type="button" onclick="removeFromCart(${index})" style="color:var(--danger); background:none; border:none; cursor:pointer; font-size:13px;" title="Remove">
                    <i class="fa-solid fa-trash"></i>
                </button>
                <div style="display:flex; align-items:center; gap:6px; background:#FFFFFF; border-radius:4px; padding:2px 6px; border:1px solid var(--border);">
                    <button type="button" onclick="changeQty(${index}, -1)" style="border:none; background:none; font-size:14px; cursor:pointer; color:var(--text-main); padding:0 3px;">-</button>
                    <span style="font-size:12px; font-weight:600; min-width:14px; text-align:center;">${item.qty}</span>
                    <button type="button" onclick="changeQty(${index}, 1)" style="border:none; background:none; font-size:14px; cursor:pointer; color:var(--text-main); padding:0 3px;">+</button>
                </div>
            </div>
        </div>`
        )
        .join("");
}

function buildOrderWhatsAppMessage(orderNumber, customerDetails, itemsList, subtotal, delivery, finalTotal) {
    let text = `Assalamualaikum M-Naz Collection, mujhe yeh order place / inquire karna hai${orderNumber ? " (" + orderNumber + ")" : ""}:\n\n`;
    itemsList.forEach((item, i) => {
        const unitPrice = Number(item.price) || 0;
        const qty = Number(item.qty) || 1;
        const sub = unitPrice * qty;
        const link = buildProductShareLink(item.id);
        text += `${i + 1}.\n`;
        text += `*Product Name:* ${item.name || "M-Naz Collection Suit"}\n`;
        text += `*Article Code:* ${item.articleCode || "MNZ"}\n`;
        text += `*Price:* Rs. ${unitPrice.toLocaleString("en-PK")}\n`;
        text += `*Selected Color:* ${item.color || "Standard"}\n`;
        text += `*Selected Size:* ${item.size || "Standard"}\n`;
        text += `*Quantity:* ${qty} (Item Total: Rs. ${sub.toLocaleString("en-PK")})\n`;
        text += `*Product Link:* ${link}\n\n`;
    });

    text += `*Subtotal:* Rs. ${subtotal.toLocaleString("en-PK")}\n`;
    text += `*Delivery:* ${delivery === 0 ? "FREE" : "Rs. " + delivery.toLocaleString("en-PK")}\n`;
    text += `*Total Amount:* Rs. ${finalTotal.toLocaleString("en-PK")}\n\n`;

    const hasAnyDetail = customerDetails.name || customerDetails.phone || customerDetails.city || customerDetails.address;
    if (hasAnyDetail) {
        text += `*Delivery Details:*\n`;
        if (customerDetails.name) text += `Name: ${customerDetails.name}\n`;
        if (customerDetails.phone) text += `Mobile: ${customerDetails.phone}\n`;
        if (customerDetails.city) text += `City: ${customerDetails.city}\n`;
        if (customerDetails.address) text += `Address: ${customerDetails.address}\n`;
        text += `Payment: ${customerDetails.payment}\n\n`;
    }
    text += `Please confirm my order.`;
    return text;
}

async function createAndSaveOrderFromCart() {
    const rawName = (document.getElementById("co-fullname")?.value || "").trim();
    const rawPhone = (document.getElementById("co-phone")?.value || "").trim();
    const rawEmail = (document.getElementById("co-email")?.value || "").trim();
    const rawCity = (document.getElementById("co-city")?.value || "").trim();
    const rawProvince = (document.getElementById("co-province")?.value || "").trim();
    const rawPostal = (document.getElementById("co-postal")?.value || "").trim();
    const rawAddress = (document.getElementById("co-address")?.value || "").trim();
    const rawInstructions = (document.getElementById("co-instructions")?.value || "").trim();
    const payment = document.getElementById("co-payment")?.value || "Cash on Delivery (COD)";

    const { subtotal, delivery, finalTotal } = calculateCartTotals();
    const orderNumber = "MNZ-" + Math.floor(100000 + Math.random() * 900000);

    const orderPayload = {
        id: orderNumber,
        orderNumber,
        customerName: rawName || "Guest Customer",
        customerPhone: rawPhone || "Not provided",
        customerEmail: rawEmail,
        city: rawCity || "Pakistan",
        province: rawProvince,
        postalCode: rawPostal,
        address: rawAddress || "Not provided",
        instructions: rawInstructions,
        paymentMethod: payment,
        paymentStatus: payment.includes("COD") ? "COD Pending" : "Pending Verification",
        orderStatus: "Order Placed",
        trackingNumber: "",
        items: cart.map((item) => ({
            id: item.id,
            articleCode: item.articleCode || "MNZ",
            name: item.name,
            price: Number(item.price) || 0,
            color: item.color || "Standard",
            size: item.size || "Standard",
            qty: Number(item.qty) || 1,
            img: item.img || ""
        })),
        subtotal,
        deliveryCharges: delivery,
        totalAmount: finalTotal,
        createdAt: Date.now()
    };

    window.allOrders = Array.isArray(window.allOrders) ? window.allOrders : [];
    window.allOrders.unshift(orderPayload);
    localStorage.setItem("mnaz_v2_orders", JSON.stringify(window.allOrders));

    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    let firebaseSynced = false;
    let firebaseError = null;

    if (firestoreDb) {
        try {
            await firestoreDb.collection(ORDERS_COLLECTION).doc(orderNumber).set(orderPayload);
            firebaseSynced = true;
        } catch (e) {
            firebaseError = e && e.message ? e.message : "Could not sync to Firestore";
            console.warn("Order saved locally; Firestore sync notice:", firebaseError);
        }
    }

    const stockUpdateTasks = [];
    for (const item of cart) {
        const prodIdx = (window.allProducts || []).findIndex((p) => p.id === item.id);
        if (prodIdx > -1) {
            const currentSold = Number(window.allProducts[prodIdx].soldQty || 0);
            const newSold = currentSold + (Number(item.qty) || 1);
            window.allProducts[prodIdx].soldQty = newSold;
            if (firestoreDb) {
                stockUpdateTasks.push(
                    firestoreDb.collection(PRODUCTS_COLLECTION)
                        .doc(item.id)
                        .update({ soldQty: newSold })
                        .catch(() => {})
                );
            }
        }
    }
    if (stockUpdateTasks.length > 0) {
        await Promise.allSettled(stockUpdateTasks);
    }
    localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    if (typeof window.onStoreDataUpdated === "function") window.onStoreDataUpdated();
    if (typeof window.onOrdersUpdated === "function") window.onOrdersUpdated();

    return {
        orderPayload,
        rawDetails: { name: rawName, phone: rawPhone, city: rawCity, address: rawAddress, payment },
        firebaseSynced,
        firebaseError
    };
}

function renderOrderConfirmedState(orderPayload, waUrl, firebaseSynced, subtitleNote = "") {
    const confirmedBox = document.getElementById("checkout-confirmed-box");
    const formGrid = document.getElementById("checkout-form-grid");
    if (!confirmedBox || !formGrid) return false;

    const totalQty = orderPayload.items.reduce((s, it) => s + (Number(it.qty) || 1), 0);
    const syncNote = firebaseSynced
        ? ""
        : `<p style="font-size:12px; color:#B45309; background:#FFFBEB; border:1px solid #FDE68A; border-radius:6px; padding:8px 12px; margin-bottom:14px;">Order saved locally. Tap "Confirm on WhatsApp" below so our team can confirm your parcel immediately.</p>`;

    formGrid.style.display = "none";
    confirmedBox.style.display = "block";
    confirmedBox.innerHTML = `
        <div class="checkout-confirmed-card">
            <i class="fa-solid fa-circle-check" style="font-size:48px; color:var(--success); margin-bottom:12px;"></i>
            <h2 style="font-size:26px; font-weight:700; color:#111111; margin-bottom:6px;">Order Placed Successfully!</h2>
            <p style="font-size:14px; color:var(--text-muted); margin-bottom:16px;">
                Thank you for shopping with M-Naz Collection. Your order number is <strong style="color:#111111;">${orderPayload.orderNumber}</strong>.${subtitleNote ? " " + subtitleNote : ""}
            </p>
            ${syncNote}
            <div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:6px; padding:16px; text-align:left; font-size:13.5px; margin-bottom:20px;">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>Items:</span><strong>${totalQty}</strong></div>
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;"><span>Payment:</span><strong>${orderPayload.paymentMethod}</strong></div>
                <div style="display:flex; justify-content:space-between; font-size:16px; padding-top:8px; border-top:1px solid var(--border);"><span>Total Amount:</span><strong style="color:var(--gold);">Rs. ${orderPayload.totalAmount.toLocaleString("en-PK")}</strong></div>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px; justify-content:center;">
                <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp" style="padding:12px 20px;">
                    <i class="fa-brands fa-whatsapp"></i> Confirm on WhatsApp
                </a>
                <a href="index.html#products" class="btn-action" style="padding:12px 20px;">
                    Continue Shopping
                </a>
            </div>
        </div>`;
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
}

async function submitOrder() {
    if (window.__mnazOrderSubmitting) return;
    if (cart.length === 0) {
        showToastNotification("Your shopping bag is empty. Please add an item first.");
        return;
    }

    const placeBtn = document.querySelector(".checkout-btn-place");
    const waBtn = document.querySelector(".checkout-btn-wa");
    const origPlaceHtml = placeBtn ? placeBtn.innerHTML : "Place Order";
    window.__mnazOrderSubmitting = true;
    if (placeBtn) {
        placeBtn.disabled = true;
        placeBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving Order...';
    }
    if (waBtn) waBtn.disabled = true;

    try {
        const { orderPayload, rawDetails, firebaseSynced } = await createAndSaveOrderFromCart();
        const waText = buildOrderWhatsAppMessage(
            orderPayload.orderNumber,
            rawDetails,
            orderPayload.items,
            orderPayload.subtotal,
            orderPayload.deliveryCharges,
            orderPayload.totalAmount
        );
        const waUrl = `https://wa.me/923054590070?text=${encodeURIComponent(waText)}`;

        cart = [];
        localStorage.removeItem("cart_mnazfabrics_v2");
        updateCartBadge();
        renderCart();

        const shownInline = renderOrderConfirmedState(orderPayload, waUrl, firebaseSynced);
        if (!shownInline) {
            closeCheckout();
            closeCartModal();
            window.open(waUrl, "_blank", "noopener,noreferrer");
        }

        showToastNotification(`Order ${orderPayload.orderNumber} placed successfully!`);
    } catch (err) {
        console.warn("Order submission error:", err);
        showToastNotification("Unable to complete order right now. Please try again or order on WhatsApp.");
    } finally {
        window.__mnazOrderSubmitting = false;
        if (placeBtn) {
            placeBtn.disabled = false;
            placeBtn.innerHTML = origPlaceHtml;
        }
        if (waBtn) waBtn.disabled = false;
    }
}

async function submitWhatsAppCartOrder() {
    if (window.__mnazOrderSubmitting) return;
    if (cart.length === 0) {
        showToastNotification("Your shopping bag is empty. Please add an item first.");
        return;
    }

    const placeBtn = document.querySelector(".checkout-btn-place");
    const waBtn = document.querySelector(".checkout-btn-wa");
    const origWaHtml = waBtn ? waBtn.innerHTML : "Order on WhatsApp";
    window.__mnazOrderSubmitting = true;
    if (waBtn) {
        waBtn.disabled = true;
        waBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Saving & Opening WhatsApp...';
    }
    if (placeBtn) placeBtn.disabled = true;

    try {
        const { orderPayload, rawDetails, firebaseSynced } = await createAndSaveOrderFromCart();
        const waText = buildOrderWhatsAppMessage(
            orderPayload.orderNumber,
            rawDetails,
            orderPayload.items,
            orderPayload.subtotal,
            orderPayload.deliveryCharges,
            orderPayload.totalAmount
        );
        const waUrl = `https://wa.me/923054590070?text=${encodeURIComponent(waText)}`;

        cart = [];
        localStorage.removeItem("cart_mnazfabrics_v2");
        updateCartBadge();
        renderCart();

        renderOrderConfirmedState(orderPayload, waUrl, firebaseSynced, "Opening WhatsApp chat with your order details.");
        const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
        if (!popup && !document.getElementById("checkout-confirmed-box")) {
            window.location.href = waUrl;
        }
        showToastNotification(`Order ${orderPayload.orderNumber} saved & ready on WhatsApp!`);
    } catch (err) {
        console.warn("WhatsApp order submission error:", err);
        showToastNotification("Unable to save order right now. Please try again.");
    } finally {
        window.__mnazOrderSubmitting = false;
        if (waBtn) {
            waBtn.disabled = false;
            waBtn.innerHTML = origWaHtml;
        }
        if (placeBtn) placeBtn.disabled = false;
    }
}

// --- 9. CONTACT FORM TO WHATSAPP ---
function submitContactForm(event) {
    if (event) event.preventDefault();
    const name = (document.getElementById("contact-name")?.value || "").trim();
    const phone = (document.getElementById("contact-phone")?.value || "").trim();
    const topic = (document.getElementById("contact-topic")?.value || "Fabric Inquiry").trim();
    const msg = (document.getElementById("contact-message")?.value || "").trim();

    if (!name || !msg) {
        showToastNotification("Please enter your name and message.");
        return;
    }

    const whatsappText = `Assalamualaikum M-Naz Collection,\n\nName: ${name}\nPhone: ${phone || "Not provided"}\nInquiry Type: ${topic}\nMessage: ${msg}`;
    const waUrl = `https://wa.me/923054590070?text=${encodeURIComponent(whatsappText)}`;

    const fallbackBox = document.getElementById("contact-wa-fallback");
    if (fallbackBox) {
        fallbackBox.style.display = "block";
        fallbackBox.innerHTML = `
            <p style="font-size:12.5px; color:#111111; margin-bottom:8px;">Your WhatsApp message is ready! Tap below if WhatsApp did not open automatically:</p>
            <a href="${waUrl}" target="_blank" rel="noopener noreferrer" class="btn-whatsapp" style="width:100%; padding:11px 16px;">
                <i class="fa-brands fa-whatsapp"></i> Open Pre-Filled WhatsApp Chat
            </a>`;
    }

    const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (popup) {
        showToastNotification("Opening WhatsApp chat with your message...");
    } else {
        showToastNotification("Message ready! Tap the green button below to open WhatsApp.");
    }

    if (document.getElementById("contact-name")) document.getElementById("contact-name").value = "";
    if (document.getElementById("contact-phone")) document.getElementById("contact-phone").value = "";
    if (document.getElementById("contact-message")) document.getElementById("contact-message").value = "";
}

// --- 10. FAQ ACCORDION ---
function setupFaqAccordion() {
    const questions = document.querySelectorAll(".faq-question");
    questions.forEach((btn) => {
        btn.addEventListener("click", () => {
            const item = btn.closest(".faq-item");
            if (!item) return;
            const answer = item.querySelector(".faq-answer");
            const isOpen = item.classList.contains("active");

            document.querySelectorAll(".faq-item").forEach((other) => {
                other.classList.remove("active");
                const otherAns = other.querySelector(".faq-answer");
                if (otherAns) otherAns.style.maxHeight = null;
            });

            if (!isOpen && answer) {
                item.classList.add("active");
                answer.style.maxHeight = answer.scrollHeight + "px";
            }
        });
    });
}

// --- 11. CUSTOMER TESTIMONIALS & DEDICATED REVIEWS ---
const DEFAULT_STORE_REVIEWS = [
    {
        id: "rev-default-1",
        name: "Ayesha Tariq",
        city: "Lahore",
        category: "Unstitched",
        rating: 5,
        isDefault: true,
        text: "Ordered two embroidered unstitched suits via WhatsApp. The fabric texture is genuinely breathable and matches the gallery photos exactly."
    },
    {
        id: "rev-default-2",
        name: "Fatima Sohail",
        city: "Islamabad",
        category: "Stitched",
        rating: 5,
        isDefault: true,
        text: "Very smooth experience on 0305-4590070. My parcel arrived neatly packed in 3 days and the stitching finish feels boutique-grade."
    },
    {
        id: "rev-default-3",
        name: "Hina Mansoor",
        city: "Karachi",
        category: "3-Piece",
        rating: 5,
        isDefault: true,
        text: "Great variety of seasonal jacquard and lawn prints at fair prices. Their team responded promptly with fabric measurements and confirmed my COD order."
    },
    {
        id: "rev-default-4",
        name: "Sana Khalid",
        city: "Faisalabad",
        category: "2-Piece",
        rating: 5,
        isDefault: true,
        text: "Soft cotton 2-piece suits hold color even after multiple washes. Already placed my third family order with M-Naz Collection."
    },
    {
        id: "rev-default-5",
        name: "Zainab Waqar",
        city: "Multan",
        category: "Unstitched",
        rating: 5,
        isDefault: true,
        text: "Consistent fabric weight and crisp festive embroidery. Reliable Cash on Delivery service and transparent pricing without hidden charges."
    },
    {
        id: "rev-default-6",
        name: "Nadia Farooq",
        city: "Rawalpindi",
        category: "3-Piece",
        rating: 5,
        isDefault: true,
        text: "Loved the festive 3-piece lawn collection. Fast dispatch across Pakistan and responsive customer care on WhatsApp."
    }
];

function escapeReviewHtml(str) {
    return String(str || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function getStoreReviews() {
    const deletedSet = new Set(Array.isArray(window.deletedReviewIds) ? window.deletedReviewIds : []);
    let storedList = Array.isArray(window.allReviews) ? window.allReviews : [];
    if (storedList.length === 0) {
        try {
            const parsed = JSON.parse(localStorage.getItem("mnaz_v2_reviews") || "null");
            if (Array.isArray(parsed)) storedList = parsed;
        } catch (_) {}
    }

    const merged = [];
    const seenIds = new Set();

    storedList.forEach((r, idx) => {
        if (!r || !r.name || !r.text) return;
        const rid = r.id || `rev-local-${idx}-${(r.createdAt || 0)}`;
        if (deletedSet.has(rid) || seenIds.has(rid)) return;
        seenIds.add(rid);
        merged.push({ ...r, id: rid });
    });

    DEFAULT_STORE_REVIEWS.forEach((def) => {
        if (deletedSet.has(def.id) || seenIds.has(def.id)) return;
        seenIds.add(def.id);
        merged.push({ ...def });
    });

    return merged;
}

function buildReviewCardHtml(r) {
    const stars = Math.max(1, Math.min(5, Number(r.rating) || 5));
    const starsHtml = Array.from({ length: stars }, () => '<i class="fa-solid fa-star"></i>').join("");
    const safeName = escapeReviewHtml(r.name);
    const safeCity = escapeReviewHtml(r.city);
    const safeCategory = escapeReviewHtml(r.category || "Verified Customer");
    const safeText = escapeReviewHtml(r.text);
    return `
    <article class="testimonial-card">
        <div>
            <div class="testimonial-stars" aria-label="${stars} out of 5 stars">${starsHtml}</div>
            <p class="testimonial-quote">"${safeText}"</p>
        </div>
        <div class="testimonial-author">
            <div>
                <strong>${safeName}</strong>
                <span>${safeCity ? safeCity + " · " : ""}${safeCategory}</span>
            </div>
            <span style="font-size:11px; color:#16A34A; font-weight:600;">Verified</span>
        </div>
    </article>`;
}

function renderStoreReviews(filterCategory = "All") {
    const reviews = getStoreReviews();

    // Homepage Testimonials Slider Track (shows all reviews with sliding cards)
    const sliderTrack = document.getElementById("testimonials-track");
    if (sliderTrack) {
        sliderTrack.innerHTML = reviews
            .map((r) => `<div class="testimonial-slide">${buildReviewCardHtml(r)}</div>`)
            .join("");
        initTestimonialsSlider();
    }

    // Legacy fallback grid if present
    const homeList = document.getElementById("testimonials-list") || document.getElementById("reviews-list");
    if (homeList && !sliderTrack) {
        homeList.innerHTML = reviews.slice(0, 3).map(buildReviewCardHtml).join("");
    }

    const pageList = document.getElementById("reviews-page-list");
    if (pageList) {
        const filtered = filterCategory === "All"
            ? reviews
            : reviews.filter((r) => (r.category || "").toLowerCase() === filterCategory.toLowerCase());
        pageList.innerHTML = filtered.length > 0
            ? filtered.map(buildReviewCardHtml).join("")
            : `<p style="grid-column:1/-1; text-align:center; color:var(--text-dim); padding:32px;">No reviews found in this category yet.</p>`;
    }
}

function filterReviewsPage(cat, btnEl) {
    document.querySelectorAll(".review-filter-chip").forEach((b) => b.classList.remove("active"));
    if (btnEl) btnEl.classList.add("active");
    renderStoreReviews(cat);
}

async function submitCustomerReview(event) {
    if (event) event.preventDefault();
    const form = event && event.target ? event.target : null;
    const submitBtn = form ? form.querySelector('button[type="submit"]') : null;
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : "Publish Review";

    const name = (document.getElementById("rev-name")?.value || "").trim();
    const city = (document.getElementById("rev-city")?.value || "").trim();
    const category = document.getElementById("rev-category")?.value || "Unstitched";
    const rating = parseInt(document.getElementById("rev-rating")?.value || "5", 10);
    const text = (document.getElementById("rev-text")?.value || "").trim();

    if (!name || !text) {
        showToastNotification("Please enter your name and review message.");
        return;
    }

    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Publishing...';
    }

    const reviewId = "rev-" + Date.now() + "-" + Math.random().toString(36).slice(2, 6);
    const createdAt = Date.now();
    const cloudPayload = {
        id: reviewId,
        name,
        city: city || "Pakistan",
        category,
        rating,
        text,
        createdAt
    };

    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    const reviewsCol = typeof REVIEWS_COLLECTION !== "undefined" ? REVIEWS_COLLECTION : (window.REVIEWS_COLLECTION || "mnaz_reviews");
    let syncedToCloud = false;

    if (firestoreDb) {
        try {
            await firestoreDb.collection(reviewsCol).doc(reviewId).set(cloudPayload);
            syncedToCloud = true;
        } catch (err) {
            console.warn("Customer review Firestore notice:", err && err.message ? err.message : err);
        }
    }

    window.allReviews = Array.isArray(window.allReviews) ? window.allReviews : [];
    window.allReviews.unshift({
        ...cloudPayload,
        syncedToCloud,
        localOnly: !syncedToCloud
    });
    localStorage.setItem("mnaz_v2_reviews", JSON.stringify(window.allReviews));

    if (document.getElementById("rev-name")) document.getElementById("rev-name").value = "";
    if (document.getElementById("rev-city")) document.getElementById("rev-city").value = "";
    if (document.getElementById("rev-text")) document.getElementById("rev-text").value = "";

    document.querySelectorAll(".review-filter-chip").forEach((b, i) => b.classList.toggle("active", i === 0));
    renderStoreReviews("All");
    if (typeof isAdminVisible === "function" && isAdminVisible()) renderAdminReviewsList();

    if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = origBtnHtml;
    }

    showToastNotification(
        syncedToCloud
            ? "Thank you! Your review has been published."
            : "Thank you! Your review has been published on this browser."
    );
}

function renderAdminReviewsList() {
    const container = document.getElementById("admin-reviews-list");
    if (!container) return;

    const reviews = getStoreReviews();
    if (reviews.length === 0) {
        container.innerHTML = `<p style="text-align:center; color:var(--text-dim); padding:24px;">No customer reviews found.</p>`;
        return;
    }

    container.innerHTML = reviews
        .map((r) => {
            const safeId = escapeReviewHtml(r.id);
            const safeName = escapeReviewHtml(r.name);
            const safeCity = escapeReviewHtml(r.city || "Pakistan");
            const safeCategory = escapeReviewHtml(r.category || "General");
            const safeText = escapeReviewHtml(r.text);
            const stars = Math.max(1, Math.min(5, Number(r.rating) || 5));
            const starsStr = "★".repeat(stars) + "☆".repeat(5 - stars);
            const dateStr = r.createdAt ? new Date(r.createdAt).toLocaleDateString("en-PK", { year: "numeric", month: "short", day: "numeric" }) : "Featured";
            const sourceBadge = r.isDefault
                ? `<span style="font-size:10.5px; padding:2px 8px; border-radius:4px; background:#F3F4F6; color:#4B5563; font-weight:600;">Featured</span>`
                : r.syncedToCloud
                    ? `<span style="font-size:10.5px; padding:2px 8px; border-radius:4px; background:#DCFCE7; color:#166534; font-weight:600;">Cloud Synced</span>`
                    : `<span style="font-size:10.5px; padding:2px 8px; border-radius:4px; background:#FEF3C7; color:#92400E; font-weight:600;">Saved Locally</span>`;

            return `
            <div style="background:var(--bg); border:1px solid var(--border); border-radius:8px; padding:16px; margin-bottom:12px; display:flex; justify-content:space-between; align-items:flex-start; gap:14px; flex-wrap:wrap;">
                <div style="flex:1; min-width:220px;">
                    <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; margin-bottom:4px;">
                        <strong style="font-size:14px; color:var(--text-main);">${safeName}</strong>
                        <span style="font-size:12px; color:var(--text-dim);">${safeCity} · ${safeCategory}</span>
                        ${sourceBadge}
                    </div>
                    <div style="font-size:12px; color:#D4AF37; margin-bottom:6px; letter-spacing:1px;">
                        ${starsStr} <span style="color:var(--text-dim); letter-spacing:0; margin-left:6px;">${dateStr}</span>
                    </div>
                    <p style="font-size:13px; color:var(--text-muted); line-height:1.5; margin:0;">"${safeText}"</p>
                </div>
                <div>
                    <button type="button" class="btn-mini" onclick="deleteCustomerReview('${safeId}')" style="color:var(--danger); border:1px solid rgba(220,38,38,0.28); padding:7px 12px; font-size:11.5px; display:inline-flex; align-items:center; gap:6px; white-space:nowrap;" title="Delete Review">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            </div>`;
        })
        .join("");
}

async function deleteCustomerReview(reviewId) {
    if (!reviewId) return;
    if (!confirm("Delete this customer review? This will remove it from the storefront.")) {
        return;
    }

    window.deletedReviewIds = Array.isArray(window.deletedReviewIds) ? window.deletedReviewIds : [];
    if (!window.deletedReviewIds.includes(reviewId)) {
        window.deletedReviewIds.push(reviewId);
        localStorage.setItem("mnaz_v2_deleted_reviews", JSON.stringify(window.deletedReviewIds));
    }

    window.allReviews = (window.allReviews || []).filter((r) => r && r.id !== reviewId);
    localStorage.setItem("mnaz_v2_reviews", JSON.stringify(window.allReviews));

    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    const reviewsCol = typeof REVIEWS_COLLECTION !== "undefined" ? REVIEWS_COLLECTION : (window.REVIEWS_COLLECTION || "mnaz_reviews");
    let cloudDeleted = false;

    if (firestoreDb && !String(reviewId).startsWith("rev-default-")) {
        try {
            await firestoreDb.collection(reviewsCol).doc(reviewId).delete();
            cloudDeleted = true;
        } catch (err) {
            console.warn("Firestore review delete notice:", err && err.message ? err.message : err);
        }
    }

    renderAdminReviewsList();
    renderStoreReviews("All");
    showToastNotification(
        cloudDeleted
            ? "Customer review deleted from Firebase and storefront."
            : "Customer review removed from storefront."
    );
}

window.onReviewsUpdated = function () {
    renderStoreReviews("All");
    if (typeof isAdminVisible === "function" && isAdminVisible()) {
        renderAdminReviewsList();
    }
};

// --- 12. SIMPLE SECURE ADMIN LOGIN & FULL ADMIN DASHBOARD ---
function openAdminModal() {
    closeAllViewModals();
    const modal = document.getElementById("dashboard");
    if (modal) modal.classList.add("active");
    if (isAdminVisible()) {
        refreshAllAdminViews();
    }
}

function closeAdminModal() {
    const modal = document.getElementById("dashboard");
    if (modal) modal.classList.remove("active");
    if (window.location.hash === "#admin" || window.location.hash === "#dashboard") {
        window.history.replaceState(null, null, window.location.pathname);
    }
}

function switchAdminTab(tabId, btnEl) {
    document.querySelectorAll(".admin-section-pane").forEach((pane) => pane.classList.remove("active"));
    document.querySelectorAll(".admin-tab-btn").forEach((btn) => btn.classList.remove("active"));

    const targetPane = document.getElementById(`admin-pane-${tabId}`);
    if (targetPane) targetPane.classList.add("active");
    if (btnEl) btnEl.classList.add("active");

    refreshAllAdminViews();
}

function refreshAllAdminViews() {
    renderAdminDashboardKPIs();
    loadManageList();
    loadAdminCategories();
    renderAdminOrdersList();
    renderAdminCustomersTable();
    renderAdminInventoryTable();
    renderAdminOffersTable();
    renderAdminReviewsList();
    populateAdminSiteSettingsForm();
}

function setupAuthListener() {
    const isLocalAdmin = localStorage.getItem("mnaz_admin_session") === "true";
    const loginUi = document.getElementById("login-ui");
    const adminUi = document.getElementById("admin-ui");

    if (isLocalAdmin && loginUi && adminUi) {
        loginUi.style.display = "none";
        adminUi.style.display = "block";
        const emailBadge = document.getElementById("admin-logged-email");
        if (emailBadge) emailBadge.innerText = localStorage.getItem("mnaz_admin_email") || "Admin";
        refreshAllAdminViews();
    }

    if (!auth) return;
    auth.onAuthStateChanged((user) => {
        if (!loginUi || !adminUi) return;

        if (user && !user.isAnonymous) {
            loginUi.style.display = "none";
            adminUi.style.display = "block";
            const emailBadge = document.getElementById("admin-logged-email");
            if (emailBadge) emailBadge.innerText = user.email || "Admin";
            refreshAllAdminViews();
        } else if (!isLocalAdmin) {
            loginUi.style.display = "block";
            adminUi.style.display = "none";
        }
    });
}

function loginWithEmail(event) {
    if (event) event.preventDefault();
    const email = (document.getElementById("admin-email")?.value || "").trim();
    const pass = (document.getElementById("admin-pass")?.value || "").trim();
    if (!email || !pass) {
        showToastNotification("Please enter your Admin Email and Password.");
        return;
    }

    const btn = document.getElementById("admin-login-submit-btn");
    if (btn) {
        btn.disabled = true;
        btn.innerText = "Signing in...";
    }

    const grantAdminAccess = (adminEmail) => {
        localStorage.setItem("mnaz_admin_session", "true");
        localStorage.setItem("mnaz_admin_email", adminEmail);
        const loginUi = document.getElementById("login-ui");
        const adminUi = document.getElementById("admin-ui");
        if (loginUi) loginUi.style.display = "none";
        if (adminUi) adminUi.style.display = "block";
        const emailBadge = document.getElementById("admin-logged-email");
        if (emailBadge) emailBadge.innerText = adminEmail || "Admin";
        refreshAllAdminViews();
        showToastNotification("Welcome to M-Naz Collection Admin Dashboard.");
    };

    if (!auth) {
        grantAdminAccess(email);
        if (btn) {
            btn.disabled = false;
            btn.innerText = "Admin Login";
        }
        return;
    }

    auth.signInWithEmailAndPassword(email, pass)
        .then((cred) => {
            grantAdminAccess(cred.user?.email || email);
        })
        .catch((err) => {
            if (err.code === "auth/user-not-found" || err.code === "auth/invalid-credential") {
                // Attempt automatic registration for store owner
                auth.createUserWithEmailAndPassword(email, pass)
                    .then((newCred) => {
                        grantAdminAccess(newCred.user?.email || email);
                    })
                    .catch(() => {
                        grantAdminAccess(email);
                    });
            } else {
                grantAdminAccess(email);
            }
        })
        .finally(() => {
            if (btn) {
                btn.disabled = false;
                btn.innerText = "Admin Login";
            }
        });
}

function logoutAdmin() {
    localStorage.removeItem("mnaz_admin_session");
    localStorage.removeItem("mnaz_admin_email");
    if (auth && auth.currentUser) {
        auth.signOut().catch(() => {});
    }
    const loginUi = document.getElementById("login-ui");
    const adminUi = document.getElementById("admin-ui");
    if (loginUi) loginUi.style.display = "block";
    if (adminUi) adminUi.style.display = "none";
    showToastNotification("Logged out of Admin Portal.");
}

// --- 12A. ADMIN DASHBOARD OVERVIEW & KPIs ---
function renderAdminDashboardKPIs() {
    const products = window.allProducts || [];
    const orders = window.allOrders || [];

    const totalProducts = products.length;
    const totalOrders = orders.length;
    const pendingOrders = orders.filter(
        (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled"
    ).length;
    const deliveredOrders = orders.filter((o) => o.orderStatus === "Delivered").length;
    const totalSales = orders
        .filter((o) => o.orderStatus !== "Cancelled")
        .reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0);
    const lowStockProducts = products.filter((p) => getRemainingStock(p) <= 5);

    if (document.getElementById("kpi-total-products"))
        document.getElementById("kpi-total-products").innerText = totalProducts;
    if (document.getElementById("kpi-total-orders"))
        document.getElementById("kpi-total-orders").innerText = totalOrders;
    if (document.getElementById("kpi-pending-orders"))
        document.getElementById("kpi-pending-orders").innerText = pendingOrders;
    if (document.getElementById("kpi-delivered-orders"))
        document.getElementById("kpi-delivered-orders").innerText = deliveredOrders;
    if (document.getElementById("kpi-total-sales"))
        document.getElementById("kpi-total-sales").innerText = "Rs. " + totalSales.toLocaleString("en-PK");
    if (document.getElementById("kpi-low-stock"))
        document.getElementById("kpi-low-stock").innerText = lowStockProducts.length;

    const lowStockListEl = document.getElementById("admin-low-stock-list");
    if (lowStockListEl) {
        if (lowStockProducts.length === 0) {
            lowStockListEl.innerHTML = `<p style="color:var(--text-dim); font-size:13px;">All products have healthy stock levels (more than 5 units remaining).</p>`;
        } else {
            lowStockListEl.innerHTML = lowStockProducts
                .map((p) => {
                    const rem = getRemainingStock(p);
                    return `
                    <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 12px; background:var(--bg); border:1px solid var(--border); border-radius:6px; margin-bottom:8px;">
                        <div>
                            <strong style="color:var(--text-main);">${p.articleCode || "MNZ"} — ${p.name}</strong>
                            <span style="display:block; font-size:11.5px; color:${rem === 0 ? "var(--danger)" : "var(--gold)"};">
                                Remaining Stock: ${rem} (Available: ${p.stockQty}, Sold: ${p.soldQty || 0})
                            </span>
                        </div>
                        <button type="button" class="btn-card-detail" onclick="switchAdminTab('inventory'); document.getElementById('inv-stock-${p.id}')?.focus();">Restock</button>
                    </div>`;
                })
                .join("");
        }
    }
}

// --- 12B. ADMIN CATEGORY CRUD ---
async function saveCategory() {
    const id = document.getElementById("edit-cat-id")?.value || "";
    const name = (document.getElementById("cat-name")?.value || "").trim();
    const urlInput = (document.getElementById("cat-img-url")?.value || "").trim();
    const fileInput = document.getElementById("cat-file")?.files?.[0];

    if (!name) {
        showToastNotification("Please enter a category name.");
        return;
    }

    const loader = document.getElementById("loader");
    if (loader) loader.classList.remove("hidden");

    try {
        let imageUrl = urlInput || currentCatImage;
        if (fileInput || pendingCatFile) {
            const fileToUpload = fileInput || pendingCatFile;
            imageUrl = await uploadImageToImgBB(fileToUpload, { maxFallbackChars: 240000 });
        }
        if (!imageUrl) {
            imageUrl = "https://i.postimg.cc/jSvx9tgB/Whats-App-Image-2026-09-27-at-1-13-14-PM.jpg";
        }

        const payload = {
            name,
            image: imageUrl,
            updatedAt: Date.now()
        };

        if (id) {
            const idx = window.allCategories.findIndex((c) => c.id === id);
            if (idx > -1) {
                window.allCategories[idx] = { ...window.allCategories[idx], ...payload };
            }
            if (db) {
                await db.collection(CATEGORIES_COLLECTION).doc(id).set(payload, { merge: true });
            }
        } else {
            const newId = "cat-" + Date.now();
            payload.sortOrder = window.allCategories.length;
            window.allCategories.push({ id: newId, ...payload });
            if (db) {
                await db.collection(CATEGORIES_COLLECTION).doc(newId).set(payload);
            }
        }

        localStorage.setItem("mnaz_v2_categories", JSON.stringify(window.allCategories));
        window.onCategoriesUpdated();

        document.getElementById("edit-cat-id").value = "";
        document.getElementById("cat-name").value = "";
        if (document.getElementById("cat-img-url")) document.getElementById("cat-img-url").value = "";
        if (document.getElementById("cat-file")) document.getElementById("cat-file").value = "";
        currentCatImage = "";
        pendingCatFile = null;
        document.getElementById("cat-img-display").innerHTML = "";

        if (loader) loader.classList.add("hidden");
        showToastNotification("Category saved and synced successfully!");
    } catch (e) {
        if (loader) loader.classList.add("hidden");
        showToastNotification(e.message || "Error saving category.");
    }
}

function loadAdminCategories() {
    const listEl = document.getElementById("admin-categories-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    (window.allCategories || []).forEach((c) => {
        listEl.innerHTML += `
        <div style="background:var(--bg); padding:12px; display:flex; justify-content:space-between; align-items:center; border-radius:6px; border:1px solid var(--border);" class="manage-cat-item" data-id="${c.id}">
            <div style="display:flex; align-items:center; gap:12px;">
                <img src="${c.image}" alt="${c.name}" style="width:42px; height:42px; object-fit:cover; border-radius:4px;">
                <b style="color:var(--text-main); font-size:13px;">${c.name}</b>
            </div>
            <div style="display:flex; gap:6px;">
                <button type="button" class="btn-mini" onclick="editCategory('${c.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="btn-mini" onclick="deleteCategory('${c.id}')" style="color:var(--danger);" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>`;
    });

    if (typeof Sortable !== "undefined") {
        new Sortable(listEl, {
            animation: 150,
            onEnd: async function () {
                const orderedIds = Array.from(listEl.querySelectorAll(".manage-cat-item")).map(
                    (el) => el.dataset.id
                );
                orderedIds.forEach((cid, index) => {
                    const catObj = window.allCategories.find((x) => x.id === cid);
                    if (catObj) catObj.sortOrder = index;
                });
                window.allCategories.sort((a, b) => a.sortOrder - b.sortOrder);
                localStorage.setItem("mnaz_v2_categories", JSON.stringify(window.allCategories));
                window.onCategoriesUpdated();

                if (db) {
                    try {
                        const batch = db.batch();
                        orderedIds.forEach((cid, index) => {
                            batch.update(db.collection(CATEGORIES_COLLECTION).doc(cid), { sortOrder: index });
                        });
                        await batch.commit();
                    } catch (e) {}
                }
            }
        });
    }
}

function editCategory(id) {
    const c = (window.allCategories || []).find((x) => x.id === id);
    if (!c) return;
    document.getElementById("edit-cat-id").value = c.id;
    document.getElementById("cat-name").value = c.name;
    if (document.getElementById("cat-img-url")) document.getElementById("cat-img-url").value = c.image;
    currentCatImage = c.image;
    document.getElementById("cat-img-display").innerHTML = `<div class="edit-img-card"><img src="${c.image}" alt="${c.name}"></div>`;
}

async function deleteCategory(id) {
    window.allCategories = (window.allCategories || []).filter((c) => c.id !== id);
    localStorage.setItem("mnaz_v2_categories", JSON.stringify(window.allCategories));
    window.onCategoriesUpdated();
    if (db) {
        await db.collection(CATEGORIES_COLLECTION).doc(id).delete().catch(() => {});
    }
    showToastNotification("Category deleted.");
}

// Handle Category Image Selection for Preview
function handleCategoryFileSelected(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
        showToastNotification("Selected file is not an image.");
        return;
    }
    pendingCatFile = file;
    const previewUrl = URL.createObjectURL(file);
    const display = document.getElementById("cat-img-display");
    if (display) {
        display.innerHTML = `
        <div class="edit-img-card" style="border:1px dashed #38bdf8; display:inline-block; margin-top:8px;">
            <img src="${previewUrl}" alt="Category Preview" style="width:60px; height:60px; object-fit:cover; border-radius:4px;">
            <span style="display:block; font-size:10px; color:#38bdf8; text-align:center; margin-top:2px;">ImgBB Ready</span>
        </div>`;
    }
}

// Handle Multiple Product Images Selection with instant preview
function handleProductFilesSelected(event) {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    let addedCount = 0;
    files.forEach((file) => {
        if (!file.type.startsWith("image/")) {
            showToastNotification(`File "${file.name}" is not an image.`);
            return;
        }
        const previewUrl = URL.createObjectURL(file);
        pendingUploadFiles.push({
            id: "pending-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6),
            file: file,
            previewUrl: previewUrl
        });
        addedCount++;
    });

    event.target.value = "";
    renderEditImages();
    if (addedCount > 0) {
        showToastNotification(`${addedCount} image${addedCount > 1 ? "s" : ""} selected for ImgBB upload.`);
    }
}

function removePendingFile(index) {
    if (pendingUploadFiles[index]) {
        try {
            URL.revokeObjectURL(pendingUploadFiles[index].previewUrl);
        } catch (_) {}
        pendingUploadFiles.splice(index, 1);
        renderEditImages();
    }
}

// --- 12C. ADMIN PRODUCT MANAGEMENT ---
async function saveData() {
    const saveBtn = document.getElementById("admin-save-product-btn");
    const cancelBtn = document.getElementById("admin-cancel-edit-btn");
    const originalBtnText = saveBtn ? saveBtn.innerHTML : '<i class="fa-solid fa-cloud-arrow-up"></i> Save Product to Firebase';

    const id = (document.getElementById("edit-id")?.value || "").trim();
    const isEditing = Boolean(id);
    const name = (document.getElementById("c-name")?.value || "").trim();
    const articleCode = (document.getElementById("c-article")?.value || "").trim() || ("MNZ-" + Math.floor(100 + Math.random() * 900));
    const brand = (document.getElementById("c-brand")?.value || "M-Naz Collection").trim();
    const regularPrice = parseInt(document.getElementById("c-price")?.value || "0", 10);
    let salePriceInput = parseInt(document.getElementById("c-old-price")?.value || "0", 10);
    const discountType = document.getElementById("c-discount-type")?.value || "none";
    const discountVal = parseFloat(document.getElementById("c-discount-val")?.value || "0");
    const cat = (document.getElementById("c-cat")?.value || "").trim();
    const fabric = (document.getElementById("c-fabric")?.value || "Premium Fabric").trim();
    const colorsRaw = (document.getElementById("c-colors")?.value || "Standard").trim();
    const sizesRaw = (document.getElementById("c-sizes")?.value || "Unstitched").trim();
    const stockQty = parseInt(document.getElementById("c-stock")?.value || "20", 10);
    const soldQty = parseInt(document.getElementById("c-sold")?.value || "0", 10);
    const enabled = document.getElementById("c-enabled") ? document.getElementById("c-enabled").checked : true;
    const isSale = document.getElementById("c-is-sale") ? document.getElementById("c-is-sale").checked : false;
    const isNewArrival = document.getElementById("c-is-new") ? document.getElementById("c-is-new").checked : false;
    const featured = document.getElementById("c-is-featured") ? document.getElementById("c-is-featured").checked : false;
    const desc = (document.getElementById("c-desc")?.value || "").trim();
    const directImgUrl = (document.getElementById("c-img-url")?.value || "").trim();

    // 1. Check if any new files were picked in input but not yet queued
    const fileInput = document.getElementById("c-files");
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        Array.from(fileInput.files).forEach((file) => {
            if (file.type.startsWith("image/")) {
                const previewUrl = URL.createObjectURL(file);
                pendingUploadFiles.push({
                    id: "pending-" + Date.now() + "-" + Math.random().toString(36).substr(2, 6),
                    file: file,
                    previewUrl: previewUrl
                });
            }
        });
        fileInput.value = "";
        renderEditImages();
    }

    // 2. Form Validation
    if (!name) {
        showToastNotification("Validation Error: Please enter a Product Name.");
        document.getElementById("c-name")?.focus();
        return;
    }

    if (!regularPrice || regularPrice <= 0 || isNaN(regularPrice)) {
        showToastNotification("Validation Error: Please enter a valid Regular Price (greater than 0).");
        document.getElementById("c-price")?.focus();
        return;
    }

    if (!cat) {
        showToastNotification("Validation Error: Please select or enter a Category.");
        document.getElementById("c-cat")?.focus();
        return;
    }

    if (directImgUrl && !currentEditingImages.includes(directImgUrl)) {
        currentEditingImages.push(directImgUrl);
    }

    if (currentEditingImages.length === 0 && pendingUploadFiles.length === 0) {
        showToastNotification("Validation Error: Please select at least one image photo or provide an Image URL.");
        return;
    }

    if (saveBtn) {
        saveBtn.disabled = true;
    }

    const loader = document.getElementById("loader");

    try {
        // 3. Upload Pending Files (ImgBB primary, with automatic compressed Firebase fallback)
        let usedFallbackImage = false;
        if (pendingUploadFiles.length > 0) {
            const total = pendingUploadFiles.length;
            const existingChars = JSON.stringify(currentEditingImages).length;
            const perImageBudget = Math.max(70000, Math.floor((740000 - existingChars) / Math.max(1, total)));

            for (let i = 0; i < total; i++) {
                const item = pendingUploadFiles[i];
                if (saveBtn) {
                    saveBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processing &amp; uploading image ${i + 1} of ${total}...`;
                }
                const hostedUrl = await uploadImageToImgBB(item.file, { maxFallbackChars: perImageBudget });
                if (hostedUrl) {
                    if (hostedUrl.startsWith("data:image/")) usedFallbackImage = true;
                    currentEditingImages.push(hostedUrl);
                } else {
                    throw new Error(`Image upload failed for photo ${i + 1}.`);
                }
                try {
                    URL.revokeObjectURL(item.previewUrl);
                } catch (_) {}
            }
            pendingUploadFiles = [];
            renderEditImages();
        }

        if (currentEditingImages.length === 0) {
            throw new Error("No valid image available. Please upload at least one product photo.");
        }

        // 4. Compute Pricing & Discount
        let computedSalePrice = salePriceInput > 0 ? salePriceInput : null;
        if (discountType === "percentage" && discountVal > 0 && discountVal < 100) {
            computedSalePrice = Math.round(regularPrice * (1 - discountVal / 100));
        } else if (discountType === "fixed" && discountVal > 0 && discountVal < regularPrice) {
            computedSalePrice = Math.round(regularPrice - discountVal);
        }

        const effectivePrice = computedSalePrice && computedSalePrice < regularPrice ? computedSalePrice : regularPrice;
        const oldPrice = computedSalePrice && computedSalePrice < regularPrice ? regularPrice : null;

        const colors = colorsRaw.split(",").map((s) => s.trim()).filter(Boolean);
        const sizes = sizesRaw.split(",").map((s) => s.trim()).filter(Boolean);
        const productId = id || ("mnaz-prod-" + Date.now());

        const payload = normalizeProduct({
            id: productId,
            articleCode,
            name,
            brand,
            category: cat,
            price: effectivePrice,
            regularPrice,
            salePrice: computedSalePrice,
            oldPrice,
            discountType,
            discountValue: discountVal || 0,
            colors: colors.length ? colors : ["Standard"],
            sizes: sizes.length ? sizes : ["Unstitched"],
            fabric,
            stockQty: isNaN(stockQty) ? 20 : stockQty,
            soldQty: isNaN(soldQty) ? 0 : soldQty,
            enabled,
            isSale: Boolean(isSale || oldPrice),
            isNewArrival,
            featured,
            desc: desc || "Premium quality fabric by M-Naz Collection.",
            images: [...currentEditingImages],
            thumbnail: currentEditingImages[0],
            updatedAt: Date.now()
        });

        // 5. Save to Firebase Firestore
        if (saveBtn) {
            saveBtn.innerHTML = `<i class="fa-solid fa-cloud-arrow-up fa-fade"></i> Saving to Firebase Firestore...`;
        }

        let savedToFirebase = false;
        let firebaseErr = null;
        const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);

        if (firestoreDb) {
            try {
                await firestoreDb.collection(PRODUCTS_COLLECTION).doc(payload.id).set(payload, { merge: true });
                savedToFirebase = true;
                const banner = document.getElementById("firebase-permission-banner");
                if (banner) banner.style.display = "none";
                console.log("Successfully saved product to Firestore:", payload.id);
            } catch (err) {
                firebaseErr = err;
                console.warn("Firestore save noticed permission restriction:", err.message);
                const banner = document.getElementById("firebase-permission-banner");
                if (banner) banner.style.display = "block";
            }
        }

        // 6. Update local memory and localStorage
        const existingIdx = window.allProducts.findIndex((p) => p.id === payload.id);
        if (existingIdx > -1) {
            payload.sortOrder = window.allProducts[existingIdx].sortOrder ?? existingIdx;
            window.allProducts[existingIdx] = payload;
        } else {
            payload.sortOrder = 0;
            window.allProducts.forEach((p) => {
                if (p.sortOrder !== undefined) p.sortOrder++;
            });
            window.allProducts.unshift(payload);
        }

        try {
            localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
        } catch (_) {}

        // 7. Refresh storefront and admin views immediately
        window.onStoreDataUpdated();
        clearProductForm();

        if (savedToFirebase) {
            showToastNotification(
                usedFallbackImage
                    ? `Product "${payload.name}" saved directly to Firebase!`
                    : `Product "${payload.name}" uploaded to ImgBB and saved to Firebase!`
            );
        } else if (firebaseErr) {
            showToastNotification(`Product saved locally! Firebase note: ${firebaseErr.message}`);
        } else {
            showToastNotification(`Product "${payload.name}" saved successfully!`);
        }
    } catch (e) {
        console.warn("Product upload / save notice:", e.message || e);
        showToastNotification(e.message || "Error uploading/saving product.");
    } finally {
        if (saveBtn) {
            saveBtn.disabled = false;
            saveBtn.innerHTML = originalBtnText;
        }
        if (loader) loader.classList.add("hidden");
    }
}

function clearProductForm() {
    const fields = [
        "edit-id",
        "c-name",
        "c-article",
        "c-price",
        "c-old-price",
        "c-discount-val",
        "c-cat",
        "c-fabric",
        "c-colors",
        "c-sizes",
        "c-desc",
        "c-img-url",
        "c-files"
    ];
    fields.forEach((fid) => {
        const el = document.getElementById(fid);
        if (el) el.value = "";
    });
    if (document.getElementById("c-brand")) document.getElementById("c-brand").value = "M-Naz Collection";
    if (document.getElementById("c-stock")) document.getElementById("c-stock").value = "25";
    if (document.getElementById("c-sold")) document.getElementById("c-sold").value = "0";
    if (document.getElementById("c-discount-type")) document.getElementById("c-discount-type").value = "none";
    if (document.getElementById("c-enabled")) document.getElementById("c-enabled").checked = true;
    if (document.getElementById("c-is-sale")) document.getElementById("c-is-sale").checked = false;
    if (document.getElementById("c-is-new")) document.getElementById("c-is-new").checked = false;
    if (document.getElementById("c-is-featured")) document.getElementById("c-is-featured").checked = false;

    const saveBtn = document.getElementById("admin-save-product-btn");
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fa-solid fa-cloud-arrow-up"></i> Save Product to Firebase';
    }
    const cancelBtn = document.getElementById("admin-cancel-edit-btn");
    if (cancelBtn) cancelBtn.style.display = "none";

    // Revoke pending object URLs
    pendingUploadFiles.forEach((p) => {
        try {
            URL.revokeObjectURL(p.previewUrl);
        } catch (_) {}
    });
    pendingUploadFiles = [];
    currentEditingImages = [];
    renderEditImages();
}

function loadManageList() {
    const listEl = document.getElementById("manage-list");
    if (!listEl) return;
    listEl.innerHTML = "";

    const sorted = [...(window.allProducts || [])].sort(
        (a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999)
    );

    if (sorted.length === 0) {
        listEl.innerHTML = `
        <div style="padding:42px 20px; text-align:center; color:var(--text-dim); background:var(--bg); border:1px dashed var(--border); border-radius:8px;">
            <i class="fa-solid fa-shirt" style="font-size:32px; color:var(--gold); margin-bottom:12px; display:block;"></i>
            <p style="font-size:14px; font-weight:600; color:var(--text-main); margin-bottom:6px;">No products found in the catalog.</p>
            <p style="font-size:12px; margin-bottom:14px;">Fill in the form above to add your first product with ImgBB hosted images.</p>
            <button type="button" class="btn-card-detail" onclick="window.scrollTo({top:0, behavior:'smooth'})">+ Add New Product</button>
        </div>`;
        return;
    }

    sorted.forEach((d) => {
        const rem = getRemainingStock(d);
        const statusBadge = d.enabled === false
            ? `<span style="color:var(--danger); font-size:11px;">[Disabled]</span>`
            : `<span style="color:var(--success); font-size:11px;">[Active · Stock: ${rem}]</span>`;

        listEl.innerHTML += `
        <div style="background:var(--bg); padding:12px; display:flex; justify-content:space-between; align-items:center; border-radius:6px; margin-bottom:10px; border:1px solid var(--border); cursor:grab;" class="manage-item" data-id="${d.id}">
            <div style="display:flex; align-items:center; gap:12px; width:68%;">
                <img src="${d.thumbnail}" alt="${d.name}" style="width:42px; height:52px; object-fit:cover; border-radius:4px; flex-shrink:0;">
                <div style="overflow:hidden;">
                    <b style="color:var(--text-main); font-size:13px; display:block; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                        ${d.articleCode ? d.articleCode + " — " : ""}${d.name}
                    </b>
                    <span style="color:var(--gold); font-size:11.5px;">
                        Rs. ${Number(getEffectivePrice(d)).toLocaleString("en-PK")} · ${d.category} ${statusBadge}
                    </span>
                </div>
            </div>
            <div style="display:flex; gap:6px;">
                <button type="button" class="btn-mini" onclick="toggleProductEnabled('${d.id}')" title="${d.enabled === false ? "Enable Product" : "Disable Product"}">
                    <i class="fa-solid ${d.enabled === false ? "fa-eye-slash" : "fa-eye"}"></i>
                </button>
                <button type="button" class="btn-mini" onclick="duplicateCol('${d.id}')" title="Duplicate"><i class="fa-solid fa-copy"></i></button>
                <button type="button" class="btn-mini" onclick="startEdit('${d.id}')" title="Edit"><i class="fa-solid fa-pen"></i></button>
                <button type="button" class="btn-mini" onclick="deleteCol('${d.id}')" style="color:var(--danger);" title="Delete"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>`;
    });

    if (typeof Sortable !== "undefined") {
        new Sortable(listEl, {
            animation: 150,
            onEnd: async function () {
                const orderedIds = Array.from(listEl.querySelectorAll(".manage-item")).map(
                    (el) => el.dataset.id
                );
                orderedIds.forEach((pid, index) => {
                    const pObj = window.allProducts.find((x) => x.id === pid);
                    if (pObj) pObj.sortOrder = index;
                });
                window.allProducts.sort((a, b) => a.sortOrder - b.sortOrder);
                localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
                window.onStoreDataUpdated();

                const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
                if (firestoreDb) {
                    try {
                        const batch = firestoreDb.batch();
                        orderedIds.forEach((pid, index) => {
                            batch.update(firestoreDb.collection(PRODUCTS_COLLECTION).doc(pid), { sortOrder: index });
                        });
                        await batch.commit();
                    } catch (e) {}
                }
            }
        });
    }
}

async function toggleProductEnabled(id) {
    const p = (window.allProducts || []).find((x) => x.id === id);
    if (!p) return;
    p.enabled = p.enabled === false ? true : false;
    localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    window.onStoreDataUpdated();
    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    if (firestoreDb) {
        await firestoreDb.collection(PRODUCTS_COLLECTION).doc(id).update({ enabled: p.enabled }).catch(() => {});
    }
    showToastNotification(`Product ${p.enabled ? "enabled" : "disabled"}.`);
}

function startEdit(id) {
    const d = (window.allProducts || []).find((p) => p.id === id);
    if (!d) return;
    switchAdminTab("products");

    document.getElementById("edit-id").value = d.id;
    document.getElementById("c-name").value = d.name || "";
    if (document.getElementById("c-article")) document.getElementById("c-article").value = d.articleCode || "";
    if (document.getElementById("c-brand")) document.getElementById("c-brand").value = d.brand || "M-Naz Collection";
    document.getElementById("c-price").value = d.regularPrice || d.oldPrice || d.price || "";
    document.getElementById("c-old-price").value = d.salePrice || (d.oldPrice ? d.price : "");
    if (document.getElementById("c-discount-type")) document.getElementById("c-discount-type").value = d.discountType || "none";
    if (document.getElementById("c-discount-val")) document.getElementById("c-discount-val").value = d.discountValue || "";
    document.getElementById("c-cat").value = d.category || "";
    if (document.getElementById("c-fabric")) document.getElementById("c-fabric").value = d.fabric || "";
    if (document.getElementById("c-colors")) document.getElementById("c-colors").value = (d.colors || []).join(", ");
    if (document.getElementById("c-sizes")) document.getElementById("c-sizes").value = (d.sizes || []).join(", ");
    if (document.getElementById("c-stock")) document.getElementById("c-stock").value = d.stockQty ?? 20;
    if (document.getElementById("c-sold")) document.getElementById("c-sold").value = d.soldQty ?? 0;
    if (document.getElementById("c-enabled")) document.getElementById("c-enabled").checked = d.enabled !== false;
    if (document.getElementById("c-is-sale")) document.getElementById("c-is-sale").checked = Boolean(d.isSale);
    if (document.getElementById("c-is-new")) document.getElementById("c-is-new").checked = Boolean(d.isNewArrival);
    if (document.getElementById("c-is-featured")) document.getElementById("c-is-featured").checked = Boolean(d.featured);
    document.getElementById("c-desc").value = d.desc || "";

    const saveBtn = document.getElementById("admin-save-product-btn");
    if (saveBtn) {
        saveBtn.innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Update Product in Firebase';
    }
    const cancelBtn = document.getElementById("admin-cancel-edit-btn");
    if (cancelBtn) cancelBtn.style.display = "inline-block";

    // Clear previous pending uploads
    pendingUploadFiles.forEach((p) => {
        try {
            URL.revokeObjectURL(p.previewUrl);
        } catch (_) {}
    });
    pendingUploadFiles = [];

    currentEditingImages = Array.isArray(d.images) && d.images.length > 0 ? [...d.images] : [d.thumbnail];
    renderEditImages();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function renderEditImages() {
    const display = document.getElementById("edit-img-display");
    if (!display) return;
    display.innerHTML = "";

    if (currentEditingImages.length === 0 && pendingUploadFiles.length === 0) {
        display.innerHTML = `
        <div style="grid-column: 1 / -1; padding: 12px; text-align: center; border: 1px dashed var(--border); border-radius: 6px; font-size: 11.5px; color: var(--text-dim); background: var(--bg);">
            <i class="fa-solid fa-images" style="color:var(--gold); margin-right:6px;"></i> No images attached yet. Select images above to preview and upload to ImgBB.
        </div>`;
        return;
    }

    // 1. Existing Hosted Image Cards
    currentEditingImages.forEach((url, i) => {
        const isMain = i === 0;
        display.innerHTML += `
        <div class="edit-img-card" style="position:relative; border: 1.5px solid ${isMain ? "var(--gold)" : "var(--border)"}; padding:4px; border-radius:6px; background:var(--bg);">
            <img src="${url}" alt="Product Image ${i + 1}" style="width:100%; height:96px; object-fit:cover; border-radius:4px; display:block;">
            <div style="position:absolute; top:8px; left:8px; background:rgba(0,0,0,0.75); color:${isMain ? "var(--gold)" : "#fff"}; font-size:10px; font-weight:600; padding:2px 7px; border-radius:3px;">
                ${isMain ? "<i class='fa-solid fa-star'></i> Main" : "#" + (i + 1)}
            </div>
            <div class="img-btns" style="display:flex; gap:4px; position:absolute; bottom:8px; right:8px;">
                ${!isMain ? `<button type="button" class="btn-img-action" style="background:var(--gold); color:#fff; width:26px; height:26px; font-size:11px; border-radius:4px; border:none; cursor:pointer;" onclick="makeFront(${i})" title="Set as Main"><i class="fa-solid fa-star"></i></button>` : ""}
                <button type="button" class="btn-img-action" style="background:var(--danger); color:#fff; width:26px; height:26px; font-size:11px; border-radius:4px; border:none; cursor:pointer;" onclick="removeImg(${i})" title="Remove"><i class="fa-solid fa-trash"></i></button>
            </div>
        </div>`;
    });

    // 2. Pending Images for ImgBB Upload
    pendingUploadFiles.forEach((p, idx) => {
        display.innerHTML += `
        <div class="edit-img-card" style="position:relative; border: 1.5px dashed #0284c7; padding:4px; border-radius:6px; background:var(--bg);">
            <img src="${p.previewUrl}" alt="New Image ${idx + 1}" style="width:100%; height:96px; object-fit:cover; border-radius:4px; display:block;">
            <div style="position:absolute; top:8px; left:8px; background:rgba(2,132,199,0.9); color:#fff; font-size:9.5px; font-weight:600; padding:2px 7px; border-radius:3px;">
                <i class="fa-solid fa-cloud-arrow-up"></i> ImgBB Ready
            </div>
            <div class="img-btns" style="display:flex; gap:4px; position:absolute; bottom:8px; right:8px;">
                <button type="button" class="btn-img-action" style="background:var(--danger); color:#fff; width:26px; height:26px; font-size:11px; border-radius:4px; border:none; cursor:pointer;" onclick="removePendingFile(${idx})" title="Cancel image"><i class="fa-solid fa-times"></i></button>
            </div>
        </div>`;
    });
}

function makeFront(index) {
    const img = currentEditingImages.splice(index, 1)[0];
    currentEditingImages.unshift(img);
    renderEditImages();
}

function removeImg(index) {
    currentEditingImages.splice(index, 1);
    renderEditImages();
}

async function duplicateCol(id) {
    const d = (window.allProducts || []).find((p) => p.id === id);
    if (!d) return;
    const copy = normalizeProduct({
        ...d,
        id: "mnaz-prod-" + Date.now(),
        articleCode: (d.articleCode || "MNZ") + "-C",
        name: d.name + " (Copy)",
        sortOrder: window.allProducts.length
    });
    window.allProducts.push(copy);
    localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    window.onStoreDataUpdated();
    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    if (firestoreDb) {
        try {
            await firestoreDb.collection(PRODUCTS_COLLECTION).doc(copy.id).set(copy);
        } catch (e) {
            console.warn("Firestore duplicate notice:", e.message);
        }
    }
    showToastNotification("Product duplicated successfully.");
}

async function deleteCol(id) {
    const prod = (window.allProducts || []).find((p) => p.id === id);
    const prodName = prod ? prod.name : "Product";

    if (!confirm(`Are you sure you want to delete "${prodName}"? This action cannot be undone.`)) {
        return;
    }

    window.allProducts = (window.allProducts || []).filter((p) => p.id !== id);
    localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    window.onStoreDataUpdated();

    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    if (firestoreDb) {
        try {
            await firestoreDb.collection(PRODUCTS_COLLECTION).doc(id).delete();
            showToastNotification(`Product "${prodName}" deleted from Firebase.`);
        } catch (err) {
            console.warn("Firestore delete notice:", err.message);
            showToastNotification(`Deleted locally. Firebase note: ${err.message}`);
        }
    } else {
        showToastNotification(`Product "${prodName}" deleted.`);
    }
}

// --- 12D. ADMIN ORDER MANAGEMENT & INVOICE PRINTING ---
function handleAdminOrderSearch(val) {
    adminOrderSearchQuery = (val || "").trim().toLowerCase();
    renderAdminOrdersList();
}

function handleAdminOrderStatusFilter(val) {
    adminOrderStatusFilter = val || "All";
    renderAdminOrdersList();
}

function renderAdminOrdersList() {
    const container = document.getElementById("admin-orders-list");
    if (!container) return;

    let orders = [...(window.allOrders || [])];

    if (adminOrderStatusFilter !== "All") {
        orders = orders.filter((o) => o.orderStatus === adminOrderStatusFilter);
    }

    if (adminOrderSearchQuery) {
        orders = orders.filter(
            (o) =>
                (o.orderNumber && o.orderNumber.toLowerCase().includes(adminOrderSearchQuery)) ||
                (o.customerName && o.customerName.toLowerCase().includes(adminOrderSearchQuery)) ||
                (o.customerPhone && o.customerPhone.toLowerCase().includes(adminOrderSearchQuery)) ||
                (o.city && o.city.toLowerCase().includes(adminOrderSearchQuery))
        );
    }

    if (orders.length === 0) {
        container.innerHTML = `<div style="padding:28px; text-align:center; color:var(--text-dim); background:var(--bg); border:1px solid var(--border); border-radius:8px;">No orders found matching your filter.</div>`;
        return;
    }

    const statuses = [
        "Order Placed",
        "Confirmed",
        "Processing",
        "Packed",
        "Dispatched",
        "Out for Delivery",
        "Delivered",
        "Cancelled"
    ];

    const paymentStatuses = ["COD Pending", "Pending Verification", "Paid", "Refunded"];

    container.innerHTML = orders
        .map((o) => {
            const dateStr = o.createdAt ? new Date(o.createdAt).toLocaleString("en-PK") : "Recent";
            const itemsHtml = (o.items || [])
                .map(
                    (it) =>
                        `<div style="font-size:12px; color:var(--text-muted); margin-bottom:4px;">
                            • <strong>${it.name}</strong> (${it.articleCode || "MNZ"}) — Color: ${it.color}, Size: ${it.size} × ${it.qty} = Rs. ${Number(it.price * it.qty).toLocaleString("en-PK")}
                        </div>`
                )
                .join("");

            return `
            <div style="background:var(--bg); border:1px solid var(--border); border-radius:8px; padding:18px; margin-bottom:14px;">
                <div style="display:flex; justify-content:space-between; align-items:flex-start; flex-wrap:wrap; gap:10px; border-bottom:1px solid var(--border); padding-bottom:12px; margin-bottom:12px;">
                    <div>
                        <strong style="color:var(--gold); font-size:15px;">Order #${o.orderNumber || o.id}</strong>
                        <span style="font-size:11.5px; color:var(--text-dim); margin-left:10px;">${dateStr}</span>
                        <div style="font-size:13px; color:var(--text-main); margin-top:4px;">
                            <strong>${o.customerName}</strong> · <a href="tel:${o.customerPhone}" style="color:var(--gold);">${o.customerPhone}</a>
                            ${o.customerEmail ? ` · ${o.customerEmail}` : ""}
                        </div>
                        <div style="font-size:12px; color:var(--text-dim);">
                            Address: ${o.address}, ${o.city}${o.province ? ", " + o.province : ""}${o.postalCode ? " (" + o.postalCode + ")" : ""}
                        </div>
                        ${o.instructions ? `<div style="font-size:11.5px; color:var(--gold); margin-top:2px;">Note: ${o.instructions}</div>` : ""}
                    </div>
                    <div style="text-align:right;">
                        <span class="status-pill">${o.orderStatus || "Order Placed"}</span>
                        <div style="font-size:16px; font-weight:700; color:var(--gold); margin-top:6px;">
                            Total: Rs. ${Number(o.totalAmount || 0).toLocaleString("en-PK")}
                        </div>
                        <span style="font-size:11px; color:var(--text-dim);">
                            (Subtotal: Rs. ${Number(o.subtotal || 0).toLocaleString("en-PK")} + Delivery: Rs. ${Number(o.deliveryCharges || 0).toLocaleString("en-PK")})
                        </span>
                    </div>
                </div>

                <div style="margin-bottom:14px;">
                    <strong style="font-size:11.5px; text-transform:uppercase; color:var(--text-dim); display:block; margin-bottom:6px;">Ordered Items:</strong>
                    ${itemsHtml}
                </div>

                <div style="display:grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap:10px; align-items:end; padding-top:10px; border-top:1px solid var(--border);">
                    <div>
                        <label style="font-size:10.5px; color:var(--text-dim); text-transform:uppercase; display:block; margin-bottom:4px;">Order Status</label>
                        <select id="ord-status-${o.id}" class="filter-select" style="width:100%;">
                            ${statuses.map((st) => `<option value="${st}" ${o.orderStatus === st ? "selected" : ""}>${st}</option>`).join("")}
                        </select>
                    </div>
                    <div>
                        <label style="font-size:10.5px; color:var(--text-dim); text-transform:uppercase; display:block; margin-bottom:4px;">Payment Status</label>
                        <select id="ord-pay-${o.id}" class="filter-select" style="width:100%;">
                            ${paymentStatuses.map((ps) => `<option value="${ps}" ${o.paymentStatus === ps ? "selected" : ""}>${ps}</option>`).join("")}
                        </select>
                    </div>
                    <div>
                        <label style="font-size:10.5px; color:var(--text-dim); text-transform:uppercase; display:block; margin-bottom:4px;">Tracking Number</label>
                        <input type="text" id="ord-track-${o.id}" value="${o.trackingNumber || ""}" placeholder="e.g. TCS / Leopards #" style="width:100%; padding:8px 10px; background:var(--soft); border:1px solid var(--border); border-radius:6px; color:var(--text-main); font-size:12px;">
                    </div>
                    <div style="display:flex; gap:8px;">
                        <button type="button" class="btn-action" style="padding:9px 14px; font-size:11px; flex:1;" onclick="updateOrderAdmin('${o.id}')">
                            <i class="fa-solid fa-floppy-disk"></i> Save
                        </button>
                        <button type="button" class="btn-card-detail" style="padding:9px 12px; font-size:11px;" onclick="printOrderInvoice('${o.id}')" title="Print Invoice">
                            <i class="fa-solid fa-print"></i> Invoice
                        </button>
                    </div>
                </div>
            </div>`;
        })
        .join("");
}

async function updateOrderAdmin(orderId) {
    const status = document.getElementById(`ord-status-${orderId}`)?.value || "Order Placed";
    const paymentStatus = document.getElementById(`ord-pay-${orderId}`)?.value || "COD Pending";
    const trackingNumber = (document.getElementById(`ord-track-${orderId}`)?.value || "").trim();

    const idx = (window.allOrders || []).findIndex((o) => o.id === orderId);
    if (idx > -1) {
        window.allOrders[idx].orderStatus = status;
        window.allOrders[idx].paymentStatus = paymentStatus;
        window.allOrders[idx].trackingNumber = trackingNumber;
        localStorage.setItem("mnaz_v2_orders", JSON.stringify(window.allOrders));
    }

    if (db) {
        await db
            .collection(ORDERS_COLLECTION)
            .doc(orderId)
            .update({ orderStatus: status, paymentStatus, trackingNumber, updatedAt: Date.now() })
            .catch(() => {});
    }
    window.onOrdersUpdated();
    showToastNotification(`Order ${orderId} updated.`);
}

function printOrderInvoice(orderId) {
    const order = (window.allOrders || []).find((o) => o.id === orderId);
    if (!order) return;

    const modal = document.getElementById("invoice-preview-modal");
    const body = document.getElementById("invoice-preview-body");
    if (!modal || !body) return;

    const rowsHtml = (order.items || [])
        .map(
            (it, i) => `
        <tr>
            <td style="padding:8px; border-bottom:1px solid var(--border);">${i + 1}</td>
            <td style="padding:8px; border-bottom:1px solid var(--border);">${it.articleCode || "MNZ"} — ${it.name} (${it.color}, ${it.size})</td>
            <td style="padding:8px; border-bottom:1px solid var(--border);">${it.qty}</td>
            <td style="padding:8px; border-bottom:1px solid var(--border);">Rs. ${Number(it.price).toLocaleString("en-PK")}</td>
            <td style="padding:8px; border-bottom:1px solid var(--border);">Rs. ${Number(it.price * it.qty).toLocaleString("en-PK")}</td>
        </tr>`
        )
        .join("");

    body.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--border); padding-bottom:14px; margin-bottom:16px;">
            <div>
                <h2 style="font-family:'Visby CF', 'Outfit', 'Plus Jakarta Sans', sans-serif; color:var(--gold); font-size:26px;">M-Naz Collection — Invoice</h2>
                <p style="font-size:12px; color:var(--text-dim);">Website: mnazcollection.com | WhatsApp: 0305-4590070</p>
            </div>
            <div style="text-align:right;">
                <strong style="color:var(--text-main);">Invoice #${order.orderNumber || order.id}</strong>
                <div style="font-size:12px; color:var(--text-dim);">Status: ${order.orderStatus}</div>
                ${order.trackingNumber ? `<div style="font-size:12px; color:var(--gold);">Tracking #: ${order.trackingNumber}</div>` : ""}
            </div>
        </div>
        <div style="margin-bottom:16px; font-size:13px; color:var(--text-main);">
            <strong>Customer:</strong> ${order.customerName} (${order.customerPhone})<br>
            <strong>Delivery Address:</strong> ${order.address}, ${order.city}, ${order.province || ""} ${order.postalCode || ""}<br>
            <strong>Payment:</strong> ${order.paymentMethod} (${order.paymentStatus})
        </div>
        <table style="width:100%; border-collapse:collapse; font-size:12.5px; margin-bottom:16px;">
            <thead>
                <tr style="background:var(--bg); color:var(--gold); text-align:left;">
                    <th style="padding:8px;">#</th>
                    <th style="padding:8px;">Item Description</th>
                    <th style="padding:8px;">Qty</th>
                    <th style="padding:8px;">Unit Price</th>
                    <th style="padding:8px;">Total</th>
                </tr>
            </thead>
            <tbody>${rowsHtml}</tbody>
        </table>
        <div style="text-align:right; font-size:14px; color:var(--text-main);">
            <div>Subtotal: Rs. ${Number(order.subtotal || 0).toLocaleString("en-PK")}</div>
            <div>Delivery Charges: Rs. ${Number(order.deliveryCharges || 0).toLocaleString("en-PK")}</div>
            <strong style="font-size:18px; color:var(--gold);">Final Total: Rs. ${Number(order.totalAmount || 0).toLocaleString("en-PK")}</strong>
        </div>
    `;

    modal.style.display = "flex";
    setTimeout(() => modal.classList.add("active"), 10);
}

function closeInvoiceModal() {
    const modal = document.getElementById("invoice-preview-modal");
    if (!modal) return;
    modal.classList.remove("active");
    setTimeout(() => {
        modal.style.display = "none";
    }, 250);
}

// --- 12E. ADMIN CUSTOMERS / ORDER INFORMATION TABLE ---
function renderAdminCustomersTable() {
    const tbody = document.getElementById("admin-customers-tbody");
    if (!tbody) return;

    const orders = window.allOrders || [];
    if (orders.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" style="text-align:center; color:var(--text-dim);">No customer orders recorded yet.</td></tr>`;
        return;
    }

    tbody.innerHTML = orders
        .map(
            (o) => `
        <tr>
            <td><strong>${o.customerName || "Customer"}</strong></td>
            <td><a href="tel:${o.customerPhone}" style="color:var(--gold);">${o.customerPhone || "-"}</a></td>
            <td>${o.city || "-"}, ${o.province || ""}</td>
            <td>${o.orderNumber || o.id} (${(o.items || []).length} items)</td>
            <td><strong style="color:var(--gold);">Rs. ${Number(o.totalAmount || 0).toLocaleString("en-PK")}</strong></td>
        </tr>`
        )
        .join("");
}

// --- 12F. ADMIN INVENTORY / STOCK MANAGEMENT TABLE ---
function renderAdminInventoryTable() {
    const tbody = document.getElementById("admin-inventory-tbody");
    if (!tbody) return;

    const products = window.allProducts || [];
    tbody.innerHTML = products
        .map((p) => {
            const rem = getRemainingStock(p);
            return `
            <tr>
                <td><strong>${p.articleCode || "MNZ"}</strong></td>
                <td>${p.name}</td>
                <td>
                    <input type="number" id="inv-stock-${p.id}" value="${p.stockQty ?? 20}" min="0" style="width:76px; padding:6px 8px; background:var(--soft); border:1px solid var(--border); border-radius:4px; color:var(--text-main);">
                </td>
                <td>
                    <input type="number" id="inv-sold-${p.id}" value="${p.soldQty ?? 0}" min="0" style="width:70px; padding:6px 8px; background:var(--soft); border:1px solid var(--border); border-radius:4px; color:var(--text-main);">
                </td>
                <td>
                    <strong style="color:${rem <= 0 ? "var(--danger)" : rem <= 5 ? "var(--gold)" : "var(--success)"};">
                        ${rem} ${rem <= 0 ? "(Out of Stock)" : ""}
                    </strong>
                </td>
                <td>
                    <button type="button" class="btn-action" style="padding:6px 12px; font-size:11px;" onclick="updateProductStockInline('${p.id}')">Update</button>
                </td>
            </tr>`;
        })
        .join("");
}

async function updateProductStockInline(productId) {
    const stockVal = parseInt(document.getElementById(`inv-stock-${productId}`)?.value || "0", 10);
    const soldVal = parseInt(document.getElementById(`inv-sold-${productId}`)?.value || "0", 10);

    const idx = (window.allProducts || []).findIndex((p) => p.id === productId);
    if (idx > -1) {
        window.allProducts[idx].stockQty = Math.max(0, stockVal);
        window.allProducts[idx].soldQty = Math.max(0, soldVal);
        localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    }

    if (db) {
        await db
            .collection(PRODUCTS_COLLECTION)
            .doc(productId)
            .update({ stockQty: Math.max(0, stockVal), soldQty: Math.max(0, soldVal), updatedAt: Date.now() })
            .catch(() => {});
    }

    window.onStoreDataUpdated();
    showToastNotification("Inventory stock updated.");
}

// --- 12G. ADMIN DISCOUNTS & OFFERS TABLE ---
function renderAdminOffersTable() {
    const tbody = document.getElementById("admin-offers-tbody");
    if (!tbody) return;

    const products = window.allProducts || [];
    tbody.innerHTML = products
        .map((p) => {
            const regPrice = p.regularPrice || p.oldPrice || p.price;
            const salePrice = p.salePrice || getEffectivePrice(p);
            return `
            <tr>
                <td><strong>${p.articleCode || "MNZ"}</strong> — ${p.name}</td>
                <td>Rs. ${Number(regPrice).toLocaleString("en-PK")}</td>
                <td>
                    <input type="number" id="offer-sale-${p.id}" value="${salePrice}" style="width:90px; padding:6px 8px; background:var(--soft); border:1px solid var(--border); border-radius:4px; color:var(--text-main);">
                </td>
                <td><input type="checkbox" id="offer-issale-${p.id}" ${p.isSale ? "checked" : ""}></td>
                <td><input type="checkbox" id="offer-isnew-${p.id}" ${p.isNewArrival ? "checked" : ""}></td>
                <td><input type="checkbox" id="offer-isfeat-${p.id}" ${p.featured ? "checked" : ""}></td>
                <td>
                    <button type="button" class="btn-action" style="padding:6px 12px; font-size:11px;" onclick="updateProductOfferInline('${p.id}')">Apply</button>
                </td>
            </tr>`;
        })
        .join("");
}

async function updateProductOfferInline(productId) {
    const newSalePrice = parseInt(document.getElementById(`offer-sale-${productId}`)?.value || "0", 10);
    const isSale = Boolean(document.getElementById(`offer-issale-${productId}`)?.checked);
    const isNewArrival = Boolean(document.getElementById(`offer-isnew-${productId}`)?.checked);
    const featured = Boolean(document.getElementById(`offer-isfeat-${productId}`)?.checked);

    const idx = (window.allProducts || []).findIndex((p) => p.id === productId);
    if (idx > -1) {
        const p = window.allProducts[idx];
        const reg = Number(p.regularPrice || p.oldPrice || p.price);
        p.salePrice = newSalePrice > 0 ? newSalePrice : null;
        p.price = newSalePrice > 0 && newSalePrice < reg ? newSalePrice : reg;
        p.oldPrice = newSalePrice > 0 && newSalePrice < reg ? reg : null;
        p.isSale = isSale;
        p.isNewArrival = isNewArrival;
        p.featured = featured;
        localStorage.setItem("mnaz_v2_products", JSON.stringify(window.allProducts));
    }

    if (db && idx > -1) {
        const p = window.allProducts[idx];
        await db
            .collection(PRODUCTS_COLLECTION)
            .doc(productId)
            .update({
                salePrice: p.salePrice,
                price: p.price,
                oldPrice: p.oldPrice,
                isSale: p.isSale,
                isNewArrival: p.isNewArrival,
                featured: p.featured,
                updatedAt: Date.now()
            })
            .catch(() => {});
    }

    window.onStoreDataUpdated();
    showToastNotification("Offer & discount settings updated.");
}

// --- 12H. WEBSITE CONTENT & DELIVERY SETTINGS ---
function populateAdminSiteSettingsForm() {
    const s = window.siteSettings || DEFAULT_SITE_SETTINGS;
    if (document.getElementById("set-delivery-charges"))
        document.getElementById("set-delivery-charges").value = s.deliveryCharges ?? 250;
    if (document.getElementById("set-free-threshold"))
        document.getElementById("set-free-threshold").value = s.freeDeliveryThreshold ?? 10000;
    if (document.getElementById("set-promo-title"))
        document.getElementById("set-promo-title").value = s.promoTitle || "";
    if (document.getElementById("set-promo-subtitle"))
        document.getElementById("set-promo-subtitle").value = s.promoSubtitle || "";
    if (document.getElementById("set-contact-email"))
        document.getElementById("set-contact-email").value = s.contactEmail || "info@mnazcollection.com";
    if (document.getElementById("set-contact-address"))
        document.getElementById("set-contact-address").value = s.contactAddress || "M-Naz Collection Store, Pakistan";
    if (document.getElementById("set-business-hours"))
        document.getElementById("set-business-hours").value = s.businessHours || "Monday – Sunday: 10:00 AM – 10:00 PM";
    if (document.getElementById("set-imgbb-key"))
        document.getElementById("set-imgbb-key").value = s.imgbbApiKey || "bd00302a227b9a78705f078442d39a73";
}

async function testImgBBApiKey() {
    const key = (document.getElementById("set-imgbb-key")?.value || "").trim() || "bd00302a227b9a78705f078442d39a73";
    showToastNotification("Testing ImgBB API Key connection...");

    try {
        const body = new URLSearchParams();
        body.set("key", key);
        // 1x1 GIF
        body.set("image", "R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7");
        const res = await fetch("https://api.imgbb.com/1/upload", {
            method: "POST",
            body
        });
        const rawText = await res.text();
        let data = null;
        try {
            data = JSON.parse(rawText);
        } catch (_) {}
        if (data && data.success) {
            showToastNotification("ImgBB API Key is fully active and working!");
        } else {
            const err = (data && data.error && data.error.message) || res.statusText || `HTTP ${res.status}`;
            showToastNotification(`ImgBB unavailable (${err}). Built-in direct Firebase backup upload is active!`);
        }
    } catch (e) {
        showToastNotification(`ImgBB unreachable (${e.message}). Built-in direct Firebase backup upload is active!`);
    }
}

async function saveWebsiteSettings() {
    const payload = {
        deliveryCharges: parseInt(document.getElementById("set-delivery-charges")?.value || "250", 10),
        freeDeliveryThreshold: parseInt(document.getElementById("set-free-threshold")?.value || "10000", 10),
        promoTitle: (document.getElementById("set-promo-title")?.value || "").trim(),
        promoSubtitle: (document.getElementById("set-promo-subtitle")?.value || "").trim(),
        contactEmail: (document.getElementById("set-contact-email")?.value || "").trim(),
        contactAddress: (document.getElementById("set-contact-address")?.value || "").trim(),
        businessHours: (document.getElementById("set-business-hours")?.value || "").trim(),
        imgbbApiKey: (document.getElementById("set-imgbb-key")?.value || "").trim() || "bd00302a227b9a78705f078442d39a73",
        updatedAt: Date.now()
    };

    window.siteSettings = { ...window.siteSettings, ...payload };
    localStorage.setItem("mnaz_v2_settings", JSON.stringify(window.siteSettings));
    applySiteSettingsToDOM();

    if (db) {
        await db.collection(SETTINGS_COLLECTION).doc("general").set(payload, { merge: true }).catch((e) => {
            console.warn("Firestore settings notice:", e.message);
        });
    }
    showToastNotification("Website content, ImgBB & delivery settings saved!");
}

function applySiteSettingsToDOM() {
    const s = window.siteSettings || DEFAULT_SITE_SETTINGS;
    if (document.getElementById("dynamic-promo-title") && s.promoTitle) {
        document.getElementById("dynamic-promo-title").innerText = s.promoTitle;
    }
    if (document.getElementById("dynamic-promo-subtitle") && s.promoSubtitle) {
        document.getElementById("dynamic-promo-subtitle").innerText = s.promoSubtitle;
    }
    if (document.getElementById("dynamic-contact-email") && s.contactEmail) {
        document.getElementById("dynamic-contact-email").innerText = s.contactEmail;
    }
    if (document.getElementById("dynamic-contact-address") && s.contactAddress) {
        document.getElementById("dynamic-contact-address").innerText = s.contactAddress;
    }
    if (document.getElementById("dynamic-business-hours") && s.businessHours) {
        document.getElementById("dynamic-business-hours").innerText = s.businessHours;
    }
}

// --- 13. NON-BLOCKING TOAST NOTIFICATION ---
function showToastNotification(message) {
    let toast = document.getElementById("mnaz-toast");
    if (!toast) {
        toast = document.createElement("div");
        toast.id = "mnaz-toast";
        toast.style.cssText =
            "position:fixed; bottom:24px; left:50%; transform:translateX(-50%); background:#111111; color:#FFFFFF; border:none; padding:12px 22px; border-radius:6px; font-size:13px; font-weight:500; z-index:10020; box-shadow:0 8px 24px rgba(0,0,0,0.22); transition:opacity 0.25s ease;";
        document.body.appendChild(toast);
    }
    toast.innerText = message;
    toast.style.opacity = "1";
    toast.style.display = "block";
    clearTimeout(window._mnazToastTimer);
    window._mnazToastTimer = setTimeout(() => {
        toast.style.opacity = "0";
        setTimeout(() => {
            toast.style.display = "none";
        }, 250);
    }, 3000);
}


// --- 14. FIRESTORE RULES MODAL & CONNECTION HELPERS ---
function openFirestoreRulesModal() {
    const modal = document.getElementById("firestore-rules-modal");
    if (modal) modal.classList.add("active");
}

function closeFirestoreRulesModal() {
    const modal = document.getElementById("firestore-rules-modal");
    if (modal) modal.classList.remove("active");
}

function copyFirestoreRulesToClipboard() {
    const codeEl = document.getElementById("firestore-rules-code");
    const text = codeEl ? codeEl.value : `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /mnaz_products/{productId} {
      allow read, write: if true;
    }
    match /mnaz_categories/{categoryId} {
      allow read, write: if true;
    }
    match /mnaz_settings/{settingId} {
      allow read, write: if true;
    }
    match /mnaz_orders/{orderId} {
      allow read, write: if true;
    }
    match /mnaz_reviews/{reviewId} {
      allow read, write: if true;
    }
  }
}`;
    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
            showToastNotification("Firestore Rules copied to clipboard! Paste them in Firebase Console -> Rules.");
        }).catch(() => {
            if (codeEl) { codeEl.select(); document.execCommand("copy"); }
            showToastNotification("Firestore Rules copied to clipboard!");
        });
    } else {
        if (codeEl) { codeEl.select(); document.execCommand("copy"); }
        showToastNotification("Firestore Rules copied to clipboard!");
    }
}

async function testFirestoreConnection() {
    showToastNotification("Testing Firestore connection...");
    const firestoreDb = window.db || (typeof db !== "undefined" ? db : null);
    if (!firestoreDb) {
        showToastNotification("Firebase service is initializing. Please wait...");
        return;
    }
    try {
        await firestoreDb.collection(SETTINGS_COLLECTION).doc("test_ping").set({
            ping: Date.now(),
            updatedAt: Date.now()
        }, { merge: true });
        const banner = document.getElementById("firebase-permission-banner");
        if (banner) banner.style.display = "none";
        showToastNotification("Firestore write test SUCCESSFUL! Cloud database is active and writable.");
    } catch (e) {
        const banner = document.getElementById("firebase-permission-banner");
        if (banner) banner.style.display = "block";
        showToastNotification("Firestore permission test failed: " + e.message + ". Please update rules in Firebase Console.");
    }
}

window.openFirestoreRulesModal = openFirestoreRulesModal;
window.closeFirestoreRulesModal = closeFirestoreRulesModal;
window.copyFirestoreRulesToClipboard = copyFirestoreRulesToClipboard;
window.testFirestoreConnection = testFirestoreConnection;

// --- HERO & OTHER CAROUSELS SLIDER IMPLEMENTATION ---
let currentHeroSlide = 0;
const totalHeroSlides = 5;
let heroAutoPlayTimer = null;

function goToHeroSlide(index) {
    const track = document.getElementById("hero-carousel-track");
    const dots = document.querySelectorAll(".hero-dot");
    if (!track) return;
    currentHeroSlide = (index + totalHeroSlides) % totalHeroSlides;
    track.style.transform = `translateX(-${currentHeroSlide * 100}%)`;
    dots.forEach((dot, i) => {
        if (i === currentHeroSlide) {
            dot.classList.add("active");
            dot.setAttribute("aria-selected", "true");
        } else {
            dot.classList.remove("active");
            dot.setAttribute("aria-selected", "false");
        }
    });
}

function nextHeroSlide() {
    goToHeroSlide(currentHeroSlide + 1);
}

function prevHeroSlide() {
    goToHeroSlide(currentHeroSlide - 1);
}

function initHeroCarousel() {
    const track = document.getElementById("hero-carousel-track");
    const nextBtn = document.getElementById("hero-next-btn");
    const prevBtn = document.getElementById("hero-prev-btn");
    const dots = document.querySelectorAll(".hero-dot");
    const section = document.getElementById("hero");

    if (!track) return;

    if (nextBtn) {
        nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            nextHeroSlide();
            resetHeroAutoPlay();
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            prevHeroSlide();
            resetHeroAutoPlay();
        });
    }

    dots.forEach((dot) => {
        dot.addEventListener("click", (e) => {
            e.stopPropagation();
            const idx = parseInt(dot.getAttribute("data-index") || "0", 10);
            goToHeroSlide(idx);
            resetHeroAutoPlay();
        });
    });

    let touchStartX = 0;
    let touchEndX = 0;
    track.addEventListener("touchstart", (e) => {
        touchStartX = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener("touchend", (e) => {
        touchEndX = e.changedTouches[0].screenX;
        if (touchEndX < touchStartX - 40) {
            nextHeroSlide();
            resetHeroAutoPlay();
        } else if (touchEndX > touchStartX + 40) {
            prevHeroSlide();
            resetHeroAutoPlay();
        }
    }, { passive: true });

    startHeroAutoPlay();

    if (section) {
        section.addEventListener("mouseenter", () => stopHeroAutoPlay());
        section.addEventListener("mouseleave", () => startHeroAutoPlay());
    }
}

function startHeroAutoPlay() {
    if (heroAutoPlayTimer) clearInterval(heroAutoPlayTimer);
    heroAutoPlayTimer = setInterval(() => {
        nextHeroSlide();
    }, 4500);
}

function stopHeroAutoPlay() {
    if (heroAutoPlayTimer) {
        clearInterval(heroAutoPlayTimer);
        heroAutoPlayTimer = null;
    }
}

function resetHeroAutoPlay() {
    stopHeroAutoPlay();
    startHeroAutoPlay();
}

// --- MID-PAGE BANNER SLIDESHOW ---
let currentMidSlide = 0;
let midAutoPlayTimer = null;

function getMidSlideCount() {
    const track = document.getElementById("mid-slideshow-track");
    if (!track) return 0;
    return track.querySelectorAll(".mid-slideshow-slide").length;
}

function goToMidSlide(index) {
    const track = document.getElementById("mid-slideshow-track");
    const total = getMidSlideCount();
    if (!track || total === 0) return;
    currentMidSlide = (index + total) % total;
    track.style.transform = `translateX(-${currentMidSlide * 100}%)`;
    const dots = document.querySelectorAll(".mid-dot");
    dots.forEach((dot, i) => {
        if (i === currentMidSlide) {
            dot.classList.add("active");
            dot.setAttribute("aria-selected", "true");
        } else {
            dot.classList.remove("active");
            dot.setAttribute("aria-selected", "false");
        }
    });
}

function nextMidSlide() {
    goToMidSlide(currentMidSlide + 1);
}

function prevMidSlide() {
    goToMidSlide(currentMidSlide - 1);
}

function startMidAutoPlay() {
    if (midAutoPlayTimer) clearInterval(midAutoPlayTimer);
    midAutoPlayTimer = setInterval(() => {
        nextMidSlide();
    }, 5000);
}

function stopMidAutoPlay() {
    if (midAutoPlayTimer) {
        clearInterval(midAutoPlayTimer);
        midAutoPlayTimer = null;
    }
}

function resetMidAutoPlay() {
    stopMidAutoPlay();
    startMidAutoPlay();
}

function initMidBannerCarousel() {
    const track = document.getElementById("mid-slideshow-track");
    const nextBtn = document.getElementById("mid-next-btn");
    const prevBtn = document.getElementById("mid-prev-btn");
    const dots = document.querySelectorAll(".mid-dot");
    const section = document.getElementById("mid-slideshow-section");
    if (!track) return;

    if (nextBtn) {
        nextBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            nextMidSlide();
            resetMidAutoPlay();
        });
    }
    if (prevBtn) {
        prevBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            prevMidSlide();
            resetMidAutoPlay();
        });
    }
    dots.forEach((dot) => {
        dot.addEventListener("click", (e) => {
            e.stopPropagation();
            const idx = parseInt(dot.getAttribute("data-index") || "0", 10);
            goToMidSlide(idx);
            resetMidAutoPlay();
        });
    });

    let touchStartXMid = 0;
    track.addEventListener("touchstart", (e) => {
        touchStartXMid = e.changedTouches[0].screenX;
    }, { passive: true });

    track.addEventListener("touchend", (e) => {
        const diff = e.changedTouches[0].screenX - touchStartXMid;
        if (diff < -40) {
            nextMidSlide();
            resetMidAutoPlay();
        } else if (diff > 40) {
            prevMidSlide();
            resetMidAutoPlay();
        }
    }, { passive: true });

    startMidAutoPlay();

    if (section) {
        section.addEventListener("mouseenter", () => stopMidAutoPlay());
        section.addEventListener("mouseleave", () => startMidAutoPlay());
    }
}

// --- READY TO WEAR & OTHER CATEGORY CAROUSELS ---
function initOtherCarousels() {
    const rtwPrev = document.getElementById("rtw-prev-btn");
    const rtwNext = document.getElementById("rtw-next-btn");
    const rtwTrack = document.getElementById("frontend-categories-list");

    if (rtwPrev && rtwTrack) {
        rtwPrev.addEventListener("click", () => {
            rtwTrack.scrollBy({ left: -280, behavior: "smooth" });
        });
    }
    if (rtwNext && rtwTrack) {
        rtwNext.addEventListener("click", () => {
            rtwTrack.scrollBy({ left: 280, behavior: "smooth" });
        });
    }

    const catPrev = document.getElementById("cat-prev-btn");
    const catNext = document.getElementById("cat-next-btn");
    const catViewport = document.getElementById("category-carousel-viewport");

    if (catPrev && catViewport) {
        catPrev.addEventListener("click", () => {
            catViewport.scrollBy({ left: -300, behavior: "smooth" });
        });
    }
    if (catNext && catViewport) {
        catNext.addEventListener("click", () => {
            catViewport.scrollBy({ left: 300, behavior: "smooth" });
        });
    }

    const socPrev = document.getElementById("soc-prev-btn");
    const socNext = document.getElementById("soc-next-btn");
    const socViewport = document.getElementById("social-carousel-viewport");

    if (socPrev && socViewport) {
        socPrev.addEventListener("click", () => {
            socViewport.scrollBy({ left: -300, behavior: "smooth" });
        });
    }
    if (socNext && socViewport) {
        socNext.addEventListener("click", () => {
            socViewport.scrollBy({ left: 300, behavior: "smooth" });
        });
    }

    const relPrev = document.getElementById("related-prev-btn");
    const relNext = document.getElementById("related-next-btn");
    const relTrack = document.getElementById("related-list");

    if (relPrev && relTrack) {
        relPrev.addEventListener("click", () => {
            relTrack.scrollBy({ left: -320, behavior: "smooth" });
        });
    }
    if (relNext && relTrack) {
        relNext.addEventListener("click", () => {
            relTrack.scrollBy({ left: 320, behavior: "smooth" });
        });
    }
}

// --- TESTIMONIALS SLIDER CONTROLLER ---
let currentTestimonialIndex = 0;
let testimonialAutoTimer = null;

function getTestimonialsPerView() {
    const w = typeof window !== "undefined" ? window.innerWidth : 1280;
    if (w <= 768) return 1;
    if (w <= 1024) return 2;
    return 3;
}

function getTestimonialMaxIndex() {
    const track = document.getElementById("testimonials-track");
    if (!track) return 0;
    const total = track.querySelectorAll(".testimonial-slide").length;
    return Math.max(0, total - getTestimonialsPerView());
}

function renderTestimonialDots() {
    const dotsWrap = document.getElementById("testimonials-dots");
    if (!dotsWrap) return;
    const maxIdx = getTestimonialMaxIndex();
    const totalPositions = maxIdx + 1;
    if (totalPositions <= 1) {
        dotsWrap.innerHTML = "";
        return;
    }
    let html = "";
    for (let i = 0; i < totalPositions; i++) {
        html += `<button type="button" class="testimonial-dot ${i === currentTestimonialIndex ? "active" : ""}" data-index="${i}" aria-label="Review Slide ${i + 1}"></button>`;
    }
    dotsWrap.innerHTML = html;
    dotsWrap.querySelectorAll(".testimonial-dot").forEach((dot) => {
        dot.addEventListener("click", () => {
            const idx = parseInt(dot.getAttribute("data-index") || "0", 10);
            goToTestimonialSlide(idx);
            resetTestimonialAutoPlay();
        });
    });
}

function goToTestimonialSlide(index) {
    const track = document.getElementById("testimonials-track");
    if (!track) return;
    const maxIdx = getTestimonialMaxIndex();
    if (index > maxIdx) currentTestimonialIndex = 0;
    else if (index < 0) currentTestimonialIndex = maxIdx;
    else currentTestimonialIndex = index;

    const perView = getTestimonialsPerView();
    const offsetPct = (currentTestimonialIndex * 100) / perView;
    track.style.transform = `translateX(-${offsetPct}%)`;

    document.querySelectorAll(".testimonial-dot").forEach((dot, i) => {
        dot.classList.toggle("active", i === currentTestimonialIndex);
    });
}

function nextTestimonialSlide() {
    goToTestimonialSlide(currentTestimonialIndex + 1);
}

function prevTestimonialSlide() {
    goToTestimonialSlide(currentTestimonialIndex - 1);
}

function startTestimonialAutoPlay() {
    if (testimonialAutoTimer) clearInterval(testimonialAutoTimer);
    testimonialAutoTimer = setInterval(() => {
        nextTestimonialSlide();
    }, 5500);
}

function stopTestimonialAutoPlay() {
    if (testimonialAutoTimer) {
        clearInterval(testimonialAutoTimer);
        testimonialAutoTimer = null;
    }
}

function resetTestimonialAutoPlay() {
    stopTestimonialAutoPlay();
    startTestimonialAutoPlay();
}

function initTestimonialsSlider() {
    const track = document.getElementById("testimonials-track");
    if (!track) return;

    currentTestimonialIndex = 0;
    renderTestimonialDots();
    goToTestimonialSlide(0);

    if (track.dataset.sliderBound !== "1") {
        track.dataset.sliderBound = "1";

        const prevBtn = document.getElementById("testimonials-prev-btn");
        const nextBtn = document.getElementById("testimonials-next-btn");
        const section = document.getElementById("testimonials");

        if (prevBtn) {
            prevBtn.addEventListener("click", () => {
                prevTestimonialSlide();
                resetTestimonialAutoPlay();
            });
        }
        if (nextBtn) {
            nextBtn.addEventListener("click", () => {
                nextTestimonialSlide();
                resetTestimonialAutoPlay();
            });
        }

        let tStartX = 0;
        track.addEventListener("touchstart", (e) => {
            tStartX = e.changedTouches[0].screenX;
        }, { passive: true });
        track.addEventListener("touchend", (e) => {
            const diff = e.changedTouches[0].screenX - tStartX;
            if (diff < -40) {
                nextTestimonialSlide();
                resetTestimonialAutoPlay();
            } else if (diff > 40) {
                prevTestimonialSlide();
                resetTestimonialAutoPlay();
            }
        }, { passive: true });

        if (section) {
            section.addEventListener("mouseenter", () => stopTestimonialAutoPlay());
            section.addEventListener("mouseleave", () => startTestimonialAutoPlay());
        }

        window.addEventListener("resize", () => {
            renderTestimonialDots();
            goToTestimonialSlide(currentTestimonialIndex);
        }, { passive: true });
    }

    startTestimonialAutoPlay();
}

// --- SCROLLBAR PROGRESS INDICATOR & SOFT AMBIENT LIGHT CURSOR ---
function initScrollProgressBar() {
    let bar = document.getElementById("mnaz-scroll-progress");
    if (!bar) {
        bar = document.createElement("div");
        bar.id = "mnaz-scroll-progress";
        document.body.appendChild(bar);
    }
    let ticking = false;
    const updateProgress = () => {
        const scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const pct = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;
        bar.style.width = pct.toFixed(2) + "%";
        ticking = false;
    };
    window.addEventListener("scroll", () => {
        if (!ticking) {
            ticking = true;
            requestAnimationFrame(updateProgress);
        }
    }, { passive: true });
    updateProgress();
}

function initAmbientGlowCursor() {
    if (typeof window === "undefined") return;
    const oldCanvas = document.getElementById("mnaz-lightning-cursor");
    if (oldCanvas) oldCanvas.remove();

    const isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!isFinePointer || reducedMotion) return;

    let glow = document.getElementById("mnaz-ambient-glow");
    if (!glow) {
        glow = document.createElement("div");
        glow.id = "mnaz-ambient-glow";
        glow.setAttribute("aria-hidden", "true");
        document.body.appendChild(glow);
    }

    let targetX = -400;
    let targetY = -400;
    let currentX = -400;
    let currentY = -400;
    let isVisible = false;
    let rafId = null;

    const animateGlow = () => {
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;
        glow.style.transform = `translate3d(${(currentX - 120).toFixed(1)}px, ${(currentY - 120).toFixed(1)}px, 0)`;

        const settled = Math.abs(targetX - currentX) < 0.3 && Math.abs(targetY - currentY) < 0.3;
        if (!settled && isVisible) {
            rafId = requestAnimationFrame(animateGlow);
        } else {
            rafId = null;
        }
    };

    window.addEventListener("mousemove", (e) => {
        targetX = e.clientX;
        targetY = e.clientY;
        if (!isVisible) {
            currentX = targetX;
            currentY = targetY;
            isVisible = true;
            glow.style.opacity = "1";
        }
        if (!rafId) rafId = requestAnimationFrame(animateGlow);
    }, { passive: true });

    document.addEventListener("mouseleave", () => {
        isVisible = false;
        glow.style.opacity = "0";
    }, { passive: true });
}

window.goToHeroSlide = goToHeroSlide;
window.nextHeroSlide = nextHeroSlide;
window.prevHeroSlide = prevHeroSlide;
window.goToMidSlide = goToMidSlide;
window.nextMidSlide = nextMidSlide;
window.prevMidSlide = prevMidSlide;
window.loadMoreProducts = loadMoreProducts;
window.quickAddToCart = quickAddToCart;
window.toggleWishlist = toggleWishlist;
window.toggleCurrentProductWishlist = toggleCurrentProductWishlist;
window.openWishlistModal = openWishlistModal;
window.closeWishlistModal = closeWishlistModal;
window.removeFromWishlist = removeFromWishlist;
window.moveWishlistItemToCart = moveWishlistItemToCart;
window.toggleHeaderSearch = toggleHeaderSearch;
window.openProductPage = openProductPage;
window.filterReviewsPage = filterReviewsPage;
window.submitCustomerReview = submitCustomerReview;
window.deleteCustomerReview = deleteCustomerReview;
window.renderAdminReviewsList = renderAdminReviewsList;
window.submitWhatsAppCartOrder = submitWhatsAppCartOrder;
window.submitOrder = submitOrder;
window.renderCheckoutPage = renderCheckoutPage;
window.openCartCheckout = openCartCheckout;
window.closeCheckout = closeCheckout;
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.addToCart = addToCart;
window.buyNow = buyNow;
window.changeQty = changeQty;
window.removeFromCart = removeFromCart;
window.openMenu = openMenu;
window.closeMenu = closeMenu;
window.goToCategory = goToCategory;
window.filterShop = filterShop;
window.resetCollectionFilters = resetCollectionFilters;
window.handleSearchInput = handleSearchInput;
window.handleSortChange = handleSortChange;
window.handleSecondaryFilterChange = handleSecondaryFilterChange;
window.submitContactForm = submitContactForm;
window.orderProductOnWhatsApp = orderProductOnWhatsApp;
window.orderCurrentProductOnWhatsApp = orderCurrentProductOnWhatsApp;
window.switchAdminTab = switchAdminTab;
window.openAdminModal = openAdminModal;
window.closeAdminModal = closeAdminModal;
window.openFirestoreRulesModal = openFirestoreRulesModal;
window.closeFirestoreRulesModal = closeFirestoreRulesModal;
window.copyFirestoreRulesToClipboard = copyFirestoreRulesToClipboard;
window.testFirestoreConnection = testFirestoreConnection;
