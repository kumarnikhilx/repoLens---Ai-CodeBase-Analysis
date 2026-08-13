/**
 * Defines what an analysis looks like when we save it in the database.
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
  
  // File counts calculated by our code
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
  
  // The complete analysis returned by the AI
  aiInsights: {
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true 
});

export default mongoose.model('Analysis', analysisSchema);
