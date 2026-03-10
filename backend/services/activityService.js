const Activity = require('../models/Activity');

function serializeActivity(item) {
  return {
    id: item._id.toString(),
    title: item.title,
    schedule_text: item.schedule_text,
    icon: item.icon,
    created_by: item.created_by,
    created_at: item.created_at.toISOString(),
  };
}

async function listActivities() {
  const items = await Activity.find().sort({ created_at: -1 }).limit(20);
  return items.map(serializeActivity);
}

async function createActivity({ title, schedule_text, icon, created_by }) {
  if (!title || !schedule_text || !created_by) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }

  const item = await Activity.create({
    title: String(title).trim(),
    schedule_text: String(schedule_text).trim(),
    icon: String(icon || 'fa-calendar-alt').trim() || 'fa-calendar-alt',
    created_by: String(created_by).trim(),
  });

  return serializeActivity(item);
}

module.exports = {
  listActivities,
  createActivity,
};
