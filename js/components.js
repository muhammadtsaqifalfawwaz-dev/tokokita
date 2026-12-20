import { formatRupiah } from './data.js';
import { getCartCount, state, toggleTheme } from './state.js';

export function renderThemeButton(onTeal = false) {
  const icon = state.theme === 'dark' ? 'light_mode' : 'dark_mode';
  return `
    <button class="icon-btn ${onTeal ? 'on-teal' : ''}" data-action="toggle-theme" aria-label="Ganti mode gelap atau terang" title="Ganti Tema">
      <span class="material-symbols-outlined">${icon}</span>
    </button>
  `;
}

export function renderHeaderBar({ title, backHref = '#/home', rightHtml = '', centered = false }) {
  return `
    <header class="header-bar">
      <a href="${backHref}" class="icon-btn" aria-label="Kembali">
        <span class="material-symbols-outlined">arrow_back</span>
      </a>
      <h1 class="header-bar-title ${centered ? 'centered' : ''}">${title}</h1>
      <div class="flex-row gap-2">
        ${renderThemeButton(false)}
        ${rightHtml}
      </div>
    </header>
  `;
}

export function renderBottomNav(activeKey) {
  const count = getCartCount();
  const items = [
    { key: 'home', label: 'Beranda', icon: 'home', href: '#/home' },
    { key: 'category', label: 'Kategori', icon: 'grid_view', href: '#/category' },
    { key: 'live', label: 'Live', icon: 'play_circle', href: '#/live' },
    { key: 'cart', label: 'Keranjang', icon: 'shopping_cart', href: '#/cart', badge: count },
    { key: 'account', label: 'Akun', icon: 'person', href: '#/account' }
  ];

  return `
    <nav class="bottom-nav" aria-label="Navigasi Utama">
      ${items
        .map(
          (item) => `
          <a href="${item.href}" class="bottom-nav-item ${activeKey === item.key ? 'active' : ''}">
            <span class="material-symbols-outlined ${activeKey === item.key ? 'filled' : ''}">${item.icon}</span>
            <span>${item.label}</span>
            ${item.badge > 0 ? `<span class="bottom-nav-badge">${item.badge}</span>` : ''}
          </a>
        `
        )
        .join('')}
    </nav>
  `;
}

export function renderProductCard(product, isFlash = false) {
  return `
    <a href="#/product/${product.id}" class="product-card">
      <div class="product-thumb">
        <img src="${product.image}" alt="${product.shortName}" loading="lazy" />
        ${product.discount > 0 ? `<span class="badge-discount">${product.discount}%</span>` : ''}
      </div>
      <div class="product-body">
        ${
          !isFlash
            ? `
          <div class="product-store">
            <span class="material-symbols-outlined filled" style="font-size:13px;">verified</span>
            <span>${product.store}</span>
          </div>
          <div class="product-title">${product.shortName}</div>
        `
            : ''
        }
        <div class="product-price">${formatRupiah(product.price)}</div>
        ${
          product.originalPrice && product.discount > 0
            ? `<div class="product-price-strike">${formatRupiah(product.originalPrice)}</div>`
            : ''
        }
        ${
          isFlash
            ? `
          <div class="progress-track">
            <div class="progress-fill" style="width:${product.flashProgress}%;"></div>
          </div>
          <div class="text-xs fw-semibold" style="color:var(--promo-red-text);margin-top:2px;">${product.flashLabel}</div>
        `
            : `
          <div class="product-meta">
            <span class="material-symbols-outlined filled" style="font-size:14px;color:#ffc107;">star</span>
            <span class="fw-semibold" style="color:var(--text-primary);">${product.rating}</span>
            <span>• ${product.sold} terjual</span>
          </div>
          <div class="text-xs text-muted">${product.city}</div>
        `
        }
      </div>
    </a>
  `;
}

export function openSheet({ title, bodyHtml }) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = `
    <div class="sheet-backdrop" data-action="close-sheet">
      <div class="sheet-panel" onclick="event.stopPropagation()">
        <div class="flex-between" style="margin-bottom:14px;">
          <h3 class="font-display text-md fw-semibold">${title}</h3>
          <button class="icon-btn" data-action="close-sheet" aria-label="Tutup">
            <span class="material-symbols-outlined">close</span>
          </button>
        </div>
        ${bodyHtml}
      </div>
    </div>
  `;
}

export function closeSheet() {
  const root = document.getElementById('modal-root');
  if (root) root.innerHTML = '';
}

export function bindThemeToggle(container, rerender) {
  container.querySelectorAll('[data-action="toggle-theme"]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      toggleTheme();
      rerender();
    });
  });
}
