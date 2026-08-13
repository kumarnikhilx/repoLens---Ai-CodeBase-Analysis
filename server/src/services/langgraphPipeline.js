/**
 * Responsibility: Orchestrate the entire AI analysis pipeline using LangGraph.
 */

import { StateGraph, Annotation, END, START } from '@langchain/langgraph';
import { extractRepoInfo } from '../utils/githubUrlValidator.js';
import * as githubService from './githubService.js';
import { analyzeReadme } from './geminiService.js';
import { calculateMetrics } from '../utils/metricsCalculator.js';
import { prioritizeFiles } from '../utils/fileFilter.js';
import { detectApiRoutes, formatInventoryForLLM } from '../utils/apiRouteDetector.js';

// 1. Define the shape of our State (the memory box passed between nodes)
const AnalysisState = Annotation.Root({
  url: Annotation(),
  owner: Annotation(),
  repo: Annotation(),
  defaultBranch: Annotation(),
  tree: Annotation(),
  relevantFiles: Annotation(),
  fileContents: Annotation(),
  analysisResult: Annotation(),
  metrics: Annotation(),
  error: Annotation(),
  tempDirPath: Annotation(), // Keeping for state shape backwards compatibility
  timings: Annotation({
    reducer: (state, update) => ({ ...state, ...update }),
    default: () => ({})
  }),
});

// 2. Define the Nodes
const validateUrl = (state) => {
  try {
    const info = extractRepoInfo(state.url);
    if (!info) return { error: 'Invalid GitHub URL format.' };
    return { owner: info.owner, repo: info.repo };
  } catch (err) {
    return { error: err.message };
  }
};

const checkRepoExists = async (state) => {
  if (state.error) return {};
  try {
    const repoData = await githubService.checkRepoExists(state.owner, state.repo);
    return { defaultBranch: repoData.default_branch || 'main' };
  } catch (err) {
    return { error: err.message };
  }
};

const fetchRepoTree = async (state) => {
  if (state.error) return {};
  try {
    const start = Date.now();
    const { tree, tempDirPath } = await githubService.fetchRepoTree(state.owner, state.repo, state.defaultBranch);
    const duration = Date.now() - start;
    console.log(`[RepoLens] Tree fetch: ${duration}ms`);
    return { tree, tempDirPath, timings: { treeFetch: duration } };
  } catch (err) {
    return { error: err.message };
  }
};

const computeMetrics = (state) => {
  if (state.error) return {};
  try {
    const startFilter = Date.now();
    // maxFiles=50 for Gemini context; API route files are always included regardless
    const { relevantFiles, filesToFetch } = prioritizeFiles(state.tree, 50);
    const filterDuration = Date.now() - startFilter;
    console.log(`[RepoLens] File filtering: ${filterDuration}ms`);

    const startMetrics = Date.now();
    const metrics = calculateMetrics(relevantFiles);
    const metricsDuration = Date.now() - startMetrics;
    console.log(`[RepoLens] Metrics: ${metricsDuration}ms`);

    console.log(`[RepoLens] Repository files: ${state.tree.length}, After filter: ${relevantFiles.length}, Queued to fetch: ${filesToFetch.length}`);
    return { relevantFiles: filesToFetch, metrics, timings: { filter: filterDuration, metrics: metricsDuration } };
  } catch (err) {
    return { error: `Metrics Error: ${err.message}` };
  }
};

const filterAndFetchFiles = async (state) => {
  if (state.error) return {};
  try {
    const startFetch = Date.now();
    const fileContents = [];
    const apiRegex = /\/(?:routes?|controllers?|api|middlewares?)\/|(?:^|\/)(?:server|app|index|main)\.js$/i;
    
    // Create a deduplicated set of paths to fetch
    const pathsToFetch = new Set(state.relevantFiles);
    
    // Always try to fetch README first
    const readmeContent = await githubService.fetchReadmeContent(state.owner, state.repo, state.defaultBranch);
    if (readmeContent) {
      fileContents.push({ path: 'README.md', content: readmeContent });
      // Remove any casing of readme from the remaining fetch list
      pathsToFetch.forEach(p => {
        if (p.toLowerCase() === 'readme.md' || p.toLowerCase() === 'readme' || p.toLowerCase() === 'readme.txt') {
          pathsToFetch.delete(p);
        }
      });
    }

    const pathArray = Array.from(pathsToFetch);
    const CONCURRENCY_LIMIT = 10;
    
    // Fetch remaining files in parallel chunks
    for (let i = 0; i < pathArray.length; i += CONCURRENCY_LIMIT) {
      const chunk = pathArray.slice(i, i + CONCURRENCY_LIMIT);
      const promises = chunk.map(async (path) => {
        const content = await githubService.fetchFileContent(state.owner, state.repo, path, state.defaultBranch);
        if (content) {
          const isRouteFile = apiRegex.test(path);
          let finalContent = content;
          
          // DO NOT truncate route/controller files to preserve all API definitions.
          // Apply a limit only to non-route files to save Gemini tokens.
          if (!isRouteFile) {
            const limit = 5000;
            if (content.length > limit) {
              finalContent = content.substring(0, limit) + '\n...[TRUNCATED]';
            }
          }
          return { path, content: finalContent };
        }
        return null;
      });
      
      const results = await Promise.all(promises);
      for (const res of results) {
        if (res) fileContents.push(res);
      }
    }

    const fetchDuration = Date.now() - startFetch;
    console.log(`[RepoLens] File fetching: ${fetchDuration}ms`);

    const routeFiles = fileContents.filter(f => apiRegex.test(f.path));
    console.log(`[RepoLens] Route files fetched: ${routeFiles.length} (${routeFiles.map(f => f.path).join(', ')})`);
    console.log(`[RepoLens] Total files in context: ${fileContents.length}`);

    return { fileContents, timings: { fetch: fetchDuration } };
  } catch (err) {
    return { error: err.message };
  }
};

const analyzeWithGemini = async (state) => {
  if (state.error) return {};
  try {
    const startEndpoint = Date.now();
    const rawEndpoints = detectApiRoutes(state.fileContents);
    const endpointDuration = Date.now() - startEndpoint;
    console.log(`[RepoLens] Endpoint extraction: ${endpointDuration}ms`);

    console.log(`[RepoLens] Raw endpoints detected: ${rawEndpoints.length}`);
    rawEndpoints.forEach(ep => console.log(`[RepoLens]   ${ep.method} ${ep.path}`));

    const startContext = Date.now();
    const analysisContext = {
      owner: state.owner,
      repo: state.repo,
      metrics: state.metrics,
      files: state.fileContents,
      apiInventory: formatInventoryForLLM(rawEndpoints),
      rawEndpointCount: rawEndpoints.length
    };
    const contextDuration = Date.now() - startContext;
    console.log(`[RepoLens] Context preparation: ${contextDuration}ms`);

    console.log(`[RepoLens] Sending ${rawEndpoints.length} endpoints to Gemini for enrichment`);
    
    const startGemini = Date.now();
    const analysisResult = await analyzeReadme(analysisContext);
    const geminiDuration = Date.now() - startGemini;
    console.log(`[RepoLens] Gemini: ${geminiDuration}ms`);

    // --- SAFETY NET: Guarantee all raw endpoints appear in the final result ---

    // Build a lookup of all endpoints Gemini placed into groups (keyed by METHOD+PATH)
    const geminiLookup = {};
    if (analysisResult.api?.groups) {
      for (const group of analysisResult.api.groups) {
        for (const ep of (group.endpoints || [])) {
          const key = `${ep.method} ${ep.path}`;
          geminiLookup[key] = { ...ep, groupTitle: group.title };
        }
      }
    }
    console.log(`[RepoLens] Gemini returned ${Object.keys(geminiLookup).length} endpoints across groups`);

    // Build a set of all raw endpoint keys
    const rawKeys = new Set(rawEndpoints.map(ep => `${ep.method} ${ep.path}`));

    // Any raw endpoint Gemini dropped must be added back to an "Other" group
    const droppedEndpoints = rawEndpoints.filter(ep => !geminiLookup[`${ep.method} ${ep.path}`]);
    if (droppedEndpoints.length > 0) {
      console.warn(`[RepoLens] Gemini dropped ${droppedEndpoints.length} endpoints — adding them back:`);
      droppedEndpoints.forEach(ep => console.warn(`[RepoLens]   DROPPED: ${ep.method} ${ep.path}`));
    }

    // Ensure all Gemini group endpoints actually exist in the raw list (prevent hallucinations)
    if (analysisResult.api?.groups) {
      for (const group of analysisResult.api.groups) {
        const before = (group.endpoints || []).length;
        group.endpoints = (group.endpoints || []).filter(ep => rawKeys.has(`${ep.method} ${ep.path}`));
        const removed = before - group.endpoints.length;
        if (removed > 0) console.warn(`[RepoLens] Removed ${removed} hallucinated endpoints from group "${group.title}"`);
      }
      // Remove empty groups
      analysisResult.api.groups = analysisResult.api.groups.filter(g => g.endpoints.length > 0);
    }

    // Add dropped endpoints back into an "Other" group
    if (droppedEndpoints.length > 0) {
      if (!analysisResult.api) analysisResult.api = { groups: [], totalDetected: 0 };
      if (!analysisResult.api.groups) analysisResult.api.groups = [];
      analysisResult.api.groups.push({
        title: 'Other',
        endpoints: droppedEndpoints.map(ep => ({
          method: ep.method,
          path: ep.path,
          access: 'Unknown',
          description: 'Responsibility not clearly detected from the provided codebase.'
        }))
      });
    }

    // Recalculate totalDetected deterministically
    const totalDetected = (analysisResult.api?.groups || []).reduce((sum, g) => sum + (g.endpoints || []).length, 0);
    analysisResult.api.totalDetected = totalDetected;
    console.log(`[RepoLens] Final totalDetected: ${totalDetected} (raw was ${rawEndpoints.length})`);

    return { analysisResult, timings: { endpoint: endpointDuration, context: contextDuration, gemini: geminiDuration } };
  } catch (err) {
    return { error: err.message };
  }
};

// 3. Define Conditional Routing
const shouldContinue = (state) => {
  if (state.error) return END; // Abort gracefully
  return "next";
};

// 4. Build the Graph
const builder = new StateGraph(AnalysisState)
  .addNode("validateUrl", validateUrl)
  .addNode("checkRepoExists", checkRepoExists)
  .addNode("fetchRepoTree", fetchRepoTree)
  .addNode("computeMetrics", computeMetrics)
  .addNode("filterAndFetchFiles", filterAndFetchFiles)
  .addNode("analyzeWithGemini", analyzeWithGemini)

  // Wire up the edges
  .addEdge(START, "validateUrl")
  .addConditionalEdges("validateUrl", shouldContinue, { next: "checkRepoExists", [END]: END })
  .addConditionalEdges("checkRepoExists", shouldContinue, { next: "fetchRepoTree", [END]: END })
  .addConditionalEdges("fetchRepoTree", shouldContinue, { next: "computeMetrics", [END]: END })
  .addConditionalEdges("computeMetrics", shouldContinue, { next: "filterAndFetchFiles", [END]: END })
  .addConditionalEdges("filterAndFetchFiles", shouldContinue, { next: "analyzeWithGemini", [END]: END })
  .addEdge("analyzeWithGemini", END);

// Compile into a runnable state machine
const pipelineGraph = builder.compile();

/**
 * Entry function to run the full pipeline.
 */
const runAnalysisPipeline = async (url) => {
  const initialState = { url };
  const finalState = await pipelineGraph.invoke(initialState);
  return finalState;
};

export {
  runAnalysisPipeline
};

