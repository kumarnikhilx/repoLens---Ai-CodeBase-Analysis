/**
 * Responsibility: Express middleware to validate incoming request bodies.
 * 
 * Middleware is a function that runs *before* the request reaches our controller.
 * If the input is invalid, we return a 400 (Bad Request) here and stop the request chain.
 */

import { isValidGithubRepoUrl } from '../utils/githubUrlValidator.js';

/**
 * Middleware to ensure the incoming request has a valid GitHub URL in the body.
 */
const validateRepoUrl = (req, res, next) => {
  const { url } = req.body;

  if (!url) {
    return res.status(400).json({
      error: 'Missing URL',
      message: 'Please provide a GitHub repository URL.'
    });
  }

  if (!isValidGithubRepoUrl(url)) {
    return res.status(400).json({
      error: 'Invalid URL',
      message: 'The provided URL is not a valid GitHub repository URL.'
    });
  }

  // If valid, pass control to the next function (the controller)
  next();
};

export {
  validateRepoUrl
};
