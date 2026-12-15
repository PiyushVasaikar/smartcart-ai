import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzePriceHistory,
  getShoppingRecommendation,
  calculateTotalCost,
  evaluateImpulseRisk
} from '../extension/shared/engine.js';
import { VERDICTS, AUTHENTICITY_LABELS } from '../extension/shared/constants.js';

test('Price History Statistical Analysis', async (t) => {
  await t.test('handles empty or invalid history safely', () => {
    const resEmpty = analyzePriceHistory([], 1000);
    assert.equal(resEmpty.hasHistory, false);
    assert.equal(resEmpty.observationCount, 0);
    assert.equal(resEmpty.minPrice, 1000);
    assert.equal(resEmpty.maxPrice, 1000);

    const resNull = analyzePriceHistory(null, 0);
    assert.equal(resNull.hasHistory, false);
    assert.equal(resNull.minPrice, 0);

    const resNegative = analyzePriceHistory([{ timestamp: 100, price: -500 }], 500);
    assert.equal(resNegative.hasHistory, false, 'Should ignore negative price observations');
  });

  await t.test('calculates min, max, average, and percentage differences correctly', () => {
    const day = 24 * 60 * 60 * 1000;
    const baseTime = 1700000000000;
    const history = [
      { timestamp: baseTime, price: 10000 },
      { timestamp: baseTime + 10 * day, price: 12000 },
      { timestamp: baseTime + 20 * day, price: 8000 },
      { timestamp: baseTime + 30 * day, price: 10000 }
    ];

    const stats = analyzePriceHistory(history, 8000);
    assert.equal(stats.hasHistory, true);
    assert.equal(stats.observationCount, 4);
    assert.equal(stats.minPrice, 8000);
    assert.equal(stats.maxPrice, 12000);
    assert.equal(stats.avgPrice, 10000);
    assert.equal(stats.isLowestInWindow, true);
    assert.equal(stats.percentDiffFromAvg, -20); // (8000 - 10000) / 10000 = -20%
    assert.equal(stats.percentDropFromMax, 33.3); // (12000 - 8000) / 12000 = 33.3%
  });

  await t.test('all-time low criteria requires sufficient observation duration', () => {
    const day = 24 * 60 * 60 * 1000;
    const baseTime = 1700000000000;

    // Only 10 days history
    const shortHistory = [
      { timestamp: baseTime, price: 5000 },
      { timestamp: baseTime + 10 * day, price: 4000 }
    ];
    const statsShort = analyzePriceHistory(shortHistory, 4000);
    assert.equal(statsShort.isLowestInWindow, true);
    assert.equal(statsShort.isAllTimeLowClaimable, false, 'Should NOT claim all-time low on short observation window');

    // 60 days history
    const longHistory = [
      { timestamp: baseTime, price: 5000 },
      { timestamp: baseTime + 60 * day, price: 3500 }
    ];
    const statsLong = analyzePriceHistory(longHistory, 3500);
    assert.equal(statsLong.isAllTimeLowClaimable, true, 'Should claim all-time low when duration is >= 45 days');
  });
});

test('Shopping Decision Engine (Buy / Wait / Skip)', async (t) => {
  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const standardProduct = {
    id: 'test-p1',
    title: 'Test Smartphone',
    currentPrice: 20000,
    listPrice: 25000,
    priceHistory: [
      { timestamp: now - 40 * day, price: 22000 },
      { timestamp: now - 30 * day, price: 21000 },
      { timestamp: now - 20 * day, price: 20000 },
      { timestamp: now - 10 * day, price: 20000 },
      { timestamp: now, price: 20000 }
    ]
  };

  await t.test('recommends BUY when user target price is met', () => {
    const rec = getShoppingRecommendation({
      product: standardProduct,
      userPreferences: { monthlyBudget: 50000 },
      targetPrice: 20500, // Current price 20000 <= 20500
      urgency: 'moderate'
    });

    assert.equal(rec.verdict, VERDICTS.BUY);
    assert.ok(rec.reasons.some(r => r.includes('Target price of ₹20,500 has been met')));
  });

  await t.test('recommends WAIT when price is above target and can wait', () => {
    const rec = getShoppingRecommendation({
      product: standardProduct,
      userPreferences: { monthlyBudget: 50000 },
      targetPrice: 18000, // Target price 18000 < current 20000
      urgency: 'flexible'
    });

    assert.equal(rec.verdict, VERDICTS.WAIT);
  });

  await t.test('recommends SKIP when product exceeds user monthly budget', () => {
    const rec = getShoppingRecommendation({
      product: standardProduct,
      userPreferences: { monthlyBudget: 15000 }, // Budget 15k, price 20k
      targetPrice: null,
      urgency: 'immediate'
    });

    assert.equal(rec.verdict, VERDICTS.SKIP);
    assert.ok(rec.reasons.some(r => r.includes('exceeds your defined budget')));
  });
});

test('Total Cost & Savings Calculation', async (t) => {
  await t.test('computes total payable and discounts accurately', () => {
    const res = calculateTotalCost({
      currentPrice: 24990,
      charges: {
        couponDiscount: 1500,
        bankDiscount: 1250,
        shippingFee: 99
      }
    });

    // 24990 - 1500 - 1250 + 99 = 22339
    assert.equal(res.basePrice, 24990);
    assert.equal(res.couponDiscount, 1500);
    assert.equal(res.bankDiscount, 1250);
    assert.equal(res.shippingFee, 99);
    assert.equal(res.totalDiscount, 2750);
    assert.equal(res.finalPayable, 22339);
  });

  await t.test('never returns negative payable amount even with extreme discounts', () => {
    const res = calculateTotalCost({
      currentPrice: 500,
      charges: {
        couponDiscount: 1000,
        bankDiscount: 1000
      }
    });
    assert.equal(res.finalPayable, 0);
  });
});
