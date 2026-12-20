async function request(path, options = {}) {
  try {
    const res = await fetch(path, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      ...options
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

export const api = {
  bootstrap: () => request('/api/bootstrap'),
  updateUser: (data) => request('/api/user', { method: 'PUT', body: JSON.stringify(data) }),
  addCart: (data) => request('/api/cart', { method: 'POST', body: JSON.stringify(data) }),
  patchCart: (id, data) => request(`/api/cart/${id}`, { method: 'PATCH', body: JSON.stringify(data) }),
  deleteCart: (id) => request(`/api/cart/${id}`, { method: 'DELETE' }),
  toggleWishlist: (productId) =>
    request('/api/wishlist/toggle', { method: 'POST', body: JSON.stringify({ productId }) }),
  claimVoucher: (id) => request(`/api/vouchers/${id}/claim`, { method: 'POST', body: '{}' }),
  checkout: (data) => request('/api/checkout', { method: 'POST', body: JSON.stringify(data) }),
  confirmOrder: (id) => request(`/api/orders/${id}/confirm`, { method: 'POST', body: '{}' }),
  reviewOrder: (id, data) =>
    request(`/api/orders/${id}/review`, { method: 'POST', body: JSON.stringify(data) }),
  topUpTokoPay: (amount) =>
    request('/api/tokopay/topup', { method: 'POST', body: JSON.stringify({ amount }) }),
  sendChat: (text) => request('/api/chat', { method: 'POST', body: JSON.stringify({ text }) }),
  addProduct: (data) => request('/api/products', { method: 'POST', body: JSON.stringify(data) })
};
