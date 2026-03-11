const express = require('express');
const postController = require('../controllers/postController');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate } = require('../middlewares/authenticate');

const router = express.Router();

// 论坛统计
router.get('/stats', asyncHandler(postController.forumStats));
// 帖子列表
router.get('/', asyncHandler(postController.listPosts));
// 创建帖子
router.post('/', authenticate, asyncHandler(postController.createPost));
// 当前用户交互帖子（点赞/收藏/评论）
router.get('/mine/:type', authenticate, asyncHandler(postController.myInteractionPosts));
// 当前用户对指定帖子状态（点赞/收藏）
router.get('/status', authenticate, asyncHandler(postController.postInteractionStatus));
// 帖子详情
router.get('/:postId', asyncHandler(postController.getPost));
// 新增评论
router.post('/:postId/comment', authenticate, asyncHandler(postController.addComment));
// 删除帖子（由作者发起）
router.delete('/:postId', authenticate, asyncHandler(postController.deletePost));
// 点赞
router.post('/:postId/like', authenticate, asyncHandler(postController.likePost));
// 收藏
router.post('/:postId/favorite', authenticate, asyncHandler(postController.favoritePost));
// 分享
router.post('/:postId/share', authenticate, asyncHandler(postController.sharePost));

module.exports = router;
