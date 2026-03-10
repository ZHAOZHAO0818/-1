const Post = require('../models/Post');
const User = require('../models/User');

// 简单评论 id 生成器（当前项目够用）
function generateId(prefix) {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:.TZ]/g, '').slice(0, 17);
  return `${prefix}_${timestamp}`;
}

// 把数据库对象转换成前端更好用的 JSON 结构
function serializeComment(comment) {
  return {
    id: comment.id,
    author: comment.author,
    content: comment.content,
    created_at: comment.created_at.toISOString(),
  };
}

function serializePost(post) {
  return {
    id: post._id.toString(),
    title: post.title,
    content: post.content,
    author: post.author,
    created_at: post.created_at.toISOString(),
    category: post.category,
    likes: post.likes,
    favorites: post.favorites || 0,
    shares: post.shares || 0,
    comments: post.comments.map(serializeComment),
  };
}

function normalizeCategoryKey(category) {
  const key = String(category || 'general').trim();
  const direct = new Set([
    'magic-theory',
    'spells',
    'potions',
    'creatures',
    'study-tips',
    'other',
  ]);
  if (direct.has(key)) {
    return key;
  }
  const legacyMap = {
    吐槽区域: 'other',
    学生互动: 'study-tips',
    主要研究: 'magic-theory',
    支线研究: 'creatures',
    魔法理论研究: 'magic-theory',
    咒语与魔法实践: 'spells',
    魔药学交流: 'potions',
    神奇动物研究: 'creatures',
    学习心得分享: 'study-tips',
    其他: 'other',
    general: 'other',
  };
  return legacyMap[key] || 'other';
}

async function listPosts({ author, category, q, page, pageSize } = {}) {
  const query = {};
  if (author) {
    query.author = String(author).trim();
  }
  if (category) {
    query.category = String(category).trim();
  }
  if (q) {
    const keyword = String(q).trim();
    if (keyword) {
      query.$or = [
        { title: { $regex: keyword, $options: 'i' } },
        { content: { $regex: keyword, $options: 'i' } },
        { author: { $regex: keyword, $options: 'i' } },
        { category: { $regex: keyword, $options: 'i' } },
      ];
    }
  }

  const hasPagination = page !== undefined || pageSize !== undefined;
  if (!hasPagination) {
    const posts = await Post.find(query).sort({ created_at: -1 });
    return posts.map(serializePost);
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safePageSize = Math.min(Math.max(Number(pageSize) || 10, 1), 50);
  const skip = (safePage - 1) * safePageSize;

  const [posts, totalItems] = await Promise.all([
    Post.find(query).sort({ created_at: -1 }).skip(skip).limit(safePageSize),
    Post.countDocuments(query),
  ]);

  return {
    items: posts.map(serializePost),
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages: Math.max(Math.ceil(totalItems / safePageSize), 1),
    },
  };
}

async function createPost({ title, content, author, category }) {
  if (!title || !content || !author) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }
  if (String(title).length > 120) {
    const err = new Error('Title too long');
    err.statusCode = 400;
    throw err;
  }

  const post = new Post({
    title: String(title).trim(),
    content: String(content).trim(),
    author: String(author).trim(),
    category: String(category || 'general').trim() || 'general',
  });
  await post.save();

  return post._id.toString();
}

async function getPostById(postId) {
  const post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }
  return serializePost(post);
}

async function addComment(postId, { author, content }) {
  if (!author || !content) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }

  const post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }

  post.comments.push({
    id: generateId('comment'),
    author: String(author).trim(),
    content: String(content).trim(),
    created_at: new Date(),
  });

  await post.save();
}

async function deletePost(postId, requesterUsername) {
  const post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }
  if (!requesterUsername || post.author !== String(requesterUsername).trim()) {
    const err = new Error('No permission to delete this post');
    err.statusCode = 403;
    throw err;
  }
  await Post.deleteOne({ _id: postId });
}

async function increaseCounter(postId, field) {
  if (!['likes', 'favorites', 'shares'].includes(field)) {
    const err = new Error('Invalid counter field');
    err.statusCode = 400;
    throw err;
  }
  const post = await Post.findByIdAndUpdate(
    postId,
    { $inc: { [field]: 1 } },
    { new: true },
  );
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }
  return serializePost(post);
}

async function getForumStats() {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const [registeredMembers, todayNewPosts, totalTopics, postAuthorsToday, commentAuthorsAgg, categoryRows] =
    await Promise.all([
      User.countDocuments(),
      Post.countDocuments({ created_at: { $gte: todayStart } }),
      Post.countDocuments(),
      Post.distinct('author', { created_at: { $gte: todayStart } }),
      Post.aggregate([
        { $unwind: '$comments' },
        { $match: { 'comments.created_at': { $gte: todayStart } } },
        { $group: { _id: null, authors: { $addToSet: '$comments.author' } } },
      ]),
      Post.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
    ]);

  const activeSet = new Set(postAuthorsToday || []);
  const commentAuthors = commentAuthorsAgg?.[0]?.authors || [];
  commentAuthors.forEach((name) => activeSet.add(name));

  const categoryCounts = {
    'magic-theory': 0,
    spells: 0,
    potions: 0,
    creatures: 0,
    'study-tips': 0,
    other: 0,
  };
  categoryRows.forEach((row) => {
    const key = normalizeCategoryKey(row?._id);
    categoryCounts[key] = (categoryCounts[key] || 0) + (row?.count || 0);
  });

  return {
    registeredMembers,
    todayNewPosts,
    totalTopics,
    activeToday: activeSet.size,
    categoryCounts,
  };
}

module.exports = {
  listPosts,
  createPost,
  getPostById,
  addComment,
  deletePost,
  increaseCounter,
  getForumStats,
};
