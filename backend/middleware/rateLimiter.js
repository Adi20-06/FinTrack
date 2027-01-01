
const rateLimit = require('express-rate-limit');

// General API limiter: 100 requests per 15 minutes
const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 429,
    message: 'Too many requests. Please wait a few minutes and try again.'
  }
});

// Authentication limiter: 5 failed attempts per 15 minutes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
  status: 429,
  message: 'Too many authentication attempts. Please wait 15 minutes and try again.'
},
  handler: (req, res, next, options) => {
    console.warn(
      `Rate limit hit on auth route — IP: ${req.ip}`
    );
    res.status(options.statusCode).json(options.message);
  }
});

module.exports = { generalLimiter, authLimiter };
