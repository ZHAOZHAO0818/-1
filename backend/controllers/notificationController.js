const notificationService = require('../services/notificationService');

async function listMyNotifications(req, res) {
  const data = await notificationService.listNotifications(req.user?.id, req.query || {});
  res.json({ status: 'success', data });
}

async function unreadCount(req, res) {
  const data = await notificationService.unreadCount(req.user?.id);
  res.json({ status: 'success', data: { unreadCount: data } });
}

async function markAllRead(req, res) {
  await notificationService.markAllRead(req.user?.id);
  res.json({ status: 'success', message: 'Notifications marked as read' });
}

module.exports = {
  listMyNotifications,
  unreadCount,
  markAllRead,
};
