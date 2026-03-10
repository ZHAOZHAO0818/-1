const Notification = require('../models/Notification');

function serializeNotification(item) {
  return {
    id: item._id.toString(),
    recipient_user: item.recipient_user?.toString?.() || '',
    actor_user: item.actor_user?.toString?.() || '',
    actor_username: item.actor_username,
    post_id: item.post_id?.toString?.() || '',
    post_title: item.post_title,
    type: item.type,
    comment_id: item.comment_id || '',
    is_read: Boolean(item.is_read),
    created_at: item.created_at?.toISOString?.() || '',
  };
}

async function createNotification(payload = {}) {
  const {
    recipientUserId,
    actorUserId,
    actorUsername,
    postId,
    postTitle,
    type,
    commentId,
  } = payload;

  if (!recipientUserId || !actorUserId || !actorUsername || !postId || !postTitle || !type) {
    return null;
  }
  if (String(recipientUserId) === String(actorUserId)) {
    return null;
  }

  const item = await Notification.create({
    recipient_user: recipientUserId,
    actor_user: actorUserId,
    actor_username: String(actorUsername).trim(),
    post_id: postId,
    post_title: String(postTitle).trim(),
    type: String(type).trim(),
    comment_id: String(commentId || '').trim(),
    is_read: false,
  });

  return serializeNotification(item);
}

async function listNotifications(userId, { offset = 0, limit = 20 } = {}) {
  const safeOffset = Math.max(Number(offset) || 0, 0);
  const safeLimit = Math.min(Math.max(Number(limit) || 20, 1), 100);

  const [items, total, unreadCount] = await Promise.all([
    Notification.find({ recipient_user: userId })
      .sort({ created_at: -1 })
      .skip(safeOffset)
      .limit(safeLimit),
    Notification.countDocuments({ recipient_user: userId }),
    Notification.countDocuments({ recipient_user: userId, is_read: false }),
  ]);

  return {
    items: items.map(serializeNotification),
    pagination: {
      offset: safeOffset,
      limit: safeLimit,
      total,
    },
    unreadCount,
  };
}

async function unreadCount(userId) {
  return Notification.countDocuments({ recipient_user: userId, is_read: false });
}

async function markAllRead(userId) {
  await Notification.updateMany(
    { recipient_user: userId, is_read: false },
    { $set: { is_read: true } },
  );
  return { success: true };
}

module.exports = {
  createNotification,
  listNotifications,
  unreadCount,
  markAllRead,
};
