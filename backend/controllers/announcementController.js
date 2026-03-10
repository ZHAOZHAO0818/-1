const announcementService = require('../services/announcementService');

async function listAnnouncements(req, res) {
  const data = await announcementService.listAnnouncements();
  res.json({ status: 'success', data });
}

async function createAnnouncement(req, res) {
  const payload = {
    ...(req.body || {}),
    created_by: req.user?.username,
  };
  const data = await announcementService.createAnnouncement(payload);
  res.json({ status: 'success', message: 'Announcement created', data });
}

module.exports = {
  listAnnouncements,
  createAnnouncement,
};
