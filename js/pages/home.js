import { CATEGORIES, PRODUCTS } from '../data.js';
import {
  bindThemeToggle,
  closeSheet,
  openSheet,
  renderBottomNav,
  renderHeaderBar,
  renderProductCard,
  renderThemeButton
} from '../components.js';
import { showToast, state } from '../state.js';

let flashSeconds = 1 * 3600 + 42 * 60 + 18;
let countdownTimer = null;

function formatTimer(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function renderHome(app, rerender) {
  const flashProducts = PRODUCTS.filter((p) => p.flashSale);

  app.innerHTML = `
    <div class="screen has-bottom-nav">
      <header class="header-teal">
        <div class="flex-row gap-2">
          <a href="#/search" class="search-pill" aria-label="Cari di TokoKita">
            <span class="material-symbols-outlined text-muted" style="font-size:18px;">search</span>
            <span class="text-base text-muted" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Cari TWS, Kemeja Linen...</span>
          </a>
          ${renderThemeButton(true)}
          <a href="#/notifications" class="icon-btn on-teal" aria-label="Notifikasi">
            <span class="material-symbols-outlined">notifications</span>
            <span class="badge-count">2</span>
          </a>
        </div>
        <button class="location-bar" id="btn-location" style="text-align:left;">
          <span class="material-symbols-outlined">location_on</span>
          <span>Dikirim ke <strong>${state.user.city}</strong></span>
          <span class="material-symbols-outlined">expand_more</span>
        </button>
      </header>

      <main class="page-body">
        <a href="#/voucher" class="hero-banner">
          <img src="assets/banner-gajian-sale.png" alt="Promo Gajian TokoKita Diskon hingga 70%" />
          <div class="hero-banner-overlay">
            <span class="pill-amber">GAJIAN SALE</span>
            <h1 class="font-display text-xl fw-bold" style="color:#ffffff;">Diskon s.d. 70%</h1>
            <p class="text-xs fw-medium" style="color:#ffffff;">Gratis Ongkir se-Indonesia</p>
          </div>
        </a>

        <section class="card-plain quick-menu" aria-label="Menu Cepat">
          <a href="#/tokopay" class="quick-menu-item">
            <div class="circle-icon teal"><span class="material-symbols-outlined">smartphone</span></div>
            <span>Pulsa &amp;<br/>Tagihan</span>
          </a>
          <a href="#/voucher" class="quick-menu-item">
            <div class="circle-icon amber"><span class="material-symbols-outlined">confirmation_number</span></div>
            <span>Voucher</span>
          </a>
          <a href="#/tokopay" class="quick-menu-item">
            <div class="circle-icon teal"><span class="material-symbols-outlined">account_balance_wallet</span></div>
            <span>TokoPay</span>
          </a>
          <a href="#/voucher" class="quick-menu-item">
            <div class="circle-icon red"><span class="material-symbols-outlined">local_shipping</span></div>
            <span>Gratis Ongkir</span>
          </a>
        </section>

        <section class="flex-col gap-2">
          <div class="section-header">
            <h2 class="section-title">Kategori</h2>
            <a href="#/category" class="link-teal">Lihat Semua</a>
          </div>
          <div class="quick-menu">
            <a href="#/category?cat=Fashion+Pria" class="quick-menu-item">
              <div class="circle-icon white"><span class="material-symbols-outlined">checkroom</span></div>
              <span>Fashion</span>
            </a>
            <a href="#/category?cat=Elektronik" class="quick-menu-item">
              <div class="circle-icon white"><span class="material-symbols-outlined">devices</span></div>
              <span>Elektronik</span>
            </a>
            <a href="#/category?cat=Makanan" class="quick-menu-item">
              <div class="circle-icon white"><span class="material-symbols-outlined">restaurant</span></div>
              <span>Makanan</span>
            </a>
            <a href="#/category?cat=Rumah+Tangga" class="quick-menu-item">
              <div class="circle-icon white"><span class="material-symbols-outlined">chair</span></div>
              <span>Rumah</span>
            </a>
          </div>
        </section>

        <section class="card flex-col gap-3">
          <div class="section-header">
            <div class="section-title">
              <span class="material-symbols-outlined filled" style="color:var(--promo-red);">bolt</span>
              <span>Flash Sale</span>
              <span class="badge-countdown" id="flash-timer">${formatTimer(flashSeconds)}</span>
            </div>
            <a href="#/search" class="link-teal">Semua</a>
          </div>
          <div class="product-grid">
            ${flashProducts.map((p) => renderProductCard(p, true)).join('')}
          </div>
        </section>

        <section class="flex-col gap-3">
          <div class="section-header">
            <h2 class="section-title">Rekomendasi untuk Kamu</h2>
            <span class="badge-official">
              <span class="material-symbols-outlined filled" style="font-size:13px;">verified</span>
              <span>Toko Official</span>
            </span>
          </div>
          <div class="product-grid">
            ${PRODUCTS.slice(2).map((p) => renderProductCard(p, false)).join('')}
          </div>
        </section>
      </main>

      ${renderBottomNav('home')}
    </div>
  `;

  bindThemeToggle(app, rerender);

  if (countdownTimer) clearInterval(countdownTimer);
  countdownTimer = setInterval(() => {
    const el = document.getElementById('flash-timer');
    if (!el) {
      clearInterval(countdownTimer);
      return;
    }
    flashSeconds = flashSeconds > 0 ? flashSeconds - 1 : 3600;
    el.textContent = formatTimer(flashSeconds);
  }, 1000);

  app.querySelector('#btn-location').addEventListener('click', () => {
    const cities = ['Jakarta Selatan', 'Bandung', 'Surabaya', 'Tangerang', 'Yogyakarta'];
    openSheet({
      title: 'Pilih Kota Tujuan Pengiriman',
      bodyHtml: `
        <div class="flex-col gap-2">
          ${cities
            .map(
              (c) => `
            <button class="card flex-between city-option" data-city="${c}" style="text-align:left;">
              <span class="fw-semibold">${c}</span>
              ${state.user.city === c ? '<span class="material-symbols-outlined text-teal">check_circle</span>' : ''}
            </button>
          `
            )
            .join('')}
        </div>
      `
    });
    document.querySelectorAll('.city-option').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.user.city = btn.dataset.city;
        closeSheet();
        showToast(`Lokasi diubah ke ${state.user.city}`);
        rerender();
      });
    });
  });
}

export function renderCategory(app, rerender, params) {
  if (params && params.get('cat')) {
    const found = CATEGORIES.find((c) => c.id === params.get('cat'));
    if (found) state.selectedCategory = found.id;
  }
  const activeCat = CATEGORIES.find((c) => c.id === state.selectedCategory) || CATEGORIES[0];

  app.innerHTML = `
    <div class="screen has-bottom-nav">
      <header class="header-bar">
        <a href="#/search" class="search-pill subtle">
          <span class="material-symbols-outlined text-muted" style="font-size:18px;">search</span>
          <span class="text-base text-muted">Cari kategori atau produk...</span>
        </a>
        ${renderThemeButton(false)}
      </header>

      <div class="category-split">
        <aside class="category-sidebar" aria-label="Daftar Kategori">
          ${CATEGORIES.map(
            (cat) => `
            <button class="category-side-item ${cat.id === activeCat.id ? 'active' : ''}" data-cat="${cat.id}">
              <span class="material-symbols-outlined">${cat.icon}</span>
              <span>${cat.label}</span>
            </button>
          `
          ).join('')}
        </aside>

        <main class="category-content">
          <div class="section-header">
            <h2 class="section-title">${activeCat.title}</h2>
            <a href="#/search?q=${encodeURIComponent(activeCat.id)}" class="link-teal">Semua</a>
          </div>

          <div class="product-grid">
            ${activeCat.subcategories
              .map(
                (sub) => `
              <a href="#/search?q=${encodeURIComponent(sub.query)}" class="card flex-col gap-2" style="align-items:center;text-align:center;padding:12px 8px;">
                ${
                  sub.image
                    ? `<img src="${sub.image}" alt="${sub.name}" style="width:74px;height:74px;border-radius:10px;object-fit:cover;background:var(--brand-soft);" />`
                    : `<div style="width:74px;height:74px;border-radius:10px;display:flex;align-items:center;justify-content:center;background:${sub.tone === 'amber' ? 'var(--promo-amber-soft)' : 'var(--brand-soft)'};color:${sub.tone === 'amber' ? '#9c6f00' : 'var(--brand-dark)'};">
                        <span class="material-symbols-outlined" style="font-size:28px;">${sub.icon}</span>
                       </div>`
                }
                <span class="text-xs fw-medium">${sub.name}</span>
              </a>
            `
              )
              .join('')}
          </div>

          <div class="card flex-col gap-2">
            <h3 class="font-display text-sm fw-semibold">Merek Populer</h3>
            <div class="flex-row gap-2" style="flex-wrap:wrap;">
              ${activeCat.brands
                .map(
                  (b) => `<a href="#/search?q=${encodeURIComponent(b)}" class="chip">${b}</a>`
                )
                .join('')}
            </div>
          </div>
        </main>
      </div>

      ${renderBottomNav('category')}
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('[data-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.selectedCategory = btn.dataset.cat;
      rerender();
    });
  });
}

let filterState = { codOnly: false, rating4Plus: false, jabodetabek: false, sort: 'relevant' };

export function renderSearch(app, rerender, params) {
  if (params && params.has('q')) {
    state.searchQuery = params.get('q') || '';
  }

  const q = state.searchQuery.trim().toLowerCase();
  let results = PRODUCTS.filter((p) => {
    const matchText =
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.store.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q);
    const matchCod = !filterState.codOnly || p.cod;
    const matchRating = !filterState.rating4Plus || p.rating >= 4.0;
    const matchArea =
      !filterState.jabodetabek ||
      ['Jakarta Selatan', 'Jakarta Barat', 'Tangerang'].includes(p.city);
    return matchText && matchCod && matchRating && matchArea;
  });

  if (filterState.sort === 'price-asc') results = [...results].sort((a, b) => a.price - b.price);
  if (filterState.sort === 'price-desc') results = [...results].sort((a, b) => b.price - a.price);
  if (filterState.sort === 'rating') results = [...results].sort((a, b) => b.rating - a.rating);

  app.innerHTML = `
    <div class="screen">
      <header class="header-bar" style="flex-direction:column;align-items:stretch;gap:10px;">
        <div class="flex-row gap-2">
          <a href="#/home" class="icon-btn" aria-label="Kembali">
            <span class="material-symbols-outlined">arrow_back</span>
          </a>
          <div class="search-pill bordered">
            <span class="material-symbols-outlined text-teal" style="font-size:18px;">search</span>
            <input type="search" id="search-input" value="${state.searchQuery}" placeholder="Cari produk, toko, kategori..." autofocus />
          </div>
          <button class="icon-btn" id="btn-open-sort" aria-label="Urutkan">
            <span class="material-symbols-outlined">sort</span>
          </button>
        </div>
        <div class="flex-row gap-2" style="overflow-x:auto;padding-bottom:2px;">
          <button class="chip active" id="btn-open-filter">
            <span class="material-symbols-outlined" style="font-size:15px;">tune</span>
            <span>Filter &amp; Urutkan</span>
          </button>
          <button class="chip ${filterState.codOnly ? 'active' : ''}" data-filter="codOnly">COD</button>
          <button class="chip ${filterState.rating4Plus ? 'active' : ''}" data-filter="rating4Plus">Rating 4+</button>
          <button class="chip ${filterState.jabodetabek ? 'active' : ''}" data-filter="jabodetabek">Jabodetabek</button>
        </div>
      </header>

      <main class="page-body">
        <section class="card flex-col gap-2">
          <div class="flex-between">
            <span class="font-display text-sm fw-semibold">Tren Pencarian</span>
            <span class="text-xs text-muted">Terbaru</span>
          </div>
          <div class="flex-row gap-2" style="flex-wrap:wrap;">
            ${['TWS ANC', 'Kemeja Linen', 'Air Fryer 3.5L', 'Kopi Gayo', 'Serum Vitamin C']
              .map((term) => `<button class="chip trend-chip" data-term="${term}">${term}</button>`)
              .join('')}
          </div>
        </section>

        ${
          results.length > 0
            ? `<div class="product-grid">${results.map((p) => renderProductCard(p, false)).join('')}</div>`
            : `
          <div class="card flex-col gap-2" style="align-items:center;text-align:center;padding:32px 16px;">
            <span class="material-symbols-outlined text-muted" style="font-size:42px;">search_off</span>
            <h3 class="font-display text-md fw-semibold">Produk tidak ditemukan</h3>
            <p class="text-sm text-muted">Coba kata kunci lain atau reset filter pencarian Anda.</p>
            <button class="btn btn-soft mt-2" id="btn-reset-search">Reset Pencarian</button>
          </div>
        `
        }
      </main>
    </div>
  `;

  const input = app.querySelector('#search-input');
  input.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    rerender();
  });

  app.querySelectorAll('[data-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.dataset.filter;
      filterState[key] = !filterState[key];
      rerender();
    });
  });

  app.querySelectorAll('.trend-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.searchQuery = btn.dataset.term;
      rerender();
    });
  });

  const resetBtn = app.querySelector('#btn-reset-search');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.searchQuery = '';
      filterState = { codOnly: false, rating4Plus: false, jabodetabek: false, sort: 'relevant' };
      rerender();
    });
  }

  const openSortModal = () => {
    openSheet({
      title: 'Urutkan Produk',
      bodyHtml: `
        <div class="flex-col gap-2">
          ${[
            { id: 'relevant', label: 'Paling Sesuai' },
            { id: 'price-asc', label: 'Harga Terendah' },
            { id: 'price-desc', label: 'Harga Tertinggi' },
            { id: 'rating', label: 'Rating Tertinggi' }
          ]
            .map(
              (opt) => `
            <button class="card flex-between sort-opt" data-sort="${opt.id}">
              <span class="fw-medium">${opt.label}</span>
              ${filterState.sort === opt.id ? '<span class="material-symbols-outlined text-teal">check_circle</span>' : ''}
            </button>
          `
            )
            .join('')}
        </div>
      `
    });
    document.querySelectorAll('.sort-opt').forEach((b) => {
      b.addEventListener('click', () => {
        filterState.sort = b.dataset.sort;
        closeSheet();
        rerender();
      });
    });
  };

  app.querySelector('#btn-open-sort').addEventListener('click', openSortModal);
  app.querySelector('#btn-open-filter').addEventListener('click', openSortModal);
}
