const Announcement = require('../models/Announcement');

function serializeAnnouncement(item) {
  return {
    id: item._id.toString(),
    title: item.title,
    content: item.content,
    type: item.type,
    date_text: item.date_text,
    created_by: item.created_by,
    created_at: item.created_at.toISOString(),
  };
}

async function listAnnouncements() {
  const items = await Announcement.find().sort({ created_at: -1 }).limit(20);
  return items.map(serializeAnnouncement);
}

async function createAnnouncement({ title, content, type, date_text, created_by }) {
  if (!title || !content || !created_by) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }

  const item = await Announcement.create({
    title: String(title).trim(),
    content: String(content).trim(),
    type: String(type || '通知').trim() || '通知',
    date_text: String(date_text || '').trim(),
    created_by: String(created_by).trim(),
  });

  return serializeAnnouncement(item);
}

module.exports = {
  listAnnouncements,
  createAnnouncement,
};
