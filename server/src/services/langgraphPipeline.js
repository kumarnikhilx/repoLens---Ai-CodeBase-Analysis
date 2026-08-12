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
import fs from 'fs';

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
  tempDirPath: Annotation(),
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
    const { tree, tempDirPath } = await githubService.fetchRepoTree(state.owner, state.repo, state.defaultBranch);
    return { tree, tempDirPath };
  } catch (err) {
    return { error: err.message };
  }
};

const computeMetrics = (state) => {
  if (state.error) return {};
  try {
    // maxFiles=50 for Gemini context; API route files are always included regardless
    const { relevantFiles, filesToFetch } = prioritizeFiles(state.tree, 50);
    const metrics = calculateMetrics(relevantFiles);
    console.log(`[RepoLens] Repository files: ${state.tree.length}, After filter: ${relevantFiles.length}, Queued to fetch: ${filesToFetch.length}`);
    return { relevantFiles: filesToFetch, metrics };
  } catch (err) {
    return { error: `Metrics Error: ${err.message}` };
  }
};

const filterAndFetchFiles = async (state) => {
  if (state.error) return {};
  try {
    const fileContents = [];
    const apiRegex = /\/(?:routes?|controllers?|api|middlewares?)\/|(?:^|\/)(?:server|app|index|main)\.js$/i;
    
    // Always try to fetch README first
    const readmeContent = await githubService.fetchReadmeContent(state.owner, state.repo, state.tempDirPath);
    if (readmeContent) {
      fileContents.push({ path: 'README.md', content: readmeContent });
    }

    // Fetch the high priority files
    for (const path of state.relevantFiles) {
      if (path.toLowerCase() === 'readme.md') continue; // Already fetched
      
      const content = await githubService.fetchFileContent(state.owner, state.repo, path, state.tempDirPath);
      if (content) {
        // Route/controller files get a much higher truncation limit (20k) to preserve all routes.
        // Other files use 5000 chars to save Gemini tokens.
        const isRouteFile = apiRegex.test(path);
        const limit = isRouteFile ? 20000 : 5000;
        const truncatedContent = content.length > limit ? content.substring(0, limit) + '\n...[TRUNCATED]' : content;
        fileContents.push({ path, content: truncatedContent });
      }
    }

    const routeFiles = fileContents.filter(f => apiRegex.test(f.path));
    console.log(`[RepoLens] Route files fetched: ${routeFiles.length} (${routeFiles.map(f => f.path).join(', ')})`);
    console.log(`[RepoLens] Total files in context: ${fileContents.length}`);

    return { fileContents };
  } catch (err) {
    return { error: err.message };
  }
};

const analyzeWithGemini = async (state) => {
  if (state.error) return {};
  try {
    const rawEndpoints = detectApiRoutes(state.fileContents);
    console.log(`[RepoLens] Raw endpoints detected: ${rawEndpoints.length}`);
    rawEndpoints.forEach(ep => console.log(`[RepoLens]   ${ep.method} ${ep.path}`));

    const analysisContext = {
      owner: state.owner,
      repo: state.repo,
      metrics: state.metrics,
      files: state.fileContents,
      apiInventory: formatInventoryForLLM(rawEndpoints),
      rawEndpointCount: rawEndpoints.length
    };
    console.log(`[RepoLens] Sending ${rawEndpoints.length} endpoints to Gemini for enrichment`);
    const analysisResult = await analyzeReadme(analysisContext);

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

    return { analysisResult };
  } catch (err) {
    return { error: err.message };
  }
};

const cleanupTempDir = (state) => {
  if (state.tempDirPath) {
    try {
      fs.rmSync(state.tempDirPath, { recursive: true, force: true });
    } catch (err) {
      console.error(`Failed to cleanup temp dir ${state.tempDirPath}:`, err);
    }
  }
  return {};
};


// 3. Define Conditional Routing
const shouldContinue = (state) => {
  if (state.error) return "cleanupTempDir"; // Abort gracefully but cleanup first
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
  .addNode("cleanupTempDir", cleanupTempDir)

  // Wire up the edges
  .addEdge(START, "validateUrl")
  .addConditionalEdges("validateUrl", shouldContinue, { next: "checkRepoExists", cleanupTempDir: "cleanupTempDir" })
  .addConditionalEdges("checkRepoExists", shouldContinue, { next: "fetchRepoTree", cleanupTempDir: "cleanupTempDir" })
  .addConditionalEdges("fetchRepoTree", shouldContinue, { next: "computeMetrics", cleanupTempDir: "cleanupTempDir" })
  .addConditionalEdges("computeMetrics", shouldContinue, { next: "filterAndFetchFiles", cleanupTempDir: "cleanupTempDir" })
  .addConditionalEdges("filterAndFetchFiles", shouldContinue, { next: "analyzeWithGemini", cleanupTempDir: "cleanupTempDir" })
  .addConditionalEdges("analyzeWithGemini", shouldContinue, { next: "cleanupTempDir", cleanupTempDir: "cleanupTempDir" })
  .addEdge("cleanupTempDir", END);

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

