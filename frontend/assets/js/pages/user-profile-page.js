import { me } from '../api/auth.js';
import { fetchPosts, deletePost } from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';
import { initThemeToggle } from '../modules/theme-toggle.js';

const state = {
  currentUser: null,
  posts: [],
};

function escapeHTML(input) {
  return String(input || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function updateUserInterface() {
  const isLoggedIn = Boolean(state.currentUser);
  const userArea = document.getElementById('user-area');
  const guestArea = document.getElementById('guest-area');
  const usernameDisplay = document.getElementById('username-display');
  const profileUsername = document.getElementById('profile-username');
  const avatar = localStorage.getItem('avatar') || '../assets/icons/badge.png';

  if (isLoggedIn) {
    userArea?.classList.remove('hidden');
    guestArea?.classList.add('hidden');
    if (usernameDisplay) {
      usernameDisplay.textContent = state.currentUser.username;
    }
    if (profileUsername) {
      profileUsername.textContent = state.currentUser.username;
    }
    const avatarNodes = [document.getElementById('user-avatar'), document.getElementById('profile-avatar')];
    avatarNodes.forEach((node) => {
      if (node) {
        node.src = avatar;
      }
    });
  } else {
    userArea?.classList.add('hidden');
    guestArea?.classList.remove('hidden');
  }
}

function updateStats() {
  const postCount = state.posts.length;
  const replyCount = state.posts.reduce((sum, post) => sum + (post.comments?.length || 0), 0);
  const followingList = JSON.parse(localStorage.getItem('following_users') || '[]');

  const postNode = document.getElementById('post-count');
  const replyNode = document.getElementById('reply-count');
  const followingNode = document.getElementById('following-count');

  if (postNode) {
    postNode.textContent = String(postCount);
  }
  if (replyNode) {
    replyNode.textContent = String(replyCount);
  }
  if (followingNode) {
    followingNode.textContent = String(Array.isArray(followingList) ? followingList.length : 0);
  }
}

function renderPosts() {
  const postsContainer = document.getElementById('my-posts');
  const noPostsMessage = document.getElementById('no-posts-message');
  if (!postsContainer || !noPostsMessage) {
    return;
  }

  const oldCards = postsContainer.querySelectorAll('.user-post-card');
  oldCards.forEach((node) => node.remove());

  if (!state.posts.length) {
    noPostsMessage.classList.remove('hidden');
    updateStats();
    return;
  }

  noPostsMessage.classList.add('hidden');

  state.posts.forEach((post) => {
    const card = document.createElement('div');
    card.className = 'user-post-card border-b border-gray-700 pb-4 last:border-b-0 last:pb-0';
    card.dataset.id = post.id;

    const dateText = post.created_at ? new Date(post.created_at).toLocaleString() : '';
    const commentsCount = post.comments?.length || 0;

    card.innerHTML = `
      <div class="flex justify-between items-start gap-4">
        <div class="flex-1">
          <div class="flex items-center space-x-2 mb-2">
            <span class="text-xs px-2 py-1 bg-royal-gold/20 text-royal-gold rounded">${escapeHTML(post.category || 'general')}</span>
            <span class="text-xs text-gray-400">${escapeHTML(dateText)}</span>
          </div>
          <h4 class="text-lg font-bold text-white mb-2">${escapeHTML(post.title)}</h4>
          <p class="text-gray-400 text-sm line-clamp-2 mb-3">${escapeHTML(post.content)}</p>
          <div class="flex space-x-3">
            <button class="text-xs text-gray-400 hover:text-red-300" data-action="delete" data-id="${escapeHTML(post.id)}">
              <i class="fas fa-trash-alt mr-1"></i>删除
            </button>
          </div>
        </div>
        <div class="flex items-center space-x-4">
          <div class="text-center">
            <span class="block text-white font-bold">${post.likes || 0}</span>
            <span class="text-xs text-gray-400">点赞</span>
          </div>
          <div class="text-center">
            <span class="block text-white font-bold">${commentsCount}</span>
            <span class="text-xs text-gray-400">回复</span>
          </div>
        </div>
      </div>
    `;

    postsContainer.appendChild(card);
  });

  updateStats();
}

async function loadUserPosts() {
  if (!state.currentUser?.username) {
    state.posts = [];
    renderPosts();
    return;
  }

  const result = await fetchPosts({ author: state.currentUser.username });
  state.posts = Array.isArray(result.data) ? result.data : [];
  renderPosts();
}

function bindActions() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
    state.posts = [];
    updateUserInterface();
    renderPosts();
    showToast('已退出登录', 'success');
  });

  document.getElementById('login-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=login';
  });
  document.getElementById('register-btn')?.addEventListener('click', () => {
    window.location.href = 'forum.html?auth=register';
  });

  document.getElementById('my-posts')?.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action="delete"]');
    if (!btn) {
      return;
    }

    const postId = btn.dataset.id;
    if (!postId || !state.currentUser?.username) {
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
  } catch {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false');
    localStorage.removeItem('username');
    state.currentUser = null;
  }

  updateUserInterface();
}

async function init() {
  initThemeToggle();
  bindActions();
  await syncSession();
  await loadUserPosts();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => {
    showToast(error.message || '页面初始化失败', 'error');
  });
});
