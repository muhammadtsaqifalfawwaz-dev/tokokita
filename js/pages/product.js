import { api } from '../api.js';
import { formatRupiah, PRODUCTS } from '../data.js';
import {
  bindThemeToggle,
  closeSheet,
  openSheet,
  renderHeaderBar,
  renderProductCard,
  renderThemeButton
} from '../components.js';
import { addToCart, getCartCount, showToast, state } from '../state.js';

let selectedVariantIndex = 0;

export function renderProductDetail(app, rerender, productId) {
  const product = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];
  const currentVariant = product.variants[selectedVariantIndex] || product.variants[0];
  const isWishlisted = state.wishlist.includes(product.id);
  const cartCount = getCartCount();

  app.innerHTML = `
    <div class="screen has-sticky-footer">
      <header class="header-bar">
        <a href="#/home" class="icon-btn" aria-label="Kembali ke Beranda">
          <span class="material-symbols-outlined">arrow_back</span>
        </a>
        <h1 class="header-bar-title centered">Detail Produk</h1>
        <div class="flex-row gap-2">
          ${renderThemeButton(false)}
          <a href="#/cart" class="icon-btn" aria-label="Keranjang">
            <span class="material-symbols-outlined">shopping_cart</span>
            ${cartCount > 0 ? `<span class="badge-count">${cartCount}</span>` : ''}
          </a>
        </div>
      </header>

      <main class="flex-col gap-3" style="padding-bottom:16px;">
        <div style="position:relative;aspect-ratio:1/1;background:var(--brand-soft);">
          <img src="${product.image}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;" />
          <button id="btn-share" class="chip" style="position:absolute;top:14px;right:14px;background:var(--brand-soft);border-color:transparent;color:var(--brand-dark);font-weight:600;">
            Bagikan
          </button>
          <span style="position:absolute;bottom:14px;right:14px;background:rgba(17,30,28,0.78);color:#fff;font-size:12px;font-weight:600;padding:4px 10px;border-radius:9999px;">
            1 / 4
          </span>
        </div>

        <section class="card-plain" style="padding:16px;">
          <div class="flex-between">
            <div class="flex-row gap-2" style="flex-wrap:wrap;">
              <span class="font-display text-2xl fw-bold">${formatRupiah(product.price)}</span>
              ${
                product.originalPrice && product.discount > 0
                  ? `<span class="text-sm text-muted" style="text-decoration:line-through;">${formatRupiah(product.originalPrice)}</span>`
                  : ''
              }
              ${
                product.discount > 0
                  ? `<span style="background:var(--promo-red);color:#fff;font-size:12px;font-weight:700;padding:3px 8px;border-radius:6px;">${product.discount}%</span>`
                  : ''
              }
            </div>
            <button id="btn-wishlist" aria-label="Simpan ke Wishlist" style="color:${isWishlisted ? 'var(--promo-red)' : 'var(--text-secondary)'};">
              <span class="material-symbols-outlined ${isWishlisted ? 'filled' : ''}" style="font-size:24px;">favorite</span>
            </button>
          </div>

          <h2 class="font-display text-md fw-semibold mt-2">${product.name}</h2>

          <div class="flex-row gap-3 mt-2 text-sm text-muted">
            <span class="flex-row gap-1">
              <span class="material-symbols-outlined filled" style="font-size:16px;color:#ffc107;">star</span>
              <strong style="color:var(--text-primary);">${product.rating}</strong>
            </span>
            <span>Terjual ${product.sold}</span>
            <span>Stok: ${product.stock} pcs</span>
          </div>
        </section>

        <section class="card-plain flex-col gap-3" style="padding:16px;">
          <button id="btn-variant" class="flex-between" style="text-align:left;width:100%;">
            <div>
              <div class="text-sm fw-semibold">Pilih Varian</div>
              <div class="text-xs text-muted mt-1">${currentVariant} • ${product.warranty}</div>
            </div>
            <span class="material-symbols-outlined text-muted">chevron_right</span>
          </button>

          <div class="divider"></div>

          <div class="flex-row gap-2" style="align-items:flex-start;">
            <span class="material-symbols-outlined text-teal" style="font-size:20px;margin-top:2px;">local_shipping</span>
            <div>
              <div class="text-sm fw-semibold">Gratis Ongkir • Estimasi tiba 21–22 Des</div>
              <div class="text-xs text-muted mt-1">Dikirim dari ${product.city} via JNE / SiCepat</div>
            </div>
          </div>
        </section>

        <section class="card-plain flex-between" style="padding:16px;">
          <div class="flex-row gap-3">
            <div style="width:42px;height:42px;border-radius:9999px;background:var(--brand-soft);color:var(--brand-dark);display:flex;align-items:center;justify-content:center;font-weight:700;">
              ${product.storeInitials}
            </div>
            <div>
              <div class="flex-row gap-1">
                <span class="text-sm fw-semibold">${product.store}</span>
                <span class="material-symbols-outlined filled text-teal" style="font-size:15px;">verified</span>
              </div>
              <div class="text-xs text-muted">Online • ${product.city}</div>
            </div>
          </div>
          <a href="#/store?name=${encodeURIComponent(product.store)}" class="btn btn-outline" style="padding:7px 12px;font-size:12px;">Lihat Toko</a>
        </section>

        <section class="card-plain flex-col gap-2" style="padding:16px;">
          <h3 class="font-display text-sm fw-semibold">Deskripsi Produk</h3>
          <p class="text-sm text-muted" style="line-height:20px;">${product.description}</p>
        </section>
      </main>

      <footer class="sticky-footer">
        <a href="#/chat?product=${product.id}" class="icon-btn" style="width:44px;height:44px;border-radius:10px;" aria-label="Chat Penjual">
          <span class="material-symbols-outlined">chat</span>
        </a>
        <button id="btn-add-cart" class="btn btn-outline" style="flex:1;">+ Keranjang</button>
        <button id="btn-buy-now" class="btn btn-primary" style="flex:1;">Beli Sekarang</button>
      </footer>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelector('#btn-wishlist').addEventListener('click', async () => {
    const idx = state.wishlist.indexOf(product.id);
    if (idx >= 0) {
      state.wishlist.splice(idx, 1);
      showToast('Dihapus dari Wishlist', 'favorite_border');
    } else {
      state.wishlist.push(product.id);
      showToast('Disimpan ke Wishlist', 'favorite');
    }
    const res = await api.toggleWishlist(product.id);
    if (res && Array.isArray(res.wishlist)) state.wishlist = res.wishlist;
    rerender();
  });

  app.querySelector('#btn-share').addEventListener('click', () => {
    openSheet({
      title: 'Bagikan Produk',
      bodyHtml: `
        <div class="quick-menu">
          ${[
            { label: 'WhatsApp', icon: 'chat', tone: 'teal' },
            { label: 'Salin Link', icon: 'link', tone: 'amber' },
            { label: 'Instagram', icon: 'photo_camera', tone: 'red' },
            { label: 'Lainnya', icon: 'share', tone: 'teal' }
          ]
            .map(
              (s) => `
            <button class="quick-menu-item share-opt" data-label="${s.label}">
              <div class="circle-icon ${s.tone}"><span class="material-symbols-outlined">${s.icon}</span></div>
              <span>${s.label}</span>
            </button>
          `
            )
            .join('')}
        </div>
      `
    });
    document.querySelectorAll('.share-opt').forEach((b) => {
      b.addEventListener('click', () => {
        closeSheet();
        showToast(`Tautan produk disalin (${b.dataset.label})`);
      });
    });
  });

  app.querySelector('#btn-variant').addEventListener('click', () => {
    openSheet({
      title: 'Pilih Varian Produk',
      bodyHtml: `
        <div class="flex-col gap-2">
          ${product.variants
            .map(
              (v, idx) => `
            <button class="card flex-between variant-opt" data-idx="${idx}">
              <span class="fw-medium">${v}</span>
              ${idx === selectedVariantIndex ? '<span class="material-symbols-outlined text-teal">check_circle</span>' : ''}
            </button>
          `
            )
            .join('')}
        </div>
      `
    });
    document.querySelectorAll('.variant-opt').forEach((b) => {
      b.addEventListener('click', () => {
        selectedVariantIndex = Number(b.dataset.idx);
        closeSheet();
        rerender();
      });
    });
  });

  app.querySelector('#btn-add-cart').addEventListener('click', () => {
    addToCart(product.id, currentVariant, 1);
    showToast('Ditambahkan ke Keranjang');
    rerender();
  });

  app.querySelector('#btn-buy-now').addEventListener('click', () => {
    addToCart(product.id, currentVariant, 1);
    window.location.hash = '#/checkout';
  });
}

let isFollowingStore = false;

export function renderStore(app, rerender, params) {
  const storeName = (params && params.get('name')) || 'AudioNusa Official';
  const storeProducts = PRODUCTS.filter((p) => p.store === storeName);
  const displayProducts = storeProducts.length ? storeProducts : PRODUCTS.slice(0, 4);

  app.innerHTML = `
    <div class="screen">
      ${renderHeaderBar({ title: 'Halaman Toko', backHref: '#/home' })}
      <main class="page-body">
        <section class="card flex-col gap-3">
          <div class="flex-between">
            <div class="flex-row gap-3">
              <div style="width:48px;height:48px;border-radius:9999px;background:var(--brand-primary);color:#00201d;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:16px;">
                ${storeName.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div class="flex-row gap-1">
                  <h2 class="font-display text-md fw-bold">${storeName}</h2>
                  <span class="material-symbols-outlined filled text-teal" style="font-size:16px;">verified</span>
                </div>
                <p class="text-xs text-muted">4.9 Rating • 18,4rb Pengikut • Dibalas dalam 5 mnt</p>
              </div>
            </div>
          </div>
          <div class="flex-row gap-2">
            <button id="btn-follow" class="btn ${isFollowingStore ? 'btn-soft' : 'btn-primary'}" style="flex:1;padding:9px 12px;">
              ${isFollowingStore ? 'Mengikuti ✓' : '+ Ikuti Toko'}
            </button>
            <a href="#/chat" class="btn btn-outline" style="flex:1;padding:9px 12px;">Chat Penjual</a>
          </div>
        </section>

        <section class="flex-col gap-2">
          <h3 class="section-title">Produk Toko</h3>
          <div class="product-grid">
            ${displayProducts.map((p) => renderProductCard(p, false)).join('')}
          </div>
        </section>
      </main>
    </div>
  `;

  bindThemeToggle(app, rerender);
  app.querySelector('#btn-follow').addEventListener('click', () => {
    isFollowingStore = !isFollowingStore;
    showToast(isFollowingStore ? `Mengikuti ${storeName}` : `Berhenti mengikuti ${storeName}`);
    rerender();
  });
}

export function renderChat(app, rerender, params) {
  const productId = (params && params.get('product')) || 'tws-earbuds-pro';
  const product = PRODUCTS.find((p) => p.id === productId) || PRODUCTS[0];

  app.innerHTML = `
    <div class="screen has-sticky-footer">
      <header class="header-bar">
        <a href="#/product/${product.id}" class="icon-btn" aria-label="Kembali">
          <span class="material-symbols-outlined">arrow_back</span>
        </a>
        <div class="flex-row gap-2" style="flex:1;">
          <div style="width:36px;height:36px;border-radius:9999px;background:var(--brand-soft);color:var(--brand-dark);display:flex;align-items:center;justify-content:center;font-weight:700;font-size:13px;">
            ${product.storeInitials}
          </div>
          <div>
            <div class="flex-row gap-1">
              <span class="text-sm fw-semibold">${product.store}</span>
              <span class="material-symbols-outlined filled text-teal" style="font-size:14px;">verified</span>
            </div>
            <div class="text-xs text-teal fw-medium">Online • Dibalas cepat</div>
          </div>
        </div>
        <a href="#/store?name=${encodeURIComponent(product.store)}" class="chip">Lihat Toko</a>
      </header>

      <main class="page-body" style="flex:1;">
        <div class="card flex-row gap-3" style="padding:10px 12px;">
          <img src="${product.image}" alt="${product.shortName}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;" />
          <div style="flex:1;min-width:0;">
            <div class="text-xs fw-semibold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${product.shortName}</div>
            <div class="font-display text-sm fw-bold text-teal">${formatRupiah(product.price)}</div>
          </div>
          <a href="#/product/${product.id}" class="chip active">Lihat</a>
        </div>

        <div class="flex-col gap-3" id="chat-thread">
          ${state.chatMessages
            .map(
              (m) => `
            <div style="display:flex;justify-content:${m.from === 'buyer' ? 'flex-end' : 'flex-start'};">
              <div style="max-width:78%;padding:10px 14px;border-radius:14px;background:${
                m.from === 'buyer' ? 'var(--brand-primary)' : 'var(--bg-card)'
              };color:${m.from === 'buyer' ? '#00201d' : 'var(--text-primary)'};border:${
                m.from === 'buyer' ? 'none' : '1px solid var(--border-subtle)'
              };box-shadow:var(--shadow-sm);">
                <p class="text-sm">${m.text}</p>
                <div class="text-xs" style="opacity:0.75;text-align:right;margin-top:4px;">${m.time}</div>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </main>

      <div class="sticky-footer" style="flex-direction:column;align-items:stretch;gap:8px;">
        <div class="flex-row gap-2" style="overflow-x:auto;">
          ${['Apakah ready?', 'Bisa kirim hari ini?', 'Info garansi']
            .map((q) => `<button class="chip quick-reply" data-msg="${q}">${q}</button>`)
            .join('')}
        </div>
        <form id="chat-form" class="flex-row gap-2">
          <div class="search-pill subtle" style="flex:1;">
            <input type="text" id="chat-input" placeholder="Tulis pesan ke penjual..." />
          </div>
          <button type="submit" class="icon-btn" style="background:var(--brand-primary);color:#00201d;border:none;" aria-label="Kirim">
            <span class="material-symbols-outlined">send</span>
          </button>
        </form>
      </div>
    </div>
  `;

  const sendMsg = async (text) => {
    if (!text.trim()) return;
    const now = new Date();
    const hhmm = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    state.chatMessages.push({ from: 'buyer', text: text.trim(), time: hhmm });
    rerender();
    const res = await api.sendChat(text.trim());
    if (res && Array.isArray(res.chatMessages)) {
      state.chatMessages = res.chatMessages;
      if (window.location.hash.startsWith('#/chat')) rerender();
    } else {
      setTimeout(() => {
        state.chatMessages.push({
          from: 'seller',
          text: 'Terima kasih kak! Stok produk tersedia dan siap dikirim hari ini juga.',
          time: hhmm
        });
        if (window.location.hash.startsWith('#/chat')) rerender();
      }, 600);
    }
  };

  app.querySelectorAll('.quick-reply').forEach((btn) => {
    btn.addEventListener('click', () => sendMsg(btn.dataset.msg));
  });

  app.querySelector('#chat-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const input = app.querySelector('#chat-input');
    sendMsg(input.value);
  });
}
