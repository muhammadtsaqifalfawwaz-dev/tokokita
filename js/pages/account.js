import { api } from '../api.js';
import {
  formatRupiah,
  NOTIFICATIONS,
  PRODUCTS,
  SELLER_SALES_7D,
  TOKOPAY_HISTORY
} from '../data.js';
import {
  bindThemeToggle,
  closeSheet,
  openSheet,
  renderBottomNav,
  renderHeaderBar,
  renderProductCard,
  renderThemeButton
} from '../components.js';
import { addToCart, showToast, state, toggleTheme } from '../state.js';

export function renderAccount(app, rerender) {
  app.innerHTML = `
    <div class="screen has-bottom-nav">
      <header style="background:var(--brand-primary);padding:20px 16px 24px;color:#00201d;">
        <div class="flex-between">
          <div class="flex-row gap-3">
            <div style="width:54px;height:54px;border-radius:9999px;background:#ffffff;color:var(--brand-dark);display:flex;align-items:center;justify-content:center;font-family:var(--font-display);font-weight:700;font-size:18px;">
              BS
            </div>
            <div>
              <h1 class="font-display text-xl fw-bold" style="color:#00201d;">${state.user.name}</h1>
              <span class="pill-amber" style="display:inline-block;margin-top:4px;border-radius:9999px;">
                ${state.user.tier} • ${state.user.coins.toLocaleString('id-ID')} Koin
              </span>
            </div>
          </div>
          <a href="#/notifications" class="icon-btn on-teal" aria-label="Notifikasi">
            <span class="material-symbols-outlined">notifications</span>
          </a>
        </div>
      </header>

      <main class="page-body">
        <a href="#/seller" class="card flex-between" style="border-color:var(--brand-primary);background:var(--brand-soft);">
          <div class="flex-row gap-3">
            <span class="material-symbols-outlined text-teal" style="font-size:24px;">storefront</span>
            <div>
              <div class="text-sm fw-bold">Toko Saya (Seller Center)</div>
              <div class="text-xs text-muted">Kelola produk &amp; pesanan masuk</div>
            </div>
          </div>
          <span class="material-symbols-outlined text-muted">chevron_right</span>
        </a>

        <section class="card flex-col" style="padding:4px 14px;">
          <a href="#/orders" class="flex-between" style="padding:14px 0;border-bottom:1px solid var(--border-subtle);">
            <span class="text-sm fw-medium">Pesanan Saya</span>
            <span class="material-symbols-outlined text-muted">chevron_right</span>
          </a>
          <a href="#/wishlist" class="flex-between" style="padding:14px 0;border-bottom:1px solid var(--border-subtle);">
            <span class="text-sm fw-medium">Wishlist &amp; Toko Favorit</span>
            <span class="material-symbols-outlined text-muted">chevron_right</span>
          </a>
          <a href="#/tokopay" class="flex-between" style="padding:14px 0;border-bottom:1px solid var(--border-subtle);">
            <span class="text-sm fw-medium">TokoPay &amp; Metode Pembayaran</span>
            <span class="material-symbols-outlined text-muted">chevron_right</span>
          </a>
          <button id="btn-theme-row" class="flex-between" style="padding:14px 0;border-bottom:1px solid var(--border-subtle);text-align:left;width:100%;">
            <span class="text-sm fw-medium">${state.theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}</span>
            <span class="badge-official" style="border-radius:9999px;">Ubah Tema</span>
          </button>
          <button id="btn-help-row" class="flex-between" style="padding:14px 0;text-align:left;width:100%;">
            <span class="text-sm fw-medium">Alamat &amp; Bantuan</span>
            <span class="material-symbols-outlined text-muted">chevron_right</span>
          </button>
        </section>

        <div class="flex-col gap-3">
          <a href="#/login" class="btn btn-outline-danger btn-full">Keluar Akun</a>
          <button id="btn-edit-profile" class="btn btn-soft btn-full">Pengaturan Akun</button>
        </div>
      </main>

      ${renderBottomNav('account')}
    </div>
  `;

  app.querySelector('#btn-theme-row').addEventListener('click', () => {
    toggleTheme();
    rerender();
  });

  app.querySelector('#btn-help-row').addEventListener('click', () => {
    openSheet({
      title: 'Alamat & Pusat Bantuan',
      bodyHtml: `
        <div class="flex-col gap-3">
          <div class="card">
            <div class="text-xs fw-semibold text-teal">Alamat Utama</div>
            <div class="text-sm fw-bold mt-1">${state.user.name} (${state.user.phone})</div>
            <p class="text-xs text-muted mt-1">${state.user.address}</p>
          </div>
          <div class="card">
            <div class="text-sm fw-semibold">Layanan Pelanggan 24/7</div>
            <p class="text-xs text-muted mt-1">Hubungi cs@tokokita.id atau chat langsung dari halaman pesanan.</p>
          </div>
        </div>
      `
    });
  });

  app.querySelector('#btn-edit-profile').addEventListener('click', () => {
    openSheet({
      title: 'Edit Profil Akun',
      bodyHtml: `
        <form id="profile-form" class="flex-col gap-3">
          <div class="input-group">
            <label class="input-label">Nama Lengkap</label>
            <div class="input-box"><input type="text" id="edit-name" value="${state.user.name}" required /></div>
          </div>
          <div class="input-group">
            <label class="input-label">Nomor HP</label>
            <div class="input-box"><input type="text" id="edit-phone" value="${state.user.phone}" required /></div>
          </div>
          <div class="input-group">
            <label class="input-label">Alamat Pengiriman</label>
            <div class="input-box"><input type="text" id="edit-address" value="${state.user.address}" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Simpan Perubahan</button>
        </form>
      `
    });
    document.querySelector('#profile-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      state.user.name = document.querySelector('#edit-name').value;
      state.user.phone = document.querySelector('#edit-phone').value;
      state.user.address = document.querySelector('#edit-address').value;
      await api.updateUser({
        name: state.user.name,
        phone: state.user.phone,
        address: state.user.address
      });
      closeSheet();
      showToast('Profil berhasil diperbarui');
      rerender();
    });
  });
}

let activeOrderTab = 'Dikirim';
let reviewRating = 5;

export function renderOrders(app, rerender) {
  const tabs = ['Belum Bayar', 'Dikemas', 'Dikirim', 'Selesai', 'Dibatalkan'];
  const filtered = state.orders.filter((o) => o.status === activeOrderTab);

  app.innerHTML = `
    <div class="screen has-bottom-nav">
      ${renderHeaderBar({ title: 'Pesanan Saya', backHref: '#/account' })}

      <div class="tabs-row">
        ${tabs
          .map(
            (t) => `<button class="tab-item ${t === activeOrderTab ? 'active' : ''}" data-tab="${t}">${t}</button>`
          )
          .join('')}
      </div>

      <main class="page-body">
        ${
          filtered.length === 0
            ? `
          <div class="card flex-col gap-2" style="align-items:center;text-align:center;padding:32px 16px;">
            <span class="material-symbols-outlined text-muted" style="font-size:40px;">inventory_2</span>
            <h2 class="font-display text-md fw-semibold">Belum ada pesanan di tab ${activeOrderTab}</h2>
            <a href="#/home" class="btn btn-soft mt-2">Jelajahi Produk</a>
          </div>
        `
            : filtered
                .map(
                  (order) => `
            <section class="card flex-col gap-3">
              <div class="flex-between">
                <div class="flex-row gap-1">
                  <span class="material-symbols-outlined filled text-teal" style="font-size:16px;">verified</span>
                  <span class="text-sm fw-semibold">${order.store}</span>
                </div>
                <span class="badge-official">${order.status === 'Dikirim' ? 'Dalam Pengiriman' : order.status}</span>
              </div>

              <div class="flex-row gap-3">
                <img src="${order.image}" alt="${order.productName}" style="width:64px;height:64px;border-radius:10px;object-fit:cover;background:var(--brand-soft);" />
                <div style="flex:1;min-width:0;">
                  <div class="text-sm fw-semibold">${order.productName}</div>
                  <div class="text-xs text-muted">${order.variant}</div>
                  <div class="font-display text-md fw-bold mt-1">${formatRupiah(order.total)}</div>
                </div>
              </div>

              <div style="background:var(--bg-subtle);padding:12px;border-radius:10px;" class="flex-col gap-2">
                <div class="text-xs fw-bold">Lacak Pengiriman • ${order.courier}</div>
                ${order.tracking
                  .map(
                    (tr) => `
                  <div class="flex-row gap-2" style="align-items:flex-start;">
                    <span class="material-symbols-outlined ${tr.active ? 'text-teal' : 'text-muted'}" style="font-size:16px;margin-top:2px;">
                      ${tr.active ? 'local_shipping' : 'inventory_2'}
                    </span>
                    <div>
                      <div class="text-xs ${tr.active ? 'fw-semibold' : ''}">${tr.text}</div>
                      <div class="text-xs text-muted">${tr.time}</div>
                    </div>
                  </div>
                `
                  )
                  .join('')}
              </div>

              ${
                order.status === 'Dikirim'
                  ? `
                <div class="flex-row gap-2">
                  <button class="btn btn-outline" style="flex:1;border-color:var(--border-subtle);color:var(--text-primary);" onclick="alert('Pengajuan retur tersedia hingga 7 hari setelah paket diterima.')">Ajukan Retur</button>
                  <button class="btn btn-primary btn-complete-order" data-id="${order.id}" style="flex:1;">Pesanan Diterima</button>
                </div>
              `
                  : ''
              }
            </section>
          `
                )
                .join('')
        }

        <section class="card flex-col gap-3">
          <h2 class="font-display text-md fw-semibold">Beri Ulasan Produk</h2>
          <div class="flex-row gap-2">
            <div class="flex-row gap-1">
              ${[1, 2, 3, 4, 5]
                .map(
                  (s) => `
                <button class="star-btn" data-star="${s}" style="color:${s <= reviewRating ? '#ffc107' : 'var(--border-subtle)'};">
                  <span class="material-symbols-outlined filled" style="font-size:24px;">star</span>
                </button>
              `
                )
                .join('')}
            </div>
            <span class="text-xs text-muted">${reviewRating}/5 Sangat Puas</span>
          </div>
          <div class="input-box">
            <textarea id="review-text" rows="2" placeholder="Ceritakan kualitas produk dan kecepatan pengiriman..."></textarea>
          </div>
          <div class="flex-between">
            <button type="button" class="btn btn-outline" style="border-color:var(--border-subtle);color:var(--text-primary);padding:8px 12px;font-size:13px;" id="btn-add-photo">
              <span class="material-symbols-outlined" style="font-size:18px;">add_a_photo</span>
              <span>Foto/Video</span>
            </button>
            <button type="button" class="btn btn-primary" style="padding:9px 16px;" id="btn-send-review">Kirim Ulasan</button>
          </div>
        </section>
      </main>

      ${renderBottomNav('account')}
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeOrderTab = btn.dataset.tab;
      rerender();
    });
  });

  app.querySelectorAll('.btn-complete-order').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const ord = state.orders.find((o) => o.id === btn.dataset.id);
      if (ord) {
        ord.status = 'Selesai';
        activeOrderTab = 'Selesai';
        await api.confirmOrder(ord.id);
        showToast('Pesanan selesai! +200 Koin TokoKita');
        state.user.coins += 200;
        rerender();
      }
    });
  });

  app.querySelectorAll('.star-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      reviewRating = Number(btn.dataset.star);
      rerender();
    });
  });

  app.querySelector('#btn-add-photo').addEventListener('click', () => {
    showToast('Foto ulasan siap dilampirkan');
  });

  app.querySelector('#btn-send-review').addEventListener('click', () => {
    showToast('Terima kasih! Ulasan Anda telah dipublikasikan');
    const ta = app.querySelector('#review-text');
    if (ta) ta.value = '';
  });
}

export function renderWishlist(app, rerender) {
  const wishProducts = PRODUCTS.filter((p) => state.wishlist.includes(p.id));

  app.innerHTML = `
    <div class="screen has-bottom-nav">
      ${renderHeaderBar({ title: 'Wishlist & Riwayat', backHref: '#/account' })}
      <main class="page-body">
        <div class="section-header">
          <h2 class="section-title">Produk Disimpan (${wishProducts.length})</h2>
        </div>
        ${
          wishProducts.length
            ? `<div class="product-grid">${wishProducts.map((p) => renderProductCard(p, false)).join('')}</div>`
            : `<div class="card text-center text-sm text-muted" style="padding:28px;">Belum ada produk di wishlist.</div>`
        }

        <div class="section-header mt-2">
          <h2 class="section-title">Terakhir Dilihat</h2>
        </div>
        <div class="product-grid">
          ${PRODUCTS.slice(0, 2).map((p) => renderProductCard(p, false)).join('')}
        </div>
      </main>
      ${renderBottomNav('account')}
    </div>
  `;

  bindThemeToggle(app, rerender);
}

export function renderVoucher(app, rerender) {
  app.innerHTML = `
    <div class="screen">
      ${renderHeaderBar({ title: 'Voucher & Promo', backHref: '#/home' })}
      <main class="page-body">
        ${state.vouchers
          .map(
            (v) => `
          <section class="card flex-between gap-3">
            <div class="flex-row gap-3" style="flex:1;">
              <div class="circle-icon ${v.tagTone}" style="border-radius:12px;flex-shrink:0;">
                <span class="material-symbols-outlined">${v.icon}</span>
              </div>
              <div>
                <span style="display:inline-block;font-size:11px;font-weight:700;padding:2px 8px;border-radius:6px;background:${
                  v.tagTone === 'red' ? 'var(--promo-red-soft)' : 'var(--brand-soft)'
                };color:${v.tagTone === 'red' ? 'var(--promo-red-text)' : 'var(--brand-darker)'};">${v.tag}</span>
                <div class="text-sm fw-bold mt-1">${v.title}</div>
                <div class="text-xs text-muted">${v.desc}</div>
              </div>
            </div>
            <button class="btn ${v.claimed ? 'btn-soft' : 'btn-primary'} claim-voucher" data-vid="${v.id}" style="padding:8px 14px;font-size:13px;">
              ${v.claimed ? 'Diklaim' : 'Klaim'}
            </button>
          </section>
        `
          )
          .join('')}
      </main>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('.claim-voucher').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const v = state.vouchers.find((x) => x.id === btn.dataset.vid);
      if (v && !v.claimed) {
        v.claimed = true;
        await api.claimVoucher(v.id);
        showToast(`Voucher "${v.title}" berhasil diklaim!`);
        rerender();
      }
    });
  });
}

export function renderLive(app, rerender) {
  const featured = PRODUCTS.find((p) => p.id === 'kemeja-linen-sage') || PRODUCTS[2];

  app.innerHTML = `
    <div class="screen has-bottom-nav" style="background:#111e1c;position:relative;overflow:hidden;">
      <img src="assets/live-host.png" alt="Live Shopping GayaLokal Official" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;" />
      <div style="position:absolute;inset:0;background:linear-gradient(180deg, rgba(17,30,28,0.75) 0%, rgba(17,30,28,0) 45%, rgba(17,30,28,0.92) 100%);"></div>

      <header class="flex-between" style="position:relative;z-index:2;padding:16px;">
        <div class="flex-row gap-2" style="background:rgba(17,30,28,0.75);padding:5px 12px 5px 6px;border-radius:9999px;color:#fff;">
          <span style="background:var(--promo-red);color:#fff;font-size:11px;font-weight:700;padding:2px 8px;border-radius:9999px;">LIVE</span>
          <span class="text-xs fw-semibold">GayaLokal Official</span>
          <span class="text-xs" style="opacity:0.8;">1,4rb</span>
        </div>
        <a href="#/home" class="icon-btn" style="background:rgba(17,30,28,0.75);color:#fff;border-color:transparent;" aria-label="Tutup Live">
          <span class="material-symbols-outlined">close</span>
        </a>
      </header>

      <div style="position:relative;z-index:2;margin-top:auto;padding:16px 16px 24px;display:flex;flex-direction:column;gap:14px;">
        <div style="align-self:flex-end;display:flex;flex-direction:column;gap:14px;align-items:center;color:#fff;">
          <button id="btn-live-like" class="flex-col" style="align-items:center;gap:4px;color:${state.liveLiked ? '#ff5252' : '#ffffff'};">
            <span class="material-symbols-outlined filled" style="font-size:28px;">favorite</span>
            <span class="text-xs fw-semibold" style="color:#fff;">${(state.liveLikes / 1000).toFixed(1).replace('.', ',')}rb</span>
          </button>
          <button id="btn-live-share" class="flex-col" style="align-items:center;gap:4px;color:#fff;">
            <span class="material-symbols-outlined" style="font-size:26px;">share</span>
            <span class="text-xs fw-semibold">Bagikan</span>
          </button>
        </div>

        <div style="background:rgba(17,30,28,0.85);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,0.14);border-radius:14px;padding:10px 12px;display:flex;align-items:center;gap:10px;color:#fff;">
          <img src="${featured.image}" alt="${featured.shortName}" style="width:48px;height:48px;border-radius:8px;object-fit:cover;" />
          <div style="flex:1;min-width:0;">
            <div class="text-xs fw-semibold" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${featured.shortName}</div>
            <div class="font-display text-sm fw-bold" style="color:var(--brand-primary);">${formatRupiah(featured.price)}</div>
          </div>
          <button id="btn-live-buy" class="btn btn-primary" style="padding:8px 14px;font-size:13px;">Beli</button>
        </div>
      </div>

      ${renderBottomNav('live')}
    </div>
  `;

  app.querySelector('#btn-live-like').addEventListener('click', () => {
    state.liveLiked = !state.liveLiked;
    state.liveLikes += state.liveLiked ? 100 : -100;
    rerender();
  });

  app.querySelector('#btn-live-share').addEventListener('click', () => {
    showToast('Tautan Live Shopping disalin');
  });

  app.querySelector('#btn-live-buy').addEventListener('click', () => {
    addToCart(featured.id, featured.variants[1], 1);
    showToast('Produk Live ditambahkan ke keranjang');
    window.location.hash = '#/cart';
  });
}

export function renderTokoPay(app, rerender) {
  app.innerHTML = `
    <div class="screen">
      <header style="background:var(--brand-primary);padding:16px 16px 28px;border-radius:0 0 24px 24px;color:#00201d;">
        <div class="flex-between">
          <div class="flex-row gap-3">
            <a href="#/home" class="icon-btn on-teal" aria-label="Kembali">
              <span class="material-symbols-outlined">arrow_back</span>
            </a>
            <h1 class="font-display text-lg fw-bold">TokoPay</h1>
          </div>
          ${renderThemeButton(true)}
        </div>
        <div class="flex-between" style="margin-top:18px;align-items:flex-end;">
          <div>
            <div class="text-xs fw-medium">Saldo Aktif</div>
            <div class="font-display text-2xl fw-bold">${formatRupiah(state.user.tokopayBalance)}</div>
          </div>
          <span class="pill-amber" style="border-radius:9999px;">${state.user.coins.toLocaleString('id-ID')} Koin</span>
        </div>
      </header>

      <main class="page-body" style="margin-top:-18px;">
        <section class="card quick-menu">
          ${[
            { label: 'Top Up', icon: 'add_card', action: 'topup' },
            { label: 'Transfer', icon: 'send_money', action: 'transfer' },
            { label: 'Scan QRIS', icon: 'qr_code_scanner', action: 'qris' },
            { label: 'Riwayat', icon: 'history', action: 'history' }
          ]
            .map(
              (a) => `
            <button class="quick-menu-item tokopay-act" data-act="${a.action}">
              <div class="circle-icon teal"><span class="material-symbols-outlined">${a.icon}</span></div>
              <span>${a.label}</span>
            </button>
          `
            )
            .join('')}
        </section>

        <section class="card flex-col gap-3">
          <h2 class="font-display text-md fw-semibold">Tagihan &amp; Isi Ulang</h2>
          <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
            ${[
              { label: 'Pulsa & Data', icon: 'smartphone', color: 'var(--brand-dark)' },
              { label: 'Listrik PLN', icon: 'bolt', color: '#e6a800' },
              { label: 'BPJS', icon: 'health_and_safety', color: 'var(--brand-dark)' }
            ]
              .map(
                (b) => `
              <button class="flex-col gap-1 bill-btn" data-bill="${b.label}" style="background:var(--bg-subtle);padding:12px 8px;border-radius:10px;align-items:center;">
                <span class="material-symbols-outlined" style="color:${b.color};">${b.icon}</span>
                <span class="text-xs fw-medium">${b.label}</span>
              </button>
            `
              )
              .join('')}
          </div>
        </section>

        <section class="card flex-col gap-3">
          <h2 class="font-display text-md fw-semibold">Riwayat Terbaru</h2>
          ${TOKOPAY_HISTORY.map(
            (h) => `
            <div class="flex-between">
              <div>
                <div class="text-sm fw-semibold">${h.title}</div>
                <div class="text-xs text-muted">${h.time}</div>
              </div>
              <span class="text-sm fw-bold ${h.positive ? 'text-teal' : 'text-danger'}">${h.amount}</span>
            </div>
          `
          ).join('')}
        </section>
      </main>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('.tokopay-act').forEach((btn) => {
    btn.addEventListener('click', async () => {
      if (btn.dataset.act === 'topup') {
        const res = await api.topUpTokoPay(100000);
        if (res && typeof res.tokopayBalance === 'number') {
          state.user.tokopayBalance = res.tokopayBalance;
        } else {
          state.user.tokopayBalance += 100000;
        }
        TOKOPAY_HISTORY.unshift({
          title: 'Top Up Instan TokoPay',
          time: 'Baru saja',
          amount: '+Rp100.000',
          positive: true
        });
        showToast('Top Up Rp100.000 berhasil ditambahkan!');
        rerender();
      } else {
        showToast(`Fitur ${btn.innerText.trim()} siap digunakan`);
      }
    });
  });

  app.querySelectorAll('.bill-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      showToast(`Membuka layanan ${btn.dataset.bill}`);
    });
  });
}

let activeNotifTab = 'Pesanan';

export function renderNotifications(app, rerender) {
  const tabs = ['Pesanan', 'Promo', 'Info'];
  const items = NOTIFICATIONS.filter((n) => n.tab === activeNotifTab);

  app.innerHTML = `
    <div class="screen">
      ${renderHeaderBar({ title: 'Notifikasi', backHref: '#/home' })}
      <div class="tabs-row">
        ${tabs
          .map(
            (t) => `<button class="tab-item ${t === activeNotifTab ? 'active' : ''}" data-ntab="${t}">${t}</button>`
          )
          .join('')}
      </div>
      <main class="page-body">
        ${items
          .map(
            (n) => `
          <div class="card flex-row gap-3" style="align-items:flex-start;border-left:${
            n.unread ? '4px solid var(--brand-primary)' : '1px solid var(--border-subtle)'
          };">
            <div class="circle-icon ${n.tone}" style="flex-shrink:0;">
              <span class="material-symbols-outlined">${n.icon}</span>
            </div>
            <div class="flex-col gap-1">
              <div class="text-sm fw-bold">${n.title}</div>
              <p class="text-xs text-muted">${n.body}</p>
              <span class="text-xs fw-semibold text-teal">${n.time}</span>
            </div>
          </div>
        `
          )
          .join('')}
      </main>
    </div>
  `;

  bindThemeToggle(app, rerender);
  app.querySelectorAll('[data-ntab]').forEach((b) => {
    b.addEventListener('click', () => {
      activeNotifTab = b.dataset.ntab;
      rerender();
    });
  });
}

export function renderSellerCenter(app, rerender) {
  app.innerHTML = `
    <div class="screen">
      <header style="background:var(--brand-primary);padding:16px;color:#00201d;">
        <div class="flex-between">
          <div class="flex-row gap-3">
            <a href="#/account" class="icon-btn on-teal" aria-label="Kembali">
              <span class="material-symbols-outlined">arrow_back</span>
            </a>
            <div>
              <h1 class="font-display text-lg fw-bold">Seller Center</h1>
              <div class="text-xs fw-medium">AudioNusa Official</div>
            </div>
          </div>
          <span class="pill-amber" style="border-radius:9999px;">Mode Penjual</span>
        </div>
      </header>

      <main class="page-body">
        <div class="product-grid">
          <div class="card">
            <div class="text-xs text-muted">Omzet Hari Ini</div>
            <div class="font-display text-lg fw-bold text-teal mt-1">Rp4.850.000</div>
            <div class="text-xs fw-semibold text-teal mt-1">+18% vs kemarin</div>
          </div>
          <div class="card">
            <div class="text-xs text-muted">Perlu Dikirim</div>
            <div class="font-display text-lg fw-bold mt-1">12 Pesanan</div>
            <div class="text-xs fw-semibold text-danger mt-1">Batas kirim 16:00</div>
          </div>
        </div>

        <section class="card flex-col gap-3">
          <div class="flex-between">
            <h2 class="font-display text-md fw-semibold">Statistik Penjualan (7 Hari)</h2>
            <span class="text-xs text-muted">1.240 Pengunjung</span>
          </div>
          <div style="display:grid;grid-template-columns:repeat(7,1fr);gap:8px;align-items:end;height:110px;padding-top:10px;">
            ${SELLER_SALES_7D.map(
              (d, i) => `
              <div class="flex-col" style="align-items:center;gap:4px;height:100%;justify-content:flex-end;">
                <div style="width:100%;height:${d.value}%;border-radius:6px 6px 2px 2px;background:${
                  i >= 5 ? 'var(--brand-primary)' : 'rgba(0,169,157,0.45)'
                };"></div>
                <span class="text-xs text-muted">${d.day}</span>
              </div>
            `
            ).join('')}
          </div>
        </section>

        <section class="card" style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;">
          <button id="btn-seller-add" class="flex-col gap-1" style="background:var(--bg-subtle);padding:12px 6px;border-radius:10px;align-items:center;text-align:center;">
            <span class="material-symbols-outlined text-teal">add_box</span>
            <span class="text-xs fw-semibold">Tambah Produk</span>
          </button>
          <button id="btn-seller-resi" class="flex-col gap-1" style="background:var(--bg-subtle);padding:12px 6px;border-radius:10px;align-items:center;text-align:center;">
            <span class="material-symbols-outlined text-teal">print</span>
            <span class="text-xs fw-semibold">Cetak Resi</span>
          </button>
          <button id="btn-seller-ads" class="flex-col gap-1" style="background:var(--bg-subtle);padding:12px 6px;border-radius:10px;align-items:center;text-align:center;">
            <span class="material-symbols-outlined text-teal">campaign</span>
            <span class="text-xs fw-semibold">Iklan &amp; Promo</span>
          </button>
        </section>

        <section class="card flex-between">
          <div>
            <div class="text-xs text-muted">Saldo Penjualan</div>
            <div class="font-display text-xl fw-bold mt-1">Rp12.450.000</div>
          </div>
          <button id="btn-withdraw" class="btn btn-primary">Tarik Dana</button>
        </section>
      </main>
    </div>
  `;

  app.querySelector('#btn-seller-add').addEventListener('click', () => {
    openSheet({
      title: 'Tambah Produk Baru',
      bodyHtml: `
        <form id="add-prod-form" class="flex-col gap-3">
          <div class="input-group">
            <label class="input-label">Nama Produk</label>
            <div class="input-box"><input type="text" id="new-prod-name" placeholder="Contoh: Headphone Studio Pro" required /></div>
          </div>
          <div class="input-group">
            <label class="input-label">Harga (Rp)</label>
            <div class="input-box"><input type="number" id="new-prod-price" placeholder="299000" required /></div>
          </div>
          <button type="submit" class="btn btn-primary btn-full">Terbitkan Produk</button>
        </form>
      `
    });
    document.querySelector('#add-prod-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.querySelector('#new-prod-name').value;
      const price = Number(document.querySelector('#new-prod-price').value);
      const res = await api.addProduct({ name, price });
      if (res && res.product) {
        PRODUCTS.unshift(res.product);
      }
      closeSheet();
      showToast('Produk baru berhasil ditambahkan ke toko');
    });
  });

  app.querySelector('#btn-seller-resi').addEventListener('click', () => {
    showToast('12 resi pengiriman siap dicetak (PDF)');
  });

  app.querySelector('#btn-seller-ads').addEventListener('click', () => {
    showToast('Kampanye Iklan TokoKita aktif');
  });

  app.querySelector('#btn-withdraw').addEventListener('click', () => {
    showToast('Permintaan pencairan dana sedang diproses');
  });
}
