/**
 * SmartCart AI Backend — Watchlist & Alerts Router
 * GET    /api/watchlist           — get all watchlisted products
 * POST   /api/watchlist           — add product to watchlist
 * PATCH  /api/watchlist/:id       — update target price
 * DELETE /api/watchlist/:id       — remove from watchlist
 * GET    /api/watchlist/alerts    — get alert history
 * PATCH  /api/watchlist/alerts/:id/read  — mark alert as read
 * POST   /api/watchlist/alerts/mark-all-read
 */

import { Router } from 'express';
import * as repo from '../repositories/watchlistRepository.js';
import { validateWatchlistItem } from '../middleware/validate.js';

const router = Router();
const ok = (res, data, status = 200) => res.status(status).json({ success: true, ...data });

// GET /api/watchlist
router.get('/', async (req, res, next) => {
  try {
    const watchlist = await repo.getWatchlist();
    const enriched = watchlist.map(item => {
      const currentPrice = item.product.priceHistory[0]?.price ?? null;
      const isTargetMet = item.targetPrice && currentPrice && currentPrice <= item.targetPrice;
      return { ...item, currentPrice, isTargetMet: !!isTargetMet };
    });
    ok(res, { watchlist: enriched, count: enriched.length });
  } catch (err) { next(err); }
});

// POST /api/watchlist
router.post('/', validateWatchlistItem, async (req, res, next) => {
  try {
    const { productId, targetPrice } = req.body;
    if (!productId) {
      return res.status(400).json({ success: false, error: 'productId is required.' });
    }
    const item = await repo.addToWatchlist({ productId, targetPrice });
    ok(res, { item }, 201);
  } catch (err) { next(err); }
});

// PATCH /api/watchlist/:id
router.patch('/:id', validateWatchlistItem, async (req, res, next) => {
  try {
    const item = await repo.updateTargetPrice({
      watchlistItemId: req.params.id,
      targetPrice: req.body.targetPrice
    });
    ok(res, { item });
  } catch (err) { next(err); }
});

// DELETE /api/watchlist/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const result = await repo.removeFromWatchlist(req.params.id);
    ok(res, result);
  } catch (err) { next(err); }
});

// GET /api/watchlist/alerts
router.get('/alerts', async (req, res, next) => {
  try {
    const unreadOnly = req.query.unreadOnly === 'true';
    const limit = Math.min(100, parseInt(req.query.limit) || 20);
    const alerts = await repo.getAlerts({ limit, unreadOnly });
    ok(res, { alerts, count: alerts.length });
  } catch (err) { next(err); }
});

// PATCH /api/watchlist/alerts/:id/read
router.patch('/alerts/:id/read', async (req, res, next) => {
  try {
    const alert = await repo.markAlertRead(req.params.id);
    ok(res, { alert });
  } catch (err) { next(err); }
});

// POST /api/watchlist/alerts/mark-all-read
router.post('/alerts/mark-all-read', async (req, res, next) => {
  try {
    const result = await repo.markAllAlertsRead();
    ok(res, { updated: result.count });
  } catch (err) { next(err); }
});

export default router;
