import test from 'node:test';
import assert from 'node:assert/strict';
import { evaluateDealAuthenticity } from '../extension/shared/engine.js';
import { AUTHENTICITY_LABELS } from '../extension/shared/constants.js';

test('Smart Deal Authenticity Analyzer', async (t) => {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();

  await t.test('detects artificial pre-sale price hike followed by fake discount', () => {
    // Product that was ~65,000 for 45 days, spiked to 75,000 7 days ago, now "discounted" to 68,000
    const spikedHistory = [
      { timestamp: now - 60 * day, price: 65000 },
      { timestamp: now - 45 * day, price: 64999 },
      { timestamp: now - 30 * day, price: 65000 },
      { timestamp: now - 20 * day, price: 65000 },
      { timestamp: now - 7 * day,  price: 74990 }, // Pre-sale spike!
      { timestamp: now - 3 * day,  price: 72990 },
      { timestamp: now,            price: 68000 }  // Fake sale price
    ];

    const result = evaluateDealAuthenticity({
      currentPrice: 68000,
      listPrice: 79900,
      priceHistory: spikedHistory
    });

    assert.equal(result.label, AUTHENTICITY_LABELS.SUSPICIOUS_HIKE);
    assert.equal(result.priceSpikeDetected, true);
    assert.ok(result.score <= 40, `Score should be low for artificial spike, got ${result.score}`);
    assert.ok(result.explanation.includes('Price was raised'), 'Explanation should highlight pre-sale spike');
  });

  await t.test('identifies genuine discount at historical low', () => {
    // Product consistently ~30,000, now dropped to 24,990
    const genuineHistory = [
      { timestamp: now - 60 * day, price: 29990 },
      { timestamp: now - 45 * day, price: 29990 },
      { timestamp: now - 30 * day, price: 28990 },
      { timestamp: now - 15 * day, price: 27990 },
      { timestamp: now - 5 * day,  price: 25990 },
      { timestamp: now,            price: 24990 }
    ];

    const result = evaluateDealAuthenticity({
      currentPrice: 24990,
      listPrice: 34990,
      priceHistory: genuineHistory
    });

    assert.equal(result.label, AUTHENTICITY_LABELS.GENUINE_DEAL);
    assert.equal(result.priceSpikeDetected, false);
    assert.ok(result.score >= 80, `Score should be high for genuine deal, got ${result.score}`);
    assert.ok(result.actualDiscountPercent > 10, 'Actual discount should be calculated against true baseline');
  });

  await t.test('handles insufficient observations transparently', () => {
    const sparseHistory = [
      { timestamp: now, price: 15000 }
    ];

    const result = evaluateDealAuthenticity({
      currentPrice: 15000,
      listPrice: 18000,
      priceHistory: sparseHistory
    });

    assert.equal(result.label, AUTHENTICITY_LABELS.INSUFFICIENT_DATA);
    assert.equal(result.confidence, 'Preliminary Data');
  });
});
