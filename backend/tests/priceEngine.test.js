/**
 * SmartCart AI Backend — Integration Tests
 * Tests the price engine service logic (no database or HTTP needed)
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePriceHistory,
  evaluateDealAuthenticity,
  getRecommendation,
  VERDICTS,
  AUTHENTICITY,
  CONFIDENCE
} from '../src/services/priceEngine.js';

const DAY_MS = 24 * 60 * 60 * 1000;
const now = Date.now();

// Helper: build observation array using daysAgo format (matching Prisma schema)
function obs(daysAgo, price, listPrice = null) {
  return { price, listPrice, checkedAt: new Date(now - daysAgo * DAY_MS).toISOString() };
}

// ─── analyzePriceHistory ───────────────────────────────────────────────────
test('Backend: analyzePriceHistory', async (t) => {
  await t.test('handles empty array safely', () => {
    const r = analyzePriceHistory([], 5000);
    assert.equal(r.hasHistory, false);
    assert.equal(r.minPrice, 5000);
    assert.equal(r.confidence, CONFIDENCE.LOW);
  });

  await t.test('handles null/undefined gracefully', () => {
    assert.doesNotThrow(() => analyzePriceHistory(null, 0));
    assert.doesNotThrow(() => analyzePriceHistory(undefined, 1000));
  });

  await t.test('calculates correct statistics from Prisma-shaped data', () => {
    const observations = [
      obs(30, 30000), obs(20, 28000), obs(10, 26000), obs(5, 25000), obs(0, 24000)
    ];
    const r = analyzePriceHistory(observations, 24000);
    assert.equal(r.hasHistory, true);
    assert.equal(r.observationCount, 5);
    assert.equal(r.minPrice, 24000);
    assert.equal(r.maxPrice, 30000);
    assert.equal(r.avgPrice, 26600);
    assert.equal(r.isLowestInWindow, true);
    // Diff from avg: (24000-26600)/26600 = -9.8%
    assert.equal(r.percentDiffFromAvg, -9.8);
  });

  await t.test('requires 45 days minimum to claim all-time low', () => {
    const shortObs = [obs(10, 5000), obs(0, 4000)];
    const longObs = [obs(50, 5000), obs(0, 4000)];
    assert.equal(analyzePriceHistory(shortObs, 4000).isAllTimeLowClaimable, false);
    assert.equal(analyzePriceHistory(longObs, 4000).isAllTimeLowClaimable, true);
  });
});

// ─── evaluateDealAuthenticity ──────────────────────────────────────────────
test('Backend: evaluateDealAuthenticity', async (t) => {
  await t.test('flags artificial pre-sale spike correctly', () => {
    const observations = [
      obs(60, 65000), obs(45, 64500), obs(30, 65000), obs(20, 65000),
      obs(7, 74990),  // spike
      obs(3, 72990), obs(0, 67990)
    ];
    const r = evaluateDealAuthenticity({ currentPrice: 67990, listPrice: 79900, observations });
    assert.equal(r.label, AUTHENTICITY.SUSPICIOUS_HIKE);
    assert.equal(r.priceSpikeDetected, true);
    assert.ok(r.score <= 40);
  });

  await t.test('identifies genuine deep discount', () => {
    const observations = [
      obs(60, 30000), obs(45, 29000), obs(30, 29500), obs(10, 28000), obs(0, 24000)
    ];
    const r = evaluateDealAuthenticity({ currentPrice: 24000, listPrice: 35000, observations });
    assert.equal(r.label, AUTHENTICITY.GENUINE_DEAL);
    assert.ok(r.score >= 80);
    assert.equal(r.priceSpikeDetected, false);
  });

  await t.test('flags overpriced when above historical average', () => {
    const observations = [
      obs(60, 20000), obs(40, 19000), obs(20, 20000), obs(0, 23000)
    ];
    const r = evaluateDealAuthenticity({ currentPrice: 23000, observations });
    assert.equal(r.label, AUTHENTICITY.OVERPRICED);
    assert.ok(r.score < 60);
  });
});

// ─── getRecommendation ─────────────────────────────────────────────────────
test('Backend: getRecommendation', async (t) => {
  const genuineHistory = [
    obs(60, 30000), obs(40, 29000), obs(20, 27000), obs(5, 25000), obs(0, 24000)
  ];

  await t.test('recommends BUY when target price is met', () => {
    const r = getRecommendation({
      currentPrice: 24000, observations: genuineHistory,
      targetPrice: 25000, urgency: 'moderate'
    });
    assert.equal(r.verdict, VERDICTS.BUY);
    assert.ok(r.score >= 80);
  });

  await t.test('recommends WAIT with unmet target and flexible urgency', () => {
    const r = getRecommendation({
      currentPrice: 24000, observations: genuineHistory,
      targetPrice: 20000, urgency: 'flexible'
    });
    assert.equal(r.verdict, VERDICTS.WAIT);
  });

  await t.test('recommends SKIP when price exceeds monthly budget with immediate urgency', () => {
    const r = getRecommendation({
      currentPrice: 24000, observations: genuineHistory,
      targetPrice: null, urgency: 'immediate', monthlyBudget: 10000
    });
    assert.equal(r.verdict, VERDICTS.SKIP);
  });

  await t.test('recommends BUY at historical low with no target', () => {
    const r = getRecommendation({
      currentPrice: 24000, observations: genuineHistory,
      targetPrice: null, urgency: 'moderate', monthlyBudget: 50000
    });
    assert.equal(r.verdict, VERDICTS.BUY);
  });
});
