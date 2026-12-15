/**
 * SmartCart AI - Base Store Adapter Interface
 * All store-specific extractors inherit from this base class.
 */

export class BaseStoreAdapter {
  constructor(storeName, domain) {
    this.storeName = storeName;
    this.domain = domain;
  }

  canHandle(url) {
    try {
      const parsed = new URL(url);
      return parsed.hostname.includes(this.domain);
    } catch (e) {
      return false;
    }
  }

  cleanPrice(rawText) {
    if (!rawText) return 0;
    // Remove currency symbols, commas, non-breaking spaces, and whitespace
    const cleaned = rawText.replace(/[₹$,\s\u00A0]/g, '').trim();
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }

  safeQueryText(doc, selectors = []) {
    for (const sel of selectors) {
      const el = doc.querySelector(sel);
      if (el && el.textContent && el.textContent.trim().length > 0) {
        return el.textContent.trim();
      }
    }
    return '';
  }

  safeQueryAttr(doc, selectors = [], attr = 'src') {
    for (const sel of selectors) {
      const el = doc.querySelector(sel);
      if (el && el.getAttribute(attr)) {
        return el.getAttribute(attr);
      }
    }
    return '';
  }

  /**
   * Subclasses must implement extractProduct(doc, url)
   * Must return an object with: title, currentPrice, listPrice, currency, currencySymbol, imageUrl, id, url
   */
  extractProduct(doc, url) {
    throw new Error('extractProduct must be implemented by store adapter subclass.');
  }
}
