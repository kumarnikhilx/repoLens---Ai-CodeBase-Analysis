/**
 * Responsibility: Centralized error handling for the Express app.
 * 
 * Instead of having try/catch blocks with varying JSON error formats scattered 
 * across controllers, all unhandled errors funnel through here.
 */

const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.stack || err.message}`);
  
  // If the status code is still 200, something broke unexpectedly, so default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode).json({
    error: 'Server Error',
    message: err.message || 'An unexpected error occurred.',
  });
};

export { errorHandler };
