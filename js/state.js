import { api } from './api.js';
import { INITIAL_ORDERS, VOUCHERS, PRODUCTS } from './data.js';

const THEME_KEY = 'tokokita_theme';

export const state = {
  theme: localStorage.getItem(THEME_KEY) || 'light',
  user: {
    name: 'Budi Santoso',
    phone: '0812-8890-4321',
    address: 'Jl. Kemang Raya No. 45, Mampang Prapatan, Jakarta Selatan 12730',
    city: 'Jakarta Selatan',
    tier: 'Member Gold',
    coins: 12400,
    tokopayBalance: 850000
  },
  onboardingSlide: 0,
  searchQuery: '',
  selectedCategory: 'Elektronik',
  wishlist: ['tws-earbuds-pro', 'kemeja-linen-sage'],
  cart: [
    {
      productId: 'tws-earbuds-pro',
      variant: 'Hitam Matte',
      qty: 1,
      selected: true
    },
    {
      productId: 'kemeja-linen-sage',
      variant: 'Ukuran L',
      qty: 2,
      selected: true
    }
  ],
  checkout: {
    courier: 'sicepat',
    useVoucher: true,
    useCoins: false,
    paymentMethod: 'QRIS Instan',
    lastOrderId: 'TK-20261220-881',
    lastTotal: 488000
  },
  orders: JSON.parse(JSON.stringify(INITIAL_ORDERS)),
  vouchers: JSON.parse(JSON.stringify(VOUCHERS)),
  chatMessages: [
    {
      from: 'buyer',
      text: 'Halo kak, untuk varian Hitam Matte apakah ready dan bisa kirim hari ini?',
      time: '14:10'
    },
    {
      from: 'seller',
      text: 'Halo kak! Ready stok ya, pesanan sebelum jam 16.00 WIB langsung kami kirim hari ini juga.',
      time: '14:11'
    }
  ],
  sellerProducts: [...PRODUCTS],
  liveLikes: 8200,
  liveLiked: false
};

export function toggleTheme() {
  state.theme = state.theme === 'light' ? 'dark' : 'light';
  document.documentElement.setAttribute('data-theme', state.theme);
  localStorage.setItem(THEME_KEY, state.theme);
}

export function initTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
}

export function getCartCount() {
  return state.cart.reduce((sum, item) => sum + item.qty, 0);
}

export function getCartSubtotal() {
  return state.cart.reduce((sum, item) => {
    if (!item.selected) return sum;
    const product = PRODUCTS.find((p) => p.id === item.productId);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
}

export function addToCart(productId, variant, qty = 1) {
  const product = PRODUCTS.find((p) => p.id === productId);
  if (!product) return;
  const chosenVariant = variant || product.variants[0];
  const existing = state.cart.find(
    (item) => item.productId === productId && item.variant === chosenVariant
  );
  if (existing) {
    existing.qty += qty;
    existing.selected = true;
  } else {
    state.cart.push({
      productId,
      variant: chosenVariant,
      qty,
      selected: true
    });
  }
  api.addCart({ productId, variant: chosenVariant, qty }).then((res) => {
    if (res && Array.isArray(res.cart)) state.cart = res.cart;
  });
}

export function showToast(message, icon = 'check_circle') {
  const root = document.getElementById('toast-root');
  if (!root) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<span class="material-symbols-outlined" style="color:#00a99d;font-size:18px;">${icon}</span><span>${message}</span>`;
  root.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 2400);
}
