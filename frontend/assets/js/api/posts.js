// 帖子相关接口：列表、创建、详情、评论

import { request } from './client.js';

function toQueryString(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && String(value).trim() !== '') {
      searchParams.set(key, String(value));
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}

async function fetchPosts(params = {}) {
  return request(`/posts${toQueryString(params)}`, { method: 'GET' });
}

async function fetchForumStats() {
  return request('/posts/stats', { method: 'GET' });
}

async function createPost(payload) {
  return request('/posts', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function fetchPost(postId) {
  return request(`/posts/${postId}`, { method: 'GET' });
}

async function addComment(postId, payload) {
  return request(`/posts/${postId}/comment`, {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

async function deletePost(postId, payload) {
  return request(`/posts/${postId}`, {
    method: 'DELETE',
    body: JSON.stringify(payload || {}),
  });
}

async function likePost(postId) {
  return request(`/posts/${postId}/like`, { method: 'POST' });
}

async function favoritePost(postId) {
  return request(`/posts/${postId}/favorite`, { method: 'POST' });
}

async function sharePost(postId) {
  return request(`/posts/${postId}/share`, { method: 'POST' });
}

async function fetchMyInteractionPosts(type, params = {}) {
  return request(`/posts/mine/${encodeURIComponent(type)}${toQueryString(params)}`, { method: 'GET' });
}

async function fetchPostStatuses(postIds = []) {
  const ids = Array.isArray(postIds) ? postIds.filter(Boolean) : [];
  if (!ids.length) {
    return { status: 'success', data: {} };
  }
  return request(`/posts/status${toQueryString({ ids: ids.join(',') })}`, { method: 'GET' });
}

export {
  fetchPosts,
  fetchForumStats,
  createPost,
  fetchPost,
  addComment,
  deletePost,
  likePost,
  favoritePost,
  sharePost,
  fetchMyInteractionPosts,
  fetchPostStatuses,
};
