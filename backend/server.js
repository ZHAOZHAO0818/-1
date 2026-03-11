const express = require('express');
const path = require('path');
// 统一读取环境变量（来自 backend/.env）
const { env } = require('./config/env');
// 建立 MongoDB 连接
const { connectDB } = require('./config/db');
// 路由模块
const authRoutes = require('./routes/auth');
const postsRoutes = require('./routes/posts');
const notificationsRoutes = require('./routes/notifications');
const announcementsRoutes = require('./routes/announcements');
const activitiesRoutes = require('./routes/activities');
const { ensureAdminUser } = require('./services/authService');
// 安全相关中间件（CORS、限流、HTTPS 强制、安全头）
const {
  corsMiddleware,
  securityHeaders,
  apiLimiter,
  authLimiter,
  requireHttps,
} = require('./middlewares/security');
// 统一 404 与错误响应
const { notFoundHandler, errorHandler } = require('./middlewares/errorHandler');

const app = express();
const FRONTEND_DIR = path.resolve(__dirname, '..', 'frontend');

// 中间件执行顺序很重要：先做安全检查，再解析请求体，再注册路由
app.use(requireHttps);
app.use(securityHeaders);
app.use(corsMiddleware);
app.use(express.json({ limit: '12mb' }));
app.use(express.urlencoded({ extended: false }));

// 托管前端静态文件（index.html/pages/icons/assets 等）
app.use(express.static(FRONTEND_DIR));

// 全局 API 限流 + 鉴权接口额外限流
app.use('/api', apiLimiter);
app.use('/api/register', authLimiter);
app.use('/api/login', authLimiter);

// API 路由挂载
app.use('/api', authRoutes);
app.use('/api/posts', postsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/activities', activitiesRoutes);

// 健康检查：部署后可用于探活
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// 主页入口
app.get('/', (req, res) => {
  res.sendFile(path.join(FRONTEND_DIR, 'pages', 'index.html'));
});

// 兼容页面直达路由：/teachers.html -> frontend/pages/teachers.html
app.get('/:page.html', (req, res, next) => {
  const allowedPages = new Set([
    'index',
    'teachers',
    'forum',
    'user_profile',
    'forum_redirect',
    'post_detail',
    'settings',
  ]);
  const { page } = req.params;
  if (!allowedPages.has(page)) {
    return next();
  }
  return res.sendFile(path.join(FRONTEND_DIR, 'pages', `${page}.html`));
});

// 放在最后：兜底处理未知路由和异常
app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  // 先连数据库，连不上直接退出，避免“服务启动但不可用”
  await connectDB();
  await ensureAdminUser();
  app.listen(env.PORT, () => {
    console.log(`Server started: http://localhost:${env.PORT}`);
  });
}

startServer();
