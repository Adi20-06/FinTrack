const jwt = require('jsonwebtoken');
require('dotenv').config();

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
  throw new Error('JWT_SECRET environment variable is not configured.');
}

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Accept only the Bearer token format
  const parts = authHeader ? authHeader.split(' ') : [];

  if (parts.length !== 2 || parts[0].toLowerCase() !== 'bearer' || !parts[1]) {
    return res.status(401).json({
      message: 'Access denied. A valid Bearer token is required.'
    });
  }

  try {
    const decoded = jwt.verify(parts[1], JWT_SECRET);

    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({
      message: 'Invalid or expired token.'
    });
  }
};

module.exports = protect;
