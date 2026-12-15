/**
 * SmartCart AI Backend — Express Server Entry Point
 * 
 * Security: Helmet headers, CORS, Express rate limiting
 * Routes:   /api/products  |  /api/watchlist  |  /api/health  |  /api/stats
 */

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

import productsRouter from './routes/products.js';
import watchlistRouter from './routes/watchlist.js';
import systemRouter from './routes/system.js';
import compareRouter from './routes/compare.js';
import liveDealsRouter from './routes/live-deals.js';
import giftCardsRouter from './routes/gift-cards.js';
import authRouter from './routes/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// ── Load environment ───────────────────────────────────────────────────────
const PORT = parseInt(process.env.PORT || '3001', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';
const NODE_ENV = process.env.NODE_ENV || 'development';

const ALLOWED_ORIGINS = new Set([
  ...CORS_ORIGIN.split(',').map(o => o.trim()).filter(Boolean),
  'null'
]);

function isAllowedOrigin(origin) {
  if (!origin || ALLOWED_ORIGINS.has(origin) || origin.startsWith('chrome-extension://')) {
    return true;
  }
  return /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

const app = express();

// ── Security Middleware ────────────────────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: NODE_ENV === 'production',
  crossOriginResourcePolicy: { policy: 'cross-origin' }
}));

app.use(cors({
  origin: (origin, callback) => {
    if (isAllowedOrigin(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

// Rate limiting: 200 requests per 15 minutes per IP
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, error: 'Too many requests. Please try again later.' }
});
app.use(limiter);

// ── Body Parsing ───────────────────────────────────────────────────────────
app.use(express.json({ limit: '256kb' }));
app.use(express.urlencoded({ extended: false }));

// ── Request Logging (dev only) ─────────────────────────────────────────────
if (NODE_ENV === 'development') {
  app.use((req, _res, next) => {
    console.log(`  ${new Date().toISOString().slice(11, 19)} ${req.method} ${req.path}`);
    next();
  });
}

// ── Static Assets (real product images and official brand logos) ───────────
app.use('/products', express.static(path.join(__dirname, '../../web/public/products')));
app.use('/logos', express.static(path.join(__dirname, '../../web/public/logos')));

// ── Routes ─────────────────────────────────────────────────────────────────
app.use('/api', systemRouter);
app.use('/api/products', productsRouter);
app.use('/api/watchlist', watchlistRouter);
app.use('/api/compare', compareRouter);
app.use('/api/deals', liveDealsRouter);
app.use('/api/gift-cards', giftCardsRouter);
app.use('/api/auth', authRouter);

// Root welcome response
app.get('/', (_req, res) => {
  res.json({
    name: 'SmartCart AI REST API',
    version: '1.0.0',
    status: 'running',
    docs: 'See /api/health to verify connectivity.',
    endpoints: [
      'GET  /api/health',
      'GET  /api/stats',
      'GET  /api/products',
      'POST /api/products',
      'GET  /api/products/:id',
      'GET  /api/products/:id/history?days=90',
      'GET  /api/products/:id/analysis',
      'GET  /api/products/:id/recommendation?targetPrice=&urgency=&monthlyBudget=',
      'POST /api/products/:id/observations',
      'GET  /api/watchlist',
      'POST /api/watchlist',
      'PATCH /api/watchlist/:id',
      'DELETE /api/watchlist/:id',
      'GET  /api/watchlist/alerts',
      'POST /api/compare',
      'GET  /api/deals/live',
      'GET  /api/deals/stream',
      'GET  /api/deals/ticker',
    ]
  });
});

// ── Error Handling ─────────────────────────────────────────────────────────
app.use(notFoundHandler);
app.use(errorHandler);

// ── Start Server ───────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`\n🛒 SmartCart AI API running at http://localhost:${PORT}`);
  console.log(`   Environment : ${NODE_ENV}`);
  console.log(`   CORS Origin : ${CORS_ORIGIN}`);
  console.log(`   API Docs    : http://localhost:${PORT}/\n`);
});

export default app;
