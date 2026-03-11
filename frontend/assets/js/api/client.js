// 统一 API 客户端：集中处理 baseURL、token、错误

function resolveApiBase() {
  if (typeof window === 'undefined') {
    return '/api';
  }

  // 同源后端（推荐）
  if (window.location.port === '5000') {
    return '/api';
  }

  // 本地开发：前端跑在其它端口时，回退到后端默认端口 5000
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return `${window.location.protocol}//${window.location.hostname}:5000/api`;
  }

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
