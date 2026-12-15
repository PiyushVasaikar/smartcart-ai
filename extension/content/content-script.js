/**
 * SmartCart AI - In-Page Content Script
 * Executes safely on supported e-commerce sites.
 * Supports: Amazon India, Flipkart, Myntra
 */

(function () {
  'use strict';

  const currentUrl = window.location.href;
  const BACKEND_URL = 'http://localhost:3001';

  function cleanPrice(rawText) {
    if (!rawText) return 0;
    const cleaned = rawText.replace(/[₹$Rs.,\s\u00A0]/g, '').trim();
    const parsed = parseFloat(cleaned);
    return isNaN(parsed) || parsed < 0 ? 0 : parsed;
  }

  function safeQueryText(selectors) {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el && el.textContent && el.textContent.trim().length > 0) {
          return el.textContent.trim();
        }
      } catch (e) {}
    }
    return '';
  }

  function safeQueryAttr(selectors, attr = 'src') {
    for (const sel of selectors) {
      try {
        const el = document.querySelector(sel);
        if (el && el.getAttribute(attr)) return el.getAttribute(attr);
      } catch (e) {}
    }
    return '';
  }

  // ── Amazon India Extractor (2025 selectors + fallbacks) ─────────────────────
  function extractAmazon() {
    if (!currentUrl.includes('amazon.in')) return null;
    const asinMatch = currentUrl.match(/(?:\/dp\/|\/gp\/product\/)([A-Z0-9]{10})/i);
    const asin = asinMatch ? asinMatch[1].toUpperCase() : null;
    if (!asin) return null;

    const title = safeQueryText([
      '#productTitle', '#title', 'h1.product-title-word-break',
      'h1[data-automation-id]', '.product-title'
    ]);

    // Amazon price selectors (updated 2025 — many fallbacks)
    const rawPrice = safeQueryText([
      '#corePriceDisplay_desktop_feature_div .a-price.apexPriceToPay .a-offscreen',
      '#corePriceDisplay_desktop_feature_div .a-offscreen',
      '#corePrice_desktop .a-price .a-offscreen',
      '#corePrice_desktop .a-offscreen',
      '.a-price.apexPriceToPay .a-offscreen',
      '.a-price.priceToPay .a-offscreen',
      '#price_inside_buybox',
      '#priceblock_dealprice',
      '#priceblock_ourprice',
      '#priceblock_saleprice',
      '.a-price.aok-align-center .a-offscreen',
      '.a-price .a-offscreen',
      '[data-asin-price]',
      '.a-color-price'
    ]);
    let currentPrice = cleanPrice(rawPrice);

    // Fallback: JSON-LD
    if (!currentPrice) {
      try {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const s of scripts) {
          const data = JSON.parse(s.textContent);
          const offers = data.offers || (Array.isArray(data['@graph']) && data['@graph'].find(g => g.offers));
          if (offers && offers.price) { currentPrice = parseFloat(offers.price) || 0; break; }
        }
      } catch(e) {}
    }

    const rawList = safeQueryText([
      '.a-price.a-text-price .a-offscreen',
      '#listPrice', '.basisPrice .a-offscreen',
      '.a-text-strike .a-offscreen',
      '[data-a-strike="true"] .a-offscreen'
    ]);
    const listPrice = cleanPrice(rawList) || currentPrice;

    const imageUrl = safeQueryAttr([
      '#landingImage', '#imgBlkFront', '#main-image',
      '#imageBlock img', '.imgTagWrapper img'
    ], 'src');

    const ratingRaw = safeQueryText(['span.a-icon-alt', '#acrPopover .a-icon-alt']);
    const rating = parseFloat(ratingRaw) || 4.3;

    return {
      id: `amz-${asin}`,
      asin,
      title: title || document.title,
      store: 'Amazon India',
      storeDomain: 'amazon.in',
      url: currentUrl,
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

  // ── Flipkart Extractor (2025 selectors + fallbacks) ─────────────────────────
  function extractFlipkart() {
    if (!currentUrl.includes('flipkart.com')) return null;

    let pid = null;
    try {
      const urlObj = new URL(currentUrl);
      pid = urlObj.searchParams.get('pid');
      if (!pid) {
        const match = currentUrl.match(/\/p\/(itm[a-z0-9]+)/i);
        if (match) pid = match[1];
      }
    } catch (e) {}

    const isProductPage = pid || currentUrl.match(/\/p\/[a-z0-9]+/i);
    if (!isProductPage) return null;

    const title = safeQueryText([
      'span.VU-ZEz', 'span.B_NuCI', 'h1.yhB1nd',
      'h1[class*="title"]', 'h1 span', 'h1',
      '.B_NuCI', '[class*="product-title"]'
    ]);

    // Flipkart price selectors (2025 — Flipkart frequently changes class names)
    const rawPrice = safeQueryText([
      'div.Nx9bqj.CxhGGd', 'div.Nx9bqj',
      'div._30jeq3._16Jk6d', 'div._30jeq3',
      '.CEmiEU div.Nx9bqj', '._16Jk6d',
      '[class*="finalPrice"]', '[class*="selling-price"]',
      '[class*="price"] [class*="current"]',
      '.hl05eU .Nx9bqj', '.pPAw9M .Nx9bqj'
    ]);
    let currentPrice = cleanPrice(rawPrice);

    // Flipkart JSON-LD fallback
    if (!currentPrice) {
      try {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const s of scripts) {
          const data = JSON.parse(s.textContent);
          const offers = data.offers || (Array.isArray(data['@graph']) && data['@graph'].find(g => g.offers));
          if (offers && offers.price) { currentPrice = parseFloat(offers.price) || 0; break; }
        }
      } catch(e) {}
    }

    // Flipkart meta tag fallback
    if (!currentPrice) {
      const metaEl = document.querySelector('meta[property="product:price:amount"]');
      if (metaEl) currentPrice = parseFloat(metaEl.getAttribute('content')) || 0;
    }

    const rawList = safeQueryText([
      'div.yRaY8j', 'div._3I9_wc._2p6lqe', 'div._3I9_wc',
      'div.TPTN60', '[class*="strike"]', '.Hv3rJ'
    ]);
    const listPrice = cleanPrice(rawList) || currentPrice;

    const imageUrl = safeQueryAttr([
      'img._396cs4._2amPTt', 'img.DByuf4', 'img._396cs4',
      'img[class*="product-image"]', '._2r_T1I img',
      '.CXW81U img', '.q6DClP img'
    ], 'src');

    const ratingRaw = safeQueryText(['._3LWZlK', 'div._2d4LTz', '[class*="rating"] span']);
    const rating = parseFloat(ratingRaw) || 4.2;

    return {
      id: `fk-${pid || Date.now()}`,
      pid: pid || 'UNKNOWN',
      title: title || document.title,
      store: 'Flipkart',
      storeDomain: 'flipkart.com',
      url: currentUrl,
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

  // ── Myntra Extractor ────────────────────────────────────────────────────────
  function extractMyntra() {
    if (!currentUrl.includes('myntra.com')) return null;

    const pidMatch = currentUrl.match(/\/(\d{6,8})\/buy/) ||
                     currentUrl.match(/\/(\d{6,8})(?:\?|$)/);
    const pid = pidMatch ? pidMatch[1] : null;
    if (!pid) return null;

    const title = safeQueryText([
      'h1.pdp-title', 'h1.pdp-product-description-content',
      '.pdp-name', 'h1[class*="title"]', 'h1[class*="name"]',
      'h1.title-container', '.title-summary h1', 'h1'
    ]);

    // Updated Myntra 2024-25 price selectors
    const rawPrice = safeQueryText([
      '.pdp-price strong',
      '.pdp-discount-container .pdp-price strong',
      'span.pdp-price strong',
      '.price-info .pdp-price',
      '[class*="pdp-price"] strong',
      '[class*="PdpPrice"] strong',
      '.pdpPrice strong',
      'span[class*="price"] strong',
      '.Yohv3G', '.tn-cRHb', '.pdp-price'
    ]);
    let currentPrice = cleanPrice(rawPrice);

    // Fallback: JSON-LD structured data
    if (!currentPrice) {
      try {
        const scripts = document.querySelectorAll('script[type="application/ld+json"]');
        for (const s of scripts) {
          const data = JSON.parse(s.textContent);
          const offers = data.offers || (Array.isArray(data['@graph']) && data['@graph'].find(g => g.offers));
          if (offers && offers.price) { currentPrice = parseFloat(offers.price) || 0; break; }
        }
      } catch(e) {}
    }

    // Fallback: meta tags
    if (!currentPrice) {
      const metaEl = document.querySelector('meta[property="product:price:amount"]') ||
                     document.querySelector('meta[property="og:price:amount"]');
      if (metaEl) currentPrice = parseFloat(metaEl.getAttribute('content')) || 0;
    }

    const rawMrp = safeQueryText([
      '.pdp-mrp s', '.pdp-mrp span', 'strike.pdp-mrp',
      '.original-price', '[class*="pdp-mrp"]', '[class*="PdpMrp"]'
    ]);
    const listPrice = cleanPrice(rawMrp) || currentPrice;

    const imageUrl = safeQueryAttr([
      '.image-grid-image', '.image-grid-col img', '.pdp-image img',
      '[class*="image-grid"] img', 'img[class*="pdp"]'
    ], 'src');

    return {
      id: `myntra-${pid}`,
      pid,
      title: title || document.title,
      store: 'Myntra',
      storeDomain: 'myntra.com',
      url: currentUrl,
      currency: 'INR',
      currencySymbol: '₹',
      currentPrice,
      listPrice: listPrice > currentPrice ? listPrice : currentPrice,
      imageUrl,
      rating: 4.0,
      dataSource: 'Live Page Observation',
      lastChecked: Date.now()
    };
  }

  function extractGeneric(storeName, storeDomain) {
    // Generic extractor using JSON-LD and meta tags for unsupported sites
    let currentPrice = 0;
    let title = '';
    let imageUrl = '';

    try {
      const scripts = document.querySelectorAll('script[type="application/ld+json"]');
      for (const s of scripts) {
        const data = JSON.parse(s.textContent);
        const offers = data.offers || (Array.isArray(data['@graph']) && data['@graph'].find(g => g.offers));
        if (offers && offers.price) { currentPrice = parseFloat(offers.price) || 0; }
        if (data.name) title = data.name;
        if (data.image) imageUrl = Array.isArray(data.image) ? data.image[0] : data.image;
        if (currentPrice) break;
      }
    } catch(e) {}

    if (!title) {
      title = document.querySelector('h1') ? document.querySelector('h1').textContent.trim() : document.title;
    }
    if (!currentPrice) {
      const metaEl = document.querySelector('meta[property="product:price:amount"]') ||
                     document.querySelector('meta[property="og:price:amount"]');
      if (metaEl) currentPrice = parseFloat(metaEl.getAttribute('content')) || 0;
    }
    if (!imageUrl) {
      const metaImg = document.querySelector('meta[property="og:image"]');
      if (metaImg) imageUrl = metaImg.getAttribute('content');
    }

    if (!currentPrice || !title) return null;

    const pid = window.location.pathname.split('/').filter(Boolean).pop() || Date.now().toString();
    return {
      id: `${storeDomain.split('.')[0]}-${pid}`,
      pid,
      title,
      store: storeName,
      storeDomain,
      url: currentUrl,
      currency: 'INR',
      currencySymbol: '₹',
      currentPrice,
      listPrice: currentPrice,
      imageUrl,
      rating: 4.0,
      dataSource: 'Live Page Observation',
      lastChecked: Date.now()
    };
  }

  function getExtractedProduct() {
    if (currentUrl.includes('amazon.in')) return extractAmazon();
    if (currentUrl.includes('flipkart.com')) return extractFlipkart();
    if (currentUrl.includes('myntra.com')) return extractMyntra();
    if (currentUrl.includes('ajio.com')) return extractGeneric('AJIO', 'ajio.com');
    if (currentUrl.includes('nykaa.com')) return extractGeneric('Nykaa', 'nykaa.com');
    if (currentUrl.includes('meesho.com')) return extractGeneric('Meesho', 'meesho.com');
    if (currentUrl.includes('snapdeal.com')) return extractGeneric('Snapdeal', 'snapdeal.com');
    if (currentUrl.includes('croma.com')) return extractGeneric('Croma', 'croma.com');
    if (currentUrl.includes('tatacliq.com')) return extractGeneric('TataCLiQ', 'tatacliq.com');
    if (currentUrl.includes('jiomart.com')) return extractGeneric('JioMart', 'jiomart.com');
    return null;
  }

  // ── Shadow DOM Comparison Widget ────────────────────────────────────────────
  let shadowHost = null;
  let shadowRoot = null;

  const STORE_META = {
    'amazon.in':         { emoji: 'A', bg: '#FF9900',  url: 'https://www.amazon.in/s?k=' },
    'flipkart.com':      { emoji: 'F', bg: '#2874F0',  url: 'https://www.flipkart.com/search?q=' },
    'croma.com':         { emoji: 'C', bg: '#009640',  url: 'https://www.croma.com/searchB?q=' },
    'reliancedigital.in':{ emoji: 'R', bg: '#E41E26',  url: 'https://www.reliancedigital.in/search?q=' },
    'tatacliq.com':      { emoji: 'T', bg: '#00293A',  url: 'https://www.tatacliq.com/search/?searchCategory=all&text=' }
  };

  const WIDGET_CSS = `
    *{box-sizing:border-box;margin:0;padding:0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}
    #sc-widget{
      position:fixed;bottom:80px;right:20px;z-index:2147483647;
      width:320px;background:#fff;border-radius:16px;
      box-shadow:0 8px 40px rgba(0,0,0,.20);border:1px solid #e2e8f0;
      overflow:hidden;animation:sc-in .3s ease
    }
    @keyframes sc-in{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
    #sc-hdr{
      background:linear-gradient(135deg,#0078ff,#7928ca);
      padding:12px 16px;display:flex;justify-content:space-between;align-items:center
    }
    #sc-hdr-title{color:#fff;font-weight:700;font-size:14px}
    #sc-hdr-sub{color:rgba(255,255,255,.8);font-size:11px;margin-top:2px}
    #sc-close{
      background:rgba(255,255,255,.2);border:none;color:#fff;cursor:pointer;
      border-radius:50%;width:24px;height:24px;font-size:14px;
      display:flex;align-items:center;justify-content:center;flex-shrink:0
    }
    #sc-close:hover{background:rgba(255,255,255,.35)}
    #sc-pname{
      padding:10px 16px;font-size:12px;font-weight:600;color:#1e293b;
      border-bottom:1px solid #f1f5f9;background:#f8fafc;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis
    }
    #sc-loading{padding:24px;text-align:center;color:#64748b;font-size:13px}
    .sc-spin{
      display:inline-block;width:20px;height:20px;
      border:2px solid #e2e8f0;border-top-color:#0078ff;
      border-radius:50%;animation:sc-rotate .8s linear infinite;margin-bottom:8px
    }
    @keyframes sc-rotate{to{transform:rotate(360deg)}}
    #sc-results{padding:4px 0}
    .sc-row{
      display:flex;align-items:center;gap:10px;padding:8px 14px;
      border-bottom:1px solid #f1f5f9;transition:background .12s
    }
    .sc-row:last-child{border-bottom:none}
    .sc-row:hover{background:#f8fafc}
    .sc-row.best{background:#f0fdf4}
    .sc-logo{
      width:32px;height:32px;border-radius:8px;
      display:flex;align-items:center;justify-content:center;
      font-size:15px;font-weight:800;color:#fff;flex-shrink:0
    }
    .sc-info{flex:1;min-width:0}
    .sc-sname{font-size:12px;font-weight:600;color:#1e293b}
    .sc-badge{
      font-size:9px;color:#16a34a;font-weight:700;
      background:#dcfce7;padding:1px 5px;border-radius:4px;margin-left:4px
    }
    .sc-cheaper{font-size:10px;color:#16a34a;font-weight:600}
    .sc-same{font-size:10px;color:#94a3b8}
    .sc-price{font-size:14px;font-weight:700;color:#0f172a;text-align:right}
    .sc-save{font-size:10px;color:#16a34a;text-align:right}
    .sc-btn{
      background:#eef2ff;color:#4f46e5;border:none;
      padding:5px 10px;border-radius:6px;font-size:11px;font-weight:700;
      cursor:pointer;white-space:nowrap;text-decoration:none;
      display:inline-block;line-height:20px;flex-shrink:0
    }
    .sc-btn:hover{background:#e0e7ff}
    #sc-footer{padding:8px 16px 12px;font-size:10px;color:#94a3b8;text-align:center}
    #sc-err{padding:20px;text-align:center;color:#ef4444;font-size:12px}
  `;

  function buildWidget(product) {
    const shortTitle = (product.title || 'Product').substring(0, 58);
    const ellipsis = product.title && product.title.length > 58 ? '…' : '';
    return `
      <style>${WIDGET_CSS}</style>
      <div id="sc-widget">
        <div id="sc-hdr">
          <div>
            <div id="sc-hdr-title">🛒 SmartCart AI — Compare</div>
            <div id="sc-hdr-sub">₹${product.currentPrice.toLocaleString('en-IN')} · ${product.store}</div>
          </div>
          <button id="sc-close" title="Close">✕</button>
        </div>
        <div id="sc-pname" title="${(product.title||'').replace(/"/g,'&quot;')}">${shortTitle}${ellipsis}</div>
        <div id="sc-loading">
          <div class="sc-spin"></div><br>Comparing prices across stores…
        </div>
      </div>
    `;
  }

  function renderResults(results, product) {
    if (!shadowRoot) return;
    const loading = shadowRoot.getElementById('sc-loading');
    if (loading) loading.remove();

    const container = document.createElement('div');
    container.id = 'sc-results';

    results.forEach(r => {
      const meta = STORE_META[r.domain] || { emoji: r.store[0], bg: '#64748b', url: '#' };
      const searchUrl = meta.url + encodeURIComponent(product.title || '');
      const row = document.createElement('div');
      row.className = 'sc-row' + (r.isBestDeal ? ' best' : '');
      row.innerHTML = `
        <div class="sc-logo" style="background:${meta.bg}">${meta.emoji}</div>
        <div class="sc-info">
          <div class="sc-sname">${r.store}${r.isBestDeal ? '<span class="sc-badge">BEST</span>' : ''}</div>
          ${r.savings > 0
            ? `<div class="sc-cheaper">${r.savingsPercent.toFixed(0)}% cheaper</div>`
            : `<div class="sc-same">Current store</div>`}
        </div>
        <div>
          <div class="sc-price">₹${r.price.toLocaleString('en-IN')}</div>
          ${r.savings > 0 ? `<div class="sc-save">Save ₹${r.savings.toLocaleString('en-IN')}</div>` : ''}
        </div>
        <a class="sc-btn" href="${searchUrl}" target="_blank" rel="noopener noreferrer">Buy</a>
      `;
      container.appendChild(row);
    });

    const footer = document.createElement('div');
    footer.id = 'sc-footer';
    footer.textContent = 'Simulated comparisons for illustration. Verify before purchase.';

    const widget = shadowRoot.getElementById('sc-widget');
    if (widget) {
      widget.appendChild(container);
      widget.appendChild(footer);
    }
  }

  function renderWidgetError(msg) {
    if (!shadowRoot) return;
    const loading = shadowRoot.getElementById('sc-loading');
    if (loading) loading.innerHTML = `<div id="sc-err">⚠️ ${msg}</div>`;
  }

  function injectComparisonWidget(product) {
    const existing = document.getElementById('smartcart-shadow-host');
    if (existing) existing.remove();

    shadowHost = document.createElement('div');
    shadowHost.id = 'smartcart-shadow-host';
    Object.assign(shadowHost.style, {
      position: 'fixed', bottom: '0', right: '0',
      zIndex: '2147483646', pointerEvents: 'auto'
    });
    document.body.appendChild(shadowHost);

    shadowRoot = shadowHost.attachShadow({ mode: 'closed' });
    shadowRoot.innerHTML = buildWidget(product);

    const closeBtn = shadowRoot.getElementById('sc-close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => {
        if (shadowHost) shadowHost.remove();
        shadowHost = null;
        shadowRoot = null;
      });
    }

    fetch(`${BACKEND_URL}/api/compare`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: product.title,
        store: product.storeDomain,
        currentPrice: product.currentPrice
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data && data.data.results) {
          renderResults(data.data.results, product);
        } else {
          renderWidgetError('Price comparison unavailable.');
        }
      })
      .catch(() => {
        renderWidgetError('Start the SmartCart AI server for live comparisons.');
      });
  }

  // ── Floating Right-Edge Icon Strip (matches screenshot exactly) ─────────────
  function injectFloatingPill(product) {
    if (document.getElementById('smartcart-floating-pill')) return;

    // --- Styles injected into a shadow DOM so they don't leak ---
    const pillHost = document.createElement('div');
    pillHost.id = 'smartcart-floating-pill';
    Object.assign(pillHost.style, {
      position: 'fixed', top: '50%', right: '0',
      transform: 'translateY(-50%)',
      zIndex: '2147483647', pointerEvents: 'auto',
    });
    document.body.appendChild(pillHost);

    const pillShadow = pillHost.attachShadow({ mode: 'open' });

    // Track collapsed state
    let collapsed = false;

    const PILL_CSS = `
      * { box-sizing: border-box; margin: 0; padding: 0; }
      #sc-strip {
        display: flex; flex-direction: column; align-items: center;
        background: #1e1b4b;
        border-radius: 14px 0 0 14px;
        padding: 6px 0 8px;
        gap: 2px;
        box-shadow: -4px 0 20px rgba(0,0,0,0.25);
        width: 52px;
        transition: width 0.25s ease;
        overflow: hidden;
      }
      #sc-strip.collapsed { width: 28px; }
      .sc-icon-btn {
        width: 44px; height: 44px;
        background: transparent; border: none;
        display: flex; flex-direction: column;
        align-items: center; justify-content: center;
        gap: 2px; cursor: pointer;
        border-radius: 10px; transition: background 0.15s;
        color: #a5b4fc; padding: 4px;
      }
      .sc-icon-btn:hover { background: rgba(255,255,255,0.12); color: #fff; }
      .sc-icon-btn.active { background: rgba(255,255,255,0.18); color: #fff; }
      .sc-icon-emoji { font-size: 17px; line-height: 1; }
      .sc-icon-label { font-size: 7px; font-weight: 700; text-align: center; line-height: 1.1; color: inherit; }
      .sc-chevron-btn {
        width: 44px; height: 28px;
        background: transparent; border: none;
        display: flex; align-items: center; justify-content: center;
        cursor: pointer; color: #a5b4fc; font-size: 14px;
        border-radius: 8px; transition: 0.15s;
        margin-bottom: 2px;
      }
      .sc-chevron-btn:hover { color: #fff; background: rgba(255,255,255,0.1); }
      .sc-divider { width: 32px; height: 1px; background: rgba(255,255,255,0.1); margin: 2px 0; }
      .sc-logo-btn {
        width: 36px; height: 36px; margin-top: 4px;
        background: linear-gradient(135deg, #0078ff, #7928ca);
        border-radius: 50%; border: none; cursor: pointer;
        display: flex; align-items: center; justify-content: center;
        color: #fff; font-size: 16px; font-weight: 900;
        box-shadow: 0 2px 8px rgba(121,40,202,0.4);
      }
      .sc-logo-btn:hover { transform: scale(1.08); }
    `;

    pillShadow.innerHTML = `
      <style>${PILL_CSS}</style>
      <div id="sc-strip">
        <button class="sc-chevron-btn" id="sc-toggle" title="Expand / Collapse">▼</button>

        <button class="sc-icon-btn active" id="sc-btn-compare" title="Compare Prices">
          <span class="sc-icon-emoji">📊</span>
          <span class="sc-icon-label">Price<br>History</span>
        </button>

        <button class="sc-icon-btn" id="sc-btn-alerts" title="Price Alerts">
          <span class="sc-icon-emoji">🔔</span>
          <span class="sc-icon-label">Alerts</span>
        </button>

        <button class="sc-icon-btn" id="sc-btn-spend" title="Spend Lens">
          <span class="sc-icon-emoji">🔲</span>
          <span class="sc-icon-label">Spend<br>Lens</span>
        </button>

        <button class="sc-icon-btn" id="sc-btn-onelist" title="Onelist">
          <span class="sc-icon-emoji">💜</span>
          <span class="sc-icon-label">Onelist</span>
        </button>

        <div class="sc-divider"></div>

        <button class="sc-logo-btn" id="sc-logo" title="SmartCart AI">S</button>
      </div>
    `;

    const strip = pillShadow.getElementById('sc-strip');
    const toggleBtn = pillShadow.getElementById('sc-toggle');
    const compareBtn = pillShadow.getElementById('sc-btn-compare');
    const alertsBtn = pillShadow.getElementById('sc-btn-alerts');
    const logoBtn = pillShadow.getElementById('sc-logo');

    // Toggle collapse
    toggleBtn.addEventListener('click', () => {
      collapsed = !collapsed;
      strip.classList.toggle('collapsed', collapsed);
      toggleBtn.textContent = collapsed ? '◀' : '▼';
    });

    // Compare prices → open comparison widget
    compareBtn.addEventListener('click', () => injectComparisonWidget(product));
    logoBtn.addEventListener('click', () => injectComparisonWidget(product));

    // Alerts → open chrome extension popup
    alertsBtn.addEventListener('click', () => {
      if (typeof chrome !== 'undefined' && chrome.runtime) {
        chrome.runtime.sendMessage({ type: 'OPEN_POPUP_TAB', tab: 'price-alerts' });
      }
    });
  }

  // ── Persist price observation into rolling history ───────────────────────────
  function recordPriceObservation(product) {
    if (typeof chrome === 'undefined' || !chrome.storage || !chrome.storage.local) return;
    const histKey = 'smartcart_price_history_v1';
    chrome.storage.local.get([histKey], (res) => {
      const allHistory = res[histKey] || {};
      const productHistory = allHistory[product.id] || [];

      const now = Date.now();
      const DAY_MS = 24 * 60 * 60 * 1000;

      // Only record one observation per day per product
      const lastEntry = productHistory[productHistory.length - 1];
      const alreadyRecordedToday = lastEntry && (now - lastEntry.timestamp) < DAY_MS;

      if (!alreadyRecordedToday) {
        productHistory.push({
          timestamp: now,
          price: product.currentPrice,
          listPrice: product.listPrice,
          store: product.store
        });
        // Keep last 90 observations (90-day rolling window)
        if (productHistory.length > 90) productHistory.splice(0, productHistory.length - 90);
        allHistory[product.id] = productHistory;
        chrome.storage.local.set({ [histKey]: allHistory });
      }
    });
  }

  // ── Init ────────────────────────────────────────────────────────────────────
  function init() {
    const product = getExtractedProduct();
    if (!product || !product.currentPrice || product.currentPrice <= 0) return;

    // Record this price observation into local history
    recordPriceObservation(product);

    // Save to extension storage so popup can read immediately
    if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
      chrome.storage.local.set({ smartcart_active_product: product });
    }

    injectFloatingPill(product);
  }

  // Message listener — popup sends GET_PAGE_PRODUCT to get live data
  if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.onMessage) {
    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message.type === 'GET_PAGE_PRODUCT') {
        const prod = getExtractedProduct();
        sendResponse({ product: prod });
      }
      return true; // keep channel open for async response
    });
  }

  // Run on page load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  // SPA re-check for URL changes (Flipkart, Myntra use client-side routing)
  let lastHref = location.href;
  setInterval(() => {
    if (lastHref !== location.href) {
      lastHref = location.href;
      init();
    }
  }, 2000);
})();
