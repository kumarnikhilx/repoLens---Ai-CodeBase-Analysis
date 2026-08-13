/**
 * Connects to GitHub and gets repository information.
 * This keeps GitHub API logic separate from the rest of the application.
 */

const getHeaders = () => {
  const headers = { 'User-Agent': 'RepoLens' };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
};

/**
 * Checks if the repository exists on GitHub and finds the main branch name.
 */
const checkRepoExists = async (owner, repo) => {
  try {
    const url = `https://api.github.com/repos/${owner}/${repo}`;
    const response = await fetch(url, { headers: getHeaders() });
    
    if (!response.ok) {
      throw new Error(`Repository '${owner}/${repo}' not found or inaccessible (Status: ${response.status}).`);
    }
    
    const data = await response.json();
    return { default_branch: data.default_branch || 'main' };
  } catch (error) {
    throw new Error(`Repository '${owner}/${repo}' not found or inaccessible. ${error.message}`);
  }
};

/**
 * Gets the repository tree from GitHub.
 * The tree contains the list of all files and folders in the repository.
 */
const fetchRepoTree = async (owner, repo, defaultBranch = 'main') => {
  try {
    const url = `https://api.github.com/repos/${owner}/${repo}/git/trees/${defaultBranch}?recursive=1`;
    const response = await fetch(url, { headers: getHeaders() });
    
    if (!response.ok) {
      throw new Error(`Failed to fetch tree for ${owner}/${repo} (Status: ${response.status})`);
    }
    
    const data = await response.json();
    
    if (data.truncated) {
      console.warn(`[GitHub API] Warning: Tree for ${owner}/${repo} was truncated.`);
    }
    
    // Make sure the data matches the format we expect
    const tree = data.tree.map(item => ({
      path: item.path,
      type: item.type // 'blob' or 'tree'
    }));
    
    return { tree, tempDirPath: null };
  } catch (error) {
    throw new Error(`Failed to fetch repository tree: ${error.message}`);
  }
};

/**
 * Downloads the text inside the README file.
 */
const fetchReadmeContent = async (owner, repo, defaultBranch = 'main') => {
  const possibleNames = ['README.md', 'readme.md', 'Readme.md', 'README', 'README.txt'];
  
  for (const name of possibleNames) {
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${name}`;
    try {
      // Add the GitHub token if the user provided one, so we can access private repositories.
      const headers = process.env.GITHUB_TOKEN ? { 'Authorization': `token ${process.env.GITHUB_TOKEN}` } : {};
      
      const response = await fetch(url, { headers });
      if (response.ok) {
        return await response.text();
      }
    } catch (err) {
      // Ignore and try next
    }
  }
  
  return "";
};

/**
 * Downloads the code inside a specific file from GitHub.
 */
const fetchFileContent = async (owner, repo, filePath, defaultBranch = 'main') => {
  const url = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${filePath}`;
  try {
    const headers = process.env.GITHUB_TOKEN ? { 'Authorization': `token ${process.env.GITHUB_TOKEN}` } : {};
    const response = await fetch(url, { headers });
    
    if (response.ok) {
      return await response.text();
    } else {
      console.warn(`[GitHub API] Failed to fetch ${filePath}: ${response.status}`);
    }
  } catch (err) {
    console.warn(`[GitHub API] Error fetching ${filePath}: ${err.message}`);
  }
  return null;
};

export {
  checkRepoExists,
  fetchReadmeContent,
  fetchRepoTree,
  fetchFileContent
};
