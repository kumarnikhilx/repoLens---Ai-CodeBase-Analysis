/**
 * Stops users from requesting too many analyses at once.
 * This prevents our server and external APIs from getting overloaded.
 */

import rateLimit  from 'express-rate-limit';

// Only allow 10 requests every 15 minutes for a single user
const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the 10 requests in 15 minutes limit! Please try again later.'
  },
  standardHeaders: true, // Send modern rate limit info
  legacyHeaders: false, // Hide old rate limit info
});

export { analysisLimiter };
