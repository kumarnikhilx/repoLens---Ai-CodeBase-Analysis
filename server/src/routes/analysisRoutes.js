/**
 * Connects API URLs (like /api/v1/analysis) to the functions that handle them.
 */

import express  from 'express';
const router = express.Router();

import {
  createAnalysis,
  getAnalyses,
  getAnalysisById,
  deleteAnalysis
} from '../controllers/analysisController.js';

import { validateRepoUrl } from '../middlewares/validateRequest.js';
import { analysisLimiter } from '../middlewares/rateLimiter.js';
import { optionalAuth, requireAuth } from '../middlewares/authMiddleware.js';

// Creates a new repository analysis.
router.post('/', validateRepoUrl, analysisLimiter, optionalAuth, createAnalysis);

// Gets all past analyses for the user.
router.get('/', requireAuth, getAnalyses);

// Gets the details for one specific analysis.
router.get('/:id', requireAuth, getAnalysisById);

// Deletes one specific analysis.
router.delete('/:id', requireAuth, deleteAnalysis);

export default router;
