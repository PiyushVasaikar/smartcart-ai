/**
 * SmartCart AI — API client for web dashboard
 * Routes through Vite proxy (/api) on :5173, or targets backend (:3001 / configured URL)
 * when embedded inside Streamlit or standalone builds.
 */

function resolveApiBase() {
  if (typeof window === 'undefined') return '/api';
  if (window.__SMARTCART_API_BASE__) {
    const clean = String(window.__SMARTCART_API_BASE__).replace(/\/+$/, '');
    return clean.endsWith('/api') ? clean : `${clean}/api`;
  }
  if (window.location.port === '5173' || window.location.port === '3001') {
    return '/api';
  }
  if (
    window.location.protocol === 'about:' ||
    window.location.pathname.includes('srcdoc') ||
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1'
  ) {
    return 'http://localhost:3001/api';
  }
  return '/api';
}

export const BASE = resolveApiBase();

export function apiUrl(path) {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${normalized}`;
}

const ASSET_CACHE_BUSTER = 'v=20261215b';

export function assetUrl(path) {
  if (!path || typeof path !== 'string') return path;
  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:')
  ) {
    return path;
  }
  const isLocalAsset = path.startsWith('/logos/') || path.startsWith('/products/');
  let resolved = path;
  if (
    typeof window !== 'undefined' &&
    window.__SMARTCART_STREAMLIT__ &&
    window.__SMARTCART_ASSET_BASE__ &&
    isLocalAsset &&
    !path.startsWith('/app/static/')
  ) {
    resolved = `${window.__SMARTCART_ASSET_BASE__.replace(/\/+$/, '')}${path}`;
  }
  if ((isLocalAsset || resolved.includes('/app/static/')) && !resolved.includes('v=')) {
    const sep = resolved.includes('?') ? '&' : '?';
    resolved = `${resolved}${sep}${ASSET_CACHE_BUSTER}`;
  }
  return resolved;
}

async function request(path, options = {}) {
  const url = apiUrl(path);
  const res = await fetch(url, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    const err = new Error(data.error || `API error ${res.status}`);
    err.status = res.status;
    err.notFound = Boolean(data.notFound || res.status === 404);
    err.data = data;
    throw err;
  }
  return data;
}

export const api = {
  // System
  health: () => request('/health'),
  stats: () => request('/stats'),

  // Products
  getProducts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/products${q ? '?' + q : ''}`);
  },
  getProduct: (id) => request(`/products/${id}`),
  createProduct: (body) => request('/products', { method: 'POST', body: JSON.stringify(body) }),
  getPriceHistory: (id, days = 90) => request(`/products/${id}/history?days=${days}`),
  getAnalysis: (id) => request(`/products/${id}/analysis`),
  getRecommendation: (id, params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/products/${id}/recommendation${q ? '?' + q : ''}`);
  },
  addObservation: (id, body) => request(`/products/${id}/observations`, { method: 'POST', body: JSON.stringify(body) }),
  compareProducts: (idA, idB) => request(`/products/${idA}/compare/${idB}`),

  // Watchlist
  getWatchlist: () => request('/watchlist'),
  addToWatchlist: (body) => request('/watchlist', { method: 'POST', body: JSON.stringify(body) }),
  updateTargetPrice: (id, targetPrice) => request(`/watchlist/${id}`, { method: 'PATCH', body: JSON.stringify({ targetPrice }) }),
  removeFromWatchlist: (id) => request(`/watchlist/${id}`, { method: 'DELETE' }),
  getAlerts: (params = {}) => {
    const q = new URLSearchParams(params).toString();
    return request(`/watchlist/alerts${q ? '?' + q : ''}`);
  },
  markAlertRead: (id) => request(`/watchlist/alerts/${id}/read`, { method: 'PATCH' }),
  markAllAlertsRead: () => request('/watchlist/alerts/mark-all-read', { method: 'POST' }),

  // Backend Customer Authentication & Persistence
  signup: (body) => request('/auth/signup', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  googleAuth: (body) => request('/auth/google', { method: 'POST', body: JSON.stringify(body) }),
  getMe: (email) => request(`/auth/me?email=${encodeURIComponent(email)}`),
  upgradePlan: (body) => request('/auth/upgrade-plan', { method: 'POST', body: JSON.stringify(body) }),
  getUserOrders: (email) => request(`/auth/orders?email=${encodeURIComponent(email)}`),
  saveUserOrder: (body) => request('/auth/orders', { method: 'POST', body: JSON.stringify(body) }),
  getRegisteredUsers: () => request('/auth/users'),

  // Plan Subscriptions & Admin Verifications
  getPlanRequests: (email) => request(`/auth/plan-requests${email ? '?email=' + encodeURIComponent(email) : ''}`),
  submitPlanRequest: (body) => request('/auth/plan-requests', { method: 'POST', body: JSON.stringify(body) }),
  verifyPlanRequest: (id, body) => request(`/auth/plan-requests/${id}/verify`, { method: 'POST', body: JSON.stringify(body) }),
};
