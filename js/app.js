import { api } from './api.js';
import { closeSheet } from './components.js';
import { NOTIFICATIONS, PRODUCTS, TOKOPAY_HISTORY } from './data.js';
import { initTheme, state } from './state.js';
import { renderLogin, renderOnboarding } from './pages/auth.js';
import { renderCategory, renderHome, renderSearch } from './pages/home.js';
import { renderChat, renderProductDetail, renderStore } from './pages/product.js';
import {
  renderCart,
  renderCheckout,
  renderPaymentQRIS,
  renderPaymentSuccess
} from './pages/checkout.js';
import {
  renderAccount,
  renderLive,
  renderNotifications,
  renderOrders,
  renderSellerCenter,
  renderTokoPay,
  renderVoucher,
  renderWishlist
} from './pages/account.js';

const appEl = document.getElementById('app');

async function hydrateFromBackend() {
  const data = await api.bootstrap();
  if (!data) return;
  if (data.user) Object.assign(state.user, data.user);
  if (Array.isArray(data.products) && data.products.length) {
    PRODUCTS.splice(0, PRODUCTS.length, ...data.products);
  }
  if (Array.isArray(data.cart)) state.cart = data.cart;
  if (Array.isArray(data.wishlist)) state.wishlist = data.wishlist;
  if (Array.isArray(data.vouchers)) state.vouchers = data.vouchers;
  if (Array.isArray(data.orders)) state.orders = data.orders;
  if (Array.isArray(data.chatMessages)) state.chatMessages = data.chatMessages;
  if (Array.isArray(data.notifications)) {
    NOTIFICATIONS.splice(0, NOTIFICATIONS.length, ...data.notifications);
  }
  if (Array.isArray(data.tokopayHistory)) {
    TOKOPAY_HISTORY.splice(0, TOKOPAY_HISTORY.length, ...data.tokopayHistory);
  }
  renderRoute();
}

function renderRoute() {
  const rawHash = window.location.hash || '#/home';
  const [pathPart, queryPart] = rawHash.replace(/^#/, '').split('?');
  const params = new URLSearchParams(queryPart || '');
  const path = pathPart || '/home';

  closeSheet();
  window.scrollTo(0, 0);

  if (path === '/onboarding') return renderOnboarding(appEl, renderRoute);
  if (path === '/login') return renderLogin(appEl, renderRoute);
  if (path === '/home') return renderHome(appEl, renderRoute);
  if (path === '/category') return renderCategory(appEl, renderRoute, params);
  if (path === '/search') return renderSearch(appEl, renderRoute, params);
  if (path.startsWith('/product/')) {
    const id = path.replace('/product/', '');
    return renderProductDetail(appEl, renderRoute, id);
  }
  if (path === '/store') return renderStore(appEl, renderRoute, params);
  if (path === '/chat') return renderChat(appEl, renderRoute, params);
  if (path === '/cart') return renderCart(appEl, renderRoute);
  if (path === '/checkout') return renderCheckout(appEl, renderRoute);
  if (path === '/payment') return renderPaymentQRIS(appEl, renderRoute);
  if (path === '/payment-success') return renderPaymentSuccess(appEl, renderRoute);
  if (path === '/orders') return renderOrders(appEl, renderRoute);
  if (path === '/wishlist') return renderWishlist(appEl, renderRoute);
  if (path === '/voucher') return renderVoucher(appEl, renderRoute);
  if (path === '/live') return renderLive(appEl, renderRoute);
  if (path === '/tokopay') return renderTokoPay(appEl, renderRoute);
  if (path === '/account') return renderAccount(appEl, renderRoute);
  if (path === '/notifications') return renderNotifications(appEl, renderRoute);
  if (path === '/seller') return renderSellerCenter(appEl, renderRoute);

  return renderHome(appEl, renderRoute);
}

document.addEventListener('click', (e) => {
  if (e.target.closest('[data-action="close-sheet"]')) {
    closeSheet();
  }
});

initTheme();
window.addEventListener('hashchange', renderRoute);
renderRoute();
hydrateFromBackend();
