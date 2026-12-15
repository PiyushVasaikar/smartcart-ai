/**
 * SmartCart AI - Amazon India Store Adapter
 */

import { BaseStoreAdapter } from './base-adapter.js';

export class AmazonInAdapter extends BaseStoreAdapter {
  constructor() {
    super('Amazon India', 'amazon.in');
  }

  extractAsin(url) {
    const match = url.match(/(?:\/dp\/|\/gp\/product\/)([A-Z0-9]{10})/i);
    return match ? match[1].toUpperCase() : null;
  }

  extractProduct(doc, url) {
    const asin = this.extractAsin(url) || 'AMZ_' + Math.abs(url.split('').reduce((a, b) => (a << 5) - a + b.charCodeAt(0), 0));
    
    // Title selectors
    const title = this.safeQueryText(doc, [
      '#productTitle',
      '#title',
      'h1.product-title-word-break'
    ]);

    // Current Price selectors
    const rawPrice = this.safeQueryText(doc, [
      '#corePriceDisplay_desktop_feature_div .a-price.apexPriceToPay .a-offscreen',
      '#corePrice_desktop .a-price .a-offscreen',
      '.a-price.aok-align-center .a-offscreen',
      '#priceblock_dealprice',
      '#priceblock_ourprice',
      '.a-price .a-offscreen'
    ]);
    const currentPrice = this.cleanPrice(rawPrice);

    // List Price (MRP)
    const rawListPrice = this.safeQueryText(doc, [
      '.a-price.a-text-price .a-offscreen',
      '#listPrice',
      '.basisPrice .a-offscreen'
    ]);
    const listPrice = this.cleanPrice(rawListPrice) || currentPrice;

    // Product Image
    const imageUrl = this.safeQueryAttr(doc, [
      '#landingImage',
      '#imgBlkFront',
      '#main-image'
    ], 'src');

    // Rating
    const rawRating = this.safeQueryText(doc, [
      '#acrPopover span.a-size-base',
      'span[data-hook="rating-out-of-text"]'
    ]);
    const ratingMatch = rawRating.match(/([\d.]+)/);
    const rating = ratingMatch ? parseFloat(ratingMatch[1]) : 4.2;

    // Category / Breadcrumb
    const category = this.safeQueryText(doc, [
      '#wayfinding-breadcrumbs_feature_div ul li:last-child a',
      '#nav-subnav .nav-a-content'
    ]) || 'General Merchandise';

    return {
      id: `amz-${asin}`,
      asin,
      title: title || 'Amazon Product',
      store: this.storeName,
      storeDomain: this.domain,
      url: url,
      currency: 'INR',
      currencySymbol: '₹',
      currentPrice,
      listPrice: listPrice > currentPrice ? listPrice : currentPrice,
      imageUrl,
      rating,
      category,
      dataSource: 'Live Page Observation',
      lastChecked: Date.now()
    };
  }
}
