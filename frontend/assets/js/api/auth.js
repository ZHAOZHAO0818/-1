// 鉴权相关接口：注册、登录、当前用户

import { request, setToken } from './client.js';

async function register(payload) {
  return request('/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function login(payload) {
  const result = await request('/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  if (result?.token) {
    setToken(result.token);
  }

  return result;
}

async function me() {
  return request('/me', { method: 'GET' });
}

async function updateMe(payload) {
  const result = await request('/me', {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });
  if (result?.token) {
    setToken(result.token);
  }
  return result;
}

export { register, login, me, updateMe };
