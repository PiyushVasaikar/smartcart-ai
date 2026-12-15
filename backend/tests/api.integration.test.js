/**
 * SmartCart AI Backend — API Integration Tests
 * Tests the HTTP endpoints using Node.js native http module (no test framework deps needed).
 * Start the server first, or mock it. These tests verify route contract shapes.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';

const BASE = 'http://localhost:3001';

function get(path) {
  return new Promise((resolve, reject) => {
    http.get(`${BASE}${path}`, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch (e) {
          resolve({ status: res.statusCode, body: data });
        }
      });
    }).on('error', reject);
  });
}

// These tests require a running server. Skip gracefully if server is offline.
async function serverAvailable() {
  try {
    await get('/api/health');
    return true;
  } catch {
    return false;
  }
}

test('API Integration: Health endpoint', async (t) => {
  const online = await serverAvailable();
  if (!online) {
    t.skip('Server not running — skipping integration tests. Start backend with: node src/server.js');
    return;
  }

  await t.test('GET /api/health returns 200 with healthy status', async () => {
    const { status, body } = await get('/api/health');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'healthy');
    assert.ok(body.timestamp);
  });
});

test('API Integration: Products endpoint', async (t) => {
  const online = await serverAvailable();
  if (!online) {
    t.skip('Server not running — skipping integration tests.');
    return;
  }

  await t.test('GET /api/products returns paginated list', async () => {
    const { status, body } = await get('/api/products');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.products));
    assert.ok(typeof body.total === 'number');
    assert.ok(typeof body.page === 'number');
  });

  await t.test('GET /api/products/:id/analysis returns stats and authenticity', async () => {
    // Get first product
    const listRes = await get('/api/products');
    const firstId = listRes.body.products[0]?.id;
    if (!firstId) { t.skip('No products in DB'); return; }

    const { status, body } = await get(`/api/products/${firstId}/analysis`);
    assert.equal(status, 200);
    assert.ok(body.stats);
    assert.ok(body.authenticity);
    assert.ok(typeof body.authenticity.score === 'number');
    assert.ok(body.authenticity.label);
  });

  await t.test('GET /api/products/:id/recommendation returns verdict', async () => {
    const listRes = await get('/api/products');
    const firstId = listRes.body.products[0]?.id;
    if (!firstId) { t.skip('No products in DB'); return; }

    const { status, body } = await get(`/api/products/${firstId}/recommendation`);
    assert.equal(status, 200);
    assert.ok(['BUY', 'WAIT', 'SKIP'].includes(body.verdict));
    assert.ok(Array.isArray(body.reasons));
    assert.ok(typeof body.score === 'number');
  });

  await t.test('GET /api/products/invalid-id returns 404', async () => {
    const { status, body } = await get('/api/products/does-not-exist');
    assert.equal(status, 404);
    assert.equal(body.success, false);
  });
});

test('API Integration: Stats endpoint', async (t) => {
  const online = await serverAvailable();
  if (!online) {
    t.skip('Server not running — skipping integration tests.');
    return;
  }

  await t.test('GET /api/stats returns summary counts', async () => {
    const { status, body } = await get('/api/stats');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(typeof body.totalProducts === 'number');
    assert.ok(typeof body.totalObservations === 'number');
    assert.ok(typeof body.totalWatched === 'number');
    assert.ok(typeof body.unreadAlerts === 'number');
  });
});

test('API Integration: Watchlist endpoint', async (t) => {
  const online = await serverAvailable();
  if (!online) {
    t.skip('Server not running — skipping integration tests.');
    return;
  }

  await t.test('GET /api/watchlist returns array', async () => {
    const { status, body } = await get('/api/watchlist');
    assert.equal(status, 200);
    assert.equal(body.success, true);
    assert.ok(Array.isArray(body.watchlist));
    assert.ok(typeof body.count === 'number');
  });

  await t.test('GET /api/watchlist/alerts returns array', async () => {
    const { status, body } = await get('/api/watchlist/alerts');
    assert.equal(status, 200);
    assert.ok(Array.isArray(body.alerts));
  });
});
