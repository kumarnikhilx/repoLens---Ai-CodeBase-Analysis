/**
 * Show a friendly error message instead of exposing the technical server error to the user.
 * All errors go through this file before being sent to the frontend.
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

  // If we don't know the error type, assume it's a general server problem
  const statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  
  res.status(statusCode).json({
    success: false,
    message: cleanMessage,
  });
};

export { errorHandler };
