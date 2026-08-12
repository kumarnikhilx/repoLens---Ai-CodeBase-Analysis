/**
 * Responsibility: Prevent abuse of costly AI/GitHub endpoints.
 * 
 * We use express-rate-limit to stop users from spamming the analysis endpoint,
 * which protects our API quotas.
 */

import rateLimit  from 'express-rate-limit';

// Limit each IP to 10 requests per 15 minutes for the analysis endpoint
const analysisLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10,
  message: {
    error: 'Too many requests',
    message: 'You have exceeded the 10 requests in 15 minutes limit! Please try again later.'
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

export { analysisLimiter };
