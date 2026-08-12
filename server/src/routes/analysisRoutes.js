/**
 * Responsibility: Map REST HTTP verbs and paths to controller functions.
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

// POST /api/v1/analysis - Analyze a GitHub repo (optional auth)
router.post('/', validateRepoUrl, analysisLimiter, optionalAuth, createAnalysis);

// GET /api/v1/analysis - Get history (requires auth)
router.get('/', requireAuth, getAnalyses);

// GET /api/v1/analysis/:id - Get a specific analysis (requires auth)
router.get('/:id', requireAuth, getAnalysisById);

// DELETE /api/v1/analysis/:id - Delete a specific analysis (requires auth)
router.delete('/:id', requireAuth, deleteAnalysis);

export default router;
