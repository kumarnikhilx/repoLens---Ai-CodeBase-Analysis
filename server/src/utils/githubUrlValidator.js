/**
 * Responsibility: Provide utility functions to validate and parse GitHub repository URLs.
 * 
 * We separate this logic from the controller so it can be tested independently 
 * and reused if necessary.
 */

/**
 * Validates if a given URL is a properly formatted public GitHub repository URL.
 * @param {string} url - The URL to validate.
 * @returns {boolean} True if valid, false otherwise.
 */
const isValidGithubRepoUrl = (url) => {
  if (!url || typeof url !== 'string') return false;

  try {
    const parsedUrl = new URL(url);
    
    // Check if domain is github.com
    if (parsedUrl.hostname !== 'github.com' && parsedUrl.hostname !== 'www.github.com') {
      return false;
    }

    // Pathname should be like /owner/repo (or /owner/repo/)
    // We split by '/' and filter out empty strings
    const pathParts = parsedUrl.pathname.split('/').filter(part => part.length > 0);
    
    // A valid repo URL should have at least owner and repo name
    if (pathParts.length < 2) {
      return false;
    }

    return true;
  } catch (err) {
    // new URL() throws an error if the URL is invalid
    return false;
  }
};

/**
 * Extracts the owner and repository name from a valid GitHub URL.
 * @param {string} url - The valid GitHub URL.
 * @returns {Object|null} { owner, repo } or null if invalid.
 */
const extractRepoInfo = (url) => {
  if (!isValidGithubRepoUrl(url)) return null;

  const parsedUrl = new URL(url);
  const pathParts = parsedUrl.pathname.split('/').filter(part => part.length > 0);
  
  // Remove .git from the repo name if present
  let repoName = pathParts[1];
  if (repoName.endsWith('.git')) {
    repoName = repoName.slice(0, -4);
  }

  return {
    owner: pathParts[0],
    repo: repoName
  };
};

export {
  isValidGithubRepoUrl,
  extractRepoInfo
};
