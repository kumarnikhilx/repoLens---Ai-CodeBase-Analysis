/**
 * Responsibility: Handle HTTP requests for the Analysis resource.
 * 
 * Controllers parse the request, call the appropriate service (our LangGraph),
 * and format the HTTP response.
 */

import { runAnalysisPipeline } from '../services/langgraphPipeline.js';
import Analysis from '../models/Analysis.js';

/**
 * @desc    Submit a GitHub URL for analysis
 * @route   POST /api/v1/analysis
 * @access  Public (optional auth — saves to DB only if logged in)
 */
const createAnalysis = async (req, res, next) => {
  try {
    const { url } = req.body;
    
    // The validation middleware already ensures 'url' is formatted correctly.
    // Run the LangGraph pipeline
    const resultState = await runAnalysisPipeline(url);
    
    // Check if the graph aborted early due to an error
    if (resultState.error) {
      res.status(400); // 400 Bad Request
      throw new Error(resultState.error);
    }

    const { owner, repo, metrics, analysisResult } = resultState;
    const aiInsights = analysisResult;

    // Debug: log endpoint count at controller level
    const storedCount = aiInsights?.api?.groups?.reduce((s, g) => s + (g.endpoints?.length || 0), 0) ?? 0;
    console.log(`[RepoLens] Endpoints reaching controller: ${storedCount} (totalDetected=${aiInsights?.api?.totalDetected})`);

    let savedAnalysis = null;
    if (req.user) {
      savedAnalysis = await Analysis.create({
        userId: req.user._id,
        url,
        owner,
        repo,
        metrics,
        aiInsights,
      });
    }

    res.status(201).json({
      message: 'Analysis complete',
      data: savedAnalysis ? savedAnalysis : { owner, repo, metrics, aiInsights },
    });

  } catch (error) {
    next(error); // Passes the error to our centralized errorHandler
  }
};

/**
 * @desc    Get all analyses (history) for the logged-in user
 * @route   GET /api/v1/analysis
 * @access  Private
 */
const getAnalyses = async (req, res, next) => {
  try {
    const analyses = await Analysis.find({ userId: req.user._id })
      .select('owner repo url metrics.completenessScore createdAt')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: analyses.length,
      data: analyses
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get a single analysis by ID
 * @route   GET /api/v1/analysis/:id
 * @access  Private
 */
const getAnalysisById = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOne({ _id: req.params.id, userId: req.user._id });
    
    if (!analysis) {
      res.status(404);
      throw new Error('Analysis not found');
    }

    res.status(200).json({
      success: true,
      data: analysis
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete an analysis
 * @route   DELETE /api/v1/analysis/:id
 * @access  Private
 */
const deleteAnalysis = async (req, res, next) => {
  try {
    const analysis = await Analysis.findOneAndDelete({ _id: req.params.id, userId: req.user._id });
    
    if (!analysis) {
      res.status(404);
      throw new Error('Analysis not found');
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

export {
  createAnalysis,
  getAnalyses,
  getAnalysisById,
  deleteAnalysis
};
