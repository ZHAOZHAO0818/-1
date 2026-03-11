// 统一 API 客户端：集中处理 baseURL、token、错误

function resolveApiBase() {
  if (typeof window === 'undefined') {
    return '/api';
  }

  // Static pages are served by the same Express app in both local Docker and production.
  return '/api';
}

const API_BASE = resolveApiBase();

function getToken() {
  return localStorage.getItem('auth_token') || '';
}

function setToken(token) {
  if (token) {
    localStorage.setItem('auth_token', token);
  }
}

function clearToken() {
  localStorage.removeItem('auth_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const resp = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  let data = null;
  try {
    data = await resp.json();
  } catch {
    data = null;
  }

  if (!resp.ok) {
    const message = data?.message || 'Request failed';
    const err = new Error(message);
    err.status = resp.status;
    err.payload = data;
    throw err;
  }

  return data;
}

export { request, getToken, setToken, clearToken };
