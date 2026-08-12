/**
 * Responsibility: Programmatically detect API endpoints from source code.
 *
 * Key fixes over previous version:
 * 1. Route method regex now matches ANY variable name (not just "router"/"app").
 *    A path starting with "/" is used to filter out false positives.
 * 2. Mount regex also matches any variable name before .use().
 * 3. Closing paren is NOT required (avoids failures on multi-line handlers).
 * 4. router.route('/path').get().post() chained calls are handled.
 * 5. Robust path normalisation and deduplication.
 * 6. Per-file logging so issues are visible immediately.
 */
import path from 'path';

const detectApiRoutes = (files) => {
  const fileData = {};
  files.forEach(file => {
    fileData[file.path] = {
      content: file.content,
      imports: {},  // varName → resolved file path
      mounts: [],   // { prefix, routerVar }
      endpoints: [] // { method, path }
    };
  });

  // ── Regexes ──────────────────────────────────────────────────────────────
  // ES import: "import foo from './bar'"
  const esImportRegex    = /import\s+(\w+)\s+from\s+['"`]([^'"`]+)['"`]/g;
  // CJS require: "const foo = require('./bar')"
  const cjsRequireRegex  = /(?:const|let|var)\s+(\w+)\s*=\s*require\s*\(\s*['"`]([^'"`]+)['"`]\s*\)/g;

  // Mount: ANYVAR.use('/prefix', ROUTERVAR)  — variable names are unrestricted
  const mountRegex       = /\b(\w+)\.use\s*\(\s*['"`]([^'"`]+)['"`]\s*,\s*(\w+)/g;

  // Route method: ANYVAR.get('/path', ...) — path MUST start with /
  // We do NOT require a closing paren; we just capture the quoted path.
  const routeMethodRegex = /\b\w+\.(get|post|put|delete|patch|options|head)\s*\(\s*['"`](\/[^'"`]*?)['"`]/gi;

  // router.route('/path').get(...).post(...) chain
  const routeChainStart  = /\b\w+\.route\s*\(\s*['"`](\/[^'"`]+)['"`]\s*\)/g;
  const chainMethodRegex = /\.(get|post|put|patch|delete|options|head)\s*\(/gi;
  // ──────────────────────────────────────────────────────────────────────────

  for (const file of files) {
    const data    = fileData[file.path];
    const content = file.content;
    const dir     = path.dirname(file.path);

    // ── 1. Collect imports ──────────────────────────────────────────────
    let m;
    esImportRegex.lastIndex = 0;
    while ((m = esImportRegex.exec(content)) !== null) {
      const varName = m[1];
      let   imp     = m[2];
      if (imp.startsWith('.')) imp = path.posix.join(dir, imp);
      data.imports[varName] = imp;
    }

    cjsRequireRegex.lastIndex = 0;
    while ((m = cjsRequireRegex.exec(content)) !== null) {
      const varName = m[1];
      let   imp     = m[2];
      if (imp.startsWith('.')) imp = path.posix.join(dir, imp);
      data.imports[varName] = imp;
    }

    // ── 2. Collect mounts ───────────────────────────────────────────────
    mountRegex.lastIndex = 0;
    while ((m = mountRegex.exec(content)) !== null) {
      // match[1]=callerVar, match[2]=prefix, match[3]=routerVar
      data.mounts.push({ prefix: m[2], routerVar: m[3] });
    }

    // ── 3. Collect direct route definitions ─────────────────────────────
    routeMethodRegex.lastIndex = 0;
    while ((m = routeMethodRegex.exec(content)) !== null) {
      data.endpoints.push({ method: m[1].toUpperCase(), path: m[2] });
    }

    // ── 4. Collect chained router.route('/path').get().post() ───────────
    routeChainStart.lastIndex = 0;
    while ((m = routeChainStart.exec(content)) !== null) {
      const chainPath  = m[1];
      // Grab the text immediately after .route('...') up to the end of that statement.
      // We stop at the first semicolon that's not inside parens, or a newline
      // that isn't part of the chain (i.e. a blank line or another route call).
      const startIdx = m.index + m[0].length;
      // Find end of chain: stop at semicolon or next non-whitespace line
      let endIdx = startIdx;
      let depth = 0;
      while (endIdx < content.length) {
        const ch = content[endIdx];
        if (ch === '(') depth++;
        else if (ch === ')') { if (depth > 0) depth--; }
        else if (ch === ';' && depth === 0) { endIdx++; break; }
        endIdx++;
      }
      const chainContent = content.slice(startIdx, endIdx);
      chainMethodRegex.lastIndex = 0;
      let cm;
      while ((cm = chainMethodRegex.exec(chainContent)) !== null) {
        data.endpoints.push({ method: cm[1].toUpperCase(), path: chainPath });
      }
    }

    if (data.endpoints.length > 0 || data.mounts.length > 0) {
      console.log(`[Detector] ${file.path}: ${data.endpoints.length} endpoint(s), ${data.mounts.length} mount(s)`);
    }
  }

  // ── Prefix Resolution ───────────────────────────────────────────────────
  const resolvedEndpoints = [];
  const visited = new Set();

  const resolveFile = (currentFilePath, prefix) => {
    const key = `${currentFilePath}::${prefix}`;
    if (visited.has(key)) return;
    visited.add(key);

    const data = fileData[currentFilePath];
    if (!data) return;

    // Emit endpoints for this file
    for (const ep of data.endpoints) {
      let fullPath = (prefix + ep.path).replace(/\/+/g, '/');
      if (fullPath.length > 1 && fullPath.endsWith('/')) {
        fullPath = fullPath.slice(0, -1);
      }
      resolvedEndpoints.push({ method: ep.method, path: fullPath });
    }

    // Follow mounts into sub-routers
    for (const mount of data.mounts) {
      const rawImportPath = data.imports[mount.routerVar];
      if (!rawImportPath) continue;

      // Try several possible file path expansions
      const candidates = [
        rawImportPath,
        `${rawImportPath}.js`,
        `${rawImportPath}.ts`,
        `${rawImportPath}/index.js`,
        `${rawImportPath}/index.ts`,
      ];

      for (const candidate of candidates) {
        if (fileData[candidate]) {
          resolveFile(candidate, prefix + mount.prefix);
          break;
        }
      }
    }
  };

  // Find "entry" files — files that are NOT imported/mounted by anything else
  const mountedFiles = new Set();
  for (const filePath of Object.keys(fileData)) {
    for (const mount of fileData[filePath].mounts) {
      const rawImportPath = fileData[filePath].imports[mount.routerVar];
      if (!rawImportPath) continue;
      const candidates = [
        rawImportPath,
        `${rawImportPath}.js`,
        `${rawImportPath}.ts`,
        `${rawImportPath}/index.js`,
        `${rawImportPath}/index.ts`,
      ];
      for (const c of candidates) {
        if (fileData[c]) { mountedFiles.add(c); break; }
      }
    }
  }

  for (const filePath of Object.keys(fileData)) {
    if (!mountedFiles.has(filePath)) {
      resolveFile(filePath, '');
    }
  }

  // ── Deduplication ────────────────────────────────────────────────────────
  const seen = new Set();
  const uniqueEndpoints = [];
  for (const ep of resolvedEndpoints) {
    const k = `${ep.method} ${ep.path}`;
    if (!seen.has(k)) {
      seen.add(k);
      uniqueEndpoints.push(ep);
    }
  }

  console.log(`[Detector] Total unique endpoints resolved: ${uniqueEndpoints.length}`);
  return uniqueEndpoints;
};

const formatInventoryForLLM = (endpoints) => {
  if (!endpoints || endpoints.length === 0) return 'No programmatic API routes detected.';
  return JSON.stringify(endpoints, null, 2);
};

export { detectApiRoutes, formatInventoryForLLM };
