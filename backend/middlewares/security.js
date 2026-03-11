const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { env } = require('../config/env');

// 通用 API 限流：防刷、防误操作
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: 'error', message: 'Too many requests, please retry later' },
});

// 注册/登录单独更严限流：防爆破
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many auth attempts, please retry later',
  },
});

// CORS 白名单控制
const corsMiddleware = cors({
  origin(origin, callback) {
    if (env.CORS_ORIGIN === '*' || !origin) {
      return callback(null, true);
    }

    const allowList = env.CORS_ORIGIN.split(',').map((item) => item.trim());
    return callback(null, allowList.includes(origin));
  },
});

// 生产环境建议强制 HTTPS
function requireHttps(req, res, next) {
  if (!env.REQUIRE_HTTPS) {
    return next();
  }

  const isLocalhost =
    req.hostname === 'localhost' ||
    req.hostname === '127.0.0.1' ||
    req.hostname === '::1';

  // 本地开发放行
  if (isLocalhost) {
    return next();
  }

  // 兼容反向代理（如 Nginx / Railway）
  const protoHeader = (req.headers['x-forwarded-proto'] || '').toString();
  const isHttps = req.secure || protoHeader.split(',')[0].trim() === 'https';

  if (!isHttps) {
    return res
      .status(400)
      .json({ status: 'error', message: 'HTTPS is required' });
  }

  return next();
}

module.exports = {
  corsMiddleware,
  securityHeaders: helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        // 页面当前依赖 Tailwind CDN + 内联 tailwind.config / onclick 事件
        'script-src': [
          "'self'",
          "'unsafe-inline'",
          'https://cdn.tailwindcss.com',
        ],
        // Font Awesome 外链样式
        'style-src': [
          "'self'",
          "'unsafe-inline'",
          'https://cdn.jsdelivr.net',
          'https://cdnjs.cloudflare.com',
        ],
        // API requests are same-origin by default; localhost fallback keeps local dev workable.
        'connect-src': [
          "'self'",
          'http://127.0.0.1:5000',
          'http://localhost:5000',
        ],
        // 维持图片仅本地与 data URL，避免放开任意外链
        'img-src': ["'self'", 'data:'],
      },
    },
  }),
  apiLimiter,
  authLimiter,
  requireHttps,
};
