const activityService = require('../services/activityService');

async function listActivities(req, res) {
  const data = await activityService.listActivities();
  res.json({ status: 'success', data });
}

async function createActivity(req, res) {
  const payload = {
    ...(req.body || {}),
    created_by: req.user?.username,
  };
  const data = await activityService.createActivity(payload);
  res.json({ status: 'success', message: 'Activity created', data });
}

module.exports = {
  listActivities,
  createActivity,
};
