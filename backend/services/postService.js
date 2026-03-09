const Post = require('../models/Post');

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
    comments: post.comments.map(serializeComment),
  };
}

async function listPosts() {
  const posts = await Post.find().sort({ created_at: -1 });
  return posts.map(serializePost);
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

module.exports = { listPosts, createPost, getPostById, addComment };
