// 没匹配到任何路由时返回 404
function notFoundHandler(req, res) {
  res.status(404).json({ status: 'error', message: 'Not found' });
}

// 统一错误输出，避免每个 controller 都写 try/catch
function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  const statusCode = Number(err.statusCode) || 500;
  const message =
    statusCode >= 500 ? 'Server error' : err.message || 'Request failed';

  if (statusCode >= 500) {
    console.error('[UnhandledError]', err);
  }

  res.status(statusCode).json({ status: 'error', message });
}

module.exports = { notFoundHandler, errorHandler };
