const postService = require('../services/postService');

// 同上：controller 层不写复杂逻辑，只调用 service
async function listPosts(req, res) {
  const data = await postService.listPosts(req.query || {});
  res.json({ status: 'success', data });
}

async function createPost(req, res) {
  const payload = {
    ...(req.body || {}),
    author: req.user?.username,
  };
  const postId = await postService.createPost(payload);
  res.json({ status: 'success', message: 'Post created', post_id: postId });
}

async function getPost(req, res) {
  const data = await postService.getPostById(req.params.postId);
  res.json({ status: 'success', data });
}

async function addComment(req, res) {
  const payload = {
    ...(req.body || {}),
    author: req.user?.username,
  };
  await postService.addComment(req.params.postId, payload);
  res.json({ status: 'success', message: 'Comment added' });
}

async function deletePost(req, res) {
  await postService.deletePost(req.params.postId, req.user?.username);
  res.json({ status: 'success', message: 'Post deleted' });
}

async function likePost(req, res) {
  const data = await postService.increaseCounter(req.params.postId, 'likes');
  res.json({ status: 'success', data });
}

async function favoritePost(req, res) {
  const data = await postService.increaseCounter(req.params.postId, 'favorites');
  res.json({ status: 'success', data });
}

async function sharePost(req, res) {
  const data = await postService.increaseCounter(req.params.postId, 'shares');
  res.json({ status: 'success', data });
}

async function forumStats(req, res) {
  const data = await postService.getForumStats();
  res.json({ status: 'success', data });
}

module.exports = {
  listPosts,
  createPost,
  getPost,
  addComment,
  deletePost,
  likePost,
  favoritePost,
  sharePost,
  forumStats,
};
