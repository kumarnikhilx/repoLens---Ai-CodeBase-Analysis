/**
 * Checks if a GitHub URL is correct and extracts the repository name and owner.
 */

/**
 * Checks if the string is a valid GitHub URL.
 */
const isValidGithubRepoUrl = (url) => {
  if (!url || typeof url !== 'string') return false;

  try {
    const parsedUrl = new URL(url);
    
    // Make sure the website is GitHub
    if (parsedUrl.hostname !== 'github.com' && parsedUrl.hostname !== 'www.github.com') {
      return false;
    }

    // Break the path into pieces to find the owner and repository name
    const pathParts = parsedUrl.pathname.split('/').filter(part => part.length > 0);
    
    // The URL must have both an owner and a repository name
    if (pathParts.length < 2) {
      return false;
    }

    return true;
  } catch (err) {
    // If the URL is completely broken, return false
    return false;
  }
};

/**
 * Gets the owner and repository name from a valid GitHub URL.
 */
const extractRepoInfo = (url) => {
  if (!isValidGithubRepoUrl(url)) return null;

  const parsedUrl = new URL(url);
  const pathParts = parsedUrl.pathname.split('/').filter(part => part.length > 0);
  
  // Delete '.git' from the end of the name if it is there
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
