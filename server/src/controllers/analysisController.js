/**
 * Handles the analysis requests from the frontend.
 * It takes the URL, starts the analysis, and sends the result back to the user.
 */

import { runAnalysisPipeline } from '../services/langgraphPipeline.js';
import Analysis from '../models/Analysis.js';

/**
 * Starts a new analysis for a given GitHub URL.
 */
const createAnalysis = async (req, res, next) => {
  try {
    const { url } = req.body;
    
    // Start the process that downloads and analyzes the repository
    const resultState = await runAnalysisPipeline(url);
    
    // Stop if there was an error during the analysis
    if (resultState.error) {
      res.status(400); // 400 Bad Request
      throw new Error(resultState.error);
    }

    const { owner, repo, metrics, analysisResult } = resultState;
    const aiInsights = analysisResult;

    // Log how many endpoints were found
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
    next(error); // Send the error to our error handler
  }
};

/**
 * Gets a list of all past analyses for the user who is logged in.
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
 * Gets the details of a specific past analysis.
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
 * Deletes a specific past analysis from the database.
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
