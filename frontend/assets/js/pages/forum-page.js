import { login, register, me } from '../api/auth.js';
import {
  fetchPosts,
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

const CATEGORY_TAG_MAP = {
  'magic-theory': '主要研究',
  spells: '主要研究',
  potions: '主要研究',
  creatures: '支线研究',
  'study-tips': '学生互动',
  other: '吐槽区域',
  general: '吐槽区域',
  吐槽区域: '吐槽区域',
  学生互动: '学生互动',
  主要研究: '主要研究',
  支线研究: '支线研究',
};

const state = {
  posts: [],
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

function normalizeTag(category) {
  const key = String(category || 'general').trim();
  return CATEGORY_TAG_MAP[key] || '吐槽区域';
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
  card.dataset.tag = normalizeTag(post.category);
  card.dataset.category = String(post.category || 'general');

  const title = escapeHTML(post.title);
  const content = escapeHTML(post.content);
  const author = escapeHTML(post.author);
  const category = escapeHTML(post.category || 'general');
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

  const keyword = state.searchKeyword.trim().toLowerCase();
  const filtered = state.posts.filter((post) => {
    const matchesTag = !state.activeTag || normalizeTag(post.category) === state.activeTag;
    if (!matchesTag) {
      return false;
    }

    if (!keyword) {
      return true;
    }

    return [post.title, post.content, post.author, post.category, normalizeTag(post.category)]
      .map((item) => String(item || '').toLowerCase())
      .some((item) => item.includes(keyword));
  });

  container.innerHTML = '';
  if (filtered.length === 0) {
    showEmptyMessage(container, keyword || state.activeTag ? '没有匹配的帖子' : '暂无帖子，去发布第一个话题吧');
    return;
  }

  clearEmptyMessage(container);
  filtered.forEach((post) => {
    container.appendChild(buildPostCard(post));
  });
}

async function loadPosts() {
  const result = await fetchPosts();
  state.posts = Array.isArray(result.data) ? result.data : [];
  renderPosts();
}

function bindCategoryFilter() {
  const categoryItems = document.querySelectorAll('.category-item');
  categoryItems.forEach((item) => {
    item.addEventListener('click', (event) => {
      event.preventDefault();
      const tag = item.getAttribute('data-tag') || '';
      state.activeTag = tag;
      categoryItems.forEach((cat) => cat.classList.remove('bg-royal-gold/10', 'border-l-4', 'border-royal-gold'));
      item.classList.add('bg-royal-gold/10', 'border-l-4', 'border-royal-gold');
      const trendingSection = document.getElementById('trending');
      if (trendingSection) {
        window.scrollTo({ top: trendingSection.offsetTop - 80, behavior: 'smooth' });
      }
      renderPosts();
    });
  });
}

function bindSearch() {
  const searchInput = document.querySelector('input[placeholder*="搜索"]');
  const searchButton = document.querySelector('button i.fa-search')?.closest('button');

  const performSearch = () => {
    state.searchKeyword = searchInput?.value || '';
    renderPosts();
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
      renderPosts();
    }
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

function bindSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function onClick(event) {
      event.preventDefault();
      const targetId = this.getAttribute('href').slice(1);
      const target = document.getElementById(targetId);
      if (target) {
        window.scrollTo({ top: target.offsetTop - 80, behavior: 'smooth' });
      }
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
    const category = document.getElementById('post-category')?.value?.trim() || 'general';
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
}

async function init() {
  const modalApi = initAuthModal();

  bindSmoothScroll();
  bindSearch();
  bindCategoryFilter();
  bindPostActions();
  bindAvatarUpload();
  bindAuth(modalApi);
  bindCreatePost(modalApi);

  initStarfield();
  await ensureSession();
  await loadPosts();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
