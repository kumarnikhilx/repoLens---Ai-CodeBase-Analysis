/**
 * Connects the different analysis steps together.
 * This runs the entire process from getting the GitHub URL to returning the final AI analysis.
 */

import { StateGraph, Annotation, END, START } from '@langchain/langgraph';
import { extractRepoInfo } from '../utils/githubUrlValidator.js';
import * as githubService from './githubService.js';
import { analyzeReadme } from './geminiService.js';
import { calculateMetrics } from '../utils/metricsCalculator.js';
import { prioritizeFiles } from '../utils/fileFilter.js';
import { detectApiRoutes, formatInventoryForLLM } from '../utils/apiRouteDetector.js';

// 1. Set up the memory object that holds data as it moves through the pipeline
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
  tempDirPath: Annotation(), // Kept so older code doesn't break
  timings: Annotation({
    reducer: (state, update) => ({ ...state, ...update }),
    default: () => ({})
  }),
});

// 2. Define the individual steps of the analysis pipeline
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
    // We limit the number of files to 50 so we don't send too much data to the AI.
    // However, we always include all API route files to make sure we find all endpoints.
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
    
    // Use a Set so we don't download the same file more than once
    const pathsToFetch = new Set(state.relevantFiles);
    
    // We need the README file first because it usually contains the best description of the project
    const readmeContent = await githubService.fetchReadmeContent(state.owner, state.repo, state.defaultBranch);
    if (readmeContent) {
      fileContents.push({ path: 'README.md', content: readmeContent });
      // Remove other versions of README from the list so we don't fetch it twice
      pathsToFetch.forEach(p => {
        if (p.toLowerCase() === 'readme.md' || p.toLowerCase() === 'readme' || p.toLowerCase() === 'readme.txt') {
          pathsToFetch.delete(p);
        }
      });
    }

    const pathArray = Array.from(pathsToFetch);
    const CONCURRENCY_LIMIT = 10;
    
    // Get multiple files at the same time in small batches.
    // This makes the download faster without hitting GitHub API limits.
    for (let i = 0; i < pathArray.length; i += CONCURRENCY_LIMIT) {
      const chunk = pathArray.slice(i, i + CONCURRENCY_LIMIT);
      const promises = chunk.map(async (path) => {
        const content = await githubService.fetchFileContent(state.owner, state.repo, path, state.defaultBranch);
        if (content) {
          const isRouteFile = apiRegex.test(path);
          let finalContent = content;
          
          // We keep the full content for route files so we don't miss any API endpoints.
          // For other files, we cut off the content at 5000 characters to save AI tokens.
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

    // --- SAFETY CHECK: Make sure the AI didn't remove any endpoints ---

    // Create a dictionary of the endpoints returned by the AI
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

    // Create a list of the exact endpoints we found in the code
    const rawKeys = new Set(rawEndpoints.map(ep => `${ep.method} ${ep.path}`));

    // If the AI forgot to include an endpoint, we add it back manually
    const droppedEndpoints = rawEndpoints.filter(ep => !geminiLookup[`${ep.method} ${ep.path}`]);
    if (droppedEndpoints.length > 0) {
      console.warn(`[RepoLens] Gemini dropped ${droppedEndpoints.length} endpoints — adding them back:`);
      droppedEndpoints.forEach(ep => console.warn(`[RepoLens]   DROPPED: ${ep.method} ${ep.path}`));
    }

    // Remove any fake endpoints that the AI might have invented
    if (analysisResult.api?.groups) {
      for (const group of analysisResult.api.groups) {
        const before = (group.endpoints || []).length;
        group.endpoints = (group.endpoints || []).filter(ep => rawKeys.has(`${ep.method} ${ep.path}`));
        const removed = before - group.endpoints.length;
        if (removed > 0) console.warn(`[RepoLens] Removed ${removed} hallucinated endpoints from group "${group.title}"`);
      }
      // Delete any groups that have no endpoints left
      analysisResult.api.groups = analysisResult.api.groups.filter(g => g.endpoints.length > 0);
    }

    // Put all the missed endpoints into a general group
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

    // Count the final number of endpoints accurately
    const totalDetected = (analysisResult.api?.groups || []).reduce((sum, g) => sum + (g.endpoints || []).length, 0);
    analysisResult.api.totalDetected = totalDetected;
    console.log(`[RepoLens] Final totalDetected: ${totalDetected} (raw was ${rawEndpoints.length})`);

    return { analysisResult, timings: { endpoint: endpointDuration, context: contextDuration, gemini: geminiDuration } };
  } catch (err) {
    return { error: err.message };
  }
};

// 3. Decide what step to run next
const shouldContinue = (state) => {
  if (state.error) return END; // Stop if there is an error
  return "next";
};

// 4. Connect all the steps together into a complete pipeline
const builder = new StateGraph(AnalysisState)
  .addNode("validateUrl", validateUrl)
  .addNode("checkRepoExists", checkRepoExists)
  .addNode("fetchRepoTree", fetchRepoTree)
  .addNode("computeMetrics", computeMetrics)
  .addNode("filterAndFetchFiles", filterAndFetchFiles)
  .addNode("analyzeWithGemini", analyzeWithGemini)

  // Connect the steps so they run in order
  .addEdge(START, "validateUrl")
  .addConditionalEdges("validateUrl", shouldContinue, { next: "checkRepoExists", [END]: END })
  .addConditionalEdges("checkRepoExists", shouldContinue, { next: "fetchRepoTree", [END]: END })
  .addConditionalEdges("fetchRepoTree", shouldContinue, { next: "computeMetrics", [END]: END })
  .addConditionalEdges("computeMetrics", shouldContinue, { next: "filterAndFetchFiles", [END]: END })
  .addConditionalEdges("filterAndFetchFiles", shouldContinue, { next: "analyzeWithGemini", [END]: END })
  .addEdge("analyzeWithGemini", END);

// Turn our steps into a running process
const pipelineGraph = builder.compile();

/**
 * Starts the repository analysis process.
 * It takes a GitHub URL and returns the complete AI analysis.
 */
const runAnalysisPipeline = async (url) => {
  const initialState = { url };
  const finalState = await pipelineGraph.invoke(initialState);
  return finalState;
};

export {
  runAnalysisPipeline
};

