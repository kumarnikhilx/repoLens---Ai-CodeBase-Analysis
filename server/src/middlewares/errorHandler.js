/**
 * Responsibility: Centralized error handling for the Express app.
 * 
 * Instead of having try/catch blocks with varying JSON error formats scattered 
 * across controllers, all unhandled errors funnel through here.
 */

const errorHandler = (err, req, res, next) => {
  console.error(`[Error] ${err.stack || err.message}`);
  
  let cleanMessage = err.message || 'An unexpected error occurred.';
  
  if (cleanMessage.includes('429') || cleanMessage.includes('RESOURCE_EXHAUSTED') || cleanMessage.includes('quota')) {
    cleanMessage = 'AI analysis is temporarily unavailable. Please try again later.';
  } else if (cleanMessage.includes('404')) {
    cleanMessage = 'Repository not found. Please check the GitHub URL.';
  } else if (cleanMessage.includes('AxiosError') || cleanMessage.includes('status code 500')) {
    cleanMessage = 'Unable to connect to the server. Please check your connection.';
  }

  // If the status code is still 200, something broke unexpectedly, so default to 500
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode).json({
    success: false,
    message: cleanMessage,
  });
};

export { errorHandler };
