const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'local-dev-fallback-secret-here';

const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];

    jwt.verify(token, JWT_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ success: false, errors: ['Forbidden: Invalid token'] });
      }
      // Attach the decoded user (e.g. { userId, role, companyId }) to the request
      req.user = user;
      next();
    });
  } else {
    res.status(401).json({ success: false, errors: ['Unauthorized: No token provided'] });
  }
};

const requireRoles = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user || !req.user.role) {
      return res.status(401).json({ success: false, errors: ['Unauthorized: User data missing'] });
    }
    
    if (allowedRoles.includes(req.user.role)) {
      next();
    } else {
      res.status(403).json({ success: false, errors: ['Forbidden: Insufficient privileges'] });
    }
  };
};

module.exports = {
  authenticateJWT,
  requireRoles,
  JWT_SECRET
};
