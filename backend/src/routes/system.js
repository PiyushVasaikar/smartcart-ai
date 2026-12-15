/**
 * SmartCart AI Backend — Health & Stats Router
 * GET  /api/health   — server health check
 * GET  /api/stats    — dashboard summary stats
 */

import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const router = Router();
const ok = (res, data) => res.json({ success: true, ...data });

// GET /api/health
router.get('/health', async (req, res, next) => {
  try {
    // Quick DB ping
    await prisma.$queryRaw`SELECT 1`;
    ok(res, {
      status: 'healthy',
      version: '1.0.0',
      service: 'SmartCart AI API',
      timestamp: new Date().toISOString(),
      database: 'connected'
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'unhealthy',
      error: err.message,
      timestamp: new Date().toISOString()
    });
  }
});

// GET /api/stats
router.get('/stats', async (req, res, next) => {
  try {
    const [
      totalProducts,
      totalObservations,
      totalWatched,
      unreadAlerts,
      recentObservations
    ] = await Promise.all([
      prisma.product.count(),
      prisma.priceObservation.count(),
      prisma.watchlistItem.count({ where: { isActive: true } }),
      prisma.alert.count({ where: { isRead: false } }),
      prisma.priceObservation.findMany({
        orderBy: { checkedAt: 'desc' },
        take: 5,
        include: { product: { select: { id: true, title: true, store: true, imageUrl: true, url: true } } }
      })
    ]);

    ok(res, {
      totalProducts,
      totalObservations,
      totalWatched,
      unreadAlerts,
      recentObservations
    });
  } catch (err) { next(err); }
});

export default router;
