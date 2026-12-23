// Thin client for the portfolio API.
// Production: same-origin Netlify Function at /api (set VITE_API_URL to override).
// Local dev: Django in ../backend on http://localhost:8000/api unless VITE_API_URL is set.

const DEFAULT_BASE = import.meta.env.PROD ? '/api' : 'http://localhost:8000/api';
const BASE = (import.meta.env.VITE_API_URL || DEFAULT_BASE).replace(/\/$/, '');

const ACCESS_KEY = 'portfolio_access';
const REFRESH_KEY = 'portfolio_refresh';

export function getAccessToken() {
  return localStorage.getItem(ACCESS_KEY);
}

export function getRefreshToken() {
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens({ access, refresh }) {
  if (access) localStorage.setItem(ACCESS_KEY, access);
  if (refresh) localStorage.setItem(REFRESH_KEY, refresh);
}

export function clearTokens() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export function isLoggedIn() {
  return Boolean(getAccessToken());
}

async function refreshAccess() {
  const refresh = getRefreshToken();
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE}/auth/token/refresh/`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) {
      clearTokens();
      return false;
    }
    const data = await res.json();
    setTokens({ access: data.access, refresh: data.refresh });
    return true;
  } catch {
    return false;
  }
}

async function parseError(res) {
  let detail = `Request failed (${res.status})`;
  let data = null;
  try {
    data = await res.json();
    if (data && typeof data === 'object') {
      const parts = [];
      for (const [key, value] of Object.entries(data)) {
        const msg = Array.isArray(value) ? value.join(', ') : String(value);
        parts.push(key === 'detail' ? msg : `${key}: ${msg}`);
      }
      if (parts.length) detail = parts.join(' · ');
    }
  } catch {
    // non-JSON error body; keep the status message
  }
  const error = new Error(detail);
  error.status = res.status;
  error.data = data;
  return error;
}

/**
 * Fetch wrapper.
 * @param {string} path  API path relative to BASE, e.g. '/content/'
 * @param {object} options
 *   - auth: attach the JWT and auto-refresh once on 401
 *   - body: object (sent as JSON) | FormData (sent as-is) | undefined
 */
export async function apiFetch(path, { auth = false, body, headers, ...init } = {}, allowRetry = true) {
  const finalHeaders = new Headers(headers || {});
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData;

  if (body !== undefined && !isForm && !finalHeaders.has('Content-Type')) {
    finalHeaders.set('Content-Type', 'application/json');
  }
  if (auth) {
    const token = getAccessToken();
    if (token) finalHeaders.set('Authorization', `Bearer ${token}`);
  }

  let res;
  try {
    res = await fetch(`${BASE}${path}`, {
      ...init,
      headers: finalHeaders,
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    });
  } catch {
    const error = new Error('Cannot reach the server. Check your connection and try again.');
    error.status = 0;
    throw error;
  }

  if (res.status === 401 && auth && allowRetry) {
    const refreshed = await refreshAccess();
    if (refreshed) return apiFetch(path, { auth, body, headers, ...init }, false);
  }

  if (!res.ok) throw await parseError(res);
  if (res.status === 204) return null;
  return res.json();
}

// ── Public reads ─────────────────────────────────────────────

export function getContent() {
  return apiFetch('/content/', { cache: 'no-store' });
}

export function getProfile() {
  return apiFetch('/profile/', { cache: 'no-store' });
}

// ── Auth ─────────────────────────────────────────────────────

export async function login(username, password) {
  const tokens = await apiFetch('/auth/token/', {
    method: 'POST',
    body: { username, password },
  });
  setTokens(tokens);
  return getMe();
}

export function getMe() {
  return apiFetch('/me/', { auth: true });
}

export function logout() {
  clearTokens();
}

// ── Admin writes ─────────────────────────────────────────────

function toFormData(obj) {
  const fd = new FormData();
  for (const [key, value] of Object.entries(obj)) {
    if (value === undefined || value === null) continue;
    if (value instanceof File) {
      fd.append(key, value);
    } else if (typeof value === 'object') {
      fd.append(key, JSON.stringify(value));
    } else {
      fd.append(key, String(value));
    }
  }
  return fd;
}

function hasFile(obj) {
  return Object.values(obj).some((value) => value instanceof File);
}

/** PATCH /profile/ — accepts plain fields plus an optional File under `avatar`. */
export function updateProfile(fields) {
  if (hasFile(fields)) {
    return apiFetch('/profile/', { method: 'PATCH', auth: true, body: toFormData(fields) });
  }
  return apiFetch('/profile/', { method: 'PATCH', auth: true, body: fields });
}

/** Create or update a row in one of: projects, services, experience, education. */
export function saveItem(resource, id, fields) {
  const useForm = hasFile(fields);
  const path = id ? `/${resource}/${id}/` : `/${resource}/`;
  return apiFetch(path, {
    method: id ? 'PATCH' : 'POST',
    auth: true,
    body: useForm ? toFormData(fields) : fields,
  });
}

export function deleteItem(resource, id) {
  return apiFetch(`/${resource}/${id}/`, { method: 'DELETE', auth: true });
}

export { BASE as API_BASE };
