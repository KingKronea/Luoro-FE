const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000/v1';

function getToken() {
  return localStorage.getItem('luoro_token');
}

function buildHeaders() {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = `Bearer ${token}`;
  return headers;
}

async function handleResponse(res) {
  if (!res.ok) {
    let errorPayload;
    try { errorPayload = await res.json(); } catch { throw { code: 'UNKNOWN', message: res.statusText }; }
    const err = errorPayload?.error || {};
    throw { code: err.code || 'UNKNOWN', message: err.message || res.statusText };
  }
  if (res.status === 204) return null;
  return res.json();
}

export const client = {
  async get(path, params) {
    let url = `${BASE_URL}${path}`;
    if (params && Object.keys(params).length > 0) {
      const qs = new URLSearchParams(
        Object.entries(params).filter(([, v]) => v !== undefined && v !== null && v !== '')
      ).toString();
      if (qs) url += `?${qs}`;
    }
    return handleResponse(await fetch(url, { method: 'GET', headers: buildHeaders() }));
  },
  async post(path, body) {
    return handleResponse(
      await fetch(`${BASE_URL}${path}`, { method: 'POST', headers: buildHeaders(), body: JSON.stringify(body) })
    );
  },
  async put(path, body) {
    return handleResponse(
      await fetch(`${BASE_URL}${path}`, { method: 'PUT', headers: buildHeaders(), body: JSON.stringify(body) })
    );
  },
  async del(path) {
    return handleResponse(await fetch(`${BASE_URL}${path}`, { method: 'DELETE', headers: buildHeaders() }));
  },
};
