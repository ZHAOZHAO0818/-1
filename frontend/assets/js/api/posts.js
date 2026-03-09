// 帖子相关接口：列表、创建、详情、评论

import { request } from './client.js';

async function fetchPosts() {
  return request('/posts', { method: 'GET' });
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

export { fetchPosts, createPost, fetchPost, addComment };
