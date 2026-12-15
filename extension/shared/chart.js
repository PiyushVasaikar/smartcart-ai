/**
 * SmartCart AI - SVG Price History Chart Renderer
 * Completely self-contained, zero-dependency, and 100% Chrome MV3 CSP compliant.
 */

export function renderPriceChart(containerElement, {
  priceHistory = [],
  targetPrice = null,
  currencySymbol = '₹',
  width = 380,
  height = 180
}) {
  if (!containerElement) return;

  const validPoints = (Array.isArray(priceHistory) ? priceHistory : [])
    .filter(pt => pt && typeof pt.price === 'number' && pt.price > 0 && pt.timestamp)
    .sort((a, b) => a.timestamp - b.timestamp);

  if (validPoints.length < 2) {
    containerElement.innerHTML = `
      <div class="chart-empty-state">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
          <circle cx="12" cy="12" r="10"/>
          <line x1="12" y1="8" x2="12" y2="12"/>
          <line x1="12" y1="16" x2="12.01" y2="16"/>
        </svg>
        <p>Insufficient price history points to plot chart.</p>
      </div>
    `;
    return;
  }

  const padding = { top: 24, right: 20, bottom: 32, left: 52 };
  const plotWidth = width - padding.left - padding.right;
  const plotHeight = height - padding.top - padding.bottom;

  const prices = validPoints.map(p => p.price);
  if (targetPrice && targetPrice > 0) {
    prices.push(targetPrice);
  }

  const minRaw = Math.min(...prices);
  const maxRaw = Math.max(...prices);
  const priceMargin = Math.max(100, (maxRaw - minRaw) * 0.15);
  const minPrice = Math.max(0, minRaw - priceMargin);
  const maxPrice = maxRaw + priceMargin;
  const priceRange = maxPrice - minPrice || 1;

  const minTime = validPoints[0].timestamp;
  const maxTime = validPoints[validPoints.length - 1].timestamp;
  const timeRange = maxTime - minTime || 1;

  // Scale functions
  const getX = (t) => padding.left + ((t - minTime) / timeRange) * plotWidth;
  const getY = (p) => padding.top + plotHeight - ((p - minPrice) / priceRange) * plotHeight;

  // Generate SVG path points
  const points = validPoints.map(pt => ({
    x: getX(pt.timestamp),
    y: getY(pt.price),
    price: pt.price,
    timestamp: pt.timestamp,
    store: pt.store
  }));

  const pathD = points.reduce((acc, pt, idx) => {
    return idx === 0 ? `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}` : `${acc} L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
  }, '');

  // Fill area path
  const areaD = `${pathD} L ${points[points.length - 1].x.toFixed(1)} ${(padding.top + plotHeight).toFixed(1)} L ${points[0].x.toFixed(1)} ${(padding.top + plotHeight).toFixed(1)} Z`;

  // Format currency helpers
  const fmt = (num) => `${currencySymbol}${Math.round(num).toLocaleString('en-IN')}`;
  const fmtDate = (ts) => {
    const d = new Date(ts);
    return `${d.getDate()} ${d.toLocaleString('en-US', { month: 'short' })}`;
  };

  // Horizontal Grid Lines (3 levels)
  const gridLevels = [
    { price: maxRaw, label: fmt(maxRaw) },
    { price: (maxRaw + minRaw) / 2, label: fmt((maxRaw + minRaw) / 2) },
    { price: minRaw, label: fmt(minRaw) }
  ];

  let gridSvg = '';
  gridLevels.forEach(lvl => {
    const yPos = getY(lvl.price);
    gridSvg += `
      <line x1="${padding.left}" y1="${yPos.toFixed(1)}" x2="${width - padding.right}" y2="${yPos.toFixed(1)}" stroke="#e2e8f0" stroke-width="1" stroke-dasharray="3,3" />
      <text x="${padding.left - 6}" y="${(yPos + 4).toFixed(1)}" fill="#64748b" font-size="9" text-anchor="end" font-family="-apple-system, sans-serif">${lvl.label}</text>
    `;
  });

  // Target price indicator line (if configured)
  let targetLineSvg = '';
  if (targetPrice && targetPrice > 0) {
    const targetY = getY(targetPrice);
    if (targetY >= padding.top && targetY <= padding.top + plotHeight) {
      targetLineSvg = `
        <line x1="${padding.left}" y1="${targetY.toFixed(1)}" x2="${width - padding.right}" y2="${targetY.toFixed(1)}" stroke="#f59e0b" stroke-width="1.5" stroke-dasharray="4,4" />
        <text x="${width - padding.right}" y="${(targetY - 5).toFixed(1)}" fill="#b45309" font-size="9" font-weight="600" text-anchor="end" font-family="-apple-system, sans-serif">Target: ${fmt(targetPrice)}</text>
      `;
    }
  }

  // Interactive data points
  let circlesSvg = '';
  points.forEach((pt, i) => {
    const isLowest = pt.price === minRaw;
    const isLatest = i === points.length - 1;
    const circleColor = isLowest ? '#10b981' : isLatest ? '#6366f1' : '#818cf8';
    const r = isLowest || isLatest ? 4.5 : 3;

    circlesSvg += `
      <g class="chart-point" data-price="${pt.price}" data-date="${fmtDate(pt.timestamp)}">
        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${r}" fill="#ffffff" stroke="${circleColor}" stroke-width="2.5" />
      </g>
    `;
  });

  // X Axis Date labels (start and end)
  const startDateLabel = fmtDate(minTime);
  const endDateLabel = fmtDate(maxTime);

  const svgContent = `
    <svg viewBox="0 0 ${width} ${height}" class="smartcart-svg-chart" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#6366f1" stop-opacity="0.32"/>
          <stop offset="100%" stop-color="#6366f1" stop-opacity="0.02"/>
        </linearGradient>
      </defs>

      <!-- Grid lines & labels -->
      ${gridSvg}

      <!-- Target price dashed line -->
      ${targetLineSvg}

      <!-- Gradient area under curve -->
      <path d="${areaD}" fill="url(#chartGradient)" />

      <!-- Main Price Line -->
      <path d="${pathD}" fill="none" stroke="#4f46e5" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />

      <!-- Interactive Circles -->
      ${circlesSvg}

      <!-- Bottom X Axis Line -->
      <line x1="${padding.left}" y1="${height - padding.bottom}" x2="${width - padding.right}" y2="${height - padding.bottom}" stroke="#cbd5e1" stroke-width="1" />

      <!-- Date Labels -->
      <text x="${padding.left}" y="${height - 12}" fill="#64748b" font-size="10" font-family="-apple-system, sans-serif">${startDateLabel}</text>
      <text x="${width - padding.right}" y="${height - 12}" fill="#64748b" font-size="10" text-anchor="end" font-family="-apple-system, sans-serif">${endDateLabel}</text>
    </svg>
    <div class="chart-tooltip" style="display:none; position:absolute; pointer-events:none;"></div>
  `;

  containerElement.innerHTML = svgContent;

  // Setup simple tooltip interactions
  const chartWrapper = containerElement;
  const tooltip = chartWrapper.querySelector('.chart-tooltip');
  const pointElements = chartWrapper.querySelectorAll('.chart-point');

  pointElements.forEach(ptElem => {
    ptElem.addEventListener('mouseenter', (e) => {
      const price = ptElem.getAttribute('data-price');
      const date = ptElem.getAttribute('data-date');
      if (tooltip) {
        tooltip.innerHTML = `<strong>${fmt(Number(price))}</strong><br/><span>${date}</span>`;
        tooltip.style.display = 'block';
        const rect = ptElem.getBoundingClientRect();
        const containerRect = containerElement.getBoundingClientRect();
        tooltip.style.left = `${rect.left - containerRect.left - 24}px`;
        tooltip.style.top = `${rect.top - containerRect.top - 38}px`;
      }
    });

    ptElem.addEventListener('mouseleave', () => {
      if (tooltip) tooltip.style.display = 'none';
    });
  });
}
