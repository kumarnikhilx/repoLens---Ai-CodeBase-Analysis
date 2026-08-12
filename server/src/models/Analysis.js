/**
 * Responsibility: Define the MongoDB schema for storing repository analysis results.
 */

import mongoose from 'mongoose';

const analysisSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: false
  },
  url: {
    type: String,
    required: true,
  },
  owner: {
    type: String,
    required: true,
  },
  repo: {
    type: String,
    required: true,
  },
  
  // Programmatically calculated metrics
  metrics: {
    sourceFiles: Number,
    frontendFiles: Number,
    backendFiles: Number,
    testFiles: Number,
    components: Number,
    controllers: Number,
    services: Number,
    routes: Number,
    models: Number,
    middleware: Number,
    hooks: Number,
  },
  
  // The massive AI-generated insights object (stored flexibly)
  aiInsights: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true 
});

export default mongoose.model('Analysis', analysisSchema);
