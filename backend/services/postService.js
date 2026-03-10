const Post = require('../models/Post');
const User = require('../models/User');
const notificationService = require('./notificationService');

// 简单评论 id 生成器（当前项目够用）
function generateId(prefix) {
  const now = new Date();
  const timestamp = now.toISOString().replace(/[-:.TZ]/g, '').slice(0, 17);
  return `${prefix}_${timestamp}`;
}

// 把数据库对象转换成前端更好用的 JSON 结构
function serializeComment(comment) {
  const images = normalizeStoredImages(
    comment?.images ?? comment?.image ?? comment?.image_url ?? comment?.image_urls,
  );
  return {
    id: comment?.id || comment?._id?.toString?.() || '',
    author: comment?.author || '',
    content: comment?.content || '',
    images,
    created_at: comment?.created_at?.toISOString?.() || '',
  };
}

function serializePost(post) {
  const images = normalizeStoredImages(
    post?.images ?? post?.image ?? post?.image_url ?? post?.image_urls,
  );
  return {
    id: post?._id?.toString?.() || '',
    title: post?.title || '',
    content: post?.content || '',
    images,
    author: post?.author || '',
    author_avatar: String(post?.author_avatar || '').trim(),
    created_at: post?.created_at?.toISOString?.() || '',
    category: post?.category || 'other',
    likes: post?.likes || 0,
    favorites: post?.favorites || 0,
    shares: post?.shares || 0,
    comments: Array.isArray(post?.comments) ? post.comments.map(serializeComment) : [],
  };
}

async function buildAuthorAvatarMap(authornames = []) {
  const names = Array.from(
    new Set(
      (Array.isArray(authornames) ? authornames : [])
        .map((item) => String(item || '').trim())
        .filter(Boolean),
    ),
  );
  if (!names.length) {
    return {};
  }
  const users = await User.find({ username: { $in: names } }).select('username avatar').lean();
  const map = {};
  users.forEach((user) => {
    const username = String(user?.username || '').trim();
    if (!username) {
      return;
    }
    map[username] = String(user?.avatar || '').trim();
  });
  return map;
}

async function enrichAuthorAvatarForPosts(posts = []) {
  if (!Array.isArray(posts) || !posts.length) {
    return posts;
  }
  const avatarMap = await buildAuthorAvatarMap(posts.map((item) => item.author));
  return posts.map((item) => ({
    ...item,
    author_avatar: String(item.author_avatar || avatarMap[item.author] || '').trim(),
  }));
}

function normalizeImageArray(images, { max = 10 } = {}) {
  if (!Array.isArray(images)) {
    return [];
  }
  const normalized = images
    .map((item) => String(item || '').trim())
    .filter(Boolean);
  if (normalized.length > max) {
    const err = new Error(`Image count cannot exceed ${max}`);
    err.statusCode = 400;
    throw err;
  }
  return normalized;
}

function normalizeStoredImages(images) {
  if (Array.isArray(images)) {
    return images
      .map((item) => String(item || '').trim())
      .filter(Boolean);
  }
  if (typeof images === 'string') {
    const value = images.trim();
    return value ? [value] : [];
  }
  return [];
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
    const serialized = posts.map(serializePost);
    return enrichAuthorAvatarForPosts(serialized);
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safePageSize = Math.min(Math.max(Number(pageSize) || 10, 1), 50);
  const skip = (safePage - 1) * safePageSize;

  const [posts, totalItems] = await Promise.all([
    Post.find(query).sort({ created_at: -1 }).skip(skip).limit(safePageSize),
    Post.countDocuments(query),
  ]);

  const serialized = posts.map(serializePost);
  const enriched = await enrichAuthorAvatarForPosts(serialized);

  return {
    items: enriched,
    pagination: {
      page: safePage,
      pageSize: safePageSize,
      totalItems,
      totalPages: Math.max(Math.ceil(totalItems / safePageSize), 1),
    },
  };
}

async function createPost({ title, content, images, author, authorAvatar, category }) {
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
    images: normalizeImageArray(images, { max: 10 }),
    author: String(author).trim(),
    author_avatar: String(authorAvatar || '').trim(),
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
  const serialized = serializePost(post);
  const enriched = await enrichAuthorAvatarForPosts([serialized]);
  return enriched[0] || serialized;
}

async function addComment(postId, { author, content, images, userId }) {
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

  const commentId = generateId('comment');
  post.comments.push({
    id: commentId,
    author: String(author).trim(),
    content: String(content).trim(),
    images: normalizeImageArray(images, { max: 10 }),
    created_at: new Date(),
  });

  await post.save();

  if (userId) {
    await User.updateOne(
      { _id: userId },
      { $addToSet: { commented_posts: post._id } },
    );
  } else if (author) {
    await User.updateOne(
      { username: String(author).trim() },
      { $addToSet: { commented_posts: post._id } },
    );
  }

  const owner = await User.findOne({ username: post.author }).select('_id');
  if (owner?._id && userId && String(owner._id) !== String(userId)) {
    await notificationService.createNotification({
      recipientUserId: owner._id,
      actorUserId: userId,
      actorUsername: author,
      postId: post._id,
      postTitle: post.title,
      type: 'comment',
      commentId,
    });
  }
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

async function increaseCounter(postId, field, userId) {
  if (!['likes', 'favorites', 'shares'].includes(field)) {
    const err = new Error('Invalid counter field');
    err.statusCode = 400;
    throw err;
  }
  if ((field === 'likes' || field === 'favorites') && !userId) {
    const err = new Error('Authentication required');
    err.statusCode = 401;
    throw err;
  }

  let post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }

  if (userId && field === 'likes') {
    const updated = await Post.findOneAndUpdate(
      { _id: postId, liked_by: { $ne: userId } },
      { $addToSet: { liked_by: userId }, $inc: { likes: 1 } },
      { new: true },
    );
    if (updated) {
      post = updated;
      await User.updateOne(
        { _id: userId },
        { $addToSet: { liked_posts: post._id } },
      );
    }
    if (!updated) {
      post = await Post.findById(postId);
      if (!post) {
        const err = new Error('Post not found');
        err.statusCode = 404;
        throw err;
      }
    }
    return serializePost(post);
  }

  if (userId && field === 'favorites') {
    const updated = await Post.findOneAndUpdate(
      { _id: postId, favorited_by: { $ne: userId } },
      { $addToSet: { favorited_by: userId }, $inc: { favorites: 1 } },
      { new: true },
    );
    if (updated) {
      post = updated;
      await User.updateOne(
        { _id: userId },
        { $addToSet: { favorite_posts: post._id } },
      );
    }
    if (!updated) {
      post = await Post.findById(postId);
      if (!post) {
        const err = new Error('Post not found');
        err.statusCode = 404;
        throw err;
      }
    }
    return serializePost(post);
  }

  post = await Post.findByIdAndUpdate(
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

async function toggleReaction(postId, type, userId, actorUsername) {
  if (!userId) {
    const err = new Error('Authentication required');
    err.statusCode = 401;
    throw err;
  }

  const typeMap = {
    like: {
      postArray: 'liked_by',
      postCount: 'likes',
      userArray: 'liked_posts',
    },
    favorite: {
      postArray: 'favorited_by',
      postCount: 'favorites',
      userArray: 'favorite_posts',
    },
  };

  const config = typeMap[String(type || '').trim()];
  if (!config) {
    const err = new Error('Invalid reaction type');
    err.statusCode = 400;
    throw err;
  }

  const post = await Post.findById(postId);
  if (!post) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }

  const exists = (post[config.postArray] || []).some((id) => id.toString() === String(userId));
  const update = exists
    ? {
        $pull: { [config.postArray]: userId },
        $inc: { [config.postCount]: -1 },
      }
    : {
        $addToSet: { [config.postArray]: userId },
        $inc: { [config.postCount]: 1 },
      };

  const updatedPost = await Post.findByIdAndUpdate(
    postId,
    update,
    { new: true },
  );
  if (!updatedPost) {
    const err = new Error('Post not found');
    err.statusCode = 404;
    throw err;
  }

  if (exists) {
    await User.updateOne(
      { _id: userId },
      { $pull: { [config.userArray]: updatedPost._id } },
    );
  } else {
    await User.updateOne(
      { _id: userId },
      { $addToSet: { [config.userArray]: updatedPost._id } },
    );
    const owner = await User.findOne({ username: updatedPost.author }).select('_id');
    if (owner?._id && String(owner._id) !== String(userId)) {
      await notificationService.createNotification({
        recipientUserId: owner._id,
        actorUserId: userId,
        actorUsername: String(actorUsername || '').trim(),
        postId: updatedPost._id,
        postTitle: updatedPost.title,
        type,
      });
    }
  }

  if (updatedPost[config.postCount] < 0) {
    updatedPost[config.postCount] = 0;
    await updatedPost.save();
  }

  return {
    post: serializePost(updatedPost),
    active: !exists,
    type,
  };
}

async function listUserInteractionPosts(userId, type, { page, pageSize } = {}) {
  const user = await User.findById(userId).select('liked_posts favorite_posts commented_posts');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const fieldMap = {
    liked: 'liked_posts',
    favorited: 'favorite_posts',
    commented: 'commented_posts',
  };

  const field = fieldMap[String(type || '').trim()];
  if (!field) {
    const err = new Error('Invalid interaction type');
    err.statusCode = 400;
    throw err;
  }

  const ids = (user[field] || []).map((id) => id.toString());
  if (!ids.length) {
    return {
      items: [],
      pagination: {
        page: 1,
        pageSize: Number(pageSize) || 10,
        totalItems: 0,
        totalPages: 1,
      },
    };
  }

  const safePage = Math.max(Number(page) || 1, 1);
  const safePageSize = Math.min(Math.max(Number(pageSize) || 10, 1), 50);
  const skip = (safePage - 1) * safePageSize;

  const [posts, totalItems] = await Promise.all([
    Post.find({ _id: { $in: ids } })
      .sort({ created_at: -1 })
      .skip(skip)
      .limit(safePageSize),
    Post.countDocuments({ _id: { $in: ids } }),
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

async function getPostInteractionStatus(userId, postIds = []) {
  if (!userId) {
    const err = new Error('Authentication required');
    err.statusCode = 401;
    throw err;
  }

  const user = await User.findById(userId).select('liked_posts favorite_posts');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  const ids = Array.from(
    new Set(
      (Array.isArray(postIds) ? postIds : [])
        .map((id) => String(id || '').trim())
        .filter(Boolean),
    ),
  );

  if (!ids.length) {
    return {};
  }

  const likedSet = new Set((user.liked_posts || []).map((id) => id.toString()));
  const favoriteSet = new Set((user.favorite_posts || []).map((id) => id.toString()));
  const result = {};

  ids.forEach((id) => {
    result[id] = {
      liked: likedSet.has(id),
      favorited: favoriteSet.has(id),
    };
  });

  return result;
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
  toggleReaction,
  getForumStats,
  listUserInteractionPosts,
  getPostInteractionStatus,
};
