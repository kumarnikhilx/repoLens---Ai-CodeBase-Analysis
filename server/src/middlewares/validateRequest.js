/**
 * Checks the data sent by the user before processing the request.
 * If the data is wrong, it stops the request and sends an error.
 */

import { isValidGithubRepoUrl } from '../utils/githubUrlValidator.js';

/**
 * Makes sure the user provided a correct GitHub link.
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

  // If the link is good, move on to the next step
  next();
};

export {
  validateRepoUrl
};
