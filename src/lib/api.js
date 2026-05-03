const BASE = import.meta.env.VITE_API_URL || '';

async function request(path, options = {}) {
  const token = localStorage.getItem('admin_token');
  const res = await fetch(`${BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    ...options,
  });

  if (res.status === 401) {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    window.dispatchEvent(new Event('unauthorized'));
    throw new Error('Session expired. Please log in again.');
  }

  const data = await res.json();
  if (!res.ok || data.success === false) {
    throw new Error(data.message || `HTTP ${res.status}`);
  }
  return data.data ?? data;
}

function qs(params = {}) {
  const p = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`).join('&');
  return p ? `?${p}` : '';
}

export const auth = {
  login: (email, password) =>
    request('/api/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }),
};

export const dashboard = { get: () => request('/api/admin/dashboard') };

export const products = {
  list: (params) => request(`/api/products${qs(params)}`),
  getById: (id) => request(`/api/products/${id}`),
  create: (body) => request('/api/products', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/products/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  delete: (id) => request(`/api/products/${id}`, { method: 'DELETE' }),
  restock: (productId, quantity, reference = 'MANUAL') =>
    request(`/api/admin/inventory/${productId}/restock${qs({ quantity, reference })}`, { method: 'POST' }),
};

export const categories = {
  list: () => request('/api/categories'),
  create: (body) => request('/api/categories', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/categories/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deactivate: (id) => request(`/api/categories/${id}`, { method: 'DELETE' }),
};

export const brands = {
  list: () => request('/api/brands'),
  create: (body) => request('/api/brands', { method: 'POST', body: JSON.stringify(body) }),
  update: (id, body) => request(`/api/brands/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deactivate: (id) => request(`/api/brands/${id}`, { method: 'DELETE' }),
};

export const orders = {
  list: (params) => request(`/api/orders${qs(params)}`),
  getById: (id) => request(`/api/orders/${id}`),
  updateStatus: (id, status) =>
    request(`/api/orders/${id}/status${qs({ status })}`, { method: 'PATCH' }),
};

export const payments = {
  list: (params) => request(`/api/payments${qs(params)}`),
};

export const users = {
  list: (params) => request(`/api/admin/users${qs(params)}`),
  getById: (id) => request(`/api/admin/users/${id}`),
  toggleLock: (id) => request(`/api/admin/users/${id}/lock`, { method: 'PATCH' }),
  enable: (id) => request(`/api/admin/users/${id}/enable`, { method: 'PATCH' }),
};
