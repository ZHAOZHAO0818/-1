const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
    maxlength: 120,
  },
  schedule_text: {
    type: String,
    required: true,
    trim: true,
    maxlength: 80,
  },
  icon: {
    type: String,
    trim: true,
    default: 'fa-calendar-alt',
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

module.exports = mongoose.model('Activity', activitySchema);
