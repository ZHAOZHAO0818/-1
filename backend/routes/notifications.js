const express = require('express');
const notificationController = require('../controllers/notificationController');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate } = require('../middlewares/authenticate');

const router = express.Router();

router.get('/', authenticate, asyncHandler(notificationController.listMyNotifications));
router.get('/unread-count', authenticate, asyncHandler(notificationController.unreadCount));
router.post('/read-all', authenticate, asyncHandler(notificationController.markAllRead));

module.exports = router;
