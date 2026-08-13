/**
 * Starts the backend server and connects all the different parts of the application.
 */

import 'dotenv/config';

import express  from 'express';
import cors  from 'cors';
import morgan  from 'morgan';
import connectDB from './config/db.js';

const app = express();

connectDB();

app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173'
}));
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// --- API Routes ---
import authRoutes from './routes/authRoutes.js';
import analysisRoutes from './routes/analysisRoutes.js';

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/analysis', analysisRoutes);

// --- Error Handling ---
// Must be registered after all routes and middlewares
import { errorHandler } from './middlewares/errorHandler.js';
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`👉 Health check: http://localhost:${PORT}/health`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`\n❌ [Port Conflict Error] Port ${PORT} is already in use by another process.`);
    console.error(`   To fix this, kill existing Node processes using:`);
    console.error(`   PowerShell: Get-Process node | Stop-Process -Force`);
    console.error(`   CMD:        taskkill /F /IM node.exe\n`);
  } else {
    console.error(`❌ Server Error:`, err);
  }
  process.exit(1);
});
