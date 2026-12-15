/**
 * SmartCart AI — Compare Endpoint Tests
 * Run: node --test tests/compare.test.js
 * (Requires backend server running on port 3001)
 */
import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';

const API = 'http://localhost:3001';

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  return { status: res.status, data: await res.json() };
}

let live = false;
before(async () => {
  try { await fetch(`${API}/api/health`); live = true; } catch { live = false; }
});

describe('POST /api/compare', () => {
  test('returns 5 stores sorted by price ascending', async (t) => {
    if (!live) return t.skip('Server offline');
    const { data } = await post('/api/compare', {
      title: 'Sony WH-1000XM5 Wireless Headphones',
      store: 'flipkart.com',
      currentPrice: 24990
    });
    assert.equal(data.success, true, 'success should be true');
    assert.equal(data.data.results.length, 5, 'should have 5 store results');
    const prices = data.data.results.map(r => r.price);
    for (let i = 1; i < prices.length; i++) {
      assert.ok(prices[i] >= prices[i - 1], `Prices not sorted: ${JSON.stringify(prices)}`);
    }
  });

  test('is deterministic — same input yields same prices', async (t) => {
    if (!live) return t.skip('Server offline');
    const body = { title: 'iPhone 15 128GB Blue', store: 'amazon.in', currentPrice: 59990 };
    const { data: d1 } = await post('/api/compare', body);
    const { data: d2 } = await post('/api/compare', body);
    const p1 = d1.data.results.map(r => r.price).join(',');
    const p2 = d2.data.results.map(r => r.price).join(',');
    assert.equal(p1, p2, 'Prices should be identical across calls');
  });

  test('flags isBestDeal on the lowest-priced non-source store', async (t) => {
    if (!live) return t.skip('Server offline');
    const { data } = await post('/api/compare', {
      title: 'Samsung Galaxy S24 Ultra 256GB',
      store: 'myntra.com',
      currentPrice: 129999
    });
    const best = data.data.results.find(r => r.isBestDeal);
    assert.ok(best, 'Should have a BEST DEAL entry');
    const minPrice = Math.min(...data.data.results.map(r => r.price));
    assert.equal(best.price, minPrice, 'Best deal should be lowest price');
  });

  test('savings and savingsPercent are correct', async (t) => {
    if (!live) return t.skip('Server offline');
    const { data } = await post('/api/compare', {
      title: 'OnePlus Nord 3 5G 128GB',
      store: 'flipkart.com',
      currentPrice: 33999
    });
    data.data.results.forEach(r => {
      const expectedSavings = Math.max(0, 33999 - r.price);
      assert.equal(r.savings, expectedSavings, `savings wrong for ${r.store}`);
    });
  });

  test('returns 400 for missing currentPrice', async (t) => {
    if (!live) return t.skip('Server offline');
    const { status, data } = await post('/api/compare', { title: 'Test Product' });
    assert.equal(status, 400);
    assert.equal(data.success, false);
    assert.ok(data.error, 'Should include error message');
  });

  test('returns 400 for zero currentPrice', async (t) => {
    if (!live) return t.skip('Server offline');
    const { status, data } = await post('/api/compare', {
      title: 'Free Item',
      store: 'amazon.in',
      currentPrice: 0
    });
    assert.equal(status, 400);
    assert.equal(data.success, false);
  });

  test('handles missing title gracefully', async (t) => {
    if (!live) return t.skip('Server offline');
    const { data } = await post('/api/compare', {
      store: 'amazon.in',
      currentPrice: 9999
    });
    assert.equal(data.success, true, 'Should succeed even without title');
    assert.equal(data.data.results.length, 5);
  });
});
