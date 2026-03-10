import { me } from '../api/auth.js';
import { fetchPosts, fetchMyInteractionPosts, deletePost } from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';

const TAB_CONFIG = {
  'my-posts': {
    title: '我发布的帖子',
    iconClass: 'fas fa-file-alt',
    emptyId: 'no-posts-message',
    allowDelete: true,
    stateKey: 'myPosts',
  },
  'liked-posts': {
    title: '赞过的帖子',
    iconClass: 'fas fa-heart',
    emptyId: 'no-liked-posts-message',
    allowDelete: false,
    stateKey: 'likedPosts',
  },
  'favorite-posts': {
    title: '收藏的帖子',
    iconClass: 'fas fa-bookmark',
    emptyId: 'no-favorite-posts-message',
    allowDelete: false,
    stateKey: 'favoritePosts',
  },
  'commented-posts': {
    title: '评论过的帖子',
    iconClass: 'fas fa-comments',
    emptyId: 'no-commented-posts-message',
    allowDelete: false,
    stateKey: 'commentedPosts',
  },
};

const state = {
  currentUser: null,
  activeTab: 'my-posts',
  myPosts: [],
  likedPosts: [],
  favoritePosts: [],
  commentedPosts: [],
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

function updateUserInterface() {
  const isLoggedIn = Boolean(state.currentUser);
  const userArea = document.getElementById('user-area');
  const guestArea = document.getElementById('guest-area');
  const usernameDisplay = document.getElementById('username-display');
  const profileUsername = document.getElementById('profile-username');
  const avatar = state.currentUser?.avatar || localStorage.getItem('avatar') || '../assets/icons/badge.png';

  if (isLoggedIn) {
    userArea?.classList.remove('hidden');
    guestArea?.classList.add('hidden');
    if (usernameDisplay) {
      usernameDisplay.textContent = state.currentUser.username;
    }
    if (profileUsername) {
      profileUsername.textContent = state.currentUser.username;
    }
    [document.getElementById('user-avatar'), document.getElementById('profile-avatar')].forEach((node) => {
      if (node) {
        node.src = avatar;
      }
    });
    return;
  }

  userArea?.classList.add('hidden');
  guestArea?.classList.remove('hidden');
}

function updateStats() {
  const postNode = document.getElementById('post-count');
  const replyNode = document.getElementById('reply-count');
  const followingNode = document.getElementById('following-count');

  if (postNode) {
    postNode.textContent = String(state.myPosts.length);
  }
  if (replyNode) {
    replyNode.textContent = String(state.commentedPosts.length);
  }
  if (followingNode) {
    followingNode.textContent = String(state.favoritePosts.length);
  }
}

function createPostCard(post, allowDelete) {
  const card = document.createElement('div');
  card.className = 'user-post-card border-b border-gray-700 pb-4 last:border-b-0 last:pb-0';
  card.dataset.id = post.id;

  const actions = [
    '<button class="text-xs text-royal-gold hover:underline" data-action="detail">查看详情</button>',
  ];
  if (allowDelete) {
    actions.push('<button class="text-xs text-red-400 hover:text-red-300" data-action="delete">删除</button>');
  }

  card.innerHTML = `
    <div class="flex justify-between items-start gap-4">
      <div class="flex-1">
        <div class="flex items-center space-x-2 mb-2">
          <span class="text-xs px-2 py-1 bg-royal-gold/20 text-royal-gold rounded">${escapeHTML(post.category || 'other')}</span>
          <span class="text-xs text-gray-400">${escapeHTML(formatDate(post.created_at))}</span>
        </div>
        <h4 class="text-lg font-bold text-white mb-2">${escapeHTML(post.title)}</h4>
        <p class="text-gray-400 text-sm line-clamp-2 mb-3">${escapeHTML(post.content)}</p>
        <div class="flex space-x-3">${actions.join('')}</div>
      </div>
      <div class="flex items-center space-x-4">
        <div class="text-center">
          <span class="block text-white font-bold">${post.likes || 0}</span>
          <span class="text-xs text-gray-400">点赞</span>
        </div>
        <div class="text-center">
          <span class="block text-white font-bold">${post.favorites || 0}</span>
          <span class="text-xs text-gray-400">收藏</span>
        </div>
        <div class="text-center">
          <span class="block text-white font-bold">${post.comments?.length || 0}</span>
          <span class="text-xs text-gray-400">评论</span>
        </div>
      </div>
    </div>
  `;

  return card;
}

function renderActiveTab() {
  const config = TAB_CONFIG[state.activeTab];
  if (!config) {
    return;
  }

  const title = document.getElementById('profile-list-title');
  const container = document.getElementById('profile-list-container');
  if (!title || !container) {
    return;
  }

  title.innerHTML = `<i class="${config.iconClass} text-royal-gold mr-2"></i>${config.title}`;

  container.querySelectorAll('.user-post-card').forEach((node) => node.remove());
  Object.values(TAB_CONFIG).forEach((item) => {
    document.getElementById(item.emptyId)?.classList.add('hidden');
  });

  const posts = state[config.stateKey] || [];
  if (!posts.length) {
    document.getElementById(config.emptyId)?.classList.remove('hidden');
    return;
  }

  posts.forEach((post) => {
    container.appendChild(createPostCard(post, config.allowDelete));
  });
}

function highlightActiveFilterButton() {
  document.querySelectorAll('.profile-filter-btn').forEach((button) => {
    const active = button.dataset.tab === state.activeTab;
    button.classList.toggle('bg-royal-gold/20', active);
    button.classList.toggle('border-royal-gold', active);
  });
}

async function loadUserPosts() {
  if (!state.currentUser?.username) {
    state.myPosts = [];
    state.likedPosts = [];
    state.favoritePosts = [];
    state.commentedPosts = [];
    updateStats();
    renderActiveTab();
    return;
  }

  const [myResult, likedResult, favoritedResult, commentedResult] = await Promise.all([
    fetchPosts({ author: state.currentUser.username }),
    fetchMyInteractionPosts('liked'),
    fetchMyInteractionPosts('favorited'),
    fetchMyInteractionPosts('commented'),
  ]);

  state.myPosts = Array.isArray(myResult?.data) ? myResult.data : (myResult?.data?.items || []);
  state.likedPosts = Array.isArray(likedResult?.data?.items) ? likedResult.data.items : [];
  state.favoritePosts = Array.isArray(favoritedResult?.data?.items) ? favoritedResult.data.items : [];
  state.commentedPosts = Array.isArray(commentedResult?.data?.items) ? commentedResult.data.items : [];

  updateStats();
  renderActiveTab();
}

function bindFilterButtons() {
  document.getElementById('profile-filter-buttons')?.addEventListener('click', (event) => {
    const button = event.target.closest('button.profile-filter-btn[data-tab]');
    if (!button) {
      return;
    }
    const tab = button.dataset.tab;
    if (!TAB_CONFIG[tab] || tab === state.activeTab) {
      return;
    }
    state.activeTab = tab;
    highlightActiveFilterButton();
    renderActiveTab();
  });
}

function bindListActions() {
  document.getElementById('profile-list-container')?.addEventListener('click', async (event) => {
    const button = event.target.closest('button[data-action]');
    const card = event.target.closest('.user-post-card');
    const postId = card?.dataset?.id;
    if (!button || !postId) {
      return;
    }

    const action = button.dataset.action;
    if (action === 'detail') {
      window.location.href = `post_detail.html?id=${encodeURIComponent(postId)}`;
      return;
    }

    if (action !== 'delete' || state.activeTab !== 'my-posts') {
      return;
    }

    if (!state.currentUser?.username) {
      return;
    }

    const confirmed = window.confirm('确定要删除这个帖子吗？');
    if (!confirmed) {
      return;
    }

    try {
      await deletePost(postId, { author: state.currentUser.username });
      showToast('帖子已删除', 'success');
      await loadUserPosts();
    } catch (error) {
      showToast(error.message || '删除失败', 'error');
    }
  });
}

function bindActions() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
    state.myPosts = [];
    state.likedPosts = [];
    state.favoritePosts = [];
    state.commentedPosts = [];
    updateUserInterface();
    updateStats();
    renderActiveTab();
    window.location.href = 'forum.html';
  });

  document.getElementById('login-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=login';
  });
  document.getElementById('register-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=register';
  });
}

async function syncSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) {
    state.currentUser = null;
    updateUserInterface();
    return;
  }

  try {
    const result = await me();
    state.currentUser = result.user;
    localStorage.setItem('isLoggedIn', 'true');
    localStorage.setItem('username', result.user.username);
    localStorage.setItem('avatar', result.user.avatar || localStorage.getItem('avatar') || '');
  } catch {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
  }

  updateUserInterface();
}

async function init() {
  bindActions();
  bindFilterButtons();
  bindListActions();
  highlightActiveFilterButton();
  await syncSession();
  await loadUserPosts();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
