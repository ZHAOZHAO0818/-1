const express = require('express');
const activityController = require('../controllers/activityController');
const { asyncHandler } = require('../middlewares/asyncHandler');
const { authenticate } = require('../middlewares/authenticate');
const { requireAdmin } = require('../middlewares/authorize');

const router = express.Router();

router.get('/', asyncHandler(activityController.listActivities));
router.post(
  '/',
  authenticate,
  requireAdmin,
  asyncHandler(activityController.createActivity),
);

module.exports = router;
