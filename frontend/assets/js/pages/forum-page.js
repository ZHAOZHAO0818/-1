import { login, register, me } from '../api/auth.js';
import {
  fetchPosts,
  fetchForumStats,
  createPost,
  fetchPost,
  addComment,
  likePost,
  favoritePost,
  deletePost,
  fetchPostStatuses,
} from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';
import { initAuthModal } from '../modules/auth-modal.js';
import { fetchAnnouncements, createAnnouncement } from '../api/announcements.js';
import { fetchActivities, createActivity } from '../api/activities.js';
import {
  fetchNotifications,
  fetchUnreadNotificationCount,
  readAllNotifications,
} from '../api/notifications.js';

const CATEGORY_LABEL_MAP = {
  'magic-theory': '魔法理论研究',
  spells: '咒语与魔法实践',
  potions: '魔药学交流',
  creatures: '神奇动物研究',
  'study-tips': '学习心得分享',
  other: '其他',
};

const LEGACY_CATEGORY_KEY_MAP = {
  吐槽区域: 'other',
  学生互动: 'study-tips',
  主要研究: 'magic-theory',
  支线研究: 'creatures',
  魔法理论研究: 'magic-theory',
  咒语与魔法实践: 'spells',
  魔药学交流: 'potions',
  神奇动物研究: 'creatures',
  学习心得分享: 'study-tips',
  其他: 'other',
  general: 'other',
};

const state = {
  allPosts: [],
  posts: [],
  announcements: [],
  activities: [],
  currentPage: 1,
  pageSize: 6,
  totalPages: 1,
  totalItems: 0,
  activeTag: '',
  searchKeyword: '',
  currentUser: null,
  interactionMap: {},
  detailPost: null,
  createPostImages: [],
  detailCommentImages: [],
  notifications: [],
  unreadNotificationCount: 0,
};
const DETAIL_MODAL_ANIMATION_MS = 220;
let detailModalCloseTimer = null;

function escapeHTML(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('读取图片失败'));
    reader.readAsDataURL(file);
  });
}

async function compressImageFile(file) {
  const rawDataUrl = await readFileAsDataUrl(file);
  const image = new Image();
  await new Promise((resolve, reject) => {
    image.onload = resolve;
    image.onerror = () => reject(new Error('图片解析失败'));
    image.src = rawDataUrl;
  });

  const maxSide = 1280;
  const ratio = Math.min(1, maxSide / Math.max(image.width, image.height));
  const width = Math.max(Math.round(image.width * ratio), 1);
  const height = Math.max(Math.round(image.height * ratio), 1);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return rawDataUrl;
  }
  ctx.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

function normalizeCategoryKey(category) {
  const key = String(category || 'general').trim();
  if (CATEGORY_LABEL_MAP[key]) {
    return key;
  }
  return LEGACY_CATEGORY_KEY_MAP[key] || 'other';
}

function getCategoryLabel(category) {
  return CATEGORY_LABEL_MAP[normalizeCategoryKey(category)] || '其他';
}

function formatNumber(value) {
  const num = Number(value) || 0;
  return num.toLocaleString();
}

function isAdminUser() {
  return state.currentUser?.role === 'admin';
}

function getTrendingListContainer() {
  const trendingSection = document.getElementById('trending');
  if (!trendingSection) {
    return null;
  }

  let container = document.getElementById('trending-post-list');
  if (!container) {
    container = document.createElement('div');
    container.id = 'trending-post-list';
    container.className = 'space-y-4';

    const staticPosts = trendingSection.querySelectorAll('.forum-post');
    staticPosts.forEach((node) => node.remove());

    const loadMore = trendingSection.querySelector('.text-center.py-4');
    if (loadMore) {
      trendingSection.insertBefore(container, loadMore);
    } else {
      trendingSection.appendChild(container);
    }
  }

  return container;
}

function updateUserInterface() {
  const isLoggedIn = Boolean(state.currentUser);
  const userSection = document.getElementById('user-area');
  const guestSection = document.getElementById('guest-area');
  const usernameDisplay = document.getElementById('username-display');
  const userAvatar = document.getElementById('user-avatar');

  if (isLoggedIn) {
    userSection?.classList.remove('hidden');
    guestSection?.classList.add('hidden');
    if (usernameDisplay) {
      usernameDisplay.textContent = state.currentUser.username;
    }
    const avatar = state.currentUser?.avatar || localStorage.getItem('avatar') || '../assets/icons/badge.png';
    if (userAvatar) {
      userAvatar.src = avatar;
    }
  } else {
    userSection?.classList.add('hidden');
    guestSection?.classList.remove('hidden');
  }
  const badge = document.getElementById('announcement-admin-badge');
  const form = document.getElementById('announcement-form');
  const activityBadge = document.getElementById('activity-admin-badge');
  const activityForm = document.getElementById('activity-form');
  if (isAdminUser()) {
    badge?.classList.remove('hidden');
    form?.classList.remove('hidden');
    activityBadge?.classList.remove('hidden');
    activityForm?.classList.remove('hidden');
  } else {
    badge?.classList.add('hidden');
    form?.classList.add('hidden');
    activityBadge?.classList.add('hidden');
    activityForm?.classList.add('hidden');
  }
}

function formatNotificationText(item) {
  const actor = escapeHTML(item.actor_username || '某位用户');
  const title = escapeHTML(item.post_title || '帖子');
  if (item.type === 'like') {
    return `${actor} 赞了你的帖子《${title}》`;
  }
  if (item.type === 'favorite') {
    return `${actor} 收藏了你的帖子《${title}》`;
  }
  if (item.type === 'comment') {
    return `${actor} 评论了你的帖子《${title}》`;
  }
  return `${actor} 与你的帖子《${title}》产生了互动`;
}

function renderNotifications() {
  const list = document.getElementById('notification-list');
  const badge = document.getElementById('notification-badge');
  if (!list || !badge) {
    return;
  }

  const unread = Number(state.unreadNotificationCount || 0);
  if (unread > 0) {
    badge.classList.remove('hidden');
    badge.textContent = unread > 99 ? '99+' : String(unread);
  } else {
    badge.classList.add('hidden');
    badge.textContent = '';
  }

  if (!state.notifications.length) {
    list.innerHTML = '<div class="px-4 py-6 text-sm text-gray-400 text-center">暂无互动通知</div>';
    return;
  }

  list.innerHTML = state.notifications
    .map(
      (item) => `
      <button data-notification-post-id="${escapeHTML(item.post_id)}" class="w-full text-left px-4 py-3 border-b border-royal-gold/10 hover:bg-royal-gold/10 transition-colors duration-300">
        <p class="text-sm ${item.is_read ? 'text-gray-300' : 'text-white font-semibold'}">${formatNotificationText(item)}</p>
        <p class="text-xs text-gray-500 mt-1">${escapeHTML(formatDate(item.created_at))}</p>
      </button>
    `,
    )
    .join('');
}

async function loadNotifications() {
  if (!state.currentUser) {
    state.notifications = [];
    state.unreadNotificationCount = 0;
    renderNotifications();
    return;
  }
  const [listResp, unreadResp] = await Promise.all([
    fetchNotifications({ limit: 30, offset: 0 }),
    fetchUnreadNotificationCount(),
  ]);
  state.notifications = Array.isArray(listResp?.data?.items) ? listResp.data.items : [];
  state.unreadNotificationCount = Number(unreadResp?.data?.unreadCount || 0);
  renderNotifications();
}

function bindNotificationPanel() {
  const button = document.getElementById('notification-btn');
  const panel = document.getElementById('notification-panel');
  const readAllButton = document.getElementById('notification-read-all-btn');
  if (!button || !panel) {
    return;
  }

  const closePanel = () => panel.classList.add('hidden');
  const openPanel = () => panel.classList.remove('hidden');

  button.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    const willOpen = panel.classList.contains('hidden');
    if (!willOpen) {
      closePanel();
      return;
    }
    openPanel();
    if (state.currentUser && state.unreadNotificationCount > 0) {
      try {
        await readAllNotifications();
        state.unreadNotificationCount = 0;
        state.notifications = state.notifications.map((item) => ({ ...item, is_read: true }));
        renderNotifications();
      } catch {
        // ignore read error
      }
    }
  });

  readAllButton?.addEventListener('click', async (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!state.currentUser) {
      return;
    }
    try {
      await readAllNotifications();
      state.unreadNotificationCount = 0;
      state.notifications = state.notifications.map((item) => ({ ...item, is_read: true }));
      renderNotifications();
    } catch (error) {
      showToast(error.message || '通知更新失败', 'error');
    }
  });

  panel.addEventListener('click', (event) => {
    const target = event.target.closest('button[data-notification-post-id]');
    if (!target) {
      return;
    }
    const postId = target.getAttribute('data-notification-post-id') || '';
    if (!postId) {
      return;
    }
    openPostDetailModal(postId).catch((error) => showToast(error.message || '打开帖子失败', 'error'));
    closePanel();
  });

  document.addEventListener('click', (event) => {
    if (panel.classList.contains('hidden')) {
      return;
    }
    if (panel.contains(event.target) || button.contains(event.target)) {
      return;
    }
    closePanel();
  });
}

function formatDate(isoString) {
  if (!isoString) {
    return '';
  }
  const date = new Date(isoString);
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
  modal.className = 'fixed inset-0 z-[200] hidden items-center justify-center bg-black/85 p-4';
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

function buildPostCard(post) {
  const card = document.createElement('div');
  card.className =
    'bg-lightDark/70 backdrop-blur border border-royal-gold/30 rounded-xl p-6 shadow-lg card-hover forum-post cursor-pointer';
  card.dataset.id = post.id;
  const normalizedCategory = normalizeCategoryKey(post.category);
  card.dataset.tag = normalizedCategory;
  card.dataset.category = normalizedCategory;

  const title = escapeHTML(post.title);
  const content = escapeHTML(post.content);
  const author = escapeHTML(post.author);
  const category = escapeHTML(getCategoryLabel(post.category));
  const createdAt = formatDate(post.created_at);
  const commentsCount = Array.isArray(post.comments) ? post.comments.length : 0;
  const postImages = normalizeImagesForRender(post.images);
  const authorAvatar = escapeHTML(post.author_avatar || '../assets/icons/badge.png');
  const imagePreviewHtml = postImages.length
    ? `
    <div class="mb-4 grid grid-cols-3 gap-2">
      ${postImages
        .slice(0, 3)
        .map(
          (url) =>
            `<img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="帖子图片" class="h-24 w-full object-contain bg-black/30 rounded-lg border border-royal-gold/20 cursor-zoom-in" />`,
        )
        .join('')}
    </div>
  `
    : '';

  const canDelete = state.currentUser && state.currentUser.username === post.author;
  const liked = Boolean(post._liked);
  const favorited = Boolean(post._favorited);
  const likeIconClass = liked ? 'fas fa-heart text-royal-gold' : 'far fa-heart';
  const favoriteIconClass = favorited ? 'fas fa-bookmark text-royal-gold' : 'far fa-bookmark';

  card.innerHTML = `
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center space-x-3">
        <img src="${authorAvatar}" alt="用户头像" class="h-10 w-10 rounded-full object-cover" />
        <div>
          <h4 class="font-bold text-white">${author}</h4>
          <p class="text-xs text-gray-400">${createdAt}</p>
        </div>
      </div>
      <div class="bg-royal-gold/20 text-royal-gold px-3 py-1 rounded-full text-xs font-medium">${category}</div>
    </div>
    <h5 class="text-lg font-bold text-white mb-2">${title}</h5>
    <p class="text-gray-300 mb-4 line-clamp-3">${content}</p>
    ${imagePreviewHtml}
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4 text-sm">
        <button data-action="comment" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="far fa-comment"></i>
          <span>${commentsCount}</span>
        </button>
        <button data-action="like" class="flex items-center space-x-1 ${liked ? 'text-royal-gold' : 'text-gray-400 hover:text-royal-gold'} transition-colors duration-300">
          <i class="${likeIconClass}"></i>
          <span>${post.likes || 0}</span>
        </button>
        <button data-action="favorite" class="flex items-center space-x-1 ${favorited ? 'text-royal-gold' : 'text-gray-400 hover:text-royal-gold'} transition-colors duration-300">
          <i class="${favoriteIconClass}"></i>
          <span>${post.favorites || 0}</span>
        </button>
        <button data-action="share" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="fas fa-share-alt"></i>
          <span>分享</span>
        </button>
      </div>
      ${canDelete ? '<button data-action="delete" class="text-xs text-red-400 hover:text-red-300">删除</button>' : '<span></span>'}
    </div>
  `;

  return card;
}

async function hydratePostInteractionStatus() {
  state.interactionMap = {};
  if (!state.currentUser || !state.posts.length) {
    return;
  }
  const ids = state.posts.map((post) => post.id).filter(Boolean);
  if (!ids.length) {
    return;
  }
  const result = await fetchPostStatuses(ids);
  state.interactionMap = result?.data || {};
  state.posts = state.posts.map((post) => {
    const status = state.interactionMap[post.id] || {};
    return {
      ...post,
      _liked: Boolean(status.liked),
      _favorited: Boolean(status.favorited),
    };
  });
}

function showEmptyMessage(container, text) {
  let node = container.querySelector('.no-posts-message');
  if (!node) {
    node = document.createElement('div');
    node.className = 'no-posts-message text-center py-8 text-gray-400';
    container.appendChild(node);
  }
  node.innerHTML = `<i class="fas fa-search-minus mr-2"></i>${escapeHTML(text)}`;
}

function clearEmptyMessage(container) {
  const node = container.querySelector('.no-posts-message');
  if (node) {
    node.remove();
  }
}

function renderPosts() {
  const container = getTrendingListContainer();
  if (!container) {
    return;
  }

  container.innerHTML = '';
  if (state.posts.length === 0) {
    showEmptyMessage(container, '暂无帖子，去发布第一个话题吧');
    return;
  }

  clearEmptyMessage(container);
  state.posts.forEach((post) => {
    container.appendChild(buildPostCard(post));
  });
}

function ensurePostDetailModal() {
  let modal = document.getElementById('post-detail-modal');
  if (modal) {
    return modal;
  }

  modal = document.createElement('div');
  modal.id = 'post-detail-modal';
  modal.className =
    'fixed inset-0 z-[200] hidden items-center justify-center bg-black/70 backdrop-blur-sm px-4 opacity-0 transition-opacity duration-200';
  modal.innerHTML = `
    <div id="post-detail-panel" class="w-full max-w-4xl max-h-[88vh] overflow-hidden rounded-2xl border border-royal-gold/40 bg-dark shadow-2xl transform transition-all duration-200 opacity-0 scale-95 translate-y-4">
      <div class="px-6 py-4 border-b border-royal-gold/20 flex items-center justify-between">
        <h3 class="text-xl text-royal-gold font-bold">帖子详情</h3>
        <button type="button" id="post-detail-close" class="text-gray-300 hover:text-white text-xl">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div id="post-detail-body" class="p-6 overflow-y-auto max-h-[calc(88vh-72px)] no-scrollbar"></div>
    </div>
  `;
  document.body.appendChild(modal);

  modal.addEventListener('click', (event) => {
    if (event.target === modal) {
      closePostDetailModal();
    }
  });
  modal.addEventListener(
    'wheel',
    (event) => {
      const panel = modal.querySelector('#post-detail-panel');
      if (!panel) {
        return;
      }
      if (!panel.contains(event.target)) {
        event.preventDefault();
      }
    },
    { passive: false },
  );
  modal.querySelector('#post-detail-close')?.addEventListener('click', () => {
    closePostDetailModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') {
      return;
    }
    if (modal.classList.contains('hidden')) {
      return;
    }
    closePostDetailModal();
  });

  return modal;
}

function setPageScrollLocked(locked) {
  document.body.classList.toggle('overflow-hidden', locked);
  document.documentElement.classList.toggle('overflow-hidden', locked);
}

function closePostDetailModal() {
  const modal = document.getElementById('post-detail-modal');
  if (!modal) {
    return;
  }
  if (detailModalCloseTimer) {
    window.clearTimeout(detailModalCloseTimer);
    detailModalCloseTimer = null;
  }
  const panel = modal.querySelector('#post-detail-panel');
  modal.classList.remove('opacity-100');
  modal.classList.add('opacity-0');
  if (panel) {
    panel.classList.remove('opacity-100', 'scale-100', 'translate-y-0');
    panel.classList.add('opacity-0', 'scale-95', 'translate-y-4');
  }
  detailModalCloseTimer = window.setTimeout(() => {
    modal.classList.add('hidden');
    modal.classList.remove('flex');
    state.detailPost = null;
    state.detailCommentImages = [];
    setPageScrollLocked(false);
    detailModalCloseTimer = null;
  }, DETAIL_MODAL_ANIMATION_MS);
  const url = new URL(window.location.href);
  if (url.searchParams.get('post')) {
    url.searchParams.delete('post');
    window.history.replaceState({}, '', url.toString());
  }
}

function renderPostDetailModalContent(focusComment = false) {
  const modal = ensurePostDetailModal();
  const body = modal.querySelector('#post-detail-body');
  const post = state.detailPost;
  if (!body || !post) {
    return;
  }

  const liked = Boolean(post._liked);
  const favorited = Boolean(post._favorited);
  const likeIconClass = liked ? 'fas fa-heart text-royal-gold' : 'far fa-heart';
  const favoriteIconClass = favorited ? 'fas fa-bookmark text-royal-gold' : 'far fa-bookmark';
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const authorAvatar = escapeHTML(post.author_avatar || '../assets/icons/badge.png');
  const postImages = normalizeImagesForRender(post.images);
  const postImageHtml = postImages.length
    ? `
      <div class="mb-4 grid grid-cols-2 md:grid-cols-3 gap-2">
        ${postImages
          .map(
            (url) =>
              `<img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="帖子图片" class="w-full max-h-80 object-contain bg-black/30 rounded-lg border border-royal-gold/20 cursor-zoom-in" />`,
          )
          .join('')}
      </div>
    `
    : '';
  const draftCommentImages = Array.isArray(state.detailCommentImages) ? state.detailCommentImages : [];
  const draftImageHtml = draftCommentImages
    .map(
      (url, index) => `
      <div class="relative h-16 w-16">
        <img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="评论图片" class="h-16 w-16 rounded-lg object-contain bg-black/30 border border-royal-gold/20 cursor-zoom-in" />
        <button type="button" data-comment-image-remove="${index}" class="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 text-white text-xs leading-5">×</button>
      </div>
    `,
    )
    .join('');
  const commentHtml = comments.length
    ? comments
        .map(
          (item) => `
      <div class="border border-royal-gold/20 rounded-lg p-3 bg-lightDark/40">
        <div class="flex items-center justify-between text-xs mb-2">
          <span class="text-white font-bold">${escapeHTML(item.author)}</span>
          <span class="text-gray-400">${escapeHTML(formatDate(item.created_at))}</span>
        </div>
        <p class="text-gray-200 whitespace-pre-wrap">${escapeHTML(item.content)}</p>
        ${
          normalizeImagesForRender(item.images).length
            ? `<div class="mt-2 grid grid-cols-3 gap-2">${normalizeImagesForRender(item.images)
                .map(
                  (url) =>
                    `<img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="评论图片" class="w-full max-h-56 object-contain bg-black/30 rounded border border-royal-gold/20 cursor-zoom-in" />`,
                )
                .join('')}</div>`
            : ''
        }
      </div>
    `,
        )
        .join('')
    : '<div class="text-gray-400">暂无评论，欢迎抢沙发。</div>';

  body.innerHTML = `
    <div class="mb-4">
      <div class="flex items-center gap-3 mb-2">
        <img src="${authorAvatar}" alt="用户头像" class="h-10 w-10 rounded-full object-cover" />
        <div>
          <div class="text-white font-bold">${escapeHTML(post.author)}</div>
          <div class="text-xs text-gray-400">${escapeHTML(formatDate(post.created_at))}</div>
        </div>
        <span class="ml-auto text-xs px-3 py-1 rounded-full bg-royal-gold/20 text-royal-gold">${escapeHTML(
          getCategoryLabel(post.category),
        )}</span>
      </div>
      <h4 class="text-2xl text-white font-bold mb-3">${escapeHTML(post.title)}</h4>
      <p class="text-gray-200 whitespace-pre-wrap leading-7">${escapeHTML(post.content)}</p>
      ${postImageHtml}
    </div>

    <div class="py-3 border-y border-royal-gold/20 flex items-center gap-6 text-sm mb-4">
      <button data-detail-action="like" class="flex items-center gap-1 ${liked ? 'text-royal-gold' : 'text-gray-300 hover:text-royal-gold'}">
        <i class="${likeIconClass}"></i><span>${post.likes || 0}</span>
      </button>
      <button data-detail-action="favorite" class="flex items-center gap-1 ${favorited ? 'text-royal-gold' : 'text-gray-300 hover:text-royal-gold'}">
        <i class="${favoriteIconClass}"></i><span>${post.favorites || 0}</span>
      </button>
      <button data-detail-action="share" class="flex items-center gap-1 text-gray-300 hover:text-royal-gold">
        <i class="fas fa-share-alt"></i><span>分享</span>
      </button>
      <span class="text-gray-300"><i class="far fa-comment mr-1"></i>${comments.length}</span>
    </div>

    <form id="post-detail-comment-form" class="mb-4">
      <textarea id="post-detail-comment-input" rows="3" class="w-full px-4 py-3 bg-lightDark border border-royal-gold/30 rounded-lg forum-fixed-input" placeholder="写下你的评论..."></textarea>
      <div class="mt-3 flex flex-wrap items-center gap-2" id="comment-image-preview-list">
        ${draftImageHtml}
        ${
          draftCommentImages.length < 10
            ? `<button type="button" id="comment-image-add-btn" class="h-16 w-16 border-2 border-dashed border-gray-500 rounded-lg text-gray-400 hover:text-royal-gold hover:border-royal-gold">
                <i class="fas fa-plus"></i>
              </button>`
            : ''
        }
        <input id="comment-image-input" type="file" accept="image/*" multiple class="hidden" />
      </div>
      <p class="text-xs text-gray-400 mt-2">评论最多上传 10 张图片</p>
      <div class="mt-3 flex justify-end">
        <button type="submit" class="px-5 py-2 bg-royal-gold text-dark font-bold rounded-lg hover:bg-royal-gold/90">发表评论</button>
      </div>
    </form>

    <div class="space-y-3">${commentHtml}</div>
  `;

  if (detailModalCloseTimer) {
    window.clearTimeout(detailModalCloseTimer);
    detailModalCloseTimer = null;
  }
  const panel = modal.querySelector('#post-detail-panel');
  setPageScrollLocked(true);
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  window.requestAnimationFrame(() => {
    modal.classList.remove('opacity-0');
    modal.classList.add('opacity-100');
    if (panel) {
      panel.classList.remove('opacity-0', 'scale-95', 'translate-y-4');
      panel.classList.add('opacity-100', 'scale-100', 'translate-y-0');
    }
  });

  if (focusComment) {
    window.setTimeout(() => {
      const textarea = body.querySelector('#post-detail-comment-input');
      textarea?.focus();
    }, DETAIL_MODAL_ANIMATION_MS);
  }
}

async function openPostDetailModal(postId, options = {}) {
  const { focusComment = false } = options;
  const result = await fetchPost(postId);
  const post = result?.data;
  if (!post) {
    throw new Error('帖子不存在');
  }

  if (state.currentUser) {
    try {
      const statusResp = await fetchPostStatuses([postId]);
      const status = statusResp?.data?.[postId] || {};
      post._liked = Boolean(status.liked);
      post._favorited = Boolean(status.favorited);
    } catch {
      post._liked = false;
      post._favorited = false;
    }
  } else {
    post._liked = false;
    post._favorited = false;
  }

  state.detailPost = post;
  state.detailCommentImages = [];
  const url = new URL(window.location.href);
  url.searchParams.set('post', postId);
  window.history.replaceState({}, '', url.toString());
  renderPostDetailModalContent(focusComment);
}

function filterPostsClient(posts) {
  const keyword = state.searchKeyword.trim().toLowerCase();
  return posts.filter((post) => {
    const matchesCategory =
      !state.activeTag || normalizeCategoryKey(post.category) === state.activeTag;
    if (!matchesCategory) {
      return false;
    }
    if (!keyword) {
      return true;
    }
    return [
      post.title,
      post.content,
      post.author,
      post.category,
      getCategoryLabel(post.category),
    ]
      .map((item) => String(item || '').toLowerCase())
      .some((item) => item.includes(keyword));
  });
}

function updateCategoryCounts(overrideCounts = null) {
  if (overrideCounts && typeof overrideCounts === 'object') {
    document.querySelectorAll('.category-count[data-tag-count]').forEach((node) => {
      const tag = node.getAttribute('data-tag-count');
      node.textContent = formatNumber(overrideCounts[tag] || 0);
    });
    return;
  }

  const counters = {
    'magic-theory': 0,
    spells: 0,
    potions: 0,
    creatures: 0,
    'study-tips': 0,
    other: 0,
  };

  state.posts.forEach((post) => {
    const tag = normalizeCategoryKey(post.category);
    counters[tag] = (counters[tag] || 0) + 1;
  });

  document.querySelectorAll('.category-count[data-tag-count]').forEach((node) => {
    const tag = node.getAttribute('data-tag-count');
    node.textContent = formatNumber(counters[tag] || 0);
  });
}

async function updateForumStats() {
  const result = await fetchForumStats();
  const stats = result?.data || {};
  const mapping = {
    'stats-registered-members': stats.registeredMembers,
    'stats-today-new-posts': stats.todayNewPosts,
    'stats-total-topics': stats.totalTopics,
    'stats-active-today': stats.activeToday,
  };

  Object.entries(mapping).forEach(([id, value]) => {
    const node = document.getElementById(id);
    if (node) {
      node.textContent = formatNumber(value);
    }
  });
  updateCategoryCounts(stats.categoryCounts || null);
}

function renderPagination() {
  const prevButton = document.getElementById('forum-page-prev');
  const nextButton = document.getElementById('forum-page-next');
  const numbers = document.getElementById('forum-page-numbers');
  const wrapper = document.getElementById('forum-pagination');

  if (!prevButton || !nextButton || !numbers || !wrapper) {
    return;
  }

  const hasData = state.totalItems > 0;
  wrapper.classList.toggle('hidden', !hasData);
  numbers.innerHTML = '';

  const buildPageItems = () => {
    const total = state.totalPages;
    const current = state.currentPage;
    if (total <= 9) {
      return Array.from({ length: total }, (_, idx) => idx + 1);
    }
    let start = Math.max(1, current - 4);
    let end = Math.min(total, current + 4);
    if (start === 1) {
      end = 9;
    }
    if (end === total) {
      start = total - 8;
    }

    const items = [];
    if (start > 1) {
      items.push(1);
      if (start > 2) {
        items.push('...');
      }
    }
    for (let i = start; i <= end; i += 1) {
      items.push(i);
    }
    if (end < total) {
      if (end < total - 1) {
        items.push('...');
      }
      items.push(total);
    }
    return items;
  };

  buildPageItems().forEach((item) => {
    if (item === '...') {
      const dot = document.createElement('span');
      dot.className = 'px-2 text-gray-400';
      dot.textContent = '...';
      numbers.appendChild(dot);
      return;
    }

    const btn = document.createElement('button');
    const active = item === state.currentPage;
    btn.type = 'button';
    btn.dataset.page = String(item);
    btn.className = active
      ? 'min-w-[2.25rem] px-3 py-2 rounded-lg bg-royal-gold text-dark font-bold'
      : 'min-w-[2.25rem] px-3 py-2 rounded-lg border border-royal-gold text-royal-gold hover:bg-royal-gold/10 transition-all duration-300';
    btn.textContent = String(item);
    numbers.appendChild(btn);
  });

  prevButton.disabled = state.currentPage <= 1;
  nextButton.disabled = state.currentPage >= state.totalPages;
  prevButton.classList.toggle('opacity-40', prevButton.disabled);
  nextButton.classList.toggle('opacity-40', nextButton.disabled);
}

function getAnnouncementVisual(type) {
  const styles = {
    学术: {
      gradient: 'from-darkBlue/80 to-purple/30',
      icon: 'fa-book',
    },
    活动: {
      gradient: 'from-darkGreen/80 to-teal/30',
      icon: 'fa-scroll',
    },
    重要: {
      gradient: 'from-darkRed/80 to-orange/30',
      icon: 'fa-fire',
    },
    通知: {
      gradient: 'from-lightDark/90 to-dark/70',
      icon: 'fa-bullhorn',
    },
  };
  return styles[type] || styles.通知;
}

function renderAnnouncements() {
  const list = document.getElementById('announcements-list');
  if (!list) {
    return;
  }
  list.innerHTML = '';

  if (!state.announcements.length) {
    const empty = document.createElement('div');
    empty.className = 'text-xs text-gray-400 py-2';
    empty.textContent = '暂无公告';
    list.appendChild(empty);
    return;
  }

  state.announcements.slice(0, 6).forEach((item) => {
    const visual = getAnnouncementVisual(item.type);
    const card = document.createElement('div');
    card.className = `poster-card w-full bg-gradient-to-br ${visual.gradient} border border-royal-gold/40 rounded-lg p-4 shadow-lg`;
    card.innerHTML = `
      <div class="flex items-start space-x-3">
        <div class="bg-royal-gold/20 rounded-full p-2 flex-shrink-0">
          <i class="fas ${visual.icon} text-royal-gold"></i>
        </div>
        <div class="flex-1">
          <h4 class="font-bold text-white text-sm mb-1">${escapeHTML(item.title)}</h4>
          <p class="text-xs text-gray-300 mb-2 line-clamp-2">${escapeHTML(item.content)}</p>
          <div class="flex justify-between items-center">
            <span class="text-xs text-royal-gold">${escapeHTML(item.date_text || formatDate(item.created_at))}</span>
            <span class="text-xs bg-royal-gold/20 text-royal-gold px-2 py-0.5 rounded-full">${escapeHTML(item.type || '通知')}</span>
          </div>
        </div>
      </div>
    `;
    list.appendChild(card);
  });
}

async function loadAnnouncements() {
  const result = await fetchAnnouncements();
  state.announcements = Array.isArray(result.data) ? result.data : [];
  renderAnnouncements();
}

function renderActivities() {
  const list = document.getElementById('activities-list');
  if (!list) {
    return;
  }
  list.innerHTML = '';

  if (!state.activities.length) {
    const empty = document.createElement('div');
    empty.className = 'text-xs text-gray-400 py-1';
    empty.textContent = '暂无活动';
    list.appendChild(empty);
    return;
  }

  state.activities.slice(0, 6).forEach((item) => {
    const row = document.createElement('div');
    row.className = 'flex items-center space-x-3';
    row.innerHTML = `
      <div class="h-12 w-12 bg-royal-gold/20 rounded-lg flex items-center justify-center text-royal-gold">
        <i class="fas ${escapeHTML(item.icon || 'fa-calendar-alt')} text-xl"></i>
      </div>
      <div>
        <h4 class="font-bold text-white">${escapeHTML(item.title)}</h4>
        <p class="text-xs text-gray-400">${escapeHTML(item.schedule_text)}</p>
      </div>
    `;
    list.appendChild(row);
  });
}

async function loadActivities() {
  const result = await fetchActivities();
  state.activities = Array.isArray(result.data) ? result.data : [];
  renderActivities();
}

async function loadPosts() {
  const params = {
    page: state.currentPage,
    pageSize: state.pageSize,
  };
  if (state.searchKeyword.trim()) {
    params.q = state.searchKeyword.trim();
  }
  if (state.activeTag) {
    params.category = state.activeTag;
  }

  const result = await fetchPosts(params);
  const payload = result.data;
  if (Array.isArray(payload)) {
    state.allPosts = payload;
    const filtered = filterPostsClient(state.allPosts);
    state.totalItems = filtered.length;
    state.totalPages = Math.max(Math.ceil(state.totalItems / state.pageSize), 1);
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    state.posts = filtered.slice(start, end);
  } else {
    state.allPosts = [];
    state.posts = Array.isArray(payload?.items) ? payload.items : [];
    state.totalItems = Number(payload?.pagination?.totalItems || 0);
    state.totalPages = Math.max(Number(payload?.pagination?.totalPages || 1), 1);
  }

  if (state.currentPage > state.totalPages) {
    state.currentPage = state.totalPages;
    return loadPosts();
  }

  try {
    await hydratePostInteractionStatus();
  } catch {
    // 状态查询失败不影响列表
  }

  try {
    await updateForumStats();
  } catch {
    // 统计失败不影响帖子列表
    updateCategoryCounts();
  }
  renderPosts();
  renderPagination();
}

function bindCategoryFilter() {
  const categoryItems = document.querySelectorAll('.category-item');
  categoryItems.forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();
      const tag = item.getAttribute('data-tag') || '';
      state.activeTag = tag;
      state.currentPage = 1;
      categoryItems.forEach((cat) => cat.classList.remove('bg-royal-gold/10', 'border-l-4', 'border-royal-gold'));
      item.classList.add('bg-royal-gold/10', 'border-l-4', 'border-royal-gold');
      loadPosts().catch((error) => showToast(error.message || '加载失败', 'error'));
    });
  });
}

function bindSearch() {
  const searchInput = document.querySelector('input[placeholder*="搜索"]');
  const searchButton = document.querySelector('button i.fa-search')?.closest('button');

  const performSearch = () => {
    state.searchKeyword = searchInput?.value || '';
    state.currentPage = 1;
    loadPosts().catch((error) => showToast(error.message || '搜索失败', 'error'));
  };

  searchButton?.addEventListener('click', performSearch);
  searchInput?.addEventListener('keypress', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      performSearch();
    }
  });
  searchInput?.addEventListener('input', () => {
    if (!searchInput.value.trim()) {
      state.searchKeyword = '';
      state.currentPage = 1;
      loadPosts().catch((error) => showToast(error.message || '加载失败', 'error'));
    }
  });
}

function bindPagination() {
  const prevButton = document.getElementById('forum-page-prev');
  const nextButton = document.getElementById('forum-page-next');
  const numbers = document.getElementById('forum-page-numbers');

  prevButton?.addEventListener('click', () => {
    if (state.currentPage <= 1) {
      return;
    }
    state.currentPage -= 1;
    loadPosts().catch((error) => showToast(error.message || '翻页失败', 'error'));
  });

  nextButton?.addEventListener('click', () => {
    if (state.currentPage >= state.totalPages) {
      return;
    }
    state.currentPage += 1;
    loadPosts().catch((error) => showToast(error.message || '翻页失败', 'error'));
  });

  numbers?.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-page]');
    if (!btn) {
      return;
    }
    const page = Number(btn.dataset.page || 1);
    if (!Number.isFinite(page) || page < 1 || page > state.totalPages || page === state.currentPage) {
      return;
    }
    state.currentPage = page;
    loadPosts().catch((error) => showToast(error.message || '翻页失败', 'error'));
  });
}

async function ensureSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    state.currentUser = null;
    updateUserInterface();
    return;
  }
  try {
    const result = await me();
    const user = result.user;
    state.currentUser = user;
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', user.username);
    localStorage.setItem('avatar', user.avatar || localStorage.getItem('avatar') || '');
  } catch {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
  }
  updateUserInterface();
}

function bindAvatarUpload() {
  const avatarUpload = document.getElementById('avatar-upload');
  const userAvatar = document.getElementById('user-avatar');
  avatarUpload?.addEventListener('change', (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const value = String(reader.result || '');
      localStorage.setItem('avatar', value);
      if (userAvatar) {
        userAvatar.src = value;
      }
      showToast('头像已更新', 'success');
    };
    reader.readAsDataURL(file);
  });
}

function bindPostActions() {
  const container = getTrendingListContainer();
  if (!container) {
    return;
  }

  container.addEventListener('click', async (event) => {
    const postNode = event.target.closest('.forum-post');
    const postId = postNode?.dataset?.id;
    if (!postId) {
      return;
    }

    const button = event.target.closest('button[data-action]');
    if (!button) {
      const previewImage = event.target.closest('img[data-preview-image]');
      if (previewImage) {
        const src = previewImage.getAttribute('data-preview-image') || previewImage.getAttribute('src') || '';
        openImagePreview(src, previewImage.getAttribute('alt') || '图片预览');
        return;
      }
      if (event.target.closest('a, input, textarea, select, label')) {
        return;
      }
      openPostDetailModal(postId).catch((error) => showToast(error.message || '加载详情失败', 'error'));
      return;
    }

    const action = button.dataset.action;
    const username = state.currentUser?.username || localStorage.getItem('username');

    if (!username && ['like', 'favorite', 'delete'].includes(action)) {
      showToast('请先登录', 'error');
      return;
    }

    try {
      if (action === 'comment') {
        await openPostDetailModal(postId, { focusComment: true });
        return;
      } else if (action === 'like') {
        const result = await likePost(postId);
        const data = result?.data || {};
        const updated = data.post || {};
        const active = Boolean(data.active);
        const target = state.posts.find((item) => item.id === postId);
        if (target) {
          target.likes = Number(updated.likes || target.likes || 0);
          target._liked = active;
        }
        renderPosts();
      } else if (action === 'favorite') {
        const result = await favoritePost(postId);
        const data = result?.data || {};
        const updated = data.post || {};
        const active = Boolean(data.active);
        const target = state.posts.find((item) => item.id === postId);
        if (target) {
          target.favorites = Number(updated.favorites || target.favorites || 0);
          target._favorited = active;
        }
        renderPosts();
      } else if (action === 'share') {
        const url = `${window.location.origin}/forum.html?post=${encodeURIComponent(postId)}`;
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          showToast('分享链接已复制', 'success');
        }
      } else if (action === 'delete') {
        const confirmed = window.confirm('确定删除该帖子吗？');
        if (!confirmed) {
          return;
        }
        await deletePost(postId, { author: username });
        showToast('帖子已删除', 'success');
      }
      if (action === 'delete') {
        await loadPosts();
      }
    } catch (error) {
      showToast(error.message || '操作失败', 'error');
    }
  });
}

function bindPostDetailModalActions() {
  ensurePostDetailModal();
  const modal = document.getElementById('post-detail-modal');
  if (!modal) {
    return;
  }

  modal.addEventListener('click', async (event) => {
    const previewImage = event.target.closest('img[data-preview-image]');
    if (previewImage) {
      const src = previewImage.getAttribute('data-preview-image') || previewImage.getAttribute('src') || '';
      openImagePreview(src, previewImage.getAttribute('alt') || '图片预览');
      return;
    }

    const addCommentImageBtn = event.target.closest('#comment-image-add-btn');
    if (addCommentImageBtn) {
      modal.querySelector('#comment-image-input')?.click();
      return;
    }
    const removeCommentImageBtn = event.target.closest('button[data-comment-image-remove]');
    if (removeCommentImageBtn) {
      const index = Number(removeCommentImageBtn.dataset.commentImageRemove);
      if (Number.isFinite(index) && index >= 0) {
        state.detailCommentImages.splice(index, 1);
        renderPostDetailModalContent();
      }
      return;
    }

    const actionButton = event.target.closest('button[data-detail-action]');
    if (!actionButton || !state.detailPost?.id) {
      return;
    }
    if (!state.currentUser && actionButton.dataset.detailAction !== 'share') {
      showToast('请先登录', 'error');
      return;
    }

    const action = actionButton.dataset.detailAction;
    const postId = state.detailPost.id;

    try {
      if (action === 'like') {
        const result = await likePost(postId);
        state.detailPost = {
          ...state.detailPost,
          ...(result?.data?.post || {}),
          _liked: Boolean(result?.data?.active),
        };
      } else if (action === 'favorite') {
        const result = await favoritePost(postId);
        state.detailPost = {
          ...state.detailPost,
          ...(result?.data?.post || {}),
          _favorited: Boolean(result?.data?.active),
        };
      } else if (action === 'share') {
        const url = `${window.location.origin}/forum.html?post=${encodeURIComponent(postId)}`;
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          showToast('分享链接已复制', 'success');
        }
      }

      const target = state.posts.find((item) => item.id === postId);
      if (target) {
        target.likes = Number(state.detailPost.likes || 0);
        target.favorites = Number(state.detailPost.favorites || 0);
        target._liked = Boolean(state.detailPost._liked);
        target._favorited = Boolean(state.detailPost._favorited);
      }
      renderPosts();
      renderPostDetailModalContent();
    } catch (error) {
      showToast(error.message || '操作失败', 'error');
    }
  });

  modal.addEventListener('change', async (event) => {
    const input = event.target.closest('#comment-image-input');
    if (!input) {
      return;
    }

    const files = Array.from(input.files || []);
    if (!files.length) {
      return;
    }
    const left = 10 - state.detailCommentImages.length;
    if (left <= 0) {
      showToast('评论最多上传 10 张图片', 'error');
      input.value = '';
      return;
    }

    const picked = files.slice(0, left);
    for (const file of picked) {
      try {
        const dataUrl = await compressImageFile(file);
        state.detailCommentImages.push(dataUrl);
      } catch {
        showToast('部分评论图片处理失败，已跳过', 'error');
      }
    }
    input.value = '';
    renderPostDetailModalContent();
  });

  modal.addEventListener('submit', async (event) => {
    const form = event.target.closest('#post-detail-comment-form');
    if (!form) {
      return;
    }
    event.preventDefault();

    if (!state.currentUser || !state.detailPost?.id) {
      showToast('请先登录后评论', 'error');
      return;
    }

    const input = modal.querySelector('#post-detail-comment-input');
    const content = input?.value?.trim() || '';
    if (!content) {
      showToast('评论内容不能为空', 'error');
      return;
    }

    try {
      await addComment(state.detailPost.id, {
        content,
        images: state.detailCommentImages,
      });
      if (input) {
        input.value = '';
      }
      state.detailCommentImages = [];
      await openPostDetailModal(state.detailPost.id, { focusComment: true });
      await loadPosts();
      showToast('评论成功', 'success');
    } catch (error) {
      showToast(error.message || '评论失败', 'error');
    }
  });
}

function bindDisableAnchorJump() {
  const blockedAnchors = new Set([
    '#trending',
    '#categories',
    '#events',
    '#announcements',
    '#resources',
    '#mentor-qna',
  ]);

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    const href = anchor.getAttribute('href') || '';
    if (!blockedAnchors.has(href)) {
      return;
    }
    anchor.addEventListener('click', (event) => {
      event.preventDefault();
    });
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

  const stars = Array.from({ length: 220 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.2,
    s: Math.random() * 0.5 + 0.05,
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
      ctx.globalAlpha = 0.4 + Math.random() * 0.5;
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

function renderCreatePostImagePreview() {
  const list = document.getElementById('post-image-preview-list');
  if (!list) {
    return;
  }
  const previews = state.createPostImages
    .map(
      (url, index) => `
      <div class="relative h-20 w-20">
        <img src="${escapeHTML(url)}" data-preview-image="${escapeHTML(url)}" alt="帖子图片" class="h-20 w-20 rounded-lg object-contain bg-black/30 border border-royal-gold/20 cursor-zoom-in" />
        <button type="button" data-post-image-remove="${index}" class="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-red-500 text-white text-xs leading-5">×</button>
      </div>
    `,
    )
    .join('');

  list.innerHTML = `
    ${previews}
    ${
      state.createPostImages.length < 10
        ? `<button
            type="button"
            id="post-image-add-btn"
            class="h-20 w-20 border-2 border-dashed border-gray-500 rounded-lg flex items-center justify-center text-gray-400 hover:border-royal-gold hover:text-royal-gold"
          >
            <i class="fas fa-plus"></i>
          </button>`
        : ''
    }
    <input id="post-image-input" type="file" accept="image/*" multiple class="hidden" />
  `;
}

function bindCreatePost(modalApi) {
  const createPostBtn = document.getElementById('create-post-btn');
  const createPostForm = document.getElementById('create-post-form');
  const cancelCreatePost = document.getElementById('cancel-create-post');

  const handleCreatePostImagePick = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }
    const left = 10 - state.createPostImages.length;
    if (left <= 0) {
      showToast('最多上传 10 张图片', 'error');
      event.target.value = '';
      return;
    }

    const picked = files.slice(0, left);
    for (const file of picked) {
      try {
        const dataUrl = await compressImageFile(file);
        state.createPostImages.push(dataUrl);
      } catch {
        showToast('部分图片处理失败，已跳过', 'error');
      }
    }
    renderCreatePostImagePreview();
    event.target.value = '';
  };

  createPostForm?.addEventListener('click', (event) => {
    const addBtn = event.target.closest('#post-image-add-btn');
    if (addBtn) {
      createPostForm.querySelector('#post-image-input')?.click();
      return;
    }
    const removeBtn = event.target.closest('button[data-post-image-remove]');
    if (!removeBtn) {
      return;
    }
    const index = Number(removeBtn.dataset.postImageRemove);
    if (!Number.isFinite(index) || index < 0) {
      return;
    }
    state.createPostImages.splice(index, 1);
    renderCreatePostImagePreview();
  });

  createPostForm?.addEventListener('change', (event) => {
    const input = event.target.closest('#post-image-input');
    if (!input) {
      return;
    }
    handleCreatePostImagePick(event).catch(() => {
      showToast('图片处理失败', 'error');
    });
  });

  createPostBtn?.addEventListener('click', () => {
    if (!state.currentUser) {
      modalApi.loginModal.show();
      showToast('请先登录后发帖', 'error');
      return;
    }
    state.createPostImages = [];
    renderCreatePostImagePreview();
    modalApi.createPostModal.show();
  });

  cancelCreatePost?.addEventListener('click', () => {
    createPostForm?.reset();
    state.createPostImages = [];
    renderCreatePostImagePreview();
    modalApi.createPostModal.hide();
  });

  createPostForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!state.currentUser) {
      showToast('请先登录', 'error');
      return;
    }

    const title = document.getElementById('post-title')?.value?.trim() || '';
    const category = document.getElementById('post-category')?.value?.trim() || 'other';
    const content = document.getElementById('post-content')?.value?.trim() || '';

    if (!title || !content) {
      showToast('标题和内容不能为空', 'error');
      return;
    }

    try {
      await createPost({
        title,
        category,
        content,
        images: state.createPostImages,
        author: state.currentUser.username,
      });
      modalApi.createPostModal.hide();
      createPostForm.reset();
      state.createPostImages = [];
      renderCreatePostImagePreview();
      state.searchKeyword = '';
      await loadPosts();
      showToast('发帖成功', 'success');
    } catch (error) {
      showToast(error.message || '发帖失败', 'error');
    }
  });

  renderCreatePostImagePreview();
}

function bindAnnouncementForm() {
  const form = document.getElementById('announcement-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!isAdminUser()) {
      showToast('仅管理员可发布公告', 'error');
      return;
    }

    const title = document.getElementById('announcement-title')?.value?.trim() || '';
    const content = document.getElementById('announcement-content')?.value?.trim() || '';
    const type = document.getElementById('announcement-type')?.value?.trim() || '通知';
    const dateText = document.getElementById('announcement-date-text')?.value?.trim() || '';

    if (!title || !content) {
      showToast('请填写公告标题和内容', 'error');
      return;
    }

    try {
      await createAnnouncement({
        title,
        content,
        type,
        date_text: dateText,
      });
      form.reset();
      showToast('公告已发布', 'success');
      await loadAnnouncements();
    } catch (error) {
      showToast(error.message || '发布公告失败', 'error');
    }
  });
}

function bindActivityForm() {
  const form = document.getElementById('activity-form');
  form?.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (!isAdminUser()) {
      showToast('仅管理员可发布活动', 'error');
      return;
    }

    const title = document.getElementById('activity-title')?.value?.trim() || '';
    const scheduleText = document.getElementById('activity-schedule')?.value?.trim() || '';
    const icon = document.getElementById('activity-icon')?.value?.trim() || 'fa-calendar-alt';

    if (!title || !scheduleText) {
      showToast('请填写活动标题和时间说明', 'error');
      return;
    }

    try {
      await createActivity({
        title,
        schedule_text: scheduleText,
        icon,
      });
      form.reset();
      showToast('活动已发布', 'success');
      await loadActivities();
    } catch (error) {
      showToast(error.message || '发布活动失败', 'error');
    }
  });
}

function bindAuth(modalApi) {
  document.getElementById('login-btn')?.addEventListener('click', () => modalApi.loginModal.show());
  document.getElementById('register-btn')?.addEventListener('click', () => modalApi.registerModal.show());
  document.getElementById('switch-to-register')?.addEventListener('click', () => {
    modalApi.loginModal.hide();
    modalApi.registerModal.show();
  });
  document.getElementById('switch-to-login')?.addEventListener('click', () => {
    modalApi.registerModal.hide();
    modalApi.loginModal.show();
  });

  const loginForm = document.getElementById('login-form');
  loginForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('login-username')?.value?.trim() || '';
    const password = document.getElementById('login-password')?.value || '';

    if (!username || !password) {
      showToast('请输入用户名和密码', 'error');
      return;
    }

    try {
      const result = await login({ username, password });
      if (!result?.user) {
        throw new Error('登录失败');
      }
      state.currentUser = result.user;
      localStorage.setItem('isLoggedIn', 'true');
      localStorage.setItem('username', result.user.username);
      localStorage.setItem('avatar', result.user.avatar || localStorage.getItem('avatar') || '');
      updateUserInterface();
      modalApi.loginModal.hide();
      showToast('登录成功', 'success');
      await loadNotifications();
      await loadPosts();
    } catch (error) {
      showToast(error.message || '登录失败', 'error');
    }
  });

  const registerForm = document.getElementById('register-form');
  registerForm?.addEventListener('submit', async (event) => {
    event.preventDefault();
    const username = document.getElementById('register-username')?.value?.trim() || '';
    const email = document.getElementById('register-email')?.value?.trim() || '';
    const password = document.getElementById('register-password')?.value || '';
    const confirmPassword = document.getElementById('register-confirm')?.value || '';

    if (!username || !email || !password) {
      showToast('请完整填写注册信息', 'error');
      return;
    }
    if (password !== confirmPassword) {
      showToast('两次密码输入不一致', 'error');
      return;
    }

    try {
      await register({ username, email, password });
      showToast('注册成功，请登录', 'success');
      modalApi.registerModal.hide();
      modalApi.loginModal.show();
      const loginUsername = document.getElementById('login-username');
      if (loginUsername) {
        loginUsername.value = username;
      }
    } catch (error) {
      showToast(error.message || '注册失败', 'error');
    }
  });

  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
    state.notifications = [];
    state.unreadNotificationCount = 0;
    renderNotifications();
    updateUserInterface();
    window.location.href = 'forum.html';
  });

  document.getElementById('user-avatar')?.addEventListener('click', () => {
    window.location.href = 'user_profile.html';
  });

  const authHint = new URLSearchParams(window.location.search).get('auth');
  if (authHint === 'login') {
    modalApi.loginModal.show();
  }
  if (authHint === 'register') {
    modalApi.registerModal.show();
  }
  if (authHint) {
    const url = new URL(window.location.href);
    url.searchParams.delete('auth');
    window.history.replaceState({}, '', url.toString());
  }
}

async function init() {
  const modalApi = initAuthModal();

  bindDisableAnchorJump();
  bindSearch();
  bindCategoryFilter();
  bindPagination();
  bindPostActions();
  bindPostDetailModalActions();
  bindNotificationPanel();
  bindAvatarUpload();
  bindAuth(modalApi);
  bindCreatePost(modalApi);
  bindAnnouncementForm();
  bindActivityForm();

  initStarfield();
  await ensureSession();
  try {
    await loadNotifications();
  } catch {
    state.notifications = [];
    state.unreadNotificationCount = 0;
    renderNotifications();
  }
  try {
    await loadAnnouncements();
  } catch {
    state.announcements = [];
    renderAnnouncements();
  }
  try {
    await loadActivities();
  } catch {
    state.activities = [];
    renderActivities();
  }
  await loadPosts();
  const postId = new URLSearchParams(window.location.search).get('post');
  if (postId) {
    try {
      await openPostDetailModal(postId);
    } catch {
      const url = new URL(window.location.href);
      url.searchParams.delete('post');
      window.history.replaceState({}, '', url.toString());
      showToast('帖子不存在或已删除', 'error');
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
