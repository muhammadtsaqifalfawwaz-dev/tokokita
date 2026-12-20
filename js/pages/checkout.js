import { api } from '../api.js';
import { formatRupiah, PRODUCTS } from '../data.js';
import { bindThemeToggle, renderBottomNav, renderHeaderBar } from '../components.js';
import { getCartSubtotal, showToast, state } from '../state.js';

export function renderCart(app, rerender) {
  const grouped = {};
  state.cart.forEach((item, index) => {
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) return;
    if (!grouped[product.store]) grouped[product.store] = [];
    grouped[product.store].push({ ...item, product, index });
  });

  const subtotal = getCartSubtotal();
  const voucherDiscount = subtotal > 0 ? 10000 : 0;
  const finalTotal = Math.max(0, subtotal - voucherDiscount);

  app.innerHTML = `
    <div class="screen has-bottom-nav" style="padding-bottom:136px;">
      ${renderHeaderBar({ title: 'Keranjang', backHref: '#/home' })}

      <main class="page-body">
        ${
          state.cart.length === 0
            ? `
          <div class="card flex-col gap-3" style="align-items:center;text-align:center;padding:36px 16px;">
            <span class="material-symbols-outlined text-muted" style="font-size:46px;">shopping_cart</span>
            <h2 class="font-display text-md fw-semibold">Keranjang belanjamu kosong</h2>
            <p class="text-sm text-muted">Yuk jelajahi promo Flash Sale dan produk pilihan TokoKita.</p>
            <a href="#/home" class="btn btn-primary mt-2">Mulai Belanja</a>
          </div>
        `
            : Object.entries(grouped)
                .map(
                  ([storeName, items]) => `
            <section class="card flex-col gap-3">
              <div class="flex-between gap-2">
                <div class="flex-row gap-2">
                  <button class="check-box ${items.every((i) => i.selected) ? 'checked' : ''} store-check" data-store="${storeName}" aria-label="Pilih semua dari ${storeName}">
                    ${items.every((i) => i.selected) ? '<span class="material-symbols-outlined" style="font-size:15px;">check</span>' : ''}
                  </button>
                  <span class="material-symbols-outlined filled text-teal" style="font-size:16px;">verified</span>
                  <span class="text-sm fw-semibold">${storeName}</span>
                </div>
                <span class="text-xs fw-semibold" style="padding:4px 8px;border-radius:6px;background:${
                  storeName.includes('Audio') ? 'var(--brand-soft)' : 'var(--promo-amber-soft)'
                };color:${storeName.includes('Audio') ? 'var(--brand-darker)' : 'var(--promo-amber-text)'};">
                  ${storeName.includes('Audio') ? 'Voucher Rp10rb (Aktif)' : 'Gratis Ongkir'}
                </span>
              </div>

              ${items
                .map(
                  (item) => `
                <div class="flex-row gap-3" style="align-items:flex-start;">
                  <button class="check-box ${item.selected ? 'checked' : ''} item-check" data-idx="${item.index}" style="margin-top:24px;" aria-label="Pilih item">
                    ${item.selected ? '<span class="material-symbols-outlined" style="font-size:15px;">check</span>' : ''}
                  </button>
                  <a href="#/product/${item.product.id}">
                    <img src="${item.product.image}" alt="${item.product.shortName}" style="width:74px;height:74px;border-radius:10px;object-fit:cover;background:var(--brand-soft);" />
                  </a>
                  <div class="flex-col gap-1" style="flex:1;min-width:0;">
                    <a href="#/product/${item.product.id}" class="text-sm fw-semibold">${item.product.shortName}</a>
                    <span class="text-xs text-muted">${item.variant}</span>
                    <div class="flex-between mt-2">
                      <span class="font-display text-md fw-bold">${formatRupiah(item.product.price)}</span>
                      <div class="qty-stepper">
                        <button data-qty-dec="${item.index}" aria-label="Kurangi">-</button>
                        <span>${item.qty}</span>
                        <button data-qty-inc="${item.index}" aria-label="Tambah">+</button>
                      </div>
                    </div>
                  </div>
                </div>
              `
                )
                .join('')}
            </section>
          `
                )
                .join('')
        }
      </main>

      ${
        state.cart.length > 0
          ? `
        <div class="sticky-footer above-nav">
          <div>
            <div class="text-xs text-teal fw-semibold">Hemat ${formatRupiah(voucherDiscount)} (Voucher)</div>
            <div class="font-display text-lg fw-bold">${formatRupiah(finalTotal)}</div>
          </div>
          <button id="btn-checkout" class="btn btn-primary" style="min-width:132px;">Checkout</button>
        </div>
      `
          : ''
      }

      ${renderBottomNav('cart')}
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('.item-check').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      state.cart[idx].selected = !state.cart[idx].selected;
      if (state.cart[idx].id) api.patchCart(state.cart[idx].id, { selected: state.cart[idx].selected });
      rerender();
    });
  });

  app.querySelectorAll('.store-check').forEach((btn) => {
    btn.addEventListener('click', () => {
      const storeName = btn.dataset.store;
      const storeItems = state.cart.filter((i) => {
        const p = PRODUCTS.find((x) => x.id === i.productId);
        return p && p.store === storeName;
      });
      const allSelected = storeItems.every((i) => i.selected);
      storeItems.forEach((i) => {
        i.selected = !allSelected;
        if (i.id) api.patchCart(i.id, { selected: i.selected });
      });
      rerender();
    });
  });

  app.querySelectorAll('[data-qty-inc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const item = state.cart[Number(btn.dataset.qtyInc)];
      item.qty += 1;
      if (item.id) api.patchCart(item.id, { qty: item.qty });
      rerender();
    });
  });

  app.querySelectorAll('[data-qty-dec]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.qtyDec);
      const item = state.cart[idx];
      if (item.qty > 1) {
        item.qty -= 1;
        if (item.id) api.patchCart(item.id, { qty: item.qty });
      } else {
        if (item.id) api.deleteCart(item.id);
        state.cart.splice(idx, 1);
        showToast('Produk dihapus dari keranjang');
      }
      rerender();
    });
  });

  const btnCheckout = app.querySelector('#btn-checkout');
  if (btnCheckout) {
    btnCheckout.addEventListener('click', () => {
      if (finalTotal === 0) {
        showToast('Pilih minimal 1 produk untuk checkout', 'info');
        return;
      }
      window.location.hash = '#/checkout';
    });
  }
}

export function renderCheckout(app, rerender) {
  const subtotal = getCartSubtotal() || 497000;
  const couriers = [
    { id: 'sicepat', name: 'SiCepat REG (Gratis Ongkir)', eta: 'Estimasi tiba 21–22 Des', price: 0 },
    { id: 'jne', name: 'JNE REG', eta: 'Estimasi tiba 21–23 Des', price: 14000 },
    { id: 'gojek', name: 'Gojek Instan (3 Jam)', eta: 'Sampai hari ini', price: 22000 }
  ];
  const activeCourier = couriers.find((c) => c.id === state.checkout.courier) || couriers[0];
  const voucherCut = state.checkout.useVoucher ? 10000 : 0;
  const coinCut = state.checkout.useCoins ? 5000 : 0;
  const totalBill = Math.max(0, subtotal + activeCourier.price - voucherCut - coinCut);
  state.checkout.lastTotal = totalBill;

  const paymentMethods = [
    { name: 'QRIS Instan', sub: 'Tanpa biaya admin' },
    { name: 'BCA Virtual Account', sub: 'Cek otomatis' },
    { name: 'TokoPay', sub: `Saldo ${formatRupiah(state.user.tokopayBalance)}` },
    { name: 'Bayar di Tempat (COD)', sub: 'Bayar ke kurir' }
  ];

  app.innerHTML = `
    <div class="screen has-sticky-footer">
      ${renderHeaderBar({ title: 'Checkout', backHref: '#/cart' })}

      <main class="page-body">
        <section class="card flex-col gap-1">
          <div class="flex-between">
            <span class="flex-row gap-1 text-xs fw-semibold text-teal">
              <span class="material-symbols-outlined" style="font-size:15px;">location_on</span>
              Alamat Pengiriman
            </span>
            <a href="#/account" class="link-teal">Ubah</a>
          </div>
          <div class="text-sm fw-bold mt-1">${state.user.name} • ${state.user.phone}</div>
          <p class="text-xs text-muted">${state.user.address}</p>
        </section>

        <section class="card flex-col gap-3">
          <h2 class="font-display text-md fw-semibold">Opsi Pengiriman</h2>
          ${couriers
            .map(
              (c) => `
            <button class="flex-between courier-opt" data-courier="${c.id}" style="padding:12px;border-radius:10px;border:1.5px solid ${
                state.checkout.courier === c.id ? 'var(--brand-primary)' : 'var(--border-subtle)'
              };background:${state.checkout.courier === c.id ? 'var(--brand-soft)' : 'var(--bg-card)'};text-align:left;">
              <div class="flex-row gap-3">
                <span style="width:18px;height:18px;border-radius:9999px;border:5px solid ${
                  state.checkout.courier === c.id ? 'var(--brand-primary)' : 'var(--border-subtle)'
                };background:var(--bg-card);"></span>
                <div>
                  <div class="text-sm fw-semibold">${c.name}</div>
                  <div class="text-xs text-muted">${c.eta}</div>
                </div>
              </div>
              <span class="text-sm fw-bold ${c.price === 0 ? 'text-teal' : ''}">${formatRupiah(c.price)}</span>
            </button>
          `
            )
            .join('')}
        </section>

        <section class="card flex-col gap-3">
          <button id="toggle-voucher" class="flex-between">
            <span class="text-sm fw-semibold">Voucher Toko (-Rp10.000)</span>
            <span class="check-box ${state.checkout.useVoucher ? 'checked' : ''}">
              ${state.checkout.useVoucher ? '<span class="material-symbols-outlined" style="font-size:15px;">check</span>' : ''}
            </span>
          </button>
          <button id="toggle-coins" class="flex-between">
            <span class="text-sm fw-semibold">Tukar 5.000 Koin TokoKita (-Rp5.000)</span>
            <span class="check-box ${state.checkout.useCoins ? 'checked' : ''}">
              ${state.checkout.useCoins ? '<span class="material-symbols-outlined" style="font-size:15px;">check</span>' : ''}
            </span>
          </button>
        </section>

        <section class="card flex-col gap-3">
          <h2 class="font-display text-md fw-semibold">Metode Pembayaran</h2>
          <div class="product-grid">
            ${paymentMethods
              .map(
                (pm) => `
              <button class="payment-opt" data-pm="${pm.name}" style="padding:12px;border-radius:10px;border:1.5px solid ${
                  state.checkout.paymentMethod === pm.name ? 'var(--brand-primary)' : 'var(--border-subtle)'
                };background:${state.checkout.paymentMethod === pm.name ? 'var(--brand-soft)' : 'var(--bg-card)'};text-align:left;">
                <div class="text-sm fw-semibold">${pm.name}</div>
                <div class="text-xs text-muted mt-1">${pm.sub}</div>
              </button>
            `
              )
              .join('')}
          </div>
        </section>
      </main>

      <footer class="sticky-footer">
        <div>
          <div class="text-xs text-muted">Total Tagihan</div>
          <div class="font-display text-lg fw-bold">${formatRupiah(totalBill)}</div>
        </div>
        <button id="btn-pay-now" class="btn btn-primary" style="min-width:150px;">Bayar Sekarang</button>
      </footer>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelectorAll('.courier-opt').forEach((b) => {
    b.addEventListener('click', () => {
      state.checkout.courier = b.dataset.courier;
      rerender();
    });
  });

  app.querySelector('#toggle-voucher').addEventListener('click', () => {
    state.checkout.useVoucher = !state.checkout.useVoucher;
    rerender();
  });

  app.querySelector('#toggle-coins').addEventListener('click', () => {
    state.checkout.useCoins = !state.checkout.useCoins;
    rerender();
  });

  app.querySelectorAll('.payment-opt').forEach((b) => {
    b.addEventListener('click', () => {
      state.checkout.paymentMethod = b.dataset.pm;
      rerender();
    });
  });

  app.querySelector('#btn-pay-now').addEventListener('click', () => {
    const orderNum = 'TK-20261220-' + Math.floor(100 + Math.random() * 900);
    state.checkout.lastOrderId = orderNum;
    window.location.hash = '#/payment';
  });
}

export function renderPaymentQRIS(app, rerender) {
  const total = state.checkout.lastTotal || 488000;
  const orderId = state.checkout.lastOrderId || 'TK-20261220-881';

  app.innerHTML = `
    <div class="screen">
      ${renderHeaderBar({ title: 'Pembayaran QRIS', backHref: '#/checkout' })}

      <main class="page-body">
        <div class="flex-between" style="padding:12px 14px;border-radius:12px;background:var(--promo-red-soft);color:var(--promo-red-text);">
          <span class="flex-row gap-2 text-sm fw-semibold">
            <span class="material-symbols-outlined" style="font-size:18px;">schedule</span>
            Selesaikan Pembayaran
          </span>
          <span class="font-display text-sm fw-bold">23:59:12</span>
        </div>

        <section class="card flex-col gap-3" style="align-items:center;text-align:center;padding:18px;">
          <div class="flex-between w-full">
            <div style="text-align:left;">
              <div class="text-sm fw-bold">QRIS • TokoKita</div>
              <div class="text-xs text-muted">NMID: ID1020304050</div>
            </div>
            <span class="badge-official">Verifikasi Otomatis</span>
          </div>

          <div class="divider"></div>

          <div style="padding:16px;border:1px solid var(--border-subtle);border-radius:16px;background:#ffffff;">
            <svg width="168" height="168" viewBox="0 0 120 120" fill="none" aria-label="QR Code TokoKita">
              <rect x="6" y="6" width="32" height="32" rx="4" stroke="#1f2933" stroke-width="5"/>
              <rect x="15" y="15" width="14" height="14" rx="2" fill="#00a99d"/>
              <rect x="82" y="6" width="32" height="32" rx="4" stroke="#1f2933" stroke-width="5"/>
              <rect x="91" y="15" width="14" height="14" rx="2" fill="#00a99d"/>
              <rect x="6" y="82" width="32" height="32" rx="4" stroke="#1f2933" stroke-width="5"/>
              <rect x="15" y="91" width="14" height="14" rx="2" fill="#00a99d"/>
              <rect x="50" y="50" width="20" height="20" rx="4" fill="#00a99d"/>
              <rect x="48" y="10" width="8" height="8" fill="#1f2933"/>
              <rect x="64" y="18" width="8" height="8" fill="#1f2933"/>
              <rect x="48" y="28" width="8" height="8" fill="#1f2933"/>
              <rect x="12" y="50" width="8" height="8" fill="#1f2933"/>
              <rect x="28" y="58" width="8" height="8" fill="#1f2933"/>
              <rect x="84" y="50" width="8" height="8" fill="#1f2933"/>
              <rect x="102" y="58" width="8" height="8" fill="#1f2933"/>
              <rect x="50" y="84" width="8" height="8" fill="#1f2933"/>
              <rect x="64" y="96" width="8" height="8" fill="#1f2933"/>
              <rect x="84" y="84" width="12" height="12" fill="#1f2933"/>
              <rect x="102" y="102" width="12" height="12" fill="#1f2933"/>
              <rect x="84" y="102" width="12" height="12" fill="#1f2933"/>
              <rect x="102" y="84" width="12" height="12" fill="#1f2933"/>
            </svg>
          </div>

          <div>
            <div class="text-xs text-muted">Total Tagihan</div>
            <div class="font-display text-2xl fw-bold text-teal">${formatRupiah(total)}</div>
            <div class="text-xs text-muted mt-1">Order #${orderId}</div>
          </div>

          <div class="flex-row gap-3 w-full mt-1">
            <button id="btn-save-qr" class="btn btn-outline" style="flex:1;">
              <span class="material-symbols-outlined" style="font-size:18px;">download</span>
              <span>Simpan QR</span>
            </button>
            <button id="btn-check-status" class="btn btn-primary" style="flex:1;">Cek Status</button>
          </div>
        </section>

        <section class="card flex-col gap-2">
          <h2 class="font-display text-md fw-semibold">Cara Bayar dengan QRIS</h2>
          <p class="text-sm text-muted">1. Buka aplikasi m-banking atau e-wallet (GoPay, OVO, DANA, ShopeePay, BCA Mobile).</p>
          <p class="text-sm text-muted">2. Pilih menu <strong>Scan / Bayar QRIS</strong> lalu arahkan ke kode QR di atas.</p>
          <p class="text-sm text-muted">3. Periksa nama merchant <strong>TokoKita</strong> dan nominal <strong>${formatRupiah(total)}</strong>, lalu masukkan PIN.</p>
        </section>
      </main>
    </div>
  `;

  bindThemeToggle(app, rerender);

  app.querySelector('#btn-save-qr').addEventListener('click', () => {
    showToast('Gambar QRIS disimpan ke perangkat');
  });

  app.querySelector('#btn-check-status').addEventListener('click', async () => {
    const res = await api.checkout({
      total,
      courier: state.checkout.courier,
      paymentMethod: state.checkout.paymentMethod,
      useCoins: state.checkout.useCoins
    });
    if (res && res.order) {
      state.checkout.lastOrderId = res.order.id;
      state.orders.unshift(res.order);
    } else {
      state.orders.unshift({
        id: orderId,
        status: 'Dikemas',
        store: 'AudioNusa Official',
        productId: 'tws-earbuds-pro',
        productName: 'Pesanan TokoKita (' + state.checkout.paymentMethod + ')',
        variant: 'Siap diproses penjual',
        image: 'assets/product-tws.png',
        total,
        courier: 'SiCepat REG',
        tracking: [
          { text: 'Pembayaran berhasil diverifikasi otomatis', time: 'Baru saja • Jakarta Selatan', active: true }
        ],
        reviewed: false
      });
    }
    state.cart = state.cart.filter((i) => !i.selected);
    window.location.hash = '#/payment-success';
  });
}

export function renderPaymentSuccess(app, rerender) {
  app.innerHTML = `
    <div class="screen" style="background:var(--bg-card);justify-content:center;align-items:center;padding:24px;text-align:center;">
      <div style="width:84px;height:84px;border-radius:9999px;background:var(--brand-soft);color:var(--brand-primary);display:flex;align-items:center;justify-content:center;margin-bottom:20px;">
        <span class="material-symbols-outlined filled" style="font-size:48px;">check_circle</span>
      </div>
      <h1 class="font-display text-2xl fw-bold">Pembayaran Berhasil!</h1>
      <p class="text-base text-muted mt-2" style="max-width:300px;">
        Pesanan <strong>#${state.checkout.lastOrderId}</strong> sebesar <strong>${formatRupiah(state.checkout.lastTotal)}</strong> sedang diproses oleh penjual.
      </p>
      <div class="flex-col gap-3 w-full mt-3" style="margin-top:28px;">
        <a href="#/orders" class="btn btn-primary btn-full">Lihat Pesanan Saya</a>
        <a href="#/home" class="btn btn-soft btn-full">Kembali ke Beranda</a>
      </div>
    </div>
  `;
}
