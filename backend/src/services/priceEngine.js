/**
 * SmartCart AI Backend — Core Price Analysis Engine (port of extension logic)
 * Self-contained, no browser dependencies, testable with Node.js
 */

export const VERDICTS = { BUY: 'BUY', WAIT: 'WAIT', SKIP: 'SKIP' };
export const AUTHENTICITY = {
  GENUINE_DEAL: 'Genuine Deal',
  FAIR_PRICE: 'Fair Price',
  SUSPICIOUS_HIKE: 'Suspicious Pre-Sale Spike',
  OVERPRICED: 'Higher Than Normal',
  INSUFFICIENT_DATA: 'Insufficient History'
};
export const CONFIDENCE = {
  HIGH: 'High Confidence',
  MEDIUM: 'Moderate Confidence',
  LOW: 'Preliminary Data'
};

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Analyse timestamped price observations — returns statistical summary.
 * @param {Array<{price:number, checkedAt:Date|string}>} observations
 * @param {number} currentPrice
 */
export function analyzePriceHistory(observations = [], currentPrice = 0) {
  const safeCurrent = Math.max(0, Number(currentPrice) || 0);

  const valid = (Array.isArray(observations) ? observations : [])
    .map(o => ({
      price: Number(o.price),
      timestamp: new Date(o.checkedAt || o.timestamp).getTime()
    }))
    .filter(o => o.price > 0 && !isNaN(o.timestamp))
    .sort((a, b) => a.timestamp - b.timestamp);

  if (valid.length === 0) {
    return {
      hasHistory: false, observationCount: 0, timeSpanDays: 0,
      minPrice: safeCurrent, maxPrice: safeCurrent,
      avgPrice: safeCurrent, medianPrice: safeCurrent,
      percentDiffFromAvg: 0, percentDropFromMax: 0,
      isLowestInWindow: true, isAllTimeLowClaimable: false,
      confidence: CONFIDENCE.LOW, validPoints: []
    };
  }

  const prices = valid.map(p => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const avgPrice = Math.round(prices.reduce((s, p) => s + p, 0) / prices.length);
  const sorted = [...prices].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const medianPrice = sorted.length % 2 ? sorted[mid] : Math.round((sorted[mid - 1] + sorted[mid]) / 2);

  const timeSpanDays = Math.max(1, Math.round((valid[valid.length - 1].timestamp - valid[0].timestamp) / DAY_MS));
  const percentDiffFromAvg = avgPrice > 0 ? +((((safeCurrent - avgPrice) / avgPrice) * 100).toFixed(1)) : 0;
  const percentDropFromMax = maxPrice > 0 ? +((((maxPrice - safeCurrent) / maxPrice) * 100).toFixed(1)) : 0;
  const isLowestInWindow = safeCurrent > 0 && safeCurrent <= minPrice;
  const isAllTimeLowClaimable = isLowestInWindow && timeSpanDays >= 45;

  const confidence = valid.length >= 7 && timeSpanDays >= 30
    ? CONFIDENCE.HIGH
    : valid.length >= 3 && timeSpanDays >= 10
    ? CONFIDENCE.MEDIUM
    : CONFIDENCE.LOW;

  return {
    hasHistory: true, observationCount: valid.length, timeSpanDays,
    minPrice, maxPrice, avgPrice, medianPrice,
    percentDiffFromAvg, percentDropFromMax,
    isLowestInWindow, isAllTimeLowClaimable,
    confidence, validPoints: valid
  };
}

/**
 * Detect pre-sale price manipulation and evaluate deal authenticity.
 */
export function evaluateDealAuthenticity({ currentPrice = 0, listPrice = 0, observations = [] }) {
  const stats = analyzePriceHistory(observations, currentPrice);
  const safeCurrent = Number(currentPrice) || 0;
  const safeList = Number(listPrice) || safeCurrent;

  const advertisedDiscountPercent = safeList > safeCurrent && safeList > 0
    ? Math.round(((safeList - safeCurrent) / safeList) * 100) : 0;

  if (!stats.hasHistory || stats.observationCount < 3) {
    return {
      score: 50, label: AUTHENTICITY.INSUFFICIENT_DATA,
      confidence: CONFIDENCE.LOW,
      explanation: 'Insufficient price history to verify deal authenticity.',
      actualDiscountPercent: advertisedDiscountPercent, advertisedDiscountPercent,
      priceSpikeDetected: false, historicalBaseline: safeCurrent, factors: []
    };
  }

  const latestTs = stats.validPoints[stats.validPoints.length - 1].timestamp;
  const baselinePoints = stats.validPoints.filter(p => (latestTs - p.timestamp) > 14 * DAY_MS);
  const preSalePoints = stats.validPoints.filter(p => {
    const age = latestTs - p.timestamp;
    return age >= 2 * DAY_MS && age <= 14 * DAY_MS;
  });

  let preSaleSpike = false, spikeReason = '', baselinePrice = stats.avgPrice;

  if (baselinePoints.length >= 2 && preSalePoints.length >= 1) {
    const baseAvg = Math.round(baselinePoints.reduce((a, p) => a + p.price, 0) / baselinePoints.length);
    baselinePrice = baseAvg;
    const maxPreSale = Math.max(...preSalePoints.map(p => p.price));
    const spikePercent = ((maxPreSale - baseAvg) / baseAvg) * 100;
    if (spikePercent >= 8 && safeCurrent >= baseAvg * 0.96) {
      preSaleSpike = true;
      spikeReason = `Price was raised by ~${Math.round(spikePercent)}% just before this sale event. Historical baseline: ₹${baseAvg.toLocaleString('en-IN')}.`;
    }
  }

  const actualDiscountPercent = baselinePrice > 0
    ? +((((baselinePrice - safeCurrent) / baselinePrice) * 100).toFixed(1)) : 0;

  let score = 50, label = AUTHENTICITY.FAIR_PRICE, explanation = '';
  const factors = [];

  if (preSaleSpike) {
    score = 35; label = AUTHENTICITY.SUSPICIOUS_HIKE; explanation = spikeReason;
    factors.push('Pre-sale price increase observed');
    factors.push(`Advertised: ${advertisedDiscountPercent}%, True: ${actualDiscountPercent > 0 ? actualDiscountPercent + '%' : '0%'}`);
  } else if (safeCurrent <= stats.minPrice && stats.timeSpanDays >= 30) {
    score = 92; label = AUTHENTICITY.GENUINE_DEAL;
    explanation = `Current price is at the ${stats.timeSpanDays}-day historical low.`;
    factors.push(`At ${stats.timeSpanDays}-day low`, `${Math.abs(stats.percentDiffFromAvg)}% below average`);
  } else if (safeCurrent < stats.avgPrice * 0.94) {
    score = 80; label = AUTHENTICITY.GENUINE_DEAL;
    explanation = `${Math.abs(stats.percentDiffFromAvg)}% below the historical average.`;
    factors.push('Substantially below historical average');
  } else if (safeCurrent > stats.avgPrice * 1.06) {
    score = 42; label = AUTHENTICITY.OVERPRICED;
    explanation = `${stats.percentDiffFromAvg}% above the historical average.`;
    factors.push('Above normal price range');
  } else {
    score = 68; label = AUTHENTICITY.FAIR_PRICE;
    explanation = `Within normal price range (avg: ₹${stats.avgPrice.toLocaleString('en-IN')}).`;
    factors.push('Within ±6% of historical average');
  }

  return {
    score, label, confidence: stats.confidence, explanation,
    actualDiscountPercent, advertisedDiscountPercent,
    priceSpikeDetected: preSaleSpike, historicalBaseline: baselinePrice, factors
  };
}

/**
 * Produce an explainable Buy / Wait / Skip recommendation.
 */
export function getRecommendation({ currentPrice = 0, observations = [], targetPrice = null, urgency = 'moderate', monthlyBudget = 0, listPrice = 0 }) {
  const stats = analyzePriceHistory(observations, currentPrice);
  const auth = evaluateDealAuthenticity({ currentPrice, listPrice, observations });
  const resolvedTarget = Number(targetPrice) > 0 ? Number(targetPrice) : null;
  const reasons = [], signals = [];
  let verdict = VERDICTS.WAIT, score = 50;

  const targetMet = resolvedTarget ? currentPrice <= resolvedTarget : false;
  if (resolvedTarget) {
    signals.push(targetMet
      ? `Target price reached (₹${currentPrice.toLocaleString('en-IN')} ≤ ₹${resolvedTarget.toLocaleString('en-IN')})`
      : `₹${(currentPrice - resolvedTarget).toLocaleString('en-IN')} above target`);
  }

  const exceedsBudget = monthlyBudget > 0 && currentPrice > monthlyBudget;
  if (exceedsBudget) signals.push(`Exceeds monthly budget (₹${monthlyBudget.toLocaleString('en-IN')})`);

  if (urgency === 'immediate') {
    if (auth.label === AUTHENTICITY.SUSPICIOUS_HIKE && !targetMet) {
      verdict = VERDICTS.WAIT; score = 45;
      reasons.push('Artificial price spike detected. Checking alternative sellers is advised.');
    } else if (exceedsBudget) {
      verdict = VERDICTS.SKIP; score = 30;
      reasons.push('Product exceeds your defined budget.');
    } else {
      verdict = VERDICTS.BUY; score = 75;
      reasons.push('Recommended for immediate purchase given your urgent timeline.');
    }
  } else if (targetMet) {
    verdict = VERDICTS.BUY; score = 90;
    reasons.push(`Target price of ₹${resolvedTarget.toLocaleString('en-IN')} has been met.`);
    if (auth.label === AUTHENTICITY.GENUINE_DEAL) reasons.push('Verified as a genuine discount.');
  } else if (resolvedTarget && !targetMet && urgency === 'flexible') {
    verdict = VERDICTS.WAIT; score = 55;
    reasons.push(`Target price of ₹${resolvedTarget.toLocaleString('en-IN')} has not been reached.`);
    reasons.push('Your flexible timeline supports waiting for a price drop.');
  } else if (auth.label === AUTHENTICITY.GENUINE_DEAL && (stats.isLowestInWindow || currentPrice <= stats.avgPrice * 0.90)) {
    verdict = VERDICTS.BUY; score = 88;
    reasons.push(`${Math.abs(stats.percentDiffFromAvg)}% below average — near historical low.`);
  } else if (auth.label === AUTHENTICITY.SUSPICIOUS_HIKE) {
    verdict = VERDICTS.WAIT; score = 35;
    reasons.push('Artificial pre-sale inflation detected.');
    reasons.push(`Typical baseline: ₹${auth.historicalBaseline.toLocaleString('en-IN')}.`);
  } else if (auth.label === AUTHENTICITY.OVERPRICED) {
    verdict = urgency === 'flexible' ? VERDICTS.WAIT : VERDICTS.SKIP; score = 30;
    reasons.push(`Price is ${stats.percentDiffFromAvg}% above the historical average.`);
  } else {
    verdict = VERDICTS.WAIT; score = 60;
    reasons.push('Stable price. Setting a target price will capture the next discount cycle.');
  }

  return { verdict, score, reasons, signals, auth, stats };
}
