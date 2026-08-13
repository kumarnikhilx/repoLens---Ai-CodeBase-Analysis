/**
 * Ignores unneeded files and picks the most important ones to analyze.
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

// Files that are very important for understanding the project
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
 * Returns true if the file is not useful for code analysis (like images or build files).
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

  // Ignore lockfiles because they are too large and not needed for this analysis
  if (lowerPath.endsWith('package-lock.json') || lowerPath.endsWith('yarn.lock') || lowerPath.endsWith('pnpm-lock.yaml')) {
    return true;
  }

  return false;
};

/**
 * Sorts the files to decide which ones are most important to read.
 * We only read a small number of files so we don't send too much data to the AI.
 */
const prioritizeFiles = (tree, maxFiles = 30) => {
  const files = tree.filter(item => item.type === 'blob'); // Only keep files, ignore folders
  
  const relevantFiles = files.filter(file => !shouldIgnore(file.path));

  // Put the most important files at the top of the list
  const sortedFiles = [...relevantFiles].sort((a, b) => {
    const aName = a.path.split('/').pop();
    const bName = b.path.split('/').pop();
    
    const aHigh = HIGH_PRIORITY_FILES.includes(aName);
    const bHigh = HIGH_PRIORITY_FILES.includes(bName);
    
    if (aHigh && !bHigh) return -1;
    if (!aHigh && bHigh) return 1;
    
    // Files related to routes, controllers, or models are very important
    const importantDirs = ['route', 'controller', 'model', 'service', 'component', 'schema', 'api'];
    const aImportant = importantDirs.some(dir => a.path.toLowerCase().includes(dir));
    const bImportant = importantDirs.some(dir => b.path.toLowerCase().includes(dir));

    if (aImportant && !bImportant) return -1;
    if (!aImportant && bImportant) return 1;

    // Files in the main folder are more important than files hidden deep inside folders
    const aDepth = (a.path.match(/\//g) || []).length;
    const bDepth = (b.path.match(/\//g) || []).length;
    
    return aDepth - bDepth;
  });

  const apiRegex = /\/(?:routes?|controllers?|api|middlewares?)\/|^server\.js$|^app\.js$|^index\.js$|^main\.js$/i;

  const filesToFetch = new Set();

  // 1. Always include API route files so we can find all the endpoints
  sortedFiles.forEach(f => {
    if (apiRegex.test(f.path)) {
      filesToFetch.add(f.path);
    }
  });

  // 2. Fill the rest of the list with other important files, up to the maximum limit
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
