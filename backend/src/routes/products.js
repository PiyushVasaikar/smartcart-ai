/**
 * SmartCart AI Backend — Products Router
 * GET    /api/products            — paginated product list
 * POST   /api/products            — create/upsert product
 * GET    /api/products/:id        — get single product with full history
 * DELETE /api/products/:id        — delete product
 * POST   /api/products/:id/observations  — record a new price observation
 * GET    /api/products/:id/history       — get price history (query: ?days=90)
 * GET    /api/products/:id/analysis      — full intelligence analysis
 * GET    /api/products/:id/recommendation — Buy/Wait/Skip advice
 */

import { Router } from 'express';
import * as repo from '../repositories/productRepository.js';
import { analyzePriceHistory, evaluateDealAuthenticity, getRecommendation } from '../services/priceEngine.js';
import { validateProductId, validatePriceObservation, validateCreateProduct } from '../middleware/validate.js';
import { createError } from '../middleware/errorHandler.js';

const router = Router();

// Helper: send success response
const ok = (res, data, status = 200) => res.status(status).json({ success: true, ...data });

// GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit) || 20));
    const { store, category } = req.query;
    const result = await repo.getAllProducts({ page, limit, store, category });
    ok(res, result);
  } catch (err) { next(err); }
});

// POST /api/products
router.post('/', validateCreateProduct, async (req, res, next) => {
  try {
    const product = await repo.upsertProduct(req.body);
    ok(res, { product }, 201);
  } catch (err) { next(err); }
});

// GET /api/products/:id
router.get('/:id', validateProductId, async (req, res, next) => {
  try {
    const product = await repo.getProductById(req.params.id);
    const latestObs = product.priceHistory[product.priceHistory.length - 1];
    ok(res, { product: { ...product, currentPrice: latestObs?.price ?? null } });
  } catch (err) { next(err); }
});

// DELETE /api/products/:id
router.delete('/:id', validateProductId, async (req, res, next) => {
  try {
    const result = await repo.deleteProduct(req.params.id);
    ok(res, result);
  } catch (err) { next(err); }
});

// POST /api/products/:id/observations  — Record new price observation
router.post('/:id/observations', validateProductId, validatePriceObservation, async (req, res, next) => {
  try {
    const { price, listPrice, source = 'live' } = req.body;
    const observation = await repo.addPriceObservation({
      productId: req.params.id, price, listPrice, source
    });
    ok(res, { observation }, 201);
  } catch (err) { next(err); }
});

// GET /api/products/:id/history
router.get('/:id/history', validateProductId, async (req, res, next) => {
  try {
    const days = Math.min(365, Math.max(1, parseInt(req.query.days) || 90));
    const history = await repo.getPriceHistory({ productId: req.params.id, days });
    ok(res, { history, days });
  } catch (err) { next(err); }
});

// GET /api/products/:id/analysis  — Full price analysis
router.get('/:id/analysis', validateProductId, async (req, res, next) => {
  try {
    const product = await repo.getProductById(req.params.id);
    const observations = product.priceHistory;
    const latestObs = observations[observations.length - 1];
    const currentPrice = latestObs?.price ?? 0;

    const stats = analyzePriceHistory(observations, currentPrice);
    const auth = evaluateDealAuthenticity({
      currentPrice, listPrice: latestObs?.listPrice ?? 0, observations
    });

    ok(res, {
      productId: product.id,
      title: product.title,
      currentPrice,
      stats,
      authenticity: auth,
      lastChecked: latestObs?.checkedAt ?? null,
      dataSource: latestObs?.source ?? 'unknown'
    });
  } catch (err) { next(err); }
});

// GET /api/products/:id/recommendation
router.get('/:id/recommendation', validateProductId, async (req, res, next) => {
  try {
    const product = await repo.getProductById(req.params.id);
    const observations = product.priceHistory;
    const latestObs = observations[observations.length - 1];
    const currentPrice = latestObs?.price ?? 0;

    const { targetPrice, urgency, monthlyBudget } = req.query;

    const result = getRecommendation({
      currentPrice,
      observations,
      listPrice: latestObs?.listPrice ?? 0,
      targetPrice: targetPrice ? Number(targetPrice) : null,
      urgency: urgency || 'moderate',
      monthlyBudget: monthlyBudget ? Number(monthlyBudget) : 0
    });

    ok(res, {
      productId: product.id,
      title: product.title,
      currentPrice,
      ...result,
      lastChecked: latestObs?.checkedAt ?? null
    });
  } catch (err) { next(err); }
});

// GET /api/products/:id/comparison  — Compare two products
router.get('/:id/compare/:otherId', validateProductId, async (req, res, next) => {
  try {
    const [prodA, prodB] = await Promise.all([
      repo.getProductById(req.params.id),
      repo.getProductById(req.params.otherId)
    ]);

    const getLatest = (p) => p.priceHistory[p.priceHistory.length - 1]?.price ?? 0;
    const priceA = getLatest(prodA), priceB = getLatest(prodB);
    const statsA = analyzePriceHistory(prodA.priceHistory, priceA);
    const statsB = analyzePriceHistory(prodB.priceHistory, priceB);
    const authA = evaluateDealAuthenticity({ currentPrice: priceA, observations: prodA.priceHistory });
    const authB = evaluateDealAuthenticity({ currentPrice: priceB, observations: prodB.priceHistory });

    const sameCategory = prodA.category && prodB.category && prodA.category === prodB.category;

    ok(res, {
      warning: !sameCategory ? 'Products are in different categories — direct comparison may be misleading.' : null,
      productA: { id: prodA.id, title: prodA.title, store: prodA.store, imageUrl: prodA.imageUrl, url: prodA.url, currentPrice: priceA, stats: statsA, authenticity: authA },
      productB: { id: prodB.id, title: prodB.title, store: prodB.store, imageUrl: prodB.imageUrl, url: prodB.url, currentPrice: priceB, stats: statsB, authenticity: authB },
      betterValueId: authA.score >= authB.score ? prodA.id : prodB.id
    });
  } catch (err) { next(err); }
});

export default router;
