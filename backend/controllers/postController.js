const postService = require('../services/postService');

// 同上：controller 层不写复杂逻辑，只调用 service
async function listPosts(req, res) {
  const data = await postService.listPosts();
  res.json({ status: 'success', data });
}

async function createPost(req, res) {
  const postId = await postService.createPost(req.body || {});
  res.json({ status: 'success', message: 'Post created', post_id: postId });
}

async function getPost(req, res) {
  const data = await postService.getPostById(req.params.postId);
  res.json({ status: 'success', data });
}

async function addComment(req, res) {
  await postService.addComment(req.params.postId, req.body || {});
  res.json({ status: 'success', message: 'Comment added' });
}

module.exports = { listPosts, createPost, getPost, addComment };
