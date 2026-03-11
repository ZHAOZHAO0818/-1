const jwt = require('jsonwebtoken');
const { env } = require('../config/env');

// Bearer Token 鉴权中间件
function authenticate(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return res
      .status(401)
      .json({ status: 'error', message: 'Missing or invalid token' });
  }

  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    // 把用户信息挂到 req 上，后续 controller 可直接用
    req.user = {
      id: payload.sub,
      username: payload.username,
      email: payload.email,
      role: payload.role || 'user',
    };
    return next();
  } catch (error) {
    return res.status(401).json({ status: 'error', message: 'Token expired or invalid' });
  }
}

module.exports = { authenticate };
