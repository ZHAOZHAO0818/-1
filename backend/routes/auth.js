const express = require('express');
const authController = require('../controllers/authController');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate } = require('../middlewares/authenticate');

const router = express.Router();

// 注册：公开接口
router.post('/register', asyncHandler(authController.register));
// 登录：公开接口
router.post('/login', asyncHandler(authController.login));
// 当前用户信息：需要 Bearer Token
router.get('/me', authenticate, asyncHandler(authController.me));
// 更新当前用户信息（头像/用户名/密码）
router.patch('/me', authenticate, asyncHandler(authController.updateMe));

module.exports = router;
