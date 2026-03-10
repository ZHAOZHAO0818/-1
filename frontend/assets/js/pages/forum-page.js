import { login, register, me } from '../api/auth.js';
import {
  fetchPosts,
  fetchForumStats,
  createPost,
  addComment,
  likePost,
  favoritePost,
  sharePost,
  deletePost,
} from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';
import { initAuthModal } from '../modules/auth-modal.js';
import { fetchAnnouncements, createAnnouncement } from '../api/announcements.js';
import { fetchActivities, createActivity } from '../api/activities.js';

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
};

function escapeHTML(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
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
    const avatar = localStorage.getItem('avatar') || '../assets/icons/badge.png';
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

function buildPostCard(post) {
  const card = document.createElement('div');
  card.className =
    'bg-lightDark/70 backdrop-blur border border-royal-gold/30 rounded-xl p-6 shadow-lg card-hover forum-post';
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

  const canDelete = state.currentUser && state.currentUser.username === post.author;

  card.innerHTML = `
    <div class="flex items-start justify-between mb-4">
      <div class="flex items-center space-x-3">
        <img src="../assets/icons/badge.png" alt="用户头像" class="h-10 w-10 rounded-full object-cover" />
        <div>
          <h4 class="font-bold text-white">${author}</h4>
          <p class="text-xs text-gray-400">${createdAt}</p>
        </div>
      </div>
      <div class="bg-royal-gold/20 text-royal-gold px-3 py-1 rounded-full text-xs font-medium">${category}</div>
    </div>
    <h5 class="text-lg font-bold text-white mb-2">${title}</h5>
    <p class="text-gray-300 mb-4 line-clamp-3">${content}</p>
    <div class="flex items-center justify-between">
      <div class="flex items-center space-x-4 text-sm">
        <button data-action="comment" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="far fa-comment"></i>
          <span>${commentsCount}</span>
        </button>
        <button data-action="like" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="far fa-heart"></i>
          <span>${post.likes || 0}</span>
        </button>
        <button data-action="favorite" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="far fa-bookmark"></i>
          <span>${post.favorites || 0}</span>
        </button>
        <button data-action="share" class="flex items-center space-x-1 text-gray-400 hover:text-royal-gold transition-colors duration-300">
          <i class="fas fa-share-alt"></i>
          <span>${post.shares || 0}</span>
        </button>
      </div>
      ${canDelete ? '<button data-action="delete" class="text-xs text-red-400 hover:text-red-300">删除</button>' : ''}
    </div>
  `;

  return card;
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
    const button = event.target.closest('button[data-action]');
    if (!button) {
      return;
    }

    const postNode = event.target.closest('.forum-post');
    const postId = postNode?.dataset?.id;
    if (!postId) {
      return;
    }

    const action = button.dataset.action;
    const username = state.currentUser?.username || localStorage.getItem('username');

    if (!username && ['comment', 'like', 'favorite', 'share', 'delete'].includes(action)) {
      showToast('请先登录', 'error');
      return;
    }

    try {
      if (action === 'comment') {
        const content = window.prompt('请输入评论内容');
        if (!content || !content.trim()) {
          return;
        }
        await addComment(postId, { author: username, content: content.trim() });
        showToast('评论成功', 'success');
      } else if (action === 'like') {
        await likePost(postId);
      } else if (action === 'favorite') {
        await favoritePost(postId);
      } else if (action === 'share') {
        await sharePost(postId);
        const url = `${window.location.origin}${window.location.pathname}?post=${encodeURIComponent(postId)}`;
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
      await loadPosts();
    } catch (error) {
      showToast(error.message || '操作失败', 'error');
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

function bindCreatePost(modalApi) {
  const createPostBtn = document.getElementById('create-post-btn');
  const createPostForm = document.getElementById('create-post-form');
  const cancelCreatePost = document.getElementById('cancel-create-post');

  createPostBtn?.addEventListener('click', () => {
    if (!state.currentUser) {
      modalApi.loginModal.show();
      showToast('请先登录后发帖', 'error');
      return;
    }
    modalApi.createPostModal.show();
  });

  cancelCreatePost?.addEventListener('click', () => modalApi.createPostModal.hide());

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
        author: state.currentUser.username,
      });
      modalApi.createPostModal.hide();
      createPostForm.reset();
      state.searchKeyword = '';
      await loadPosts();
      showToast('发帖成功', 'success');
    } catch (error) {
      showToast(error.message || '发帖失败', 'error');
    }
  });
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
      updateUserInterface();
      modalApi.loginModal.hide();
      showToast('登录成功', 'success');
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
    updateUserInterface();
    showToast('已退出登录', 'success');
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
  bindAvatarUpload();
  bindAuth(modalApi);
  bindCreatePost(modalApi);
  bindAnnouncementForm();
  bindActivityForm();

  initStarfield();
  await ensureSession();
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
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
