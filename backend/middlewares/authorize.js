const User = require('../models/User');

function requireAdmin(req, res, next) {
  if (!req.user?.id) {
    return res.status(401).json({
      status: 'error',
      message: 'Unauthorized',
    });
  }

  if (req.user.role === 'admin') {
    return next();
  }

  return User.findById(req.user.id)
    .select('role')
    .then((user) => {
      if (user?.role !== 'admin') {
        return res.status(403).json({
          status: 'error',
          message: 'Admin permission required',
        });
      }
      return next();
    })
    .catch(next);
}

module.exports = { requireAdmin };
