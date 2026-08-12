/**
 * Responsibility: Filter out noise and prioritize important files from the GitHub tree.
 */

const IGNORE_PATTERNS = [
  'node_modules',
  '.git',
  'dist',
  'build',
  'coverage',
  '.next',
  '.cache',
  'vendor',
  'public/build',
  '__pycache__',
  '.vscode',
  '.idea',
  'out',
  'bin',
  'obj'
];

const IGNORE_EXTENSIONS = [
  '.jpg', '.jpeg', '.png', '.gif', '.svg', '.ico', '.webp', '.mp4', '.webm',
  '.woff', '.woff2', '.ttf', '.eot',
  '.pdf', '.zip', '.tar', '.gz',
  '.exe', '.dll', '.so', '.dylib', '.class', '.jar',
  '.map', '.min.js', '.min.css',
  '.pyc'
];

// Files to always fetch content for (High priority)
const HIGH_PRIORITY_FILES = [
  'package.json',
  'requirements.txt',
  'pom.xml',
  'build.gradle',
  'Dockerfile',
  'docker-compose.yml',
  '.env.example',
  'README.md',
  'app.js',
  'server.js',
  'index.js',
  'main.js',
  'main.py',
  'manage.py',
  'next.config.js',
  'vite.config.js',
  'webpack.config.js',
  'tsconfig.json'
];

/**
 * Checks if a file path should be ignored.
 */
const shouldIgnore = (path) => {
  // Check patterns
  if (IGNORE_PATTERNS.some(pattern => path.includes(`/${pattern}/`) || path.startsWith(`${pattern}/`) || path === pattern)) {
    return true;
  }
  
  // Check extensions
  const lowerPath = path.toLowerCase();
  if (IGNORE_EXTENSIONS.some(ext => lowerPath.endsWith(ext))) {
    return true;
  }

  // Ignore lockfiles except if we really need them, but usually they are too large
  if (lowerPath.endsWith('package-lock.json') || lowerPath.endsWith('yarn.lock') || lowerPath.endsWith('pnpm-lock.yaml')) {
    return true;
  }

  return false;
};

/**
 * Prioritizes the repository tree into lists for fetching.
 * We only want to fetch the contents of a subset of files to save Gemini tokens.
 * @param {Array} tree - The repository tree from GitHub
 * @param {number} maxFiles - Maximum number of files to fetch contents for
 * @returns {Object} { relevantFiles (list of all non-ignored files), filesToFetch (subset to fetch contents) }
 */
const prioritizeFiles = (tree, maxFiles = 30) => {
  const files = tree.filter(item => item.type === 'blob'); // Only files, not dirs
  
  const relevantFiles = files.filter(file => !shouldIgnore(file.path));

  // Sort: High priority exact matches first, then important directories (src/routes, src/controllers, etc)
  const sortedFiles = [...relevantFiles].sort((a, b) => {
    const aName = a.path.split('/').pop();
    const bName = b.path.split('/').pop();
    
    const aHigh = HIGH_PRIORITY_FILES.includes(aName);
    const bHigh = HIGH_PRIORITY_FILES.includes(bName);
    
    if (aHigh && !bHigh) return -1;
    if (!aHigh && bHigh) return 1;
    
    // Prioritize routing, controllers, models, components
    const importantDirs = ['route', 'controller', 'model', 'service', 'component', 'schema', 'api'];
    const aImportant = importantDirs.some(dir => a.path.toLowerCase().includes(dir));
    const bImportant = importantDirs.some(dir => b.path.toLowerCase().includes(dir));

    if (aImportant && !bImportant) return -1;
    if (!aImportant && bImportant) return 1;

    // Finally, prefer root files over deeply nested files
    const aDepth = (a.path.match(/\//g) || []).length;
    const bDepth = (b.path.match(/\//g) || []).length;
    
    return aDepth - bDepth;
  });

  const apiRegex = /\/(?:routes?|controllers?|api|middlewares?)\/|^server\.js$|^app\.js$|^index\.js$|^main\.js$/i;

  const filesToFetch = new Set();

  // 1. Add all API-related files unconditionally (to guarantee deterministic API route detection)
  sortedFiles.forEach(f => {
    if (apiRegex.test(f.path)) {
      filesToFetch.add(f.path);
    }
  });

  // 2. Fill the remaining spots up to maxFiles with other top-priority files
  for (const f of sortedFiles) {
    if (filesToFetch.size >= maxFiles && !apiRegex.test(f.path)) {
      continue;
    }
    filesToFetch.add(f.path);
  }

  return {
    relevantFiles: relevantFiles.map(f => f.path),
    filesToFetch: Array.from(filesToFetch)
  };
};

export {
  shouldIgnore,
  prioritizeFiles
};
