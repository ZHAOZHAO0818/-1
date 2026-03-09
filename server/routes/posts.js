const express = require('express');
const postController = require('../controllers/postController');
const { asyncHandler } = require('../middlewares/asyncHandler');

const router = express.Router();

// 帖子列表
router.get('/', asyncHandler(postController.listPosts));
// 创建帖子
router.post('/', asyncHandler(postController.createPost));
// 帖子详情
router.get('/:postId', asyncHandler(postController.getPost));
// 新增评论
router.post('/:postId/comment', asyncHandler(postController.addComment));

module.exports = router;
