const authService = require('../services/authService');

// Controller 只做“接收请求 + 返回响应”，具体业务放到 service
async function register(req, res) {
  const result = await authService.register(req.body || {});
  res.json(result);
}

async function login(req, res) {
  const result = await authService.login(req.body || {});
  res.json(result);
}

async function me(req, res) {
  // req.user 由 authenticate 中间件注入
  const user = await authService.getCurrentUser(req.user.id);
  res.json({ status: 'success', user });
}

async function updateMe(req, res) {
  const result = await authService.updateCurrentUser(req.user.id, req.body || {});
  res.json(result);
}

module.exports = { register, login, me, updateMe };
