/**
 * SmartCart AI - Flipkart Store Adapter
 */

import { BaseStoreAdapter } from './base-adapter.js';

export class FlipkartAdapter extends BaseStoreAdapter {
  constructor() {
    super('Flipkart', 'flipkart.com');
  }

  extractPid(url) {
    try {
      const parsed = new URL(url);
      const pidParam = parsed.searchParams.get('pid');
      if (pidParam) return pidParam;

      const match = url.match(/\/p\/(itm[a-z0-9]+)/i);
      return match ? match[1] : null;
    } catch (e) {
      return null;
    }
  }

  extractProduct(doc, url) {
    const pid = this.extractPid(url) || 'FK_' + Math.abs(url.split('').reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0));

    // Title selectors (current and legacy classes)
    const title = this.safeQueryText(doc, [
      'span.VU-ZEz',
      'span.B_NuCI',
      'h1.yhB1nd',
      'h1'
    ]);

    // Current Price selectors
    const rawPrice = this.safeQueryText(doc, [
      'div.Nx9bqj.CxhGGd',
      'div.Nx9bqj',
      'div._30jeq3._16Jk6d',
      'div._30jeq3'
    ]);
    const currentPrice = this.cleanPrice(rawPrice);

    // List Price
    const rawListPrice = this.safeQueryText(doc, [
      'div.yRaY8j',
      'div._3I9_wc._2p6lqe',
      'div._3I9_wc'
    ]);
    const listPrice = this.cleanPrice(rawListPrice) || currentPrice;

    // Image
    const imageUrl = this.safeQueryAttr(doc, [
      'img._396cs4._2amPTt',
      'img.DByuf4',
      'img._396cs4',
      'img._2r_T1I'
    ], 'src');

    // Rating
    const rawRating = this.safeQueryText(doc, [
      'div.XQDdHH',
      'div._3LWZlK'
    ]);
    const rating = parseFloat(rawRating) || 4.1;

    return {
      id: `fk-${pid}`,
      pid,
      title: title || 'Flipkart Product',
      store: this.storeName,
      storeDomain: this.domain,
      url: url,
      currency: 'INR',
      currencySymbol: '₹',
      currentPrice,
      listPrice: listPrice > currentPrice ? listPrice : currentPrice,
      imageUrl,
      rating,
      dataSource: 'Live Page Observation',
      lastChecked: Date.now()
    };
  }
}
