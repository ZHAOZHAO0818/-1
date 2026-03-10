const express = require('express');
const announcementController = require('../controllers/announcementController');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate } = require('../middlewares/authenticate');
const { requireAdmin } = require('../middlewares/authorize');

const router = express.Router();

router.get('/', asyncHandler(announcementController.listAnnouncements));
router.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(announcementController.createAnnouncement),
);

module.exports = router;
