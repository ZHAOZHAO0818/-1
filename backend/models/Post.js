const mongoose = require('mongoose');

// 评论是帖子里的子文档
const commentSchema = new mongoose.Schema({
  id: {
    type: String,
    required: true,
  },
  author: {
    type: String,
    required: true,
    trim: true,
  },
  content: {
    type: String,
    required: true,
    trim: true,
  },
  images: [
    {
      type: String,
      trim: true,
    },
  ],
  created_at: {
    type: Date,
    default: Date.now,
  },
});

// 帖子主文档
const postSchema = new mongoose.Schema({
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
  },
  images: [
    {
      type: String,
      trim: true,
    },
  ],
  author: {
    type: String,
    required: true,
    trim: true,
  },
  author_avatar: {
    type: String,
    trim: true,
    default: '',
  },
  category: {
    type: String,
    default: 'general',
    trim: true,
  },
  created_at: {
    type: Date,
    default: Date.now,
  },
  likes: {
    type: Number,
    default: 0,
  },
  liked_by: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  favorites: {
    type: Number,
    default: 0,
  },
  favorited_by: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  ],
  shares: {
    type: Number,
    default: 0,
  },
  comments: [commentSchema],
});

module.exports = mongoose.model('Post', postSchema);
