const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { env } = require('../config/env');

// 注册请求的基础参数校验
function validateRegisterInput({ username, password, email }) {
  if (!username || !password || !email) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }

  const normalizedUsername = String(username).trim();
  const normalizedEmail = String(email).trim().toLowerCase();

  if (normalizedUsername.length < 2 || normalizedUsername.length > 32) {
    const err = new Error('Username length must be between 2 and 32');
    err.statusCode = 400;
    throw err;
  }
  if (String(password).length < 6) {
    const err = new Error('Password must be at least 6 characters');
    err.statusCode = 400;
    throw err;
  }
  if (!normalizedEmail.includes('@')) {
    const err = new Error('Invalid email format');
    err.statusCode = 400;
    throw err;
  }

  return { normalizedUsername, normalizedEmail };
}

// 统一生成登录成功后的返回结构（含 JWT）
function buildAuthPayload(user) {
  const token = jwt.sign(
    {
      username: user.username,
      email: user.email,
      role: user.role || 'user',
    },
    env.JWT_SECRET,
    {
      // subject 用来存用户 id，是 JWT 的标准字段
      subject: user._id.toString(),
      expiresIn: env.JWT_EXPIRES_IN,
    }
  );

  return {
    token,
    token_type: 'Bearer',
    expires_in: env.JWT_EXPIRES_IN,
    user: {
      id: user._id.toString(),
      username: user.username,
      email: user.email,
      role: user.role || 'user',
    },
  };
}

async function register({ username, password, email }) {
  const { normalizedUsername, normalizedEmail } = validateRegisterInput({
    username,
    password,
    email,
  });

  // 用户名或邮箱任意一项重复都不允许注册
  const existingUser = await User.findOne({
    $or: [{ username: normalizedUsername }, { email: normalizedEmail }],
  });
  if (existingUser) {
    const err = new Error('Username or email already exists');
    err.statusCode = 400;
    throw err;
  }

  // 密码只存哈希，不存明文
  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = new User({
    username: normalizedUsername,
    password_hash: passwordHash,
    email: normalizedEmail,
    role: 'user',
  });
  await user.save();

  return { status: 'success', message: 'Register successful' };
}

async function login({ username, password }) {
  if (!username || !password) {
    const err = new Error('Missing required fields');
    err.statusCode = 400;
    throw err;
  }

  const normalizedUsername = String(username).trim();
  const user = await User.findOne({ username: normalizedUsername });
  if (!user) {
    const err = new Error('Invalid username or password');
    err.statusCode = 401;
    throw err;
  }

  // 对比输入密码和数据库哈希值
  const ok = await bcrypt.compare(String(password), user.password_hash);
  if (!ok) {
    const err = new Error('Invalid username or password');
    err.statusCode = 401;
    throw err;
  }

  return {
    status: 'success',
    message: 'Login successful',
    ...buildAuthPayload(user),
  };
}

async function getCurrentUser(userId) {
  // 只返回安全字段，避免把 password_hash 暴露给前端
  const user = await User.findById(userId).select('_id username email role created_at');
  if (!user) {
    const err = new Error('User not found');
    err.statusCode = 404;
    throw err;
  }

  return {
    id: user._id.toString(),
    username: user.username,
    email: user.email,
    role: user.role || 'user',
    created_at: user.created_at,
  };
}

async function ensureAdminUser() {
  const username = String(env.ADMIN_USERNAME || '').trim();
  const password = String(env.ADMIN_PASSWORD || '');
  const email = String(env.ADMIN_EMAIL || '').trim().toLowerCase();

  if (!username || !password || !email) {
    return;
  }

  const existing = await User.findOne({
    $or: [{ username }, { email }],
  });

  if (!existing) {
    const passwordHash = await bcrypt.hash(password, 10);
    await User.create({
      username,
      password_hash: passwordHash,
      email,
      role: 'admin',
    });
    console.log(`[bootstrap] admin created: ${username}`);
    return;
  }

  if (existing.role !== 'admin') {
    existing.role = 'admin';
    await existing.save();
    console.log(`[bootstrap] admin upgraded: ${existing.username}`);
  }
}

module.exports = { register, login, getCurrentUser, ensureAdminUser };
