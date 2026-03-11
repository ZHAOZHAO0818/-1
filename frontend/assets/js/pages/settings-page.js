import { me, updateMe } from '../api/auth.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';

const state = {
  currentUser: null,
  avatarData: '',
};

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}

async function compressImageFile(file) {
  const raw = await readFileAsDataUrl(file);
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error('图片解析失败'));
    image.src = raw;
  });
  const maxSide = 640;
  const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
  const width = Math.max(Math.round(image.width * ratio), 1);
  const height = Math.max(Math.round(image.height * ratio), 1);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return raw;
  }
  ctx.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

function updateHeader() {
  const userArea = document.getElementById('user-area');
  const guestArea = document.getElementById('guest-area');
  const nameNode = document.getElementById('username-display');
  const avatarNode = document.getElementById('user-avatar');

  if (!state.currentUser) {
    userArea?.classList.add('hidden');
    guestArea?.classList.remove('hidden');
    return;
  }

  userArea?.classList.remove('hidden');
  guestArea?.classList.add('hidden');
  if (nameNode) {
    nameNode.textContent = state.currentUser.username;
  }
  if (avatarNode) {
    avatarNode.src = state.avatarData || '../assets/icons/badge.png';
  }
}

function renderFormValues() {
  document.getElementById('username-input').value = state.currentUser?.username || '';
  document.getElementById('avatar-preview').src = state.avatarData || '../assets/icons/badge.png';
  updateHeader();
}

async function syncSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    window.location.href = 'forum.html?auth=login';
    return;
  }

  try {
    const result = await me();
    state.currentUser = result.user;
    state.avatarData = result.user?.avatar || localStorage.getItem('avatar') || '';
    localStorage.setItem('username', result.user.username);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('avatar', state.avatarData || '');
  } catch {
    clearToken();
    localStorage.removeItem('username');
    localStorage.removeItem('avatar');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = 'forum.html?auth=login';
    return;
  }

  renderFormValues();
}

function bindAvatarForm() {
  document.getElementById('avatar-pick-btn')?.addEventListener('click', () => {
    document.getElementById('avatar-input')?.click();
  });

  document.getElementById('avatar-input')?.addEventListener('change', async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    try {
      state.avatarData = await compressImageFile(file);
      document.getElementById('avatar-preview').src = state.avatarData;
      await updateMe({ avatar: state.avatarData });
      localStorage.setItem('avatar', state.avatarData);
      showToast('头像已更新', 'success');
      await syncSession();
    } catch (error) {
      showToast(error.message || '头像更新失败', 'error');
    }
    event.target.value = '';
  });
}

function bindUsernameForm() {
  document.getElementById('username-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = String(document.getElementById('username-input')?.value || '').trim();
    if (!username) {
      showToast('用户名不能为空', 'error');
      return;
    }
    try {
      const result = await updateMe({ username });
      state.currentUser = result.user;
      localStorage.setItem('username', result.user.username);
      showToast('用户名已更新，请使用新用户名登录', 'success');
      await syncSession();
    } catch (error) {
      showToast(error.message || '用户名更新失败', 'error');
    }
  });
}

function bindPasswordForm() {
  document.getElementById('password-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const currentPassword = String(document.getElementById('current-password')?.value || '');
    const newPassword = String(document.getElementById('new-password')?.value || '');
    const confirmPassword = String(document.getElementById('confirm-password')?.value || '');

    if (!currentPassword || !newPassword || !confirmPassword) {
      showToast('请完整填写密码项', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast('两次新密码输入不一致', 'error');
      return;
    }

    try {
      await updateMe({
        current_password: currentPassword,
        new_password: newPassword,
      });
      document.getElementById('password-form')?.reset();
      showToast('密码已更新', 'success');
    } catch (error) {
      showToast(error.message || '密码更新失败', 'error');
    }
  });
}

function bindLogout() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.removeItem('username');
    localStorage.removeItem('avatar');
    localStorage.setItem('isLoggedIn', 'false');
    window.location.href = 'forum.html';
  });
}

function initStarfield() {
  const canvas = document.getElementById('starfield');
  if (!canvas) {
    return;
  }
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return;
  }

  const resize = () => {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize);

  const stars = Array.from({ length: 180 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.4 + 0.2,
    s: Math.random() * 0.45 + 0.05,
  }));

  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#d4af37';
    for (const star of stars) {
      star.y += star.s;
      if (star.y > canvas.height) {
        star.y = -2;
        star.x = Math.random() * canvas.width;
      }
      ctx.globalAlpha = 0.35 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

async function init() {
  initStarfield();
  bindAvatarForm();
  bindUsernameForm();
  bindPasswordForm();
  bindLogout();
  await syncSession();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});

