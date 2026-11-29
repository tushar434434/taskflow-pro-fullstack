import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { redis } from './config/redis.js';
import authRoutes from './routes/authRoutes.js';
import listRoutes from './routes/listRoutes.js';
import taskRoutes from './routes/taskRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
app.set('trust proxy', 1);
const PORT = process.env.PORT || 5000;

// Security & CORS Middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    exposedHeaders: ['X-Cache'],
  })
);
app.use(express.json());

// Rate limiting on authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 50,
  message: { error: 'Too many authentication requests, please try again later.' },
});

// Health Check
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    database: 'postgresql',
    cache: redis.status,
    timestamp: new Date().toISOString(),
  });
});

// Routes
app.use('/api/auth', authLimiter, authRoutes);
app.use('/api/lists', listRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

async function start() {
  try {
    await redis.connect();
  } catch {
    console.warn('[Startup] Running without Redis cache connection.');
  }

  app.listen(PORT, () => {
    console.log(`[Server] TaskFlow Pro API listening on http://localhost:${PORT}`);
  });
}

start();
