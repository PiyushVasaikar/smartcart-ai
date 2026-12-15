import test from 'node:test';
import assert from 'node:assert/strict';
import { parseSpecsFromTitle, compareVariants } from '../extension/shared/variant-matcher.js';

test('Product Variant Matching Engine', async (t) => {
  await t.test('parses storage, RAM, and generation from title strings', () => {
    const title1 = 'Apple iPhone 15 (128 GB) - Black';
    const specs1 = parseSpecsFromTitle(title1);
    assert.equal(specs1.storage, '128 GB');

    const title2 = 'OnePlus Nord CE 3 Lite 5G (Chromatic Gray, 8GB RAM, 128GB Storage)';
    const specs2 = parseSpecsFromTitle(title2);
    assert.equal(specs2.storage, '128 GB');
    assert.equal(specs2.ram, '8 GB RAM');

    const title3 = 'Kindle Paperwhite 11th Gen 16 GB with 6.8" display';
    const specs3 = parseSpecsFromTitle(title3);
    assert.equal(specs3.storage, '16 GB');
    assert.equal(specs3.generation, '11th Gen');
  });

  await t.test('detects mismatched storage variants and issues warning', () => {
    const prodA = {
      title: 'Apple iPhone 15 (128 GB) - Black',
      specs: { storage: '128 GB' }
    };
    const prodB = {
      title: 'Apple iPhone 15 (256 GB) - Black',
      specs: { storage: '256 GB' }
    };

    const comparison = compareVariants(prodA, prodB);
    assert.equal(comparison.isMatch, false);
    assert.ok(comparison.warning.includes('Storage Mismatch'));
    assert.ok(comparison.differences.some(d => d.includes('128 GB vs 256 GB')));
  });

  await t.test('confirms exact match for identical variants', () => {
    const prodA = {
      title: 'Sony WH-1000XM5 Wireless Headphones (Black)',
      specs: { storage: null, color: 'Black' }
    };
    const prodB = {
      title: 'Sony WH-1000XM5 Noise Cancelling Headphones - Black',
      specs: { storage: null, color: 'Black' }
    };

    const comparison = compareVariants(prodA, prodB);
    assert.equal(comparison.isMatch, true);
    assert.equal(comparison.confidence, 95);
    assert.equal(comparison.warning, null);
  });
});
