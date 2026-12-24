/* ============================================================
   LUCKY — Reworked Italian Streetwear E-Commerce Application
   Modular Vanilla ES6 SPA with Persistent Local Storage State
   ============================================================ */

(function () {
  'use strict';

  const STORAGE_KEY = 'lucky_store_state_v1';
  const FREE_SHIPPING_THRESHOLD = 100;

  // ---------- Persistent State ----------
  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        cart: Array.isArray(saved.cart) ? saved.cart : [],
        wishlist: Array.isArray(saved.wishlist) ? saved.wishlist : [],
        user: saved.user || null,
        orders: Array.isArray(saved.orders) ? saved.orders : [],
        savedDesigns: Array.isArray(saved.savedDesigns) ? saved.savedDesigns : [],
        promoCode: saved.promoCode || null,
        newsletterEmails: Array.isArray(saved.newsletterEmails) ? saved.newsletterEmails : [],
        luckyDayRevealed: saved.luckyDayRevealed || null,
        luckyDayAlertEmail: saved.luckyDayAlertEmail || ''
      };
    } catch {
      return {
        cart: [], wishlist: [], user: null, orders: [], savedDesigns: [],
        promoCode: null, newsletterEmails: [], luckyDayRevealed: null, luckyDayAlertEmail: ''
      };
    }
  }

  let state = loadState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors (e.g. very large uploaded images)
    }
  }

  // Transient UI state
  let announcementIdx = 0;
  let customizerState = {
    itemId: 'hoodie',
    colorId: 'washed-black',
    placement: 'front',
    graphicId: 'clover-solid',
    uploadedImage: null,
    scale: 96,
    yPos: 49,
    caption: '',
    size: 'L',
    inkMode: 'auto'
  };
  let boxConfigState = {
    pieces: 3,
    size: 'M',
    vibe: 'earth-tones',
    preferences: ['T-Shirts', 'Hoodies', 'Jeans'],
    note: ''
  };
  let accountTab = 'profile';
  let shopSort = 'featured';
  const cardColorSelection = {}; // productId -> color index

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const formatEUR = (n) => `€${Number(n).toFixed(2).replace(/\.00$/, '')}`;
  const escapeHtml = (str = '') => String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { el.hidden = true; }, 2900);
  }

  function updateCartBadge() {
    const count = state.cart.reduce((sum, it) => sum + it.qty, 0);
    const badge = $('#cartBadge');
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count;
      badge.hidden = false;
    } else {
      badge.hidden = true;
    }
  }

  function getProductById(id) {
    return LUCKY_PRODUCTS.find((p) => p.id === id);
  }

  // ---------- Garment SVG Generator for Customizer ----------
  function renderGarmentSVG(itemId, fill, stroke, side) {
    if (itemId === 't-shirt') {
      const collar = side === 'front'
        ? `<path d="M126 52 C142 82, 178 82, 194 52" fill="none" stroke="${stroke}" stroke-width="3"/><path d="M120 52 C138 92, 182 92, 200 52" fill="none" stroke="rgba(0,0,0,0.14)" stroke-width="1.5"/>`
        : `<path d="M126 52 C142 66, 178 66, 194 52" fill="none" stroke="${stroke}" stroke-width="2.5"/>`;
      return `
        <svg class="garment-stage-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
          <path d="M122 50 L82 64 L32 108 L68 144 L94 122 L94 282 L226 282 L226 122 L252 144 L288 108 L238 64 L198 50 Q160 66 122 50 Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          ${collar}
          <line x1="94" y1="268" x2="226" y2="268" stroke="rgba(0,0,0,0.12)" stroke-width="1.5" stroke-dasharray="4 3"/>
          <path d="M98 78 L98 122 M222 78 L222 122" stroke="rgba(255,255,255,0.08)" stroke-width="2"/>
          <path d="M116 140 Q124 200 112 262" stroke="rgba(0,0,0,0.06)" stroke-width="6" fill="none" stroke-linecap="round"/>
          <path d="M204 148 Q196 205 208 262" stroke="rgba(255,255,255,0.05)" stroke-width="5" fill="none" stroke-linecap="round"/>
        </svg>`;
    }

    if (itemId === 'longsleeve') {
      const collar = side === 'front'
        ? `<path d="M126 52 C142 80, 178 80, 194 52" fill="none" stroke="${stroke}" stroke-width="3"/>`
        : `<path d="M126 52 C142 64, 178 64, 194 52" fill="none" stroke="${stroke}" stroke-width="2.4"/>`;
      return `
        <svg class="garment-stage-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
          <path d="M122 50 L82 62 L24 208 L54 218 L94 126 L94 282 L226 282 L226 126 L266 218 L296 208 L238 62 L198 50 Q160 66 122 50 Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          ${collar}
          <line x1="29" y1="196" x2="59" y2="206" stroke="rgba(0,0,0,0.16)" stroke-width="3"/>
          <line x1="291" y1="196" x2="261" y2="206" stroke="rgba(0,0,0,0.16)" stroke-width="3"/>
          <line x1="94" y1="268" x2="226" y2="268" stroke="rgba(0,0,0,0.14)" stroke-width="2"/>
          <path d="M118 140 Q124 202 114 260" stroke="rgba(0,0,0,0.06)" stroke-width="6" fill="none"/>
        </svg>`;
    }

    if (itemId === 'jeans') {
      const pocketDetail = side === 'front'
        ? `<path d="M92 78 Q128 96 130 120" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.8"/>
           <path d="M228 78 Q192 96 190 120" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.8"/>
           <line x1="160" y1="54" x2="160" y2="122" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
           <circle cx="160" cy="64" r="3.5" fill="rgba(220,210,185,0.8)"/>`
        : `<path d="M94 96 L142 96 L138 142 L118 152 L98 142 Z" fill="rgba(0,0,0,0.08)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
           <path d="M178 96 L226 96 L222 142 L202 152 L182 142 Z" fill="rgba(0,0,0,0.08)" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>
           <path d="M92 80 Q160 92 228 80" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="1.6"/>`;
      return `
        <svg class="garment-stage-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
          <path d="M94 52 L226 52 L238 286 L178 286 L160 132 L142 286 L82 286 Z"
            fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="93" y1="70" x2="227" y2="70" stroke="rgba(0,0,0,0.2)" stroke-width="2"/>
          <line x1="114" y1="52" x2="114" y2="70" stroke="rgba(255,255,255,0.25)" stroke-width="3"/>
          <line x1="206" y1="52" x2="206" y2="70" stroke="rgba(255,255,255,0.25)" stroke-width="3"/>
          ${pocketDetail}
          <path d="M108 160 Q114 220 104 274" stroke="rgba(255,255,255,0.07)" stroke-width="10" fill="none"/>
          <path d="M212 160 Q206 220 216 274" stroke="rgba(255,255,255,0.07)" stroke-width="10" fill="none"/>
        </svg>`;
    }

    // Default: Hoodie
    const hoodDetails = side === 'front'
      ? `<path d="M116 64 C112 20, 208 20, 204 64 C194 94, 126 94, 116 64 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
         <path d="M132 58 C134 36, 186 36, 188 58 C178 76, 142 76, 132 58 Z" fill="rgba(0,0,0,0.16)"/>
         <line x1="142" y1="74" x2="140" y2="106" stroke="rgba(255,255,255,0.48)" stroke-width="2.3" stroke-linecap="round"/>
         <line x1="178" y1="74" x2="180" y2="106" stroke="rgba(255,255,255,0.48)" stroke-width="2.3" stroke-linecap="round"/>
         <path d="M118 204 L202 204 L214 252 L106 252 Z" fill="rgba(0,0,0,0.07)" stroke="${stroke}" stroke-width="1.6"/>`
      : `<path d="M112 68 C108 18, 212 18, 208 68 C196 112, 124 112, 112 68 Z" fill="${fill}" stroke="${stroke}" stroke-width="2"/>
         <path d="M160 28 L160 102" stroke="rgba(0,0,0,0.12)" stroke-width="2"/>`;

    return `
      <svg class="garment-stage-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg">
        <path d="M122 58 L78 72 L28 212 L60 222 L92 132 L92 268 L100 282 L220 282 L228 268 L228 132 L260 222 L292 212 L242 72 L198 58 Z"
          fill="${fill}" stroke="${stroke}" stroke-width="2.2" stroke-linejoin="round"/>
        <rect x="96" y="264" width="128" height="18" fill="rgba(0,0,0,0.1)" stroke="${stroke}" stroke-width="1.2"/>
        <path d="M32 202 L62 212 M288 202 L258 212" stroke="rgba(0,0,0,0.22)" stroke-width="6"/>
        <path d="M116 142 Q122 190 112 248" stroke="rgba(0,0,0,0.07)" stroke-width="8" fill="none"/>
        <path d="M204 146 Q198 192 208 248" stroke="rgba(255,255,255,0.06)" stroke-width="7" fill="none"/>
        ${hoodDetails}
      </svg>`;
  }

  // ---------- Product Card HTML ----------
  function renderProductCard(p) {
    const colorIdx = cardColorSelection[p.id] || 0;
    const activeColor = p.colors[colorIdx] || p.colors[0];
    const isSaved = state.wishlist.includes(p.id);
    const swatches = p.colors.map((c, i) => `
      <button type="button"
        class="swatch-dot ${i === colorIdx ? 'active' : ''}"
        style="background:${c.hex}"
        title="${escapeHtml(c.name)}"
        aria-label="Select color ${escapeHtml(c.name)}"
        data-card-swatch="${p.id}"
        data-swatch-idx="${i}"></button>
    `).join('');

    return `
      <article class="product-card" data-product-card="${p.id}">
        <div class="product-card-media">
          <span class="product-tag">${escapeHtml(p.tag)}</span>
          <button type="button" class="wishlist-btn ${isSaved ? 'saved' : ''}" data-toggle-wish="${p.id}" aria-label="${isSaved ? 'Remove from wishlist' : 'Save to wishlist'}">
            <svg viewBox="0 0 24 24" width="15" height="15" stroke="currentColor" stroke-width="1.8" fill="${isSaved ? 'currentColor' : 'none'}">
              <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 4.8 7 4.8c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.4 0 5.4 3.2 4.2 6.5-1.7 4.4-9.2 9.2-9.2 9.2Z"/>
            </svg>
          </button>
          <a href="#product/${p.id}">
            <img src="${p.image}" alt="${escapeHtml(p.name)}" style="filter:${activeColor.filter}" loading="lazy" />
          </a>
          <button type="button" class="product-quick-add" data-quick-add="${p.id}">Quick Add · ${formatEUR(p.price)}</button>
        </div>
        <div class="product-card-info">
          <div class="product-card-row">
            <a href="#product/${p.id}" class="product-card-title">${escapeHtml(p.name)}</a>
            <span class="product-card-price">${formatEUR(p.price)}</span>
          </div>
          <p class="product-card-desc">${escapeHtml(p.shortDesc)}</p>
          <div class="swatch-row">${swatches}</div>
        </div>
      </article>`;
  }

  // ---------- VIEWS ----------

  // 1. HOME VIEW — Exact Section Order C → D → E → F → G
  function renderHomeView() {
    return `
      <div class="view-enter">
        <!-- C. Hero Section -->
        <section class="hero" aria-label="Hero campaign">
          <div class="hero-left-panel">
            <div class="hero-content">
              <span class="hero-kicker">${CLOVER_SOLID_SVG(13)} Handmade in Italy · Reworked Streetwear</span>
              <h1 class="hero-title">SECOND HAND.<br>NEW LUCK.</h1>
              <p class="hero-subtitle">We give pre-loved clothes a second life, transforming them into unique streetwear pieces.</p>
              <div class="hero-actions">
                <a href="#shop" class="btn btn-olive">DISCOVER THE COLLECTION <span class="btn-arrow">&rarr;</span></a>
                <a href="#customize" class="btn btn-outline-light">CUSTOMIZE</a>
              </div>
            </div>
          </div>
          <div class="hero-right-panel">
            <img class="hero-media" src="assets/hero-model.jpg" alt="Model wearing LUCKY reworked washed black hoodie with embroidered four-leaf clover" />
            <div class="hero-scrim" aria-hidden="true"></div>
            <div class="hero-meta-strip">
              <span>Reworked Archive</span>
              <span>&middot;</span>
              <span>Drop 01</span>
            </div>
          </div>
        </section>

        <!-- D. Shop the Collection (3-Column Grid: T-Shirts, Hoodies, Jeans) -->
        <section class="section-pad" id="collection">
          <div class="container">
            <div class="section-header">
              <div>
                <span class="eyebrow">Made to be different</span>
                <h2 class="section-title">SHOP THE COLLECTION</h2>
              </div>
              <a href="#shop" class="text-link">VIEW ALL <span class="btn-arrow">&rarr;</span></a>
            </div>
            <div class="category-grid-3">
              ${LUCKY_CATEGORIES.map((cat) => `
                <a href="#shop/${cat.id}" class="category-tile" aria-label="Shop ${cat.title}">
                  <img src="${cat.image}" alt="LUCKY ${cat.title} reworked collection flatlay" loading="lazy" />
                  <div class="category-tile-label">
                    <h3>${cat.label}</h3>
                    <span class="tile-arrow" aria-hidden="true">&rarr;</span>
                  </div>
                </a>
              `).join('')}
            </div>

            <div class="home-clover-bar">
              <div class="home-clover-bar-left">
                ${CLOVER_OUTLINE_SVG(30, '')}
                <p><strong>ONE OF A KIND.</strong> Every second-hand garment is sourced, cleaned, reworked, and embroidered by hand in Italy.</p>
              </div>
              <a href="#customize" class="text-link">Create your custom piece <span class="btn-arrow">&rarr;</span></a>
            </div>
          </div>
        </section>

        <!-- E. Brand Story -->
        <section class="brand-story-section" id="brand-story">
          <div class="story-grid-editorial">
            <div class="story-editorial-content">
              <span class="eyebrow">Our Craft &amp; Origin</span>
              <h2 class="story-headline">LUCKY IS A HANDMADE BRAND, CREATED AND SHIPPED FROM ITALY.</h2>
              <p class="story-subcopy">We use second-hand clothes and modify them to create unique, innovative streetwear designs.</p>
              <div class="story-pillars">
                <div class="story-pillar">
                  <strong>100% REWORKED</strong>
                  <span>Rescued vintage blanks</span>
                </div>
                <div class="story-pillar">
                  <strong>MADE IN ITALY</strong>
                  <span>Cut &amp; stitched by hand</span>
                </div>
                <div class="story-pillar">
                  <strong>SMALL BATCH</strong>
                  <span>No mass production</span>
                </div>
              </div>
              <div style="margin-top:28px;">
                <a href="#story" class="text-link">READ OUR FULL STORY <span class="btn-arrow">&rarr;</span></a>
              </div>
            </div>
            <div class="story-media-stack">
              <img class="story-atelier-img" src="assets/atelier-story.jpg" alt="Sunlit Italian atelier worktable with reworked denim jacket, olive sweatshirt, brass shears, and stitched clover swatch" loading="lazy" />
              <div class="story-macro-strip">
                <img src="assets/story-macro.jpg" alt="Macro detail of tonal matte black four-leaf clover embroidery on heavyweight sweatshirt fleece" loading="lazy" />
                <div class="story-macro-caption">Signature Tonal Embroidery · Grade A Vintage Fleece</div>
              </div>
            </div>
          </div>
        </section>

        <!-- F. LUCKY DAY & G. FEELING LUCKY? – LUCKY BOX -->
        <section class="promo-stack">
          <div class="container" style="display:flex; flex-direction:column; gap:24px;">
            <!-- F. LUCKY DAY Banner -->
            <div class="lucky-day-banner" id="lucky-day-section">
              <img class="lucky-day-bg" src="assets/lucky-day-clover.jpg" alt="Four-leaf clover with water droplets on dark forest green background" loading="lazy" />
              <div class="lucky-day-scrim" aria-hidden="true"></div>
              <div class="lucky-day-copy">
                <span class="eyebrow" style="color:var(--olive-soft);">Monthly Secret Drop</span>
                <h2>LUCKY DAY</h2>
                <p>One random day every month. Discounts from 20% to 60%.</p>
              </div>
              <div class="lucky-day-divider" aria-hidden="true"></div>
              <div class="lucky-day-action">
                <a href="#lucky-day" class="btn btn-olive">FEELING LUCKY? <span class="btn-arrow">&rarr;</span></a>
              </div>
            </div>

            <!-- G. FEELING LUCKY? — LUCKY BOX -->
            <div class="lucky-box-banner" id="lucky-box-section">
              <img class="lucky-box-bg" src="assets/lucky-box.jpg" alt="Minimal cardboard box featuring the black LUCKY four-leaf clover logo" loading="lazy" />
              <div class="lucky-box-scrim" aria-hidden="true"></div>
              <div class="lucky-box-copy">
                <span class="eyebrow">Mystery Curated Capsule</span>
                <h2>FEELING LUCKY?</h2>
                <p>Get a surprise selection of unique second-hand streetwear pieces.</p>
                <div class="lucky-box-options">
                  <a href="#lucky-box/3" class="box-choice-btn">
                    <strong>3 PIECES</strong>
                    <span>${formatEUR(LUCKY_BOX_TIERS[3].price)}</span>
                  </a>
                  <a href="#lucky-box/6" class="box-choice-btn">
                    <strong>6 PIECES</strong>
                    <span>${formatEUR(LUCKY_BOX_TIERS[6].price)}</span>
                  </a>
                  <a href="#lucky-box/9" class="box-choice-btn">
                    <strong>9 PIECES</strong>
                    <span>${formatEUR(LUCKY_BOX_TIERS[9].price)}</span>
                  </a>
                </div>
              </div>
              <div></div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // 2. SHOP / CATEGORY VIEW (with interactive 4-petal clover filter from user's sketch!)
  function renderShopView(activeCategory = 'all') {
    const validCat = ['all', 't-shirts', 'hoodies', 'jeans', 'longsleeves'].includes(activeCategory) ? activeCategory : 'all';
    const catMeta = LUCKY_CATEGORIES.find((c) => c.id === validCat);
    const title = validCat === 'all' ? 'ALL REWORKED PIECES' : validCat.toUpperCase();
    const subtitle = catMeta
      ? catMeta.subtitle
      : validCat === 'longsleeves'
        ? 'Transitional heavyweight vintage longsleeves crafted in small batches.'
        : 'Second-hand garments rescued, reconstructed, and hand-finished in Italy.';

    let items = validCat === 'all'
      ? [...LUCKY_PRODUCTS]
      : LUCKY_PRODUCTS.filter((p) => p.category === validCat);

    if (shopSort === 'price-asc') items.sort((a, b) => a.price - b.price);
    if (shopSort === 'price-desc') items.sort((a, b) => b.price - a.price);

    return `
      <div class="view-enter">
        <div class="page-banner">
          <div class="container">
            <nav class="breadcrumb" aria-label="Breadcrumb">
              <a href="#home">Home</a><span>/</span><span>Shop</span>${validCat !== 'all' ? `<span>/</span><span>${escapeHtml(title)}</span>` : ''}
            </nav>
            <h1>${escapeHtml(title)}</h1>
            <p>${escapeHtml(subtitle)}</p>
          </div>
        </div>

        <section class="container" style="padding-bottom:80px;">
          <div class="shop-toolbar">
            <div class="clover-filter-wrap">
              <!-- Interactive 4-leaf clover: white inside, green border, active category petal filled -->
              <svg class="clover-interactive" viewBox="0 0 100 100" aria-label="Interactive category clover">
                <a href="#shop/t-shirts" aria-label="T-Shirts petal">
                  <title>T-Shirts</title>
                  <path class="clover-petal ${validCat === 't-shirts' ? 'active' : ''}" d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(-45 50 50)"/>
                </a>
                <a href="#shop/hoodies" aria-label="Hoodies petal">
                  <title>Hoodies</title>
                  <path class="clover-petal ${validCat === 'hoodies' ? 'active' : ''}" d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(45 50 50)"/>
                </a>
                <a href="#shop/jeans" aria-label="Jeans petal">
                  <title>Jeans</title>
                  <path class="clover-petal ${validCat === 'jeans' ? 'active' : ''}" d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(135 50 50)"/>
                </a>
                <a href="#shop/longsleeves" aria-label="Longsleeves petal">
                  <title>Longsleeves</title>
                  <path class="clover-petal ${validCat === 'longsleeves' ? 'active' : ''}" d="M50 47C35 28 18 14 33 8C42 4.5 49 12 50 22C51 12 58 4.5 67 8C82 14 65 28 50 47Z" transform="rotate(225 50 50)"/>
                </a>
                <path d="M50 52Q48 76 58 92" stroke="#172a1f" stroke-width="4" stroke-linecap="round" fill="none"/>
              </svg>

              <div class="filter-tabs" role="tablist" aria-label="Category filter">
                <a href="#shop" class="filter-tab ${validCat === 'all' ? 'active' : ''}">All (${LUCKY_PRODUCTS.length})</a>
                <a href="#shop/t-shirts" class="filter-tab ${validCat === 't-shirts' ? 'active' : ''}">T-Shirts</a>
                <a href="#shop/hoodies" class="filter-tab ${validCat === 'hoodies' ? 'active' : ''}">Hoodies</a>
                <a href="#shop/jeans" class="filter-tab ${validCat === 'jeans' ? 'active' : ''}">Jeans</a>
                <a href="#shop/longsleeves" class="filter-tab ${validCat === 'longsleeves' ? 'active' : ''}">Longsleeves</a>
              </div>
            </div>

            <div class="sort-control">
              <label for="shopSortSelect">Sort:</label>
              <select id="shopSortSelect">
                <option value="featured" ${shopSort === 'featured' ? 'selected' : ''}>Featured</option>
                <option value="price-asc" ${shopSort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
                <option value="price-desc" ${shopSort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
              </select>
            </div>
          </div>

          <div class="product-grid">
            ${items.map(renderProductCard).join('')}
          </div>
        </section>
      </div>
    `;
  }

  // 3. PRODUCT DETAIL PAGE (PDP)
  function renderProductView(productId) {
    const p = getProductById(productId);
    if (!p) {
      return `
        <div class="container section-pad" style="text-align:center;">
          <h1>Piece not found</h1>
          <p style="color:var(--ink-secondary); margin:12px 0 24px;">This one-of-a-kind piece may have moved to the archive.</p>
          <a href="#shop" class="btn btn-dark">Back to Shop</a>
        </div>`;
    }
    const colorIdx = cardColorSelection[p.id] || 0;
    const activeColor = p.colors[colorIdx] || p.colors[0];
    const isSaved = state.wishlist.includes(p.id);
    const related = LUCKY_PRODUCTS.filter((x) => x.id !== p.id).slice(0, 3);

    return `
      <div class="view-enter container">
        <nav class="breadcrumb" style="padding-top:26px;" aria-label="Breadcrumb">
          <a href="#home">Home</a><span>/</span>
          <a href="#shop">Shop</a><span>/</span>
          <a href="#shop/${p.category}">${escapeHtml(p.categoryLabel)}</a><span>/</span>
          <span>${escapeHtml(p.name)}</span>
        </nav>

        <section class="pdp-layout">
          <div class="pdp-gallery">
            <div class="pdp-main-img">
              <img id="pdpMainImage" src="${p.gallery[0]}" alt="${escapeHtml(p.name)}" style="filter:${activeColor.filter}" />
            </div>
            <div class="pdp-thumbs">
              ${p.gallery.map((src, i) => `
                <button type="button" class="pdp-thumb ${i === 0 ? 'active' : ''}" data-pdp-thumb="${src}" aria-label="View image ${i + 1}">
                  <img src="${src}" alt="${escapeHtml(p.name)} detail ${i + 1}" />
                </button>
              `).join('')}
            </div>
          </div>

          <div class="pdp-info">
            <div class="pdp-meta-line">
              <span class="badge-tag">${escapeHtml(p.tag)}</span>
              <span class="badge-tag">${escapeHtml(p.categoryLabel)}</span>
            </div>
            <h1 class="pdp-title">${escapeHtml(p.name)}</h1>
            <div class="pdp-price">${formatEUR(p.price)}</div>
            <p class="pdp-desc">${escapeHtml(p.description)}</p>

            <div class="pdp-option-block">
              <div class="pdp-option-head">
                <strong>Color: <span id="pdpColorName">${escapeHtml(activeColor.name)}</span></strong>
              </div>
              <div class="swatch-row">
                ${p.colors.map((c, i) => `
                  <button type="button"
                    class="swatch-dot ${i === colorIdx ? 'active' : ''}"
                    style="width:24px; height:24px; background:${c.hex}"
                    title="${escapeHtml(c.name)}"
                    data-pdp-color="${i}"
                    data-product-id="${p.id}"
                    aria-label="Color ${escapeHtml(c.name)}"></button>
                `).join('')}
              </div>
            </div>

            <div class="pdp-option-block">
              <div class="pdp-option-head">
                <strong>Size: <span id="pdpSelectedSize">M</span></strong>
                <button type="button" class="size-guide-trigger" id="openSizeGuideBtn">Size Guide</button>
              </div>
              <div class="size-grid">
                ${p.sizes.map((sz) => `
                  <button type="button" class="size-btn ${sz === 'M' ? 'active' : ''}" data-pdp-size="${sz}">${sz}</button>
                `).join('')}
              </div>
            </div>

            <div class="pdp-actions">
              <button type="button" class="btn btn-forest btn-full" id="pdpAddToBagBtn" data-product-id="${p.id}">
                ADD TO BAG &mdash; ${formatEUR(p.price)}
              </button>
              <button type="button" class="pdp-wish-btn ${isSaved ? 'saved' : ''}" data-toggle-wish="${p.id}" aria-label="Save to wishlist">
                <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" stroke-width="1.8" fill="${isSaved ? 'currentColor' : 'none'}">
                  <path d="M12 20.5s-7.5-4.8-9.2-9.2C1.6 8 3.6 4.8 7 4.8c2 0 3.5 1.1 5 2.9 1.5-1.8 3-2.9 5-2.9 3.4 0 5.4 3.2 4.2 6.5-1.7 4.4-9.2 9.2-9.2 9.2Z"/>
                </svg>
              </button>
            </div>

            <div class="pdp-reassurance">
              <span>${CLOVER_SOLID_SVG(11)} <strong>Free shipping</strong> on all orders over €100</span>
              <span>Handmade &amp; shipped from Italy in 2–4 business days</span>
              <span>14-day hassle-free returns on unworn pieces</span>
            </div>

            <div class="accordion-group">
              <div class="accordion-item">
                <button type="button" class="accordion-trigger" data-acc>
                  Materials &amp; Condition <span>&minus;</span>
                </button>
                <div class="accordion-panel">
                  <strong>Fabric:</strong> ${escapeHtml(p.fabric)}<br>
                  <strong>Origin:</strong> ${escapeHtml(p.origin)}<br>
                  <strong>Condition:</strong> ${escapeHtml(p.condition)}
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-trigger" data-acc>
                  Rework Process <span>+</span>
                </button>
                <div class="accordion-panel" hidden>
                  Every second-hand base garment is hand-selected for structure and character, thoroughly laundered and sanitized in Italy, re-proportioned when needed, and finished with our embroidered four-leaf clover mark.
                </div>
              </div>
              <div class="accordion-item">
                <button type="button" class="accordion-trigger" data-acc>
                  Shipping &amp; Returns <span>+</span>
                </button>
                <div class="accordion-panel" hidden>
                  Tracked shipping from Italy: free over €100 (€7.90 standard under €100). Returns accepted within 14 days of delivery in original condition.
                </div>
              </div>
            </div>
          </div>
        </section>

        <section style="padding: 20px 0 80px; border-top:1px solid var(--line);">
          <div class="section-header" style="margin-top:40px;">
            <h2 class="section-title" style="font-size:26px;">YOU MAY ALSO LIKE</h2>
            <a href="#shop" class="text-link">View all <span class="btn-arrow">&rarr;</span></a>
          </div>
          <div class="product-grid">
            ${related.map(renderProductCard).join('')}
          </div>
        </section>
      </div>
    `;
  }

  // 4. CUSTOMIZE STUDIO PAGE
  function renderCustomizeView(initialSide) {
    if (initialSide === 'back') customizerState.placement = 'back';

    const item = LUCKY_CUSTOM_ITEMS.find((i) => i.id === customizerState.itemId) || LUCKY_CUSTOM_ITEMS[0];
    const color = LUCKY_CUSTOM_COLORS.find((c) => c.id === customizerState.colorId) || LUCKY_CUSTOM_COLORS[0];
    const graphic = LUCKY_CUSTOM_GRAPHICS.find((g) => g.id === customizerState.graphicId) || LUCKY_CUSTOM_GRAPHICS[0];

    const inkColor = customizerState.inkMode === 'light'
      ? '#f3f1e9'
      : customizerState.inkMode === 'dark'
        ? '#172a1f'
        : color.defaultInk;

    const totalPrice = item.basePrice + (customizerState.placement === 'back' ? item.extraBack : 0);

    const isJeans = item.id === 'jeans';
    const overlayLeft = isJeans ? 40 : 50;
    const overlayWidth = Math.round((customizerState.scale / 100) * (isJeans ? 58 : 112));

    const overlayInner = customizerState.uploadedImage
      ? `<img src="${customizerState.uploadedImage}" alt="Uploaded custom artwork" />`
      : graphic.type !== 'none'
        ? graphic.html()
        : '';

    return `
      <div class="view-enter">
        <div class="page-banner">
          <div class="container">
            <nav class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Customize</span></nav>
            <h1>CUSTOMIZE YOUR PIECE</h1>
            <p>Start with a curated second-hand blank. Pick your tone, select a LUCKY graphic or upload your own artwork, and choose front or back placement.</p>
          </div>
        </div>

        <section class="container">
          <div class="customize-layout">
            <!-- Live Preview Canvas -->
            <div class="studio-preview-card">
              <div class="studio-preview-topbar">
                <span style="font-family:var(--font-display); font-size:11px; font-weight:800; letter-spacing:0.1em; text-transform:uppercase; color:var(--ink-secondary);">
                  Live Studio Preview
                </span>
                <div class="placement-toggle" role="group" aria-label="Graphic placement">
                  <button type="button" class="${customizerState.placement === 'front' ? 'active' : ''}" data-cz-placement="front">Front</button>
                  <button type="button" class="${customizerState.placement === 'back' ? 'active' : ''}" data-cz-placement="back">Back</button>
                </div>
              </div>

              <div class="garment-stage" id="garmentStage">
                ${renderGarmentSVG(item.id, color.hex, color.stroke, customizerState.placement)}
                <div class="garment-graphic-overlay" id="czGraphicOverlay" style="
                  left:${overlayLeft}%;
                  top:${customizerState.yPos}%;
                  width:${overlayWidth}px;
                  color:${inkColor};
                ">
                  ${overlayInner}
                  ${customizerState.caption ? `<div class="garment-custom-caption" style="color:${inkColor}">${escapeHtml(customizerState.caption)}</div>` : ''}
                </div>
              </div>

              <div class="studio-caption-bar">
                <span><strong>${escapeHtml(item.name)}</strong> &middot; ${escapeHtml(color.name)} &middot; ${customizerState.placement.toUpperCase()}</span>
                <span>Hand-printed &amp; embroidered in Italy</span>
              </div>
            </div>

            <!-- Studio Controls -->
            <div class="studio-controls">
              <div class="studio-step">
                <div class="studio-step-label">01. Select Clothing Item <span>${formatEUR(item.basePrice)}</span></div>
                <div class="item-picker-grid">
                  ${LUCKY_CUSTOM_ITEMS.map((it) => `
                    <button type="button" class="item-pick-btn ${it.id === customizerState.itemId ? 'active' : ''}" data-cz-item="${it.id}">
                      <span>${escapeHtml(it.name)}</span>
                      <small>${formatEUR(it.basePrice)}</small>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="studio-step">
                <div class="studio-step-label">02. Choose Garment Color <span>${escapeHtml(color.name)}</span></div>
                <div class="color-choice-grid">
                  ${LUCKY_CUSTOM_COLORS.map((c) => `
                    <button type="button" class="color-chip ${c.id === customizerState.colorId ? 'active' : ''}" data-cz-color="${c.id}">
                      <span class="chip-swatch" style="background:${c.hex}"></span>
                      ${escapeHtml(c.name)}
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="studio-step">
                <div class="studio-step-label">03. Graphic or Custom Upload <span>${customizerState.uploadedImage ? 'Custom Upload' : escapeHtml(graphic.name)}</span></div>
                <div class="graphics-grid">
                  ${LUCKY_CUSTOM_GRAPHICS.map((g) => `
                    <button type="button" class="graphic-card-btn ${!customizerState.uploadedImage && g.id === customizerState.graphicId ? 'active' : ''}" data-cz-graphic="${g.id}">
                      ${g.html()}
                      <span>${escapeHtml(g.name)}</span>
                    </button>
                  `).join('')}
                </div>

                <div class="upload-dropzone">
                  <p>${customizerState.uploadedImage ? 'Custom artwork loaded.' : 'Have your own graphic? Upload PNG, JPG, or SVG.'}</p>
                  <div style="display:flex; gap:8px;">
                    <label class="btn btn-outline btn-sm" style="cursor:pointer;">
                      Upload Artwork
                      <input type="file" id="czFileUpload" accept="image/*" hidden />
                    </label>
                    ${customizerState.uploadedImage ? `<button type="button" class="btn btn-outline btn-sm" id="czClearUpload">Remove</button>` : ''}
                  </div>
                </div>
              </div>

              <div class="studio-step">
                <div class="studio-step-label">04. Placement, Size &amp; Ink <span>${customizerState.placement.toUpperCase()}</span></div>
                <div style="display:flex; gap:8px; margin-bottom:12px;">
                  <button type="button" class="filter-tab ${customizerState.inkMode === 'auto' ? 'active' : ''}" data-cz-ink="auto">Auto Ink</button>
                  <button type="button" class="filter-tab ${customizerState.inkMode === 'dark' ? 'active' : ''}" data-cz-ink="dark">Forest Ink</button>
                  <button type="button" class="filter-tab ${customizerState.inkMode === 'light' ? 'active' : ''}" data-cz-ink="light">Ecru Ink</button>
                </div>
                <div class="slider-row">
                  <div class="slider-field">
                    <label><span>Graphic Scale</span><span id="czScaleVal">${customizerState.scale}%</span></label>
                    <input type="range" id="czScaleSlider" min="50" max="150" value="${customizerState.scale}" />
                  </div>
                  <div class="slider-field">
                    <label><span>Vertical Position</span><span id="czYVal">${customizerState.yPos}%</span></label>
                    <input type="range" id="czYSlider" min="28" max="72" value="${customizerState.yPos}" />
                  </div>
                </div>
                <div style="margin-top:14px;">
                  <label class="studio-step-label" style="margin-bottom:6px;" for="czCaptionInput">Optional Short Caption <span>Max 18 chars</span></label>
                  <input type="text" id="czCaptionInput" class="studio-text-input" maxlength="18" value="${escapeHtml(customizerState.caption)}" placeholder="e.g. MILANO 01 / YOUR INITIALS" />
                </div>
              </div>

              <div class="studio-step">
                <div class="studio-step-label">05. Select Size <span>${customizerState.size}</span></div>
                <div class="size-grid">
                  ${['XS', 'S', 'M', 'L', 'XL'].map((sz) => `
                    <button type="button" class="size-btn ${customizerState.size === sz ? 'active' : ''}" data-cz-size="${sz}">${sz}</button>
                  `).join('')}
                </div>
              </div>

              <div class="studio-summary-box">
                <div class="studio-summary-row">
                  <div>
                    <strong style="font-family:var(--font-display); font-size:13px; text-transform:uppercase;">Custom ${escapeHtml(item.name)}</strong>
                    <div style="font-size:12px; color:var(--ink-secondary);">
                      ${escapeHtml(color.name)} &middot; ${customizerState.placement === 'back' ? `Back graphic (+${formatEUR(item.extraBack)})` : 'Front graphic included'}
                    </div>
                  </div>
                  <div class="studio-summary-price">${formatEUR(totalPrice)}</div>
                </div>
                <div style="display:flex; flex-direction:column; gap:10px;">
                  <button type="button" class="btn btn-forest btn-full" id="czAddToBagBtn">
                    ADD CUSTOM PIECE TO BAG &mdash; ${formatEUR(totalPrice)}
                  </button>
                  <button type="button" class="btn btn-outline btn-full btn-sm" id="czSaveDesignBtn">
                    Save Design to Account
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // 5. LUCKY BOX CONFIGURATION PAGE
  function renderLuckyBoxView(piecesParam) {
    const pNum = [3, 6, 9].includes(Number(piecesParam)) ? Number(piecesParam) : boxConfigState.pieces;
    boxConfigState.pieces = pNum;
    const tier = LUCKY_BOX_TIERS[pNum];

    const vibes = [
      { id: 'earth-tones', name: 'Earth & Olive', desc: 'Muted greens, cream, stone & charcoal' },
      { id: 'minimal', name: 'Minimal Clean', desc: 'Subtle tonal clover, boxy staples' },
      { id: 'street-bold', name: 'Graphic Mix', desc: 'Vintage prints, bold washes & denim' },
      { id: 'surprise', name: 'Full Surprise', desc: 'Let the Italian atelier choose for you' }
    ];

    return `
      <div class="view-enter">
        <div class="page-banner">
          <div class="container">
            <nav class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Lucky Box</span><span>/</span><span>${pNum} Pieces</span></nav>
            <h1>${escapeHtml(tier.title)}</h1>
            <p>${escapeHtml(tier.tagline)}</p>
          </div>
        </div>

        <section class="container">
          <div class="box-config-layout">
            <div class="box-visual-panel">
              <img class="box-visual-img" src="assets/lucky-box.jpg" alt="LUCKY kraft mystery box featuring four-leaf clover logo" />
              <div class="box-included-list">
                <h3>What's inside your ${pNum}-piece Lucky Box</h3>
                <ul>
                  ${tier.includes.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}
                </ul>
              </div>
            </div>

            <div>
              <div class="studio-step-label">01. Select Box Size <span>${tier.savings}</span></div>
              <div class="box-tier-cards">
                ${[3, 6, 9].map((n) => `
                  <a href="#lucky-box/${n}" class="box-tier-card ${n === pNum ? 'active' : ''}">
                    <strong>${n} PIECES</strong>
                    <span class="tier-price">${formatEUR(LUCKY_BOX_TIERS[n].price)}</span>
                    <span class="tier-save">Est. value ${formatEUR(LUCKY_BOX_TIERS[n].value)}</span>
                  </a>
                `).join('')}
              </div>

              <div class="pdp-option-block">
                <div class="pdp-option-head"><strong>02. Your Usual Fit / Size: <span>${boxConfigState.size}</span></strong></div>
                <div class="size-grid">
                  ${['XS', 'S', 'M', 'L', 'XL'].map((sz) => `
                    <button type="button" class="size-btn ${boxConfigState.size === sz ? 'active' : ''}" data-box-size="${sz}">${sz}</button>
                  `).join('')}
                </div>
              </div>

              <div class="pdp-option-block">
                <div class="pdp-option-head"><strong>03. Choose Your Vibe</strong></div>
                <div class="vibe-grid">
                  ${vibes.map((v) => `
                    <button type="button" class="vibe-btn ${boxConfigState.vibe === v.id ? 'active' : ''}" data-box-vibe="${v.id}">
                      <strong>${escapeHtml(v.name)}</strong>
                      <span>${escapeHtml(v.desc)}</span>
                    </button>
                  `).join('')}
                </div>
              </div>

              <div class="pdp-option-block">
                <div class="pdp-option-head"><strong>04. Note for the Stylist (Optional)</strong></div>
                <textarea class="studio-text-input" id="boxNoteInput" rows="3" placeholder="Tell us colors to love, fits you prefer, or pieces to avoid...">${escapeHtml(boxConfigState.note)}</textarea>
              </div>

              <div class="studio-summary-box">
                <div class="studio-summary-row">
                  <div>
                    <strong style="font-family:var(--font-display); font-size:14px;">${escapeHtml(tier.title)}</strong>
                    <div style="font-size:12px; color:var(--ink-secondary);">Size ${boxConfigState.size} &middot; ${tier.savings} vs. individual drops</div>
                  </div>
                  <div class="studio-summary-price">${formatEUR(tier.price)}</div>
                </div>
                <button type="button" class="btn btn-forest btn-full" id="addBoxToBagBtn">
                  ADD LUCKY BOX TO BAG &mdash; ${formatEUR(tier.price)}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // 6. LUCKY DAY VIEW
  function renderLuckyDayView() {
    const revealed = state.luckyDayRevealed;
    return `
      <div class="view-enter">
        <section class="lucky-day-hero">
          <img src="assets/lucky-day-clover.jpg" alt="Four-leaf clover macro banner" />
          <div class="lucky-day-hero-inner">
            <div>
              <span class="eyebrow" style="color:var(--olive-soft);">Monthly Secret Event</span>
              <h1>LUCKY DAY</h1>
              <p>One random day every month, the entire reworked archive unlocks discounts from 20% to 60%. No calendar announcement — only those on the list get the morning signal.</p>
              <form class="newsletter-form" id="luckyDayAlertForm" style="max-width:420px; border-color:var(--olive-soft);">
                <input type="email" id="luckyDayAlertEmail" value="${escapeHtml(state.luckyDayAlertEmail)}" placeholder="Enter email for Lucky Day alerts" required />
                <button type="submit" style="width:auto; padding:0 18px; font-family:var(--font-display); font-size:11px; font-weight:800; letter-spacing:0.08em;">NOTIFY ME</button>
              </form>
              <p id="luckyDayAlertMsg" style="font-size:12px; margin-top:8px; min-height:18px;"></p>
            </div>

            <div class="lucky-reveal-card">
              <div style="color:var(--olive-soft); margin-bottom:10px;">${CLOVER_SOLID_SVG(36)}</div>
              <h2>Test Your Luck Today</h2>
              <p style="font-size:13.5px; color:rgba(255,255,255,0.82); margin:0 auto;">
                Scratch your daily clover draw to preview a valid promo code you can apply inside your shopping bag right now.
              </p>
              <div class="lucky-reveal-result" id="luckyRevealResult">
                ${revealed
                  ? `
                    <span style="font-size:12px; text-transform:uppercase; letter-spacing:0.12em; color:var(--olive-soft);">You unlocked ${revealed.pct}% off</span>
                    <span class="promo-code-pill">${revealed.code}</span>
                  `
                  : `<span style="font-size:13px; color:rgba(255,255,255,0.72);">Ready when you are &mdash; click below.</span>`
                }
              </div>
              <button type="button" class="btn btn-olive btn-full" id="drawLuckBtn">
                ${revealed ? 'APPLY CODE TO BAG' : 'FEELING LUCKY? REVEAL CODE'}
              </button>
            </div>
          </div>
        </section>

        <section class="container">
          <div class="info-grid-3">
            <div class="info-card">
              <div class="info-card-num">01</div>
              <h3>Unannounced Date</h3>
              <p>Each month, one day is drawn at random. Discounts drop simultaneously across T-Shirts, Hoodies, Jeans, and Lucky Boxes.</p>
            </div>
            <div class="info-card">
              <div class="info-card-num">02</div>
              <h3>20% to 60% Off</h3>
              <p>Every order receives at least 20% off, while select 1-of-1 archive pieces reach up to 60% off until sold out.</p>
            </div>
            <div class="info-card">
              <div class="info-card-num">03</div>
              <h3>24 Hours Only</h3>
              <p>Once midnight CET passes, LUCKY DAY closes until next month’s random draw. Join the list so you never miss it.</p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // 7. STORY VIEW
  function renderStoryView() {
    return `
      <div class="view-enter">
        <div class="page-banner">
          <div class="container">
            <nav class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Our Story</span></nav>
            <h1>HANDMADE IN ITALY.</h1>
            <p>LUCKY isn't just a name. It's a way to wear your luck — transforming forgotten second-hand clothes into permanent wardrobe pieces.</p>
          </div>
        </div>

        <section class="container">
          <div class="split-editorial">
            <div>
              <span class="eyebrow">The Philosophy</span>
              <h2>Second Hand.<br>New Luck.</h2>
              <p>LUCKY was born in Italy with a simple conviction: great garments already exist. Instead of producing disposable fast fashion, we spend every week sourcing heavyweight vintage cotton tees, sun-faded fleece hoodies, and rigid denim archives.</p>
              <p>Each piece is cleaned, re-cut for a confident modern silhouette, repaired with care, and signed with our four-leaf clover — turning pre-loved clothing into something rare, personal, and built to outlast trends.</p>
              <a href="#shop" class="btn btn-dark" style="margin-top:8px;">EXPLORE THE ARCHIVE <span class="btn-arrow">&rarr;</span></a>
            </div>
            <img src="assets/atelier-story.jpg" alt="Inside the LUCKY Italian atelier" />
          </div>

          <div class="split-editorial" style="border-top:1px solid var(--line);">
            <img src="assets/story-macro.jpg" alt="Close up of LUCKY embroidered four-leaf clover" />
            <div>
              <span class="eyebrow">The Emblem</span>
              <h2>Two L's. One Clover.</h2>
              <p>Our double-L script mark celebrates layering old and new together — the original life of the garment meeting its reworked future. The four-leaf clover represents our four core silhouettes: T-Shirts, Hoodies, Jeans, and Longsleeves.</p>
              <p><em>“Feeling lucky isn't just being optimistic. It's a way to open your mind to a new way of living.”</em></p>
            </div>
          </div>
        </section>
      </div>
    `;
  }

  // 8. ACCOUNT VIEW
  function renderAccountView() {
    if (!state.user) {
      return `
        <div class="view-enter container" style="padding:56px var(--gutter) 96px;">
          <div style="max-width:480px; margin:0 auto;">
            <span class="eyebrow">LUCKY Account</span>
            <h1 style="font-size:34px; font-weight:900; text-transform:uppercase; margin-bottom:10px;">SIGN IN OR JOIN</h1>
            <p style="color:var(--ink-secondary); margin:0 0 26px;">Track reworked orders, manage saved custom pieces, and receive early Lucky Day access.</p>
            <div class="form-box">
              <form id="loginForm">
                <div class="field-group">
                  <label for="accName">Full Name</label>
                  <input type="text" id="accName" placeholder="Marco Rossi" required />
                </div>
                <div class="field-group">
                  <label for="accEmail">Email Address</label>
                  <input type="email" id="accEmail" placeholder="you@example.com" required />
                </div>
                <div class="field-group">
                  <label for="accPass">Password</label>
                  <input type="password" id="accPass" placeholder="••••••••" required minlength="4" />
                </div>
                <button type="submit" class="btn btn-forest btn-full">ENTER MY ACCOUNT</button>
              </form>
              <p style="font-size:12px; color:var(--ink-muted); margin:14px 0 0;">Demo client-side sign-in — stored locally in your browser.</p>
            </div>
          </div>
        </div>
      `;
    }

    let panelHtml = '';
    if (accountTab === 'profile') {
      panelHtml = `
        <h2 style="font-size:24px; text-transform:uppercase; margin-bottom:16px;">Welcome, ${escapeHtml(state.user.name)}</h2>
        <div class="info-card" style="max-width:520px;">
          <p style="margin-bottom:8px;"><strong>Name:</strong> ${escapeHtml(state.user.name)}</p>
          <p style="margin-bottom:8px;"><strong>Email:</strong> ${escapeHtml(state.user.email)}</p>
          <p style="margin-bottom:8px;"><strong>Member status:</strong> Lucky List Insider</p>
          <p><strong>Orders placed:</strong> ${state.orders.length}</p>
        </div>
      `;
    } else if (accountTab === 'orders') {
      panelHtml = `
        <h2 style="font-size:24px; text-transform:uppercase; margin-bottom:16px;">Order History</h2>
        ${state.orders.length === 0
          ? `<p style="color:var(--ink-secondary);">No orders yet. <a href="#shop" class="text-link">Start exploring &rarr;</a></p>`
          : state.orders.map((ord) => `
            <div class="order-card">
              <div class="order-card-head">
                <span>ORDER #${escapeHtml(ord.id)}</span>
                <span>${escapeHtml(ord.date)} &middot; ${formatEUR(ord.total)}</span>
              </div>
              <p style="margin:0; font-size:13px; color:var(--ink-secondary);">
                ${ord.items.map((it) => `${it.qty}× ${escapeHtml(it.name)} (${escapeHtml(it.size)})`).join(' · ')}
              </p>
            </div>
          `).join('')}
      `;
    } else if (accountTab === 'wishlist') {
      const savedProducts = LUCKY_PRODUCTS.filter((p) => state.wishlist.includes(p.id));
      panelHtml = `
        <h2 style="font-size:24px; text-transform:uppercase; margin-bottom:16px;">Saved Pieces (${savedProducts.length})</h2>
        ${savedProducts.length === 0
          ? `<p style="color:var(--ink-secondary);">No saved pieces yet. Tap the heart icon on any garment.</p>`
          : `<div class="product-grid" style="grid-template-columns:repeat(2,1fr);">${savedProducts.map(renderProductCard).join('')}</div>`}
      `;
    } else if (accountTab === 'designs') {
      panelHtml = `
        <h2 style="font-size:24px; text-transform:uppercase; margin-bottom:16px;">Saved Custom Designs (${state.savedDesigns.length})</h2>
        ${state.savedDesigns.length === 0
          ? `<p style="color:var(--ink-secondary);">You haven't saved any custom pieces yet. <a href="#customize" class="text-link">Open Customizer &rarr;</a></p>`
          : state.savedDesigns.map((d) => `
            <div class="order-card" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
              <div>
                <strong style="font-family:var(--font-display); text-transform:uppercase; font-size:13px;">${escapeHtml(d.name)}</strong>
                <div style="font-size:12px; color:var(--ink-secondary);">${escapeHtml(d.colorName)} &middot; ${escapeHtml(d.placement.toUpperCase())} &middot; Size ${escapeHtml(d.size)} &middot; ${formatEUR(d.price)}</div>
              </div>
              <button type="button" class="btn btn-dark btn-sm" data-add-saved-design="${d.id}">Add to Bag</button>
            </div>
          `).join('')}
      `;
    }

    return `
      <div class="view-enter container">
        <div style="padding-top:40px; border-bottom:1px solid var(--line); padding-bottom:20px; display:flex; justify-content:space-between; align-items:end; flex-wrap:wrap; gap:12px;">
          <div>
            <span class="eyebrow">Member Area</span>
            <h1 style="font-size:36px; font-weight:900; text-transform:uppercase;">MY ACCOUNT</h1>
          </div>
          <button type="button" class="btn btn-outline btn-sm" id="logoutBtn">Sign Out</button>
        </div>

        <div class="account-layout">
          <nav class="account-nav" aria-label="Account sections">
            <button type="button" class="${accountTab === 'profile' ? 'active' : ''}" data-acc-tab="profile">Profile</button>
            <button type="button" class="${accountTab === 'orders' ? 'active' : ''}" data-acc-tab="orders">Orders (${state.orders.length})</button>
            <button type="button" class="${accountTab === 'wishlist' ? 'active' : ''}" data-acc-tab="wishlist">Wishlist (${state.wishlist.length})</button>
            <button type="button" class="${accountTab === 'designs' ? 'active' : ''}" data-acc-tab="designs">Custom Designs (${state.savedDesigns.length})</button>
          </nav>
          <div>${panelHtml}</div>
        </div>
      </div>
    `;
  }

  // 9. HELP PAGES (Shipping / Returns / Contact)
  function renderHelpView(section = 'shipping') {
    const valid = ['shipping', 'returns', 'contact'].includes(section) ? section : 'shipping';
    let content = '';
    if (valid === 'shipping') {
      content = `
        <h2 style="font-size:28px; text-transform:uppercase; margin-bottom:14px;">Shipping Information</h2>
        <p style="color:var(--ink-secondary); line-height:1.7;">Every LUCKY order is packed by hand in Italy using plastic-free recycled kraft boxes stamped with our four-leaf clover.</p>
        <table class="size-table" style="margin:24px 0;">
          <thead><tr><th>Region</th><th>Delivery Time</th><th>Standard</th><th>Over €100</th></tr></thead>
          <tbody>
            <tr><td>Italy</td><td>1–3 business days</td><td>€5.90</td><td><strong>FREE</strong></td></tr>
            <tr><td>European Union</td><td>3–5 business days</td><td>€7.90</td><td><strong>FREE</strong></td></tr>
            <tr><td>International</td><td>5–9 business days</td><td>€16.00</td><td>€7.90</td></tr>
          </tbody>
        </table>
      `;
    } else if (valid === 'returns') {
      content = `
        <h2 style="font-size:28px; text-transform:uppercase; margin-bottom:14px;">Returns &amp; Exchanges</h2>
        <p style="color:var(--ink-secondary); line-height:1.7; max-width:620px;">Because our garments are reworked one-of-a-kind pieces, we want you to love the fit. Unworn standard collection pieces can be returned within <strong>14 days</strong> of delivery for a full refund or store credit.</p>
        <p style="color:var(--ink-secondary); line-height:1.7; max-width:620px;"><strong>Custom-made items:</strong> Personalized garments created in the Customize studio are crafted exclusively for you and are final sale unless damaged on arrival.</p>
      `;
    } else {
      content = `
        <h2 style="font-size:28px; text-transform:uppercase; margin-bottom:14px;">Contact Us</h2>
        <p style="color:var(--ink-secondary); line-height:1.7; margin-bottom:20px;">Questions about sizing, a custom request, or your Lucky Box? Reach our Italian studio directly.</p>
        <div class="info-card" style="max-width:480px; margin-bottom:26px;">
          <p style="margin-bottom:6px;"><strong>Phone / WhatsApp:</strong> +39 111 111 1111</p>
          <p style="margin-bottom:6px;"><strong>Email:</strong> mail@gmail.com</p>
          <p><strong>Atelier Hours:</strong> Mon–Fri, 09:30–18:30 CET</p>
        </div>
        <div class="form-box">
          <form id="contactForm">
            <div class="field-group"><label for="ctName">Name</label><input id="ctName" required /></div>
            <div class="field-group"><label for="ctEmail">Email</label><input id="ctEmail" type="email" required /></div>
            <div class="field-group"><label for="ctMsg">Message</label><textarea id="ctMsg" rows="4" required placeholder="How can we help?"></textarea></div>
            <button type="submit" class="btn btn-forest btn-full">SEND MESSAGE</button>
          </form>
        </div>
      `;
    }

    return `
      <div class="view-enter container">
        <div style="padding-top:40px; border-bottom:1px solid var(--line); padding-bottom:20px;">
          <span class="eyebrow">Customer Care</span>
          <h1 style="font-size:38px; font-weight:900; text-transform:uppercase;">HELP</h1>
        </div>
        <div class="help-layout">
          <nav class="account-nav" aria-label="Help navigation">
            <a href="#help/shipping" style="padding:14px 12px; border-bottom:1px solid var(--line); font-family:var(--font-display); font-size:12px; font-weight:700; text-transform:uppercase; ${valid === 'shipping' ? 'background:var(--surface); color:var(--forest);' : ''}">Shipping</a>
            <a href="#help/returns" style="padding:14px 12px; border-bottom:1px solid var(--line); font-family:var(--font-display); font-size:12px; font-weight:700; text-transform:uppercase; ${valid === 'returns' ? 'background:var(--surface); color:var(--forest);' : ''}">Returns</a>
            <a href="#help/contact" style="padding:14px 12px; border-bottom:1px solid var(--line); font-family:var(--font-display); font-size:12px; font-weight:700; text-transform:uppercase; ${valid === 'contact' ? 'background:var(--surface); color:var(--forest);' : ''}">Contact</a>
          </nav>
          <div>${content}</div>
        </div>
      </div>
    `;
  }

  // ---------- CART DRAWER ----------
  function addToCart(entry) {
    const existing = state.cart.find((c) =>
      c.key === entry.key
    );
    if (existing) {
      existing.qty += entry.qty || 1;
    } else {
      state.cart.push({ ...entry, qty: entry.qty || 1 });
    }
    saveState();
    updateCartBadge();
    renderCartDrawer();
    openCart();
    showToast(`Added ${entry.name} to bag`);
  }

  function renderCartDrawer() {
    const count = state.cart.reduce((s, it) => s + it.qty, 0);
    const subtotal = state.cart.reduce((s, it) => s + it.price * it.qty, 0);
    const promo = state.promoCode ? LUCKY_PROMO_CODES[state.promoCode] : null;
    const discount = promo ? subtotal * (promo.pct / 100) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = subtotal === 0 ? 0 : (afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 7.90);
    const total = afterDiscount + shipping;

    $('#cartCountLabel').textContent = `${count} ${count === 1 ? 'item' : 'items'}`;
    const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);
    const progressPct = Math.min(100, (afterDiscount / FREE_SHIPPING_THRESHOLD) * 100);
    $('#shippingProgressBar').style.width = `${progressPct}%`;
    $('#shippingProgressText').innerHTML = remaining === 0 && subtotal > 0
      ? `<strong>Free shipping unlocked!</strong> Ships from Italy.`
      : `Add <strong>${formatEUR(remaining)}</strong> more for free shipping`;

    const itemsEl = $('#cartItems');
    if (state.cart.length === 0) {
      itemsEl.innerHTML = `
        <div class="cart-empty">
          <div style="color:var(--olive);">${CLOVER_OUTLINE_SVG(44)}</div>
          <p style="margin:0;">Your shopping bag is currently empty.</p>
          <a href="#shop" class="btn btn-dark btn-sm" id="cartContinueShop">Discover the collection</a>
        </div>`;
      $('#cartDrawerFoot').innerHTML = '';
      const contBtn = $('#cartContinueShop');
      if (contBtn) contBtn.addEventListener('click', closeCart);
      return;
    }

    itemsEl.innerHTML = state.cart.map((it, idx) => `
      <div class="cart-item">
        ${it.image
          ? `<img class="cart-item-img" src="${it.image}" alt="${escapeHtml(it.name)}" style="filter:${it.filter || 'none'}" />`
          : `<div class="cart-item-custom-thumb">${escapeHtml(it.colorName || 'Custom')}<br>${escapeHtml(it.placement || '')}</div>`
        }
        <div>
          <div class="cart-item-top">
            <span class="cart-item-title">${escapeHtml(it.name)}</span>
            <button type="button" class="cart-item-remove" data-cart-remove="${idx}">Remove</button>
          </div>
          <div class="cart-item-meta">${escapeHtml(it.meta || '')}</div>
          <div class="cart-item-bottom">
            <div class="qty-control">
              <button type="button" data-cart-qty="${idx}" data-delta="-1" aria-label="Decrease quantity">&minus;</button>
              <span>${it.qty}</span>
              <button type="button" data-cart-qty="${idx}" data-delta="1" aria-label="Increase quantity">+</button>
            </div>
            <strong>${formatEUR(it.price * it.qty)}</strong>
          </div>
        </div>
      </div>
    `).join('');

    $('#cartDrawerFoot').innerHTML = `
      <form class="promo-input-row" id="promoForm">
        <input type="text" id="promoInput" placeholder="Promo code (e.g. LUCKY20)" value="${escapeHtml(state.promoCode || '')}" />
        <button type="submit" class="btn btn-outline btn-sm">Apply</button>
      </form>
      <div class="cart-totals-row"><span>Subtotal</span><span>${formatEUR(subtotal)}</span></div>
      ${promo ? `<div class="cart-totals-row" style="color:var(--forest);"><span>${escapeHtml(promo.label)} (${state.promoCode})</span><span>&minus;${formatEUR(discount)}</span></div>` : ''}
      <div class="cart-totals-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : formatEUR(shipping)}</span></div>
      <div class="cart-totals-row total"><span>Total</span><span>${formatEUR(total)}</span></div>
      <button type="button" class="btn btn-forest btn-full" id="openCheckoutBtn">PROCEED TO CHECKOUT</button>
    `;
  }

  function openCart() {
    renderCartDrawer();
    $('#cartBackdrop').hidden = false;
    $('#cartDrawer').hidden = false;
    document.body.classList.add('no-scroll');
  }
  function closeCart() {
    $('#cartBackdrop').hidden = true;
    $('#cartDrawer').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  // ---------- SEARCH OVERLAY ----------
  function renderSearchResults(query = '') {
    const q = query.trim().toLowerCase();
    const boxEntries = Object.values(LUCKY_BOX_TIERS).map((b) => ({
      title: b.title,
      subtitle: `Mystery Box · ${formatEUR(b.price)}`,
      image: 'assets/lucky-box.jpg',
      href: `#lucky-box/${b.pieces}`,
      search: `${b.title} mystery box ${b.pieces} pieces`
    }));

    const prodEntries = LUCKY_PRODUCTS.map((p) => ({
      title: p.name,
      subtitle: `${p.categoryLabel} · ${formatEUR(p.price)}`,
      image: p.image,
      href: `#product/${p.id}`,
      search: `${p.name} ${p.categoryLabel} ${p.shortDesc} ${p.colors.map((c) => c.name).join(' ')}`
    }));

    const all = [...prodEntries, ...boxEntries];
    const matches = q ? all.filter((x) => x.search.toLowerCase().includes(q)) : all.slice(0, 6);

    const container = $('#searchResults');
    if (matches.length === 0) {
      container.innerHTML = `<p style="color:var(--ink-secondary); font-size:14px;">No results found for “${escapeHtml(query)}”.</p>`;
      return;
    }
    container.innerHTML = `
      <div class="search-results-grid">
        ${matches.map((m) => `
          <a href="${m.href}" class="search-result-card" data-close-search>
            <img src="${m.image}" alt="${escapeHtml(m.title)}" />
            <div>
              <strong>${escapeHtml(m.title)}</strong>
              <span>${escapeHtml(m.subtitle)}</span>
            </div>
          </a>
        `).join('')}
      </div>
    `;
  }

  function openSearch() {
    $('#searchBackdrop').hidden = false;
    $('#searchOverlay').hidden = false;
    document.body.classList.add('no-scroll');
    renderSearchResults($('#searchInput').value);
    setTimeout(() => $('#searchInput').focus(), 40);
  }
  function closeSearch() {
    $('#searchBackdrop').hidden = true;
    $('#searchOverlay').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  // ---------- GLOBAL MODAL ----------
  function openModal(title, html) {
    $('#globalModalTitle').textContent = title;
    $('#globalModalBody').innerHTML = html;
    $('#globalModalBackdrop').hidden = false;
    $('#globalModal').hidden = false;
    document.body.classList.add('no-scroll');
  }
  function closeModal() {
    $('#globalModalBackdrop').hidden = true;
    $('#globalModal').hidden = true;
    document.body.classList.remove('no-scroll');
  }

  function openSizeGuide() {
    openModal('Size Guide (Unisex Boxy Fit)', `
      <p style="font-size:13px; color:var(--ink-secondary); margin-top:0;">Measurements are taken flat in centimeters. Because each vintage base is unique, allow ±1.5 cm tolerance.</p>
      <table class="size-table">
        <thead><tr><th>Size</th><th>Chest</th><th>Length</th><th>Jeans Waist</th></tr></thead>
        <tbody>
          <tr><td>XS</td><td>53 cm</td><td>64 cm</td><td>72–75 cm (28–29")</td></tr>
          <tr><td>S</td><td>56 cm</td><td>67 cm</td><td>76–79 cm (30–31")</td></tr>
          <tr><td>M</td><td>59 cm</td><td>70 cm</td><td>80–84 cm (32–33")</td></tr>
          <tr><td>L</td><td>62 cm</td><td>73 cm</td><td>85–89 cm (34–35")</td></tr>
          <tr><td>XL</td><td>66 cm</td><td>75 cm</td><td>90–95 cm (36–37")</td></tr>
        </tbody>
      </table>
    `);
  }

  function openCheckoutModal() {
    const subtotal = state.cart.reduce((s, it) => s + it.price * it.qty, 0);
    const promo = state.promoCode ? LUCKY_PROMO_CODES[state.promoCode] : null;
    const discount = promo ? subtotal * (promo.pct / 100) : 0;
    const afterDiscount = Math.max(0, subtotal - discount);
    const shipping = afterDiscount >= FREE_SHIPPING_THRESHOLD ? 0 : 7.90;
    const total = afterDiscount + shipping;

    closeCart();
    openModal('Complete Your Order', `
      <form id="checkoutForm">
        <div class="field-group"><label>Full Name</label><input id="ckName" required value="${escapeHtml(state.user?.name || '')}" placeholder="Giulia Conti" /></div>
        <div class="field-group"><label>Email</label><input id="ckEmail" type="email" required value="${escapeHtml(state.user?.email || '')}" placeholder="giulia@example.com" /></div>
        <div class="field-group"><label>Shipping Address</label><input id="ckAddress" required placeholder="Via Roma 24, 20121 Milano MI, Italy" /></div>
        <div style="padding:14px; background:var(--surface); border:1px solid var(--line); margin:18px 0;">
          <div class="cart-totals-row"><span>Items (${state.cart.reduce((s, i) => s + i.qty, 0)})</span><span>${formatEUR(subtotal)}</span></div>
          ${promo ? `<div class="cart-totals-row" style="color:var(--forest);"><span>Promo (${state.promoCode})</span><span>&minus;${formatEUR(discount)}</span></div>` : ''}
          <div class="cart-totals-row"><span>Shipping</span><span>${shipping === 0 ? 'FREE' : formatEUR(shipping)}</span></div>
          <div class="cart-totals-row total" style="margin-bottom:0;"><span>Total</span><span>${formatEUR(total)}</span></div>
        </div>
        <button type="submit" class="btn btn-forest btn-full">PLACE DEMO ORDER &mdash; ${formatEUR(total)}</button>
        <p style="font-size:11.5px; color:var(--ink-muted); margin:10px 0 0; text-align:center;">Demo storefront checkout — no real payment is processed.</p>
      </form>
    `);

    $('#checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const orderId = 'LK' + Math.floor(100000 + Math.random() * 899999);
      const order = {
        id: orderId,
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        total,
        items: [...state.cart]
      };
      state.orders.unshift(order);
      state.cart = [];
      state.promoCode = null;
      saveState();
      updateCartBadge();
      openModal('Order Confirmed', `
        <div style="text-align:center; padding:12px 0;">
          <div style="color:var(--forest); margin-bottom:12px;">${CLOVER_SOLID_SVG(48)}</div>
          <h3 style="font-size:24px; font-weight:900; text-transform:uppercase; margin-bottom:8px;">THANK YOU!</h3>
          <p style="color:var(--ink-secondary); margin:0 0 18px;">Your order <strong>#${orderId}</strong> has been recorded. Each piece will be carefully prepared in our Italian atelier.</p>
          <a href="#account" class="btn btn-forest" id="viewOrderAccBtn">View in Account</a>
        </div>
      `);
      $('#viewOrderAccBtn').addEventListener('click', () => {
        accountTab = 'orders';
        closeModal();
      });
    });
  }

  // ---------- ROUTER ----------
  function parseRoute() {
    const raw = (window.location.hash || '#home').replace(/^#/, '');
    const parts = raw.split('/').filter(Boolean);
    return { name: parts[0] || 'home', param: parts[1] || '' };
  }

  function updateNavHighlight(route) {
    $$('.primary-nav a').forEach((a) => {
      const target = a.dataset.nav;
      const isMatch =
        (route.name === 'shop' && !route.param && target === 'shop') ||
        (route.name === 'shop' && route.param === target) ||
        (route.name === 'customize' && target === 'customize');
      a.classList.toggle('active', isMatch);
    });
  }

  function renderApp(scrollToTop = true) {
    const route = parseRoute();
    const app = $('#app');

    switch (route.name) {
      case 'shop':
        app.innerHTML = renderShopView(route.param || 'all');
        break;
      case 'product':
        app.innerHTML = renderProductView(route.param);
        break;
      case 'customize':
        app.innerHTML = renderCustomizeView(route.param);
        break;
      case 'lucky-box':
        app.innerHTML = renderLuckyBoxView(route.param);
        break;
      case 'lucky-day':
        app.innerHTML = renderLuckyDayView();
        break;
      case 'story':
        app.innerHTML = renderStoryView();
        break;
      case 'account':
        app.innerHTML = renderAccountView();
        break;
      case 'help':
        app.innerHTML = renderHelpView(route.param || 'shipping');
        break;
      default:
        app.innerHTML = renderHomeView();
        break;
    }

    updateNavHighlight(route);
    bindViewEvents();
    if (scrollToTop) window.scrollTo({ top: 0, behavior: 'instant' });
  }

  // ---------- VIEW-SPECIFIC EVENT BINDING ----------
  function bindViewEvents() {
    // Shop sort
    const sortSel = $('#shopSortSelect');
    if (sortSel) {
      sortSel.addEventListener('change', () => {
        shopSort = sortSel.value;
        renderApp(false);
      });
    }

    // Swatch clicks on cards
    $$('[data-card-swatch]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const pid = btn.dataset.cardSwatch;
        const idx = Number(btn.dataset.swatchIdx);
        cardColorSelection[pid] = idx;
        const card = $(`[data-product-card="${pid}"]`);
        const p = getProductById(pid);
        if (card && p) {
          const img = card.querySelector('.product-card-media img');
          if (img) img.style.filter = p.colors[idx].filter;
          $$('.swatch-dot', card).forEach((d, i) => d.classList.toggle('active', i === idx));
        }
      });
    });

    // Quick add on product cards
    $$('[data-quick-add]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = getProductById(btn.dataset.quickAdd);
        if (!p) return;
        const colorIdx = cardColorSelection[p.id] || 0;
        const c = p.colors[colorIdx] || p.colors[0];
        addToCart({
          key: `${p.id}|${c.name}|M`,
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image,
          filter: c.filter,
          size: 'M',
          meta: `${c.name} · Size M`
        });
      });
    });

    // Wishlist toggle
    $$('[data-toggle-wish]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.toggleWish;
        const idx = state.wishlist.indexOf(pid);
        if (idx >= 0) {
          state.wishlist.splice(idx, 1);
          showToast('Removed from wishlist');
        } else {
          state.wishlist.push(pid);
          showToast('Saved to wishlist');
        }
        saveState();
        renderApp(false);
      });
    });

    // PDP events
    $$('[data-pdp-thumb]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const src = btn.dataset.pdpThumb;
        $('#pdpMainImage').src = src;
        $$('[data-pdp-thumb]').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });

    $$('[data-pdp-color]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.dataset.productId;
        const idx = Number(btn.dataset.pdpColor);
        const p = getProductById(pid);
        if (!p) return;
        cardColorSelection[pid] = idx;
        $('#pdpColorName').textContent = p.colors[idx].name;
        $('#pdpMainImage').style.filter = p.colors[idx].filter;
        $$('[data-pdp-color]').forEach((b, i) => b.classList.toggle('active', i === idx));
      });
    });

    $$('[data-pdp-size]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $$('[data-pdp-size]').forEach((b) => b.classList.toggle('active', b === btn));
        $('#pdpSelectedSize').textContent = btn.dataset.pdpSize;
      });
    });

    const sizeGuideBtn = $('#openSizeGuideBtn');
    if (sizeGuideBtn) sizeGuideBtn.addEventListener('click', openSizeGuide);

    const pdpAddBtn = $('#pdpAddToBagBtn');
    if (pdpAddBtn) {
      pdpAddBtn.addEventListener('click', () => {
        const p = getProductById(pdpAddBtn.dataset.productId);
        if (!p) return;
        const colorIdx = cardColorSelection[p.id] || 0;
        const c = p.colors[colorIdx] || p.colors[0];
        const sz = $('#pdpSelectedSize').textContent || 'M';
        addToCart({
          key: `${p.id}|${c.name}|${sz}`,
          id: p.id,
          name: p.name,
          price: p.price,
          image: p.image,
          filter: c.filter,
          size: sz,
          meta: `${c.name} · Size ${sz}`
        });
      });
    }

    // Accordions
    $$('[data-acc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const panel = btn.nextElementSibling;
        const isOpen = !panel.hidden;
        panel.hidden = isOpen;
        btn.querySelector('span').innerHTML = isOpen ? '+' : '&minus;';
      });
    });

    // Customize Studio events
    $$('[data-cz-item]').forEach((b) => b.addEventListener('click', () => {
      customizerState.itemId = b.dataset.czItem;
      renderApp(false);
    }));
    $$('[data-cz-color]').forEach((b) => b.addEventListener('click', () => {
      customizerState.colorId = b.dataset.czColor;
      renderApp(false);
    }));
    $$('[data-cz-placement]').forEach((b) => b.addEventListener('click', () => {
      customizerState.placement = b.dataset.czPlacement;
      renderApp(false);
    }));
    $$('[data-cz-graphic]').forEach((b) => b.addEventListener('click', () => {
      customizerState.uploadedImage = null;
      customizerState.graphicId = b.dataset.czGraphic;
      renderApp(false);
    }));
    $$('[data-cz-ink]').forEach((b) => b.addEventListener('click', () => {
      customizerState.inkMode = b.dataset.czInk;
      renderApp(false);
    }));
    $$('[data-cz-size]').forEach((b) => b.addEventListener('click', () => {
      customizerState.size = b.dataset.czSize;
      renderApp(false);
    }));

    const fileInput = $('#czFileUpload');
    if (fileInput) {
      fileInput.addEventListener('change', () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          customizerState.uploadedImage = reader.result;
          showToast('Artwork uploaded to preview');
          renderApp(false);
        };
        reader.readAsDataURL(file);
      });
    }

    const clearUpload = $('#czClearUpload');
    if (clearUpload) {
      clearUpload.addEventListener('click', () => {
        customizerState.uploadedImage = null;
        renderApp(false);
      });
    }

    const scaleSlider = $('#czScaleSlider');
    if (scaleSlider) {
      scaleSlider.addEventListener('input', () => {
        customizerState.scale = Number(scaleSlider.value);
        $('#czScaleVal').textContent = `${customizerState.scale}%`;
        const isJeans = customizerState.itemId === 'jeans';
        $('#czGraphicOverlay').style.width = `${Math.round((customizerState.scale / 100) * (isJeans ? 58 : 112))}px`;
      });
    }

    const ySlider = $('#czYSlider');
    if (ySlider) {
      ySlider.addEventListener('input', () => {
        customizerState.yPos = Number(ySlider.value);
        $('#czYVal').textContent = `${customizerState.yPos}%`;
        $('#czGraphicOverlay').style.top = `${customizerState.yPos}%`;
      });
    }

    const capInput = $('#czCaptionInput');
    if (capInput) {
      capInput.addEventListener('input', () => {
        customizerState.caption = capInput.value;
        const ov = $('#czGraphicOverlay');
        let capEl = ov.querySelector('.garment-custom-caption');
        if (customizerState.caption) {
          if (!capEl) {
            capEl = document.createElement('div');
            capEl.className = 'garment-custom-caption';
            ov.appendChild(capEl);
          }
          capEl.textContent = customizerState.caption;
        } else if (capEl) {
          capEl.remove();
        }
      });
    }

    const czAddBtn = $('#czAddToBagBtn');
    if (czAddBtn) {
      czAddBtn.addEventListener('click', () => {
        const item = LUCKY_CUSTOM_ITEMS.find((i) => i.id === customizerState.itemId);
        const color = LUCKY_CUSTOM_COLORS.find((c) => c.id === customizerState.colorId);
        const graphic = LUCKY_CUSTOM_GRAPHICS.find((g) => g.id === customizerState.graphicId);
        const price = item.basePrice + (customizerState.placement === 'back' ? item.extraBack : 0);
        const gLabel = customizerState.uploadedImage ? 'Custom Upload' : graphic.name;
        addToCart({
          key: `custom|${item.id}|${color.id}|${customizerState.placement}|${gLabel}|${customizerState.size}|${customizerState.caption}`,
          id: `custom-${item.id}`,
          name: `Custom ${item.name}`,
          price,
          image: null,
          colorName: color.name,
          placement: customizerState.placement.toUpperCase(),
          size: customizerState.size,
          meta: `${color.name} · ${customizerState.placement.toUpperCase()} · ${gLabel} · Size ${customizerState.size}${customizerState.caption ? ` · "${customizerState.caption}"` : ''}`
        });
      });
    }

    const czSaveBtn = $('#czSaveDesignBtn');
    if (czSaveBtn) {
      czSaveBtn.addEventListener('click', () => {
        const item = LUCKY_CUSTOM_ITEMS.find((i) => i.id === customizerState.itemId);
        const color = LUCKY_CUSTOM_COLORS.find((c) => c.id === customizerState.colorId);
        const graphic = LUCKY_CUSTOM_GRAPHICS.find((g) => g.id === customizerState.graphicId);
        const price = item.basePrice + (customizerState.placement === 'back' ? item.extraBack : 0);
        state.savedDesigns.unshift({
          id: 'DSG-' + Date.now(),
          name: `Custom ${item.name}`,
          colorName: color.name,
          placement: customizerState.placement,
          graphicName: customizerState.uploadedImage ? 'Custom Upload' : graphic.name,
          size: customizerState.size,
          price
        });
        saveState();
        showToast('Design saved to your account');
      });
    }

    // Lucky Box events
    $$('[data-box-size]').forEach((b) => b.addEventListener('click', () => {
      boxConfigState.size = b.dataset.boxSize;
      renderApp(false);
    }));
    $$('[data-box-vibe]').forEach((b) => b.addEventListener('click', () => {
      boxConfigState.vibe = b.dataset.boxVibe;
      renderApp(false);
    }));
    const boxNote = $('#boxNoteInput');
    if (boxNote) boxNote.addEventListener('input', () => { boxConfigState.note = boxNote.value; });

    const addBoxBtn = $('#addBoxToBagBtn');
    if (addBoxBtn) {
      addBoxBtn.addEventListener('click', () => {
        const tier = LUCKY_BOX_TIERS[boxConfigState.pieces];
        addToCart({
          key: `box|${tier.pieces}|${boxConfigState.size}|${boxConfigState.vibe}`,
          id: `lucky-box-${tier.pieces}`,
          name: tier.title,
          price: tier.price,
          image: 'assets/lucky-box.jpg',
          size: boxConfigState.size,
          meta: `Size ${boxConfigState.size} · Vibe: ${boxConfigState.vibe.replace('-', ' ')}`
        });
      });
    }

    // Lucky Day events
    const luckyAlertForm = $('#luckyDayAlertForm');
    if (luckyAlertForm) {
      luckyAlertForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.luckyDayAlertEmail = $('#luckyDayAlertEmail').value.trim();
        saveState();
        $('#luckyDayAlertMsg').textContent = `You're on the list. We'll notify ${state.luckyDayAlertEmail} on the next Lucky Day.`;
        showToast('Lucky Day alerts activated');
      });
    }

    const drawLuckBtn = $('#drawLuckBtn');
    if (drawLuckBtn) {
      drawLuckBtn.addEventListener('click', () => {
        if (state.luckyDayRevealed) {
          state.promoCode = state.luckyDayRevealed.code;
          saveState();
          openCart();
          showToast(`Promo ${state.luckyDayRevealed.code} applied`);
          return;
        }
        const pool = [
          { code: 'LUCKY20', pct: 20 },
          { code: 'LUCKY30', pct: 30 },
          { code: 'LUCKY40', pct: 40 }
        ];
        const win = pool[Math.floor(Math.random() * pool.length)];
        state.luckyDayRevealed = win;
        state.promoCode = win.code;
        saveState();
        showToast(`You unlocked ${win.pct}% off (${win.code})`);
        renderApp(false);
      });
    }

    // Account events
    const loginForm = $('#loginForm');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        state.user = {
          name: $('#accName').value.trim(),
          email: $('#accEmail').value.trim()
        };
        saveState();
        showToast(`Welcome back, ${state.user.name}`);
        renderApp(false);
      });
    }
    const logoutBtn = $('#logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        state.user = null;
        saveState();
        showToast('Signed out');
        renderApp(false);
      });
    }
    $$('[data-acc-tab]').forEach((b) => b.addEventListener('click', () => {
      accountTab = b.dataset.accTab;
      renderApp(false);
    }));
    $$('[data-add-saved-design]').forEach((b) => b.addEventListener('click', () => {
      const d = state.savedDesigns.find((x) => x.id === b.dataset.addSavedDesign);
      if (!d) return;
      addToCart({
        key: d.id,
        id: d.id,
        name: d.name,
        price: d.price,
        image: null,
        colorName: d.colorName,
        placement: d.placement.toUpperCase(),
        size: d.size,
        meta: `${d.colorName} · ${d.placement.toUpperCase()} · ${d.graphicName} · Size ${d.size}`
      });
    }));

    // Contact form
    const contactForm = $('#contactForm');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        contactForm.reset();
        showToast('Message sent to our Italian studio');
      });
    }
  }

  // ---------- GLOBAL STATIC EVENTS ----------
  function initGlobalEvents() {
    // Announcement bar controls
    const updateAnnouncement = () => {
      $('#announcementText').textContent = LUCKY_ANNOUNCEMENTS[announcementIdx];
    };
    $('#announcementPrev').addEventListener('click', () => {
      announcementIdx = (announcementIdx - 1 + LUCKY_ANNOUNCEMENTS.length) % LUCKY_ANNOUNCEMENTS.length;
      updateAnnouncement();
    });
    $('#announcementNext').addEventListener('click', () => {
      announcementIdx = (announcementIdx + 1) % LUCKY_ANNOUNCEMENTS.length;
      updateAnnouncement();
    });
    $('#announcementClose').addEventListener('click', () => {
      $('#announcementBar').hidden = true;
    });

    // Mobile drawer
    const closeMobile = () => {
      $('#mobileNavBackdrop').hidden = true;
      $('#mobileNavDrawer').hidden = true;
      $('#mobileMenuBtn').setAttribute('aria-expanded', 'false');
      document.body.classList.remove('no-scroll');
    };
    $('#mobileMenuBtn').addEventListener('click', () => {
      $('#mobileNavBackdrop').hidden = false;
      $('#mobileNavDrawer').hidden = false;
      $('#mobileMenuBtn').setAttribute('aria-expanded', 'true');
      document.body.classList.add('no-scroll');
    });
    $('#closeMobileNavBtn').addEventListener('click', closeMobile);
    $('#mobileNavBackdrop').addEventListener('click', closeMobile);
    $$('.mobile-nav-drawer a').forEach((a) => a.addEventListener('click', closeMobile));

    // Search
    $('#openSearchBtn').addEventListener('click', openSearch);
    $('#closeSearchBtn').addEventListener('click', closeSearch);
    $('#searchBackdrop').addEventListener('click', closeSearch);
    $('#searchInput').addEventListener('input', (e) => renderSearchResults(e.target.value));
    $$('[data-quick-search]').forEach((b) => b.addEventListener('click', () => {
      $('#searchInput').value = b.dataset.quickSearch;
      renderSearchResults(b.dataset.quickSearch);
    }));
    $('#searchResults').addEventListener('click', (e) => {
      if (e.target.closest('[data-close-search]')) closeSearch();
    });

    // Cart
    $('#openCartBtn').addEventListener('click', openCart);
    $('#closeCartBtn').addEventListener('click', closeCart);
    $('#cartBackdrop').addEventListener('click', closeCart);
    $('#cartDrawer').addEventListener('click', (e) => {
      const rem = e.target.closest('[data-cart-remove]');
      if (rem) {
        state.cart.splice(Number(rem.dataset.cartRemove), 1);
        saveState();
        updateCartBadge();
        renderCartDrawer();
        return;
      }
      const qtyBtn = e.target.closest('[data-cart-qty]');
      if (qtyBtn) {
        const idx = Number(qtyBtn.dataset.cartQty);
        const delta = Number(qtyBtn.dataset.delta);
        state.cart[idx].qty += delta;
        if (state.cart[idx].qty <= 0) state.cart.splice(idx, 1);
        saveState();
        updateCartBadge();
        renderCartDrawer();
        return;
      }
      if (e.target.closest('#openCheckoutBtn')) {
        openCheckoutModal();
      }
    });
    $('#cartDrawer').addEventListener('submit', (e) => {
      if (e.target.id === 'promoForm') {
        e.preventDefault();
        const code = ($('#promoInput').value || '').trim().toUpperCase();
        if (LUCKY_PROMO_CODES[code]) {
          state.promoCode = code;
          saveState();
          renderCartDrawer();
          showToast(`Applied ${code} (${LUCKY_PROMO_CODES[code].pct}% off)`);
        } else {
          showToast('Invalid promo code. Try LUCKY20 or visit Lucky Day.');
        }
      }
    });

    // Global modal close
    $('#closeGlobalModalBtn').addEventListener('click', closeModal);
    $('#globalModalBackdrop').addEventListener('click', closeModal);

    // Newsletter footer
    $('#newsletterForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = $('#newsletterEmail').value.trim();
      if (!email) return;
      if (!state.newsletterEmails.includes(email)) state.newsletterEmails.push(email);
      saveState();
      $('#newsletterEmail').value = '';
      $('#newsletterFeedback').textContent = 'You’re on the list. Welcome code: LUCKY10';
      showToast('Subscribed — Use code LUCKY10 for 10% off');
    });

    // Social demo links
    $$('[data-social]').forEach((a) => {
      a.addEventListener('click', (e) => {
        e.preventDefault();
        showToast(`@lucky.reworked on ${a.dataset.social}`);
      });
    });

    // ESC closes drawers/modals
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeCart();
        closeSearch();
        closeModal();
        closeMobile();
      }
    });

    // Hash routing
    window.addEventListener('hashchange', () => renderApp(true));
  }

  // ---------- BOOT ----------
  updateCartBadge();
  initGlobalEvents();
  renderApp(true);
})();
