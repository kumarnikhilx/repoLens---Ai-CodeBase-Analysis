/**
 * Responsibility: Provide GitHub repository data using the GitHub REST API and raw.githubusercontent.
 */

const getHeaders = () => {
  const headers = { 'User-Agent': 'RepoLens' };
  if (process.env.GITHUB_TOKEN) {
    headers['Authorization'] = `token ${process.env.GITHUB_TOKEN}`;
  }
  return headers;
};

/**
 * Check if repo exists and get default branch via GitHub API.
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
 * Fetches the repository tree recursively using GitHub API.
 * We return { tree, tempDirPath: null } to maintain compatibility with the pipeline state.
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
    
    // Map to match the expected format { path, type: 'blob' | 'tree' }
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
 * Fetches README content from raw.githubusercontent.com
 */
const fetchReadmeContent = async (owner, repo, defaultBranch = 'main') => {
  const possibleNames = ['README.md', 'readme.md', 'Readme.md', 'README', 'README.txt'];
  
  for (const name of possibleNames) {
    const url = `https://raw.githubusercontent.com/${owner}/${repo}/${defaultBranch}/${name}`;
    try {
      // Using GitHub token for raw content requires different headers, 
      // but raw.githubusercontent is public for public repos, so we skip auth here for simplicity,
      // or optionally pass headers if it's a private repo. 
      // We will pass the token if available to support private repos.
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
 * Fetches file content from raw.githubusercontent.com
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
