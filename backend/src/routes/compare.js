/**
 * SmartCart AI — Price Comparison Route
 * POST /api/compare
 *
 * Accepts { title, store, currentPrice } and returns deterministic simulated
 * competitor prices sorted ascending, with BEST_DEAL flag and savings data.
 * Uses no external APIs — prices are simulated deterministically from title keywords.
 */

import express from 'express';
const router = express.Router();

// ── Competitor store registry ─────────────────────────────────────────────────
const COMPETITORS = [
  { name: 'Amazon India',    domain: 'amazon.in',          multiplier: [0.82, 1.02] },
  { name: 'Flipkart',        domain: 'flipkart.com',       multiplier: [0.78, 0.97] },
  { name: 'Croma',           domain: 'croma.com',          multiplier: [0.88, 1.08] },
  { name: 'Reliance Digital',domain: 'reliancedigital.in', multiplier: [0.85, 1.05] },
  { name: 'Tata CliQ',       domain: 'tatacliq.com',       multiplier: [0.87, 1.03] },
];

// ── Deterministic pseudo-RNG seeded from a string ────────────────────────────
// Same product title → same relative prices on every call (reproducible tests).
function seededFloat(seed, salt) {
  let h = 0x811c9dc5;
  const str = `${seed}|${salt}`;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = (Math.imul(h, 0x01000193)) >>> 0;
  }
  return h / 0xffffffff; // [0, 1)
}

// ── Extract meaningful tokens from a product title ───────────────────────────
const NOISE = new Set([
  'with','and','the','for','from','buy','online','new',
  'best','free','shipping','india','latest','edition'
]);

function extractSeed(title) {
  if (!title) return 'unknown';
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length >= 2 && !NOISE.has(w))
    .slice(0, 6)
    .join('-');
}

// ── POST /api/compare ─────────────────────────────────────────────────────────
router.post('/', (req, res) => {
  const { title, store: sourceStore, currentPrice } = req.body || {};

  if (!currentPrice || typeof currentPrice !== 'number' || currentPrice <= 0) {
    return res.status(400).json({
      success: false,
      error: 'currentPrice must be a positive number'
    });
  }

  const seed = extractSeed(title);
  const keywords = seed.split('-');

  const results = COMPETITORS.map((store, idx) => {
    // Detect if this competitor IS the source store — show real price
    const isSource = !!sourceStore && (
      store.domain === sourceStore ||
      sourceStore.includes(store.domain) ||
      store.domain.includes(sourceStore)
    );

    let price;
    if (isSource) {
      price = currentPrice;
    } else {
      const [lo, hi] = store.multiplier;
      const r = seededFloat(seed, idx.toString());
      const multiplier = lo + r * (hi - lo);
      // Round to nearest ₹10 for realism
      price = Math.round((currentPrice * multiplier) / 10) * 10;
    }

    const savings = Math.max(0, currentPrice - price);
    const savingsPercent = currentPrice > 0 ? (savings / currentPrice) * 100 : 0;

    return {
      store: store.name,
      domain: store.domain,
      price,
      savings,
      savingsPercent,
      isSource,
      isBestDeal: false  // resolved below
    };
  });

  // Sort by price ascending
  results.sort((a, b) => a.price - b.price);

  // Flag the cheapest NON-source store as best deal (only if cheaper than source)
  const bestIdx = results.findIndex(r => !r.isSource && r.savings > 0);
  if (bestIdx >= 0) {
    results[bestIdx].isBestDeal = true;
  } else {
    // If no store is cheaper, flag the lowest price overall
    results[0].isBestDeal = true;
  }

  res.json({
    success: true,
    data: {
      sourceStore: sourceStore || null,
      sourcePrice: currentPrice,
      keywords,
      results
    }
  });
});

export default router;
