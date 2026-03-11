import { me } from '../api/auth.js';
import { fetchPosts, fetchMyInteractionPosts, deletePost, fetchPost, addComment, likePost, favoritePost, fetchPostStatuses } from '../api/posts.js';
import { clearToken } from '../api/client.js';
import { showToast } from '../modules/toast.js';

const PAGE_SIZE = 6;
const DETAIL_MODAL_ANIMATION_MS = 220;

const TAB_CONFIG = {
  'my-posts': { title: '我发布的帖子', iconClass: 'fas fa-file-alt', emptyId: 'no-posts-message', allowDelete: true, stateKey: 'myPosts' },
  'liked-posts': { title: '赞过的帖子', iconClass: 'fas fa-heart', emptyId: 'no-liked-posts-message', allowDelete: false, stateKey: 'likedPosts' },
  'favorite-posts': { title: '收藏的帖子', iconClass: 'fas fa-bookmark', emptyId: 'no-favorite-posts-message', allowDelete: false, stateKey: 'favoritePosts' },
  'commented-posts': { title: '评论过的帖子', iconClass: 'fas fa-comments', emptyId: 'no-commented-posts-message', allowDelete: false, stateKey: 'commentedPosts' },
};

const CATEGORY_LABEL_MAP = {
  'magic-theory': '魔法理论研究', spells: '咒语与魔法实践', potions: '魔药学交流', creatures: '神奇动物研究', 'study-tips': '学习心得分享', other: '其他',
};

const state = {
  currentUser: null,
  activeTab: 'my-posts',
  myPosts: [],
  myPostsPagination: { page: 1, pageSize: PAGE_SIZE, totalItems: 0, totalPages: 1 },
  likedPosts: [],
  favoritePosts: [],
  commentedPosts: [],
  detailPost: null,
};

let detailModalCloseTimer = null;

const esc = (s) => String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
const fmtDate = (v) => { const d = new Date(v || ''); return Number.isNaN(d.getTime()) ? '' : d.toLocaleString(); };
const catLabel = (c) => CATEGORY_LABEL_MAP[String(c || '').trim()] || '其他';
const normImgs = (arr) => Array.isArray(arr) ? arr.map((x) => String(x || '').trim()).filter(Boolean) : (typeof arr === 'string' && arr.trim() ? [arr.trim()] : []);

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
    if (usernameDisplay) usernameDisplay.textContent = state.currentUser.username;
    if (profileUsername) profileUsername.textContent = state.currentUser.username;
    [document.getElementById('user-avatar'), document.getElementById('profile-avatar')].forEach((n) => { if (n) n.src = avatar; });
  } else {
    userArea?.classList.add('hidden');
    guestArea?.classList.remove('hidden');
  }
}

function updateStats() {
  const postNode = document.getElementById('post-count');
  const replyNode = document.getElementById('reply-count');
  const followingNode = document.getElementById('following-count');
  if (postNode) postNode.textContent = String(state.myPostsPagination.totalItems || 0);
  if (replyNode) replyNode.textContent = String(state.commentedPosts.length);
  if (followingNode) followingNode.textContent = String(state.favoritePosts.length);
}

function createPostCard(post, allowDelete) {
  const card = document.createElement('div');
  card.className = 'user-post-card bg-lightDark/70 backdrop-blur border border-royal-gold/30 rounded-xl p-5 shadow-lg card-hover cursor-pointer';
  card.dataset.id = post.id;
  const postImages = normImgs(post.images);
  const imagePreviewHtml = postImages.length
    ? `
      <div class="mb-4 grid grid-cols-3 gap-2">
        ${postImages
          .slice(0, 3)
          .map(
            (url) =>
              `<img src="${esc(url)}" alt="帖子图片" class="h-24 w-full rounded-lg object-cover bg-black/30 border border-royal-gold/20" />`,
          )
          .join('')}
      </div>
    `
    : '';
  const del = allowDelete ? '<button class="px-3 py-1 text-xs border border-red-400/50 text-red-300 rounded-full hover:bg-red-500/10 transition-all duration-300" data-action="delete">删除</button>' : '';
  card.innerHTML = `
    <div class="flex justify-between items-start gap-4">
      <div class="flex-1">
        <div class="flex items-center space-x-2 mb-2">
          <span class="text-xs px-2 py-1 bg-royal-gold/20 text-royal-gold rounded">${esc(catLabel(post.category))}</span>
          <span class="text-xs text-gray-400">${esc(fmtDate(post.created_at))}</span>
        </div>
        <h4 class="text-lg font-bold text-white mb-2">${esc(post.title)}</h4>
        <p class="text-gray-400 text-sm line-clamp-2 mb-3">${esc(post.content)}</p>
        ${imagePreviewHtml}
        <div class="flex space-x-3">${del}</div>
      </div>
      <div class="flex items-center space-x-4">
        <div class="text-center"><span class="block text-white font-bold">${post.likes || 0}</span><span class="text-xs text-gray-400">点赞</span></div>
        <div class="text-center"><span class="block text-white font-bold">${post.favorites || 0}</span><span class="text-xs text-gray-400">收藏</span></div>
        <div class="text-center"><span class="block text-white font-bold">${post.comments?.length || 0}</span><span class="text-xs text-gray-400">评论</span></div>
      </div>
    </div>`;
  return card;
}

function renderMyPostsPagination() {
  const wrapper = document.getElementById('profile-pagination');
  const prevButton = document.getElementById('profile-page-prev');
  const nextButton = document.getElementById('profile-page-next');
  const numbers = document.getElementById('profile-page-numbers');
  if (!wrapper || !prevButton || !nextButton || !numbers) return;
  const show = state.activeTab === 'my-posts' && state.myPostsPagination.totalItems > 0;
  wrapper.classList.toggle('hidden', !show);
  if (!show) return;

  const total = Math.max(Number(state.myPostsPagination.totalPages || 1), 1);
  const current = Math.max(Number(state.myPostsPagination.page || 1), 1);
  numbers.innerHTML = '';

  const items = [];
  if (total <= 9) { for (let i = 1; i <= total; i += 1) items.push(i); }
  else {
    let start = Math.max(1, current - 4); let end = Math.min(total, current + 4);
    if (start === 1) end = 9; if (end === total) start = total - 8;
    if (start > 1) { items.push(1); if (start > 2) items.push('...'); }
    for (let i = start; i <= end; i += 1) items.push(i);
    if (end < total) { if (end < total - 1) items.push('...'); items.push(total); }
  }

  items.forEach((it) => {
    if (it === '...') { const dot = document.createElement('span'); dot.className = 'px-2 text-gray-400'; dot.textContent = '...'; numbers.appendChild(dot); return; }
    const btn = document.createElement('button');
    const active = it === current;
    btn.type = 'button'; btn.dataset.page = String(it);
    btn.className = active ? 'min-w-[2.25rem] px-3 py-2 rounded-lg bg-royal-gold text-dark font-bold' : 'min-w-[2.25rem] px-3 py-2 rounded-lg border border-royal-gold text-royal-gold hover:bg-royal-gold/10 transition-all duration-300';
    btn.textContent = String(it);
    numbers.appendChild(btn);
  });

  prevButton.disabled = current <= 1; nextButton.disabled = current >= total;
  prevButton.classList.toggle('opacity-40', prevButton.disabled); nextButton.classList.toggle('opacity-40', nextButton.disabled);
}

function renderActiveTab() {
  const cfg = TAB_CONFIG[state.activeTab];
  if (!cfg) return;
  const title = document.getElementById('profile-list-title');
  const container = document.getElementById('profile-list-container');
  if (!title || !container) return;

  title.innerHTML = `<i class="${cfg.iconClass} text-royal-gold mr-2"></i>${cfg.title}`;
  container.querySelectorAll('.user-post-card').forEach((n) => n.remove());
  Object.values(TAB_CONFIG).forEach((t) => document.getElementById(t.emptyId)?.classList.add('hidden'));

  const posts = state[cfg.stateKey] || [];
  if (!posts.length) {
    document.getElementById(cfg.emptyId)?.classList.remove('hidden');
    renderMyPostsPagination();
    return;
  }
  posts.forEach((p) => container.appendChild(createPostCard(p, cfg.allowDelete)));
  renderMyPostsPagination();
}

function highlightActiveFilterButton() {
  document.querySelectorAll('.profile-filter-btn').forEach((btn) => {
    const active = btn.dataset.tab === state.activeTab;
    btn.classList.toggle('bg-royal-gold/20', active);
    btn.classList.toggle('border-royal-gold', active);
  });
}

function updatePostAcrossLists(postId, updater) {
  ['myPosts', 'likedPosts', 'favoritePosts', 'commentedPosts'].forEach((k) => {
    const list = state[k]; if (!Array.isArray(list)) return;
    const i = list.findIndex((x) => x?.id === postId); if (i < 0) return;
    list[i] = updater({ ...list[i] });
  });
}

async function loadUserPosts() {
  if (!state.currentUser?.username) {
    state.myPosts = []; state.myPostsPagination = { page: 1, pageSize: PAGE_SIZE, totalItems: 0, totalPages: 1 };
    state.likedPosts = []; state.favoritePosts = []; state.commentedPosts = [];
    updateStats(); renderActiveTab();
    return;
  }

  const page = Math.max(Number(state.myPostsPagination.page || 1), 1);
  const [myResult, likedResult, favoritedResult, commentedResult] = await Promise.all([
    fetchPosts({ author: state.currentUser.username, page, pageSize: PAGE_SIZE }),
    fetchMyInteractionPosts('liked', { page: 1, pageSize: 100 }),
    fetchMyInteractionPosts('favorited', { page: 1, pageSize: 100 }),
    fetchMyInteractionPosts('commented', { page: 1, pageSize: 100 }),
  ]);

  state.myPosts = Array.isArray(myResult?.data?.items) ? myResult.data.items : [];
  state.myPostsPagination = {
    page: Number(myResult?.data?.pagination?.page || page),
    pageSize: Number(myResult?.data?.pagination?.pageSize || PAGE_SIZE),
    totalItems: Number(myResult?.data?.pagination?.totalItems || 0),
    totalPages: Math.max(Number(myResult?.data?.pagination?.totalPages || 1), 1),
  };
  state.likedPosts = Array.isArray(likedResult?.data?.items) ? likedResult.data.items : [];
  state.favoritePosts = Array.isArray(favoritedResult?.data?.items) ? favoritedResult.data.items : [];
  state.commentedPosts = Array.isArray(commentedResult?.data?.items) ? commentedResult.data.items : [];

  updateStats(); renderActiveTab();
}

function ensureImagePreviewModal() {
  let modal = document.getElementById('image-preview-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'image-preview-modal';
  modal.className = 'fixed inset-0 z-[120] hidden items-center justify-center bg-black/85 p-4';
  modal.innerHTML = '<button type="button" id="image-preview-close" class="absolute top-4 right-4 h-10 w-10 rounded-full border border-white/30 text-white hover:bg-white/10" aria-label="关闭图片预览"><i class="fas fa-times"></i></button><img id="image-preview-content" src="" alt="图片预览" class="max-w-[95vw] max-h-[90vh] object-contain rounded-lg border border-royal-gold/30 shadow-2xl bg-black/40" />';
  document.body.appendChild(modal);
  const close = () => { modal.classList.add('hidden'); modal.classList.remove('flex'); };
  modal.addEventListener('click', (e) => { if (e.target === modal) close(); });
  modal.querySelector('#image-preview-close')?.addEventListener('click', close);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) close(); });
  return modal;
}

function openImagePreview(src, alt = '图片预览') {
  const modal = ensureImagePreviewModal(); const img = modal.querySelector('#image-preview-content');
  if (!img || !src) return;
  img.src = src; img.alt = alt; modal.classList.remove('hidden'); modal.classList.add('flex');
}

function ensurePostDetailModal() {
  let modal = document.getElementById('post-detail-modal');
  if (modal) return modal;
  modal = document.createElement('div');
  modal.id = 'post-detail-modal';
  modal.className = 'fixed inset-0 z-[95] hidden items-center justify-center bg-black/55 backdrop-blur-md opacity-0 transition-all duration-200';
  modal.innerHTML = '<div id="post-detail-panel" class="w-[min(960px,92vw)] max-h-[88vh] bg-dark border border-royal-gold/30 rounded-xl shadow-2xl overflow-hidden transform transition-all duration-200 opacity-0 scale-95 translate-y-4"><div class="px-6 py-4 border-b border-royal-gold/20 flex items-center justify-between"><h3 class="text-xl text-royal-gold font-bold">帖子详情</h3><button type="button" id="post-detail-close" class="text-gray-300 hover:text-white text-xl"><i class="fas fa-times"></i></button></div><div id="post-detail-body" class="p-6 overflow-y-auto max-h-[calc(88vh-72px)] no-scrollbar"></div></div>';
  document.body.appendChild(modal);

  modal.addEventListener('click', (e) => { if (e.target === modal) closePostDetailModal(); });
  modal.addEventListener('wheel', (e) => { const panel = modal.querySelector('#post-detail-panel'); if (panel && !panel.contains(e.target)) e.preventDefault(); }, { passive: false });
  modal.querySelector('#post-detail-close')?.addEventListener('click', closePostDetailModal);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.classList.contains('hidden')) closePostDetailModal(); });
  return modal;
}

function setPageScrollLocked(locked) { document.body.classList.toggle('overflow-hidden', locked); document.documentElement.classList.toggle('overflow-hidden', locked); }

function closePostDetailModal() {
  const modal = document.getElementById('post-detail-modal');
  if (!modal) return;
  if (detailModalCloseTimer) { window.clearTimeout(detailModalCloseTimer); detailModalCloseTimer = null; }
  const panel = modal.querySelector('#post-detail-panel');
  modal.classList.remove('opacity-100'); modal.classList.add('opacity-0');
  if (panel) { panel.classList.remove('opacity-100', 'scale-100', 'translate-y-0'); panel.classList.add('opacity-0', 'scale-95', 'translate-y-4'); }
  detailModalCloseTimer = window.setTimeout(() => { modal.classList.add('hidden'); modal.classList.remove('flex'); state.detailPost = null; setPageScrollLocked(false); detailModalCloseTimer = null; }, DETAIL_MODAL_ANIMATION_MS);
}

function renderPostDetailModalContent(focusComment = false) {
  const modal = ensurePostDetailModal(); const body = modal.querySelector('#post-detail-body'); const post = state.detailPost;
  if (!body || !post) return;

  const liked = Boolean(post._liked); const favorited = Boolean(post._favorited);
  const likeIcon = liked ? 'fas fa-heart text-royal-gold' : 'far fa-heart';
  const favIcon = favorited ? 'fas fa-bookmark text-royal-gold' : 'far fa-bookmark';
  const comments = Array.isArray(post.comments) ? post.comments : [];
  const authorAvatar = esc(post.author_avatar || '../assets/icons/badge.png');
  const postImages = normImgs(post.images);
  const postImageHtml = postImages.length ? `<div class="mb-4 grid grid-cols-2 md:grid-cols-3 gap-2">${postImages.map((u) => `<img src="${esc(u)}" data-preview-image="${esc(u)}" alt="帖子图片" class="w-full max-h-80 object-contain bg-black/30 rounded-lg border border-royal-gold/20 cursor-zoom-in" />`).join('')}</div>` : '';
  const commentHtml = comments.length ? comments.map((it) => `<div class="border border-royal-gold/20 rounded-lg p-3 bg-lightDark/40"><div class="flex items-center justify-between text-xs mb-2"><span class="text-white font-bold">${esc(it.author)}</span><span class="text-gray-400">${esc(fmtDate(it.created_at))}</span></div><p class="text-gray-200 whitespace-pre-wrap">${esc(it.content)}</p>${normImgs(it.images).length ? `<div class="mt-2 grid grid-cols-3 gap-2">${normImgs(it.images).map((u) => `<img src="${esc(u)}" data-preview-image="${esc(u)}" alt="评论图片" class="w-full max-h-56 object-contain bg-black/30 rounded border border-royal-gold/20 cursor-zoom-in" />`).join('')}</div>` : ''}</div>`).join('') : '<div class="text-gray-400">暂无评论，欢迎抢沙发。</div>';

  body.innerHTML = `<div class="mb-4"><div class="flex items-center gap-3 mb-2"><img src="${authorAvatar}" alt="用户头像" class="h-10 w-10 rounded-full object-cover" /><div><div class="text-white font-bold">${esc(post.author)}</div><div class="text-xs text-gray-400">${esc(fmtDate(post.created_at))}</div></div><span class="ml-auto text-xs px-3 py-1 rounded-full bg-royal-gold/20 text-royal-gold">${esc(catLabel(post.category))}</span></div><h4 class="text-2xl text-white font-bold mb-3">${esc(post.title)}</h4><p class="text-gray-200 whitespace-pre-wrap leading-7">${esc(post.content)}</p>${postImageHtml}</div><div class="py-3 border-y border-royal-gold/20 flex items-center gap-6 text-sm mb-4"><button data-detail-action="like" class="flex items-center gap-1 ${liked ? 'text-royal-gold' : 'text-gray-300 hover:text-royal-gold'}"><i class="${likeIcon}"></i><span>${post.likes || 0}</span></button><button data-detail-action="favorite" class="flex items-center gap-1 ${favorited ? 'text-royal-gold' : 'text-gray-300 hover:text-royal-gold'}"><i class="${favIcon}"></i><span>${post.favorites || 0}</span></button><button data-detail-action="share" class="flex items-center gap-1 text-gray-300 hover:text-royal-gold"><i class="fas fa-share-alt"></i><span>分享</span></button><span class="text-gray-300"><i class="far fa-comment mr-1"></i>${comments.length}</span></div><form id="post-detail-comment-form" class="mb-4"><textarea id="post-detail-comment-input" rows="3" class="w-full px-4 py-3 bg-lightDark border border-royal-gold/30 rounded-lg forum-fixed-input" placeholder="写下你的评论..."></textarea><div class="mt-3 flex justify-end"><button type="submit" class="px-5 py-2 bg-royal-gold text-dark font-bold rounded-lg hover:bg-royal-gold/90">发表评论</button></div></form><div class="space-y-3">${commentHtml}</div>`;

  if (detailModalCloseTimer) { window.clearTimeout(detailModalCloseTimer); detailModalCloseTimer = null; }
  const panel = modal.querySelector('#post-detail-panel');
  setPageScrollLocked(true); modal.classList.remove('hidden'); modal.classList.add('flex');
  window.requestAnimationFrame(() => {
    modal.classList.remove('opacity-0'); modal.classList.add('opacity-100');
    if (panel) { panel.classList.remove('opacity-0', 'scale-95', 'translate-y-4'); panel.classList.add('opacity-100', 'scale-100', 'translate-y-0'); }
  });
  if (focusComment) window.setTimeout(() => body.querySelector('#post-detail-comment-input')?.focus(), DETAIL_MODAL_ANIMATION_MS);
}

async function openPostDetailModal(postId, options = {}) {
  const { focusComment = false } = options;
  const result = await fetchPost(postId); const post = result?.data;
  if (!post) throw new Error('帖子不存在');

  if (state.currentUser) {
    try {
      const statusResp = await fetchPostStatuses([postId]);
      const status = statusResp?.data?.[postId] || {};
      post._liked = Boolean(status.liked); post._favorited = Boolean(status.favorited);
    } catch { post._liked = false; post._favorited = false; }
  } else { post._liked = false; post._favorited = false; }

  state.detailPost = post;
  renderPostDetailModalContent(focusComment);
}

function bindListActions() {
  document.getElementById('profile-list-container')?.addEventListener('click', async (event) => {
    const card = event.target.closest('.user-post-card'); if (!card) return;
    const postId = card.dataset.id; if (!postId) return;

    const delBtn = event.target.closest('button[data-action="delete"]');
    if (delBtn) {
      if (state.activeTab !== 'my-posts' || !state.currentUser?.username) return;
      if (!window.confirm('确定要删除这个帖子吗？')) return;
      try {
        await deletePost(postId, { author: state.currentUser.username });
        showToast('帖子已删除', 'success');
        if (state.myPosts.length === 1 && state.myPostsPagination.page > 1) state.myPostsPagination.page -= 1;
        await loadUserPosts();
      } catch (e) { showToast(e.message || '删除失败', 'error'); }
      return;
    }

    if (event.target.closest('a, input, textarea, select, label, button')) return;
    openPostDetailModal(postId).catch((e) => showToast(e.message || '加载详情失败', 'error'));
  });
}

function bindPostDetailModalActions() {
  ensurePostDetailModal();
  const modal = document.getElementById('post-detail-modal'); if (!modal) return;

  modal.addEventListener('click', async (event) => {
    const preview = event.target.closest('img[data-preview-image]');
    if (preview) { openImagePreview(preview.getAttribute('data-preview-image') || preview.getAttribute('src') || '', preview.getAttribute('alt') || '图片预览'); return; }

    const btn = event.target.closest('button[data-detail-action]');
    if (!btn || !state.detailPost?.id) return;
    if (!state.currentUser && btn.dataset.detailAction !== 'share') { showToast('请先登录', 'error'); return; }

    const action = btn.dataset.detailAction;
    const postId = state.detailPost.id;
    try {
      if (action === 'like') {
        const r = await likePost(postId);
        state.detailPost = { ...state.detailPost, ...(r?.data?.post || {}), _liked: Boolean(r?.data?.active) };
      } else if (action === 'favorite') {
        const r = await favoritePost(postId);
        state.detailPost = { ...state.detailPost, ...(r?.data?.post || {}), _favorited: Boolean(r?.data?.active) };
      } else if (action === 'share') {
        const url = `${window.location.origin}/forum.html?post=${encodeURIComponent(postId)}`;
        if (navigator.clipboard?.writeText) { await navigator.clipboard.writeText(url); showToast('分享链接已复制', 'success'); }
      }
      updatePostAcrossLists(postId, (old) => ({ ...old, likes: Number(state.detailPost.likes || old.likes || 0), favorites: Number(state.detailPost.favorites || old.favorites || 0), _liked: Boolean(state.detailPost._liked), _favorited: Boolean(state.detailPost._favorited) }));
      renderActiveTab();
      renderPostDetailModalContent();
    } catch (e) { showToast(e.message || '操作失败', 'error'); }
  });

  modal.addEventListener('submit', async (event) => {
    const form = event.target.closest('#post-detail-comment-form'); if (!form) return;
    event.preventDefault();
    if (!state.currentUser || !state.detailPost?.id) { showToast('请先登录后评论', 'error'); return; }
    const input = modal.querySelector('#post-detail-comment-input');
    const content = input?.value?.trim() || '';
    if (!content) { showToast('评论内容不能为空', 'error'); return; }

    try {
      await addComment(state.detailPost.id, { content });
      if (input) input.value = '';
      await openPostDetailModal(state.detailPost.id, { focusComment: true });
      await loadUserPosts();
      showToast('评论成功', 'success');
    } catch (e) { showToast(e.message || '评论失败', 'error'); }
  });
}

function bindFilterButtons() {
  document.getElementById('profile-filter-buttons')?.addEventListener('click', (event) => {
    const btn = event.target.closest('button.profile-filter-btn[data-tab]');
    if (!btn) return;
    const tab = btn.dataset.tab;
    if (!TAB_CONFIG[tab] || tab === state.activeTab) return;
    state.activeTab = tab;
    highlightActiveFilterButton();
    renderActiveTab();
  });
}

function bindPaginationActions() {
  const prev = document.getElementById('profile-page-prev');
  const next = document.getElementById('profile-page-next');
  const numbers = document.getElementById('profile-page-numbers');

  prev?.addEventListener('click', async () => { if (state.activeTab === 'my-posts' && state.myPostsPagination.page > 1) { state.myPostsPagination.page -= 1; await loadUserPosts(); } });
  next?.addEventListener('click', async () => { if (state.activeTab === 'my-posts' && state.myPostsPagination.page < state.myPostsPagination.totalPages) { state.myPostsPagination.page += 1; await loadUserPosts(); } });
  numbers?.addEventListener('click', async (event) => {
    if (state.activeTab !== 'my-posts') return;
    const btn = event.target.closest('button[data-page]'); if (!btn) return;
    const page = Number(btn.dataset.page || 1);
    if (!Number.isFinite(page) || page < 1 || page === state.myPostsPagination.page) return;
    state.myPostsPagination.page = page;
    await loadUserPosts();
  });
}

function bindActions() {
  document.getElementById('logout-btn')?.addEventListener('click', () => {
    clearToken();
    localStorage.setItem('isLoggedIn', 'false'); localStorage.removeItem('username');
    state.currentUser = null; state.myPosts = []; state.likedPosts = []; state.favoritePosts = []; state.commentedPosts = [];
    state.myPostsPagination = { page: 1, pageSize: PAGE_SIZE, totalItems: 0, totalPages: 1 };
    updateUserInterface(); updateStats(); renderActiveTab();
    window.location.href = 'forum.html';
  });
  document.getElementById('login-btn')?.addEventListener('click', () => { window.location.href = 'forum.html?auth=login'; });
  document.getElementById('register-btn')?.addEventListener('click', () => { window.location.href = 'forum.html?auth=register'; });
}

function bindHeaderNotification() {
  const button = document.getElementById('notification-btn');
  const panel = document.getElementById('notification-panel');
  if (!button || !panel) return;
  button.addEventListener('click', (event) => { event.preventDefault(); event.stopPropagation(); panel.classList.toggle('hidden'); });
  document.addEventListener('click', (event) => { if (!panel.classList.contains('hidden') && !panel.contains(event.target) && !button.contains(event.target)) panel.classList.add('hidden'); });
}

function initStarfield() {
  const canvas = document.getElementById('starfield'); if (!canvas) return;
  const ctx = canvas.getContext('2d'); if (!ctx) return;
  const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
  resize(); window.addEventListener('resize', resize);
  const stars = Array.from({ length: 180 }, () => ({ x: Math.random() * canvas.width, y: Math.random() * canvas.height, r: Math.random() * 1.4 + 0.2, s: Math.random() * 0.45 + 0.05 }));
  const tick = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height); ctx.fillStyle = '#d4af37';
    for (const star of stars) {
      star.y += star.s; if (star.y > canvas.height) { star.y = -2; star.x = Math.random() * canvas.width; }
      ctx.globalAlpha = 0.35 + Math.random() * 0.5; ctx.beginPath(); ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2); ctx.fill();
    }
    requestAnimationFrame(tick);
  };
  tick();
}

async function syncSession() {
  const token = localStorage.getItem('auth_token');
  if (!token) { state.currentUser = null; updateUserInterface(); return; }
  try {
    const result = await me(); state.currentUser = result.user;
    localStorage.setItem('isLoggedIn', 'true'); localStorage.setItem('username', result.user.username); localStorage.setItem('avatar', result.user.avatar || localStorage.getItem('avatar') || '');
  } catch {
    clearToken(); localStorage.setItem('isLoggedIn', 'false'); localStorage.removeItem('username'); state.currentUser = null;
  }
  updateUserInterface();
}

async function init() {
  initStarfield();
  bindHeaderNotification();
  bindActions();
  bindFilterButtons();
  bindPaginationActions();
  bindListActions();
  bindPostDetailModalActions();
  highlightActiveFilterButton();
  await syncSession();
  await loadUserPosts();
}

document.addEventListener('DOMContentLoaded', () => {
  init().catch((error) => { showToast(error.message || '页面初始化失败', 'error'); });
});
