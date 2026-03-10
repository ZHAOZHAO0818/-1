const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  recipient_user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  actor_user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  actor_username: {
    type: String,
    required: true,
    trim: true,
  },
  post_id: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Post',
    required: true,
  },
  post_title: {
    type: String,
    required: true,
    trim: true,
  },
  type: {
    type: String,
    enum: ['like', 'favorite', 'comment'],
    required: true,
  },
  comment_id: {
    type: String,
    trim: true,
    default: '',
  },
  is_read: {
    type: Boolean,
    default: false,
    index: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
    index: true,
  },
});

module.exports = mongoose.model('Notification', notificationSchema);
