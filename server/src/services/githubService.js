import fs from 'fs';
import path from 'path';
import os from 'os';
import { execSync } from 'child_process';

/**
 * Check if repo exists and get default branch via git ls-remote.
 */
const checkRepoExists = async (owner, repo) => {
  try {
    const url = `https://github.com/${owner}/${repo}.git`;
    // Find the default branch (usually HEAD points to it)
    const output = execSync(`git ls-remote --symref ${url} HEAD`, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    
    // Output looks like:
    // ref: refs/heads/main	HEAD
    // 12345abcde...        	HEAD
    const match = output.match(/ref: refs\/heads\/([^\s]+)\s+HEAD/);
    const defaultBranch = match ? match[1] : 'main';
    
    return { default_branch: defaultBranch };
  } catch (error) {
    throw new Error(`Repository '${owner}/${repo}' not found or inaccessible.`);
  }
};

/**
 * Clones the repository locally and returns the tree structure.
 * We return { tree, tempDirPath } so the pipeline knows where it is.
 */
const fetchRepoTree = async (owner, repo, defaultBranch = 'main') => {
  const url = `https://github.com/${owner}/${repo}.git`;
  const timestamp = Date.now();
  const tempDirPath = path.join(os.tmpdir(), `repolens_${owner}_${repo}_${timestamp}`);
  
  try {
    // Clone depth 1
    execSync(`git clone --depth 1 --branch ${defaultBranch} ${url} "${tempDirPath}"`, { stdio: 'ignore' });
  } catch (error) {
    throw new Error(`Failed to clone repository ${owner}/${repo}`);
  }

  // Read all files recursively
  const tree = [];
  
  const walkSync = (dir, basePath = '') => {
    const files = fs.readdirSync(dir);
    for (const file of files) {
      if (file === '.git') continue; // Ignore git folder
      
      const absolutePath = path.join(dir, file);
      const relativePath = basePath ? `${basePath}/${file}` : file;
      const stat = fs.statSync(absolutePath);
      
      if (stat.isDirectory()) {
        tree.push({ path: relativePath, type: 'tree' });
        walkSync(absolutePath, relativePath);
      } else {
        tree.push({ path: relativePath, type: 'blob' });
      }
    }
  };
  
  try {
    walkSync(tempDirPath);
  } catch (err) {
    throw new Error(`Failed to read repository tree: ${err.message}`);
  }

  return { tree, tempDirPath };
};

/**
 * Fetches README content from the local cloned directory
 */
const fetchReadmeContent = async (owner, repo, tempDirPath) => {
  if (!tempDirPath) return "";
  
  // Possible readme names
  const possibleNames = ['README.md', 'readme.md', 'Readme.md', 'README', 'README.txt'];
  
  for (const name of possibleNames) {
    const fullPath = path.join(tempDirPath, name);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath, 'utf8');
    }
  }
  
  return "";
};

/**
 * Fetches file content from the local cloned directory
 */
const fetchFileContent = async (owner, repo, filePath, tempDirPath) => {
  if (!tempDirPath) return null;
  
  try {
    const fullPath = path.join(tempDirPath, filePath);
    if (fs.existsSync(fullPath)) {
      return fs.readFileSync(fullPath, 'utf8');
    }
  } catch (err) {
    console.warn(`[Local Git] Error reading ${filePath}: ${err.message}`);
  }
  return null;
};

export {
  checkRepoExists,
  fetchReadmeContent,
  fetchRepoTree,
  fetchFileContent
};
