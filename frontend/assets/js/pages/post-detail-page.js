import { me } from '../api/auth.js';
import {
  fetchPost,
  addComment,
  likePost,
  favoritePost,
  sharePost,
  fetchPostStatuses,
} from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';

const state = {
  currentUser: null,
  postId: '',
  post: null,
};

function escapeHTML(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatDate(value) {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  return date.toLocaleString();
}

function normalizeImagesForRender(images) {
  if (Array.isArray(images)) {
    return images
      .map((item) => String(item || '').trim())
      .filter(Boolean);
  }
  if (typeof images === 'string') {
    const value = images.trim();
    return value ? [value] : [];
  }
  return [];
}

function ensureImagePreviewModal() {
  let modal = document.getElementById('image-preview-modal');
  if (modal) {
    return modal;
  }

  modal = document.createElement('div');
  modal.id = 'image-preview-modal';
  modal.className = 'fixed inset-0 z-[80] hidden items-center justify-center bg-black/85 p-4';
  modal.innerHTML = `
    <button
      type="button"
      id="image-preview-close"
      class="absolute top-4 right-4 h-10 w-10 rounded-full border border-white/30 text-white hover:bg-white/10"
      aria-label="关闭图片预览"
    >
      <i class="fas fa-times"></i>
    </button>
    <img
      id="image-preview-content"
      src=""
      alt="图片预览"
      class="max-w-[95vw] max-h-[90vh] object-contain rounded-lg border border-royal-gold/30 shadow-2xl bg-black/40"
    />
  `;
  document.body.appendChild(modal);

  const close = () => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  };

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      close();
    }
  });
  modal.querySelector('#image-preview-close')?.addEventListener('click', close);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.classList.contains('hidden')) {
      close();
    }
  });

  return modal;
}

function openImagePreview(src, alt = '图片预览') {
  const modal = ensureImagePreviewModal();
  const image = modal.querySelector('#image-preview-content');
  if (!image || !src) {
    return;
  }
  image.src = src;
  image.alt = alt;
  modal.classList.remove('hidden');
  modal.classList.add('flex');
}

function updateUserBar() {
  const userArea = document.getElementById('user-area');
  const guestArea = document.getElementById('guest-area');
  const nameNode = document.getElementById('username-display');
  const avatarNode = document.getElementById('user-avatar');
  const avatar = state.currentUser?.avatar || localStorage.getItem('avatar') || '../assets/icons/badge.png';

  if (state.currentUser) {
    userArea?.classList.remove('hidden');
    guestArea?.classList.add('hidden');
    if (nameNode) {
      nameNode.textContent = state.currentUser.username;
    }
    if (avatarNode) {
      avatarNode.src = avatar;
    }
  } else {
    userArea?.classList.add('hidden');
    guestArea?.classList.remove('hidden');
  }
}

function renderComments() {
  const list = document.getElementById('comment-list');
  const empty = document.getElementById('comment-empty');
  if (!list || !empty) {
    return;
  }

  list.innerHTML = '';
  const comments = Array.isArray(state.post?.comments) ? state.post.comments : [];
  empty.classList.toggle('hidden', comments.length > 0);

  comments.forEach((comment) => {
    const images = normalizeImagesForRender(comment.images);
    const imageHtml = images.length
      ? `<div class="mt-2 grid grid-cols-2 md:grid-cols-3 gap-2">${images
          .map(
            (url) =>
              `<img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="评论图片" class="w-full max-h-56 object-contain bg-black/30 rounded border border-royal-gold/20 cursor-zoom-in" />`,
          )
          .join('')}</div>`
      : '';
    const node = document.createElement('div');
    node.className = 'border border-royal-gold/20 rounded-lg p-4 bg-lightDark/50';
    node.innerHTML = `
      <div class="flex items-center justify-between gap-3 mb-2">
        <span class="text-sm font-bold text-white">${escapeHTML(comment.author)}</span>
        <span class="text-xs text-gray-400">${escapeHTML(formatDate(comment.created_at))}</span>
      </div>
      <p class="text-sm text-gray-200 whitespace-pre-wrap">${escapeHTML(comment.content)}</p>
      ${imageHtml}
    `;
    list.appendChild(node);
  });
}

function renderActionState() {
  const likeBtn = document.querySelector('#post-actions button[data-action="like"]');
  const favoriteBtn = document.querySelector('#post-actions button[data-action="favorite"]');

  const liked = Boolean(state.post?._liked);
  const favorited = Boolean(state.post?._favorited);

  if (likeBtn) {
    likeBtn.classList.toggle('text-royal-gold', liked);
    likeBtn.classList.toggle('text-gray-300', !liked);
    const icon = likeBtn.querySelector('i');
    if (icon) {
      icon.className = liked ? 'fas fa-heart mr-1' : 'far fa-heart mr-1';
    }
  }

  if (favoriteBtn) {
    favoriteBtn.classList.toggle('text-royal-gold', favorited);
    favoriteBtn.classList.toggle('text-gray-300', !favorited);
    const icon = favoriteBtn.querySelector('i');
    if (icon) {
      icon.className = favorited ? 'fas fa-bookmark mr-1' : 'far fa-bookmark mr-1';
    }
  }
}

function renderPost() {
  const body = document.getElementById('post-body');
  if (!body || !state.post) {
    return;
  }

  document.getElementById('post-title').textContent = state.post.title || '帖子详情';
  document.getElementById('post-author').textContent = state.post.author || '-';
  document.getElementById('post-date').textContent = formatDate(state.post.created_at);
  document.getElementById('post-category').textContent = state.post.category || 'other';
  document.getElementById('post-likes').textContent = String(state.post.likes || 0);
  document.getElementById('post-favorites').textContent = String(state.post.favorites || 0);
  document.getElementById('post-shares').textContent = String(state.post.shares || 0);
  document.getElementById('post-comments-count').textContent = String(state.post.comments?.length || 0);
  body.textContent = state.post.content || '';

  const imageContainer = document.getElementById('post-images');
  if (imageContainer) {
    const images = normalizeImagesForRender(state.post.images);
    if (!images.length) {
      imageContainer.innerHTML = '';
      imageContainer.classList.add('hidden');
    } else {
      imageContainer.classList.remove('hidden');
      imageContainer.innerHTML = images
        .map(
          (url) =>
            `<img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="帖子图片" class="w-full max-h-96 object-contain bg-black/30 rounded-lg border border-royal-gold/20 cursor-zoom-in" />`,
        )
        .join('');
    }
  }

  renderActionState();
  renderComments();
}

async function hydratePostStatus() {
  if (!state.currentUser || !state.postId) {
    state.post = {
      ...(state.post || {}),
      _liked: false,
      _favorited: false,
    };
    return;
  }
  const result = await fetchPostStatuses([state.postId]);
  const status = result?.data?.[state.postId] || {};
  state.post = {
    ...(state.post || {}),
    _liked: Boolean(status.liked),
    _favorited: Boolean(status.favorited),
  };
}

async function loadPost() {
  if (!state.postId) {
    throw new Error('缺少帖子 ID');
  }
  const result = await fetchPost(state.postId);
  state.post = result?.data || null;
  await hydratePostStatus();
  renderPost();
}

async function syncSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    state.currentUser = null;
    updateUserBar();
    return;
  }

  try {
    const result = await me();
    state.currentUser = result.user;
    localStorage.setItem('username', result.user.username);
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('avatar', result.user.avatar || localStorage.getItem('avatar') || '');
  } catch {
    clearToken();
    localStorage.removeItem('username');
    localStorage.setItem('isLoggedIn', 'false');
    state.currentUser = null;
  }

  updateUserBar();
}

function bindActions() {
  document.getElementById('login-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=login';
  });
  document.getElementById('register-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=register';
  });
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.removeItem('username');
    localStorage.setItem('isLoggedIn', 'false');
    state.currentUser = null;
    updateUserBar();
    window.location.href = 'forum.html';
  });

  document.getElementById('to-forum')?.addEventListener('click', () => {
    window.location.href = 'forum.html';
  });

  document.addEventListener('click', (event) => {
    const previewImage = event.target.closest('img[data-preview-image]');
    if (!previewImage) {
      return;
    }
    const src = previewImage.getAttribute('data-preview-image') || previewImage.getAttribute('src') || '';
    openImagePreview(src, previewImage.getAttribute('alt') || '图片预览');
  });

  document.getElementById('post-actions')?.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button || !state.postId) {
      return;
    }

    const action = button.dataset.action;
    if (!state.currentUser) {
      showToast('请先登录', 'error');
      return;
    }

    try {
      if (action === 'like') {
        const result = await likePost(state.postId);
        state.post = {
          ...(state.post || {}),
          ...(result?.data?.post || {}),
          _liked: Boolean(result?.data?.active),
        };
        renderPost();
      } else if (action === 'favorite') {
        const result = await favoritePost(state.postId);
        state.post = {
          ...(state.post || {}),
          ...(result?.data?.post || {}),
          _favorited: Boolean(result?.data?.active),
        };
        renderPost();
      } else if (action === 'share') {
        const result = await sharePost(state.postId);
        state.post = {
          ...(state.post || {}),
          ...(result?.data || {}),
        };
        renderPost();
        const url = `${window.location.origin}/post_detail.html?id=${encodeURIComponent(state.postId)}`;
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          showToast('分享链接已复制', 'success');
        }
      } else {
        return;
      }
    } catch (error) {
      showToast(error.message || '操作失败', 'error');
    }
  });

  document.getElementById('comment-form')?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.currentUser) {
      showToast('请先登录后评论', 'error');
      return;
    }

    const input = document.getElementById('comment-content');
    const content = input?.value?.trim() || '';
    if (!content) {
      showToast('评论内容不能为空', 'error');
      return;
    }

    try {
      await addComment(state.postId, { content });
      if (input) {
        input.value = '';
      }
      showToast('评论成功', 'success');
      await loadPost();
    } catch (error) {
      showToast(error.message || '评论失败', 'error');
    }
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
  const id = new URLSearchParams(window.location.search).get('id') || '';
  state.postId = id.trim();
  bindActions();
  initStarfield();
  await syncSession();
  await loadPost();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
