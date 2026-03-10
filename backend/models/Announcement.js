const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  content: {
    type: String,
    required: true,
    trim: true,
    maxlength: 600,
  },
  type: {
    type: String,
    enum: ['学术', '活动', '重要', '通知'],
    default: '通知',
  },
  date_text: {
    type: String,
    trim: true,
    default: '',
  },
  created_by: {
    type: String,
    required: true,
    trim: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Announcement', announcementSchema);
