/**
 * Responsibility: Calculate concrete, explainable metrics based on a repository tree.
 */

const calculateMetrics = (relevantFiles) => {
  const metrics = {
    sourceFiles: relevantFiles.length,
    frontendFiles: 0,
    backendFiles: 0,
    testFiles: 0,
    components: 0,
    controllers: 0,
    services: 0,
    routes: 0,
    models: 0,
    middleware: 0,
    hooks: 0,
  };

  for (const path of relevantFiles) {
    const lowerPath = path.toLowerCase();

    // Frontend vs Backend estimation
    if (lowerPath.includes('/client/') || lowerPath.startsWith('client/') || lowerPath.includes('/frontend/') || lowerPath.startsWith('frontend/') || lowerPath.includes('/components/')) {
      metrics.frontendFiles++;
    }
    if (lowerPath.includes('/server/') || lowerPath.startsWith('server/') || lowerPath.includes('/backend/') || lowerPath.startsWith('backend/') || lowerPath.includes('/api/')) {
      metrics.backendFiles++;
    }

    // Specific architectural components
    if (lowerPath.includes('test') || lowerPath.endsWith('.test.js') || lowerPath.endsWith('.test.jsx') || lowerPath.endsWith('.test.ts') || lowerPath.endsWith('.spec.js')) {
      metrics.testFiles++;
    }
    if (lowerPath.includes('component')) {
      metrics.components++;
    }
    if (lowerPath.includes('controller')) {
      metrics.controllers++;
    }
    if (lowerPath.includes('service')) {
      metrics.services++;
    }
    if (lowerPath.includes('route')) {
      metrics.routes++;
    }
    if (lowerPath.includes('model') || lowerPath.includes('schema')) {
      metrics.models++;
    }
    if (lowerPath.includes('middleware')) {
      metrics.middleware++;
    }
    if (lowerPath.includes('hook')) {
      metrics.hooks++;
    }
  }

  return metrics;
};

export {
  calculateMetrics
};
