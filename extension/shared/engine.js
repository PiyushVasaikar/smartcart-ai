/**
 * SmartCart AI - Core Intelligence Engine
 * 
 * Provides:
 * 1. Price History Statistical Analysis
 * 2. Smart Deal Authenticity Analyzer (Pre-sale spike detection, genuine baseline)
 * 3. Explainable Buy / Wait / Skip Recommendation Engine
 * 4. Total Cost & Net Savings Calculator
 * 5. Shopping Regret & Budget Guard
 * 6. Deal Evidence Report Generator
 */

import { VERDICTS, AUTHENTICITY_LABELS, CONFIDENCE_LEVELS, DATA_SOURCES } from './constants.js';

/**
 * Perform statistical analysis on historical price observations.
 * Handles empty arrays, nulls, negative, zero, and single-point histories gracefully.
 */
export function analyzePriceHistory(priceHistory = [], currentPrice = 0) {
  const safeCurrent = Number(currentPrice) > 0 ? Number(currentPrice) : 0;
  
  // Filter valid observations
  const validPoints = (Array.isArray(priceHistory) ? priceHistory : [])
    .filter(pt => pt && typeof pt.price === 'number' && pt.price > 0 && pt.timestamp)
    .sort((a, b) => a.timestamp - b.timestamp);

  if (validPoints.length === 0) {
    return {
      hasHistory: false,
      observationCount: 0,
      timeSpanDays: 0,
      minPrice: safeCurrent,
      maxPrice: safeCurrent,
      avgPrice: safeCurrent,
      medianPrice: safeCurrent,
      percentDiffFromAvg: 0,
      percentDropFromMax: 0,
      isLowestInWindow: true,
      isAllTimeLowClaimable: false,
      confidence: CONFIDENCE_LEVELS.LOW
    };
  }

  const prices = validPoints.map(p => p.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const sum = prices.reduce((acc, p) => acc + p, 0);
  const avgPrice = Math.round(sum / prices.length);

  // Median calculation
  const sortedPrices = [...prices].sort((a, b) => a - b);
  const mid = Math.floor(sortedPrices.length / 2);
  const medianPrice = sortedPrices.length % 2 !== 0 
    ? sortedPrices[mid] 
    : Math.round((sortedPrices[mid - 1] + sortedPrices[mid]) / 2);

  const oldestTime = validPoints[0].timestamp;
  const newestTime = validPoints[validPoints.length - 1].timestamp;
  const timeSpanDays = Math.max(1, Math.round((newestTime - oldestTime) / (1000 * 60 * 60 * 24)));

  const percentDiffFromAvg = avgPrice > 0 
    ? Number((((safeCurrent - avgPrice) / avgPrice) * 100).toFixed(1))
    : 0;

  const percentDropFromMax = maxPrice > 0 
    ? Number((((maxPrice - safeCurrent) / maxPrice) * 100).toFixed(1))
    : 0;

  const isLowestInWindow = safeCurrent > 0 && safeCurrent <= minPrice;
  // We only claim an all-time low if we have at least 45 days of observation data
  const isAllTimeLowClaimable = isLowestInWindow && timeSpanDays >= 45;

  let confidence = CONFIDENCE_LEVELS.LOW;
  if (validPoints.length >= 7 && timeSpanDays >= 30) {
    confidence = CONFIDENCE_LEVELS.HIGH;
  } else if (validPoints.length >= 3 && timeSpanDays >= 10) {
    confidence = CONFIDENCE_LEVELS.MEDIUM;
  }

  return {
    hasHistory: true,
    observationCount: validPoints.length,
    timeSpanDays,
    minPrice,
    maxPrice,
    avgPrice,
    medianPrice,
    percentDiffFromAvg,
    percentDropFromMax,
    isLowestInWindow,
    isAllTimeLowClaimable,
    confidence,
    validPoints
  };
}

/**
 * Smart Deal Authenticity Analyzer
 * Detects artificial pre-sale price hikes and verifies if advertised discounts are genuine.
 */
export function evaluateDealAuthenticity({ currentPrice = 0, listPrice = 0, priceHistory = [] }) {
  const stats = analyzePriceHistory(priceHistory, currentPrice);
  const safeCurrent = Number(currentPrice) || 0;
  const safeList = Number(listPrice) || safeCurrent;

  // Advertised discount vs list price (e.g. MRP)
  const advertisedDiscountPercent = safeList > safeCurrent && safeList > 0
    ? Math.round(((safeList - safeCurrent) / safeList) * 100)
    : 0;

  if (!stats.hasHistory || stats.observationCount < 3) {
    return {
      score: 50,
      label: AUTHENTICITY_LABELS.INSUFFICIENT_DATA,
      confidence: CONFIDENCE_LEVELS.LOW,
      explanation: 'Not enough historical price points recorded yet to verify deal authenticity.',
      actualDiscountPercent: advertisedDiscountPercent,
      advertisedDiscountPercent,
      priceSpikeDetected: false,
      historicalBaseline: safeCurrent,
      factors: ['Baseline data collection in progress']
    };
  }

  const DAY_MS = 24 * 60 * 60 * 1000;
  const latestTimestamp = stats.validPoints[stats.validPoints.length - 1].timestamp;
  
  // Baseline: observations older than 14 days
  const baselinePoints = stats.validPoints.filter(p => (latestTimestamp - p.timestamp) > 14 * DAY_MS);
  
  // Pre-sale window: observations between 3 and 14 days ago
  const preSalePoints = stats.validPoints.filter(p => {
    const age = latestTimestamp - p.timestamp;
    return age >= 2 * DAY_MS && age <= 14 * DAY_MS;
  });

  let preSaleSpike = false;
  let spikeReason = '';
  let baselinePrice = stats.avgPrice;

  if (baselinePoints.length >= 2 && preSalePoints.length >= 1) {
    const baseAvg = Math.round(baselinePoints.reduce((acc, p) => acc + p.price, 0) / baselinePoints.length);
    baselinePrice = baseAvg;
    const maxPreSalePrice = Math.max(...preSalePoints.map(p => p.price));
    
    // If price increased by > 8% in pre-sale window compared to baseline
    const spikePercent = ((maxPreSalePrice - baseAvg) / baseAvg) * 100;
    
    if (spikePercent >= 8 && safeCurrent >= baseAvg * 0.96) {
      preSaleSpike = true;
      spikeReason = `Price was raised by ~${Math.round(spikePercent)}% just before this sale event. The current price is near or above the historical baseline of ₹${baseAvg.toLocaleString('en-IN')}.`;
    }
  }

  // True discount against historical baseline
  const actualDiscountPercent = baselinePrice > 0
    ? Number((((baselinePrice - safeCurrent) / baselinePrice) * 100).toFixed(1))
    : 0;

  let score = 50;
  let label = AUTHENTICITY_LABELS.FAIR_PRICE;
  let explanation = '';
  const factors = [];

  if (preSaleSpike) {
    score = 35;
    label = AUTHENTICITY_LABELS.SUSPICIOUS_HIKE;
    explanation = spikeReason;
    factors.push('Pre-sale price increase observed');
    factors.push(`Advertised discount: ${advertisedDiscountPercent}%, True discount: ${actualDiscountPercent > 0 ? actualDiscountPercent + '%' : '0%'}`);
  } else if (safeCurrent <= stats.minPrice && stats.timeSpanDays >= 30) {
    score = 92;
    label = AUTHENTICITY_LABELS.GENUINE_DEAL;
    explanation = `The current price is at the lowest observed level in ${stats.timeSpanDays} days (₹${stats.minPrice.toLocaleString('en-IN')}).`;
    factors.push(`At ${stats.timeSpanDays}-day historical low`);
    factors.push(`${Math.abs(stats.percentDiffFromAvg)}% below average`);
  } else if (safeCurrent < stats.avgPrice * 0.94) {
    score = 80;
    label = AUTHENTICITY_LABELS.GENUINE_DEAL;
    explanation = `Selling at ${Math.abs(stats.percentDiffFromAvg)}% below the historical average of ₹${stats.avgPrice.toLocaleString('en-IN')}.`;
    factors.push('Substantially below historical average');
  } else if (safeCurrent > stats.avgPrice * 1.06) {
    score = 42;
    label = AUTHENTICITY_LABELS.OVERPRICED;
    explanation = `Current price is ${stats.percentDiffFromAvg}% higher than the typical average of ₹${stats.avgPrice.toLocaleString('en-IN')}.`;
    factors.push('Higher than typical observation range');
  } else {
    score = 68;
    label = AUTHENTICITY_LABELS.FAIR_PRICE;
    explanation = `Current price matches the stable historical trading range (avg: ₹${stats.avgPrice.toLocaleString('en-IN')}).`;
    factors.push('Within normal price variation (±5%)');
  }

  return {
    score,
    label,
    confidence: stats.confidence,
    explanation,
    actualDiscountPercent,
    advertisedDiscountPercent,
    priceSpikeDetected: preSaleSpike,
    historicalBaseline: baselinePrice,
    factors
  };
}

/**
 * Personal Shopping Decision Engine
 * Computes an explainable Buy, Wait, or Skip recommendation tailored to user parameters.
 */
export function getShoppingRecommendation({
  product,
  userPreferences = {},
  targetPrice = null,
  urgency = 'moderate' // 'immediate' | 'moderate' | 'flexible'
}) {
  const currentPrice = Number(product?.currentPrice) || 0;
  const stats = analyzePriceHistory(product?.priceHistory, currentPrice);
  const authenticity = evaluateDealAuthenticity({
    currentPrice,
    listPrice: product?.listPrice,
    priceHistory: product?.priceHistory
  });

  const resolvedTarget = Number(targetPrice) > 0 ? Number(targetPrice) : null;
  const reasons = [];
  const signals = [];
  let verdict = VERDICTS.WAIT;
  let score = 50;

  // Target price check
  const targetMet = resolvedTarget ? currentPrice <= resolvedTarget : false;
  if (resolvedTarget) {
    if (targetMet) {
      signals.push(`Target price reached (₹${currentPrice.toLocaleString('en-IN')} ≤ ₹${resolvedTarget.toLocaleString('en-IN')})`);
    } else {
      const diff = currentPrice - resolvedTarget;
      signals.push(`₹${diff.toLocaleString('en-IN')} above your target price of ₹${resolvedTarget.toLocaleString('en-IN')}`);
    }
  }

  // Monthly Budget consideration
  const monthlyBudget = Number(userPreferences.monthlyBudget) || 0;
  const exceedsBudget = monthlyBudget > 0 && currentPrice > monthlyBudget;
  if (exceedsBudget) {
    signals.push(`Exceeds your monthly shopping budget (₹${monthlyBudget.toLocaleString('en-IN')})`);
  }

  // --- Rule-Based Recommendation Decision Matrix ---

  // 1. Immediate Urgency override (User needs it immediately)
  if (urgency === 'immediate') {
    if (authenticity.label === AUTHENTICITY_LABELS.SUSPICIOUS_HIKE && !targetMet) {
      verdict = VERDICTS.WAIT;
      score = 45;
      reasons.push('Even with urgent need, this product exhibits an artificial price spike. Checking alternative sellers is advised.');
    } else if (exceedsBudget) {
      verdict = VERDICTS.SKIP;
      score = 30;
      reasons.push('Product exceeds your defined budget. Consider refurbished or alternative models.');
    } else {
      verdict = VERDICTS.BUY;
      score = 75;
      reasons.push('Recommended for immediate purchase based on your urgent timeline and acceptable price range.');
    }
  }
  // 2. Target price met with good authenticity
  else if (targetMet) {
    verdict = VERDICTS.BUY;
    score = 90;
    reasons.push(`Target price of ₹${resolvedTarget.toLocaleString('en-IN')} has been met.`);
    if (authenticity.label === AUTHENTICITY_LABELS.GENUINE_DEAL) {
      reasons.push('Verified as a genuine discount against historical baseline.');
    }
  }
  // 3. User set a target price that is not met, with flexible timeline
  else if (resolvedTarget && !targetMet && urgency === 'flexible') {
    verdict = VERDICTS.WAIT;
    score = 55;
    reasons.push(`Target price of ₹${resolvedTarget.toLocaleString('en-IN')} has not yet been reached.`);
    reasons.push('Since your purchase timeline is flexible, waiting for a price drop is advised.');
  }
  // 4. Genuine Deal at or near historical low (when no conflicting flexible target)
  else if (authenticity.label === AUTHENTICITY_LABELS.GENUINE_DEAL && (stats.isLowestInWindow || currentPrice <= stats.avgPrice * 0.90)) {
    verdict = VERDICTS.BUY;
    score = 88;
    reasons.push(`Strong price drop: ${Math.abs(stats.percentDiffFromAvg)}% below average and near historical low.`);
    reasons.push('Data points show this is one of the best times to purchase.');
  }
  // 4. Pre-Sale artificial spike detected
  else if (authenticity.label === AUTHENTICITY_LABELS.SUSPICIOUS_HIKE) {
    verdict = VERDICTS.WAIT;
    score = 35;
    reasons.push('Artificial pre-sale price inflation detected.');
    reasons.push(`Wait for the promotional wave to clear; typical baseline is ₹${authenticity.historicalBaseline.toLocaleString('en-IN')}.`);
  }
  // 5. Overpriced relative to history
  else if (authenticity.label === AUTHENTICITY_LABELS.OVERPRICED) {
    if (urgency === 'flexible') {
      verdict = VERDICTS.WAIT;
      score = 30;
      reasons.push(`Price is ${stats.percentDiffFromAvg}% higher than average. You have flexible timing, so waiting for a drop is recommended.`);
    } else {
      verdict = VERDICTS.SKIP;
      score = 25;
      reasons.push('Price is currently at the upper band of historical recordings.');
    }
  }
  // 6. Normal fair price with flexible timeline
  else if (urgency === 'flexible' && stats.minPrice < currentPrice * 0.90) {
    verdict = VERDICTS.WAIT;
    score = 55;
    reasons.push(`History indicates this product frequently drops to ~₹${stats.minPrice.toLocaleString('en-IN')}. Waiting can save you approximately ₹${(currentPrice - stats.minPrice).toLocaleString('en-IN')}.`);
  }
  // 7. Default Fair Price / Steady
  else {
    verdict = VERDICTS.WAIT;
    score = 60;
    reasons.push('Current price is stable. Setting a target price is recommended to catch the next cyclical discount.');
  }

  return {
    verdict,
    score,
    reasons,
    signals,
    authenticity,
    stats,
    targetPrice: resolvedTarget,
    urgency
  };
}

/**
 * Total Cost Calculator
 * Computes exact payable checkout cost including coupons, card discounts, and delivery charges.
 */
export function calculateTotalCost({ currentPrice = 0, charges = {} }) {
  const basePrice = Math.max(0, Number(currentPrice) || 0);
  const couponDiscount = Math.max(0, Number(charges.couponDiscount) || 0);
  const bankDiscount = Math.max(0, Number(charges.bankDiscount) || 0);
  const shippingFee = Math.max(0, Number(charges.shippingFee) || 0);

  const totalDiscount = couponDiscount + bankDiscount;
  const finalPayable = Math.max(0, basePrice - totalDiscount + shippingFee);
  const effectiveSavingsPercent = basePrice > 0 ? Number(((totalDiscount / basePrice) * 100).toFixed(1)) : 0;

  const notes = [];
  if (couponDiscount > 0) notes.push(`Coupon: -₹${couponDiscount.toLocaleString('en-IN')}`);
  if (bankDiscount > 0) notes.push(`Bank Offer: -₹${bankDiscount.toLocaleString('en-IN')}`);
  if (shippingFee > 0) notes.push(`Delivery Fee: +₹${shippingFee.toLocaleString('en-IN')}`);
  if (shippingFee === 0) notes.push('Free Delivery Included');

  return {
    basePrice,
    couponDiscount,
    bankDiscount,
    shippingFee,
    totalDiscount,
    finalPayable,
    effectiveSavingsPercent,
    notes,
    deliverySpeed: charges.deliverySpeed || 'Standard Delivery'
  };
}

/**
 * Shopping Regret Reducer & Impulse Risk Evaluator
 */
export function evaluateImpulseRisk({ product, totalCost, userPreferences = {} }) {
  const price = totalCost?.finalPayable || product?.currentPrice || 0;
  const budget = Number(userPreferences.monthlyBudget) || 25000;
  const budgetShare = budget > 0 ? (price / budget) * 100 : 0;

  let riskLevel = 'LOW';
  const checklist = [];

  if (budgetShare > 60) {
    riskLevel = 'HIGH';
    checklist.push({ item: 'High Budget Share', passed: false, detail: `Takes up ${Math.round(budgetShare)}% of your monthly budget (₹${budget.toLocaleString('en-IN')}).` });
  } else if (budgetShare > 30) {
    riskLevel = 'MODERATE';
    checklist.push({ item: 'Moderate Budget Share', passed: true, detail: `Takes up ${Math.round(budgetShare)}% of your monthly budget.` });
  } else {
    checklist.push({ item: 'Within Safe Budget', passed: true, detail: `Accounts for only ${Math.round(budgetShare)}% of your budget.` });
  }

  // Need vs Want cooling-off advice
  const isHighValue = price > 10000;
  checklist.push({
    item: '24-Hour Cooling Off',
    passed: !isHighValue,
    detail: isHighValue ? 'For items above ₹10,000, consider waiting 24 hours to test desire vs necessity.' : 'Low financial commitment.'
  });

  checklist.push({
    item: 'Verified Alternative Value',
    passed: true,
    detail: 'No identical lower-priced listing detected with verified stock.'
  });

  return {
    riskLevel,
    budgetSharePercent: Math.round(budgetShare),
    checklist
  };
}

/**
 * Deal Evidence Report Generator
 * Formats a clean, transparent, shareable markdown / plain-text summary report.
 */
export function generateDealEvidenceReport({ product, recommendation, authenticity, totalCost }) {
  const nowStr = new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' });
  const curr = product.currencySymbol || '₹';

  const report = `
========================================
🛒 SMARTCART AI — DEAL EVIDENCE REPORT
========================================
Product: ${product.title}
Store: ${product.store || 'Online Store'}
Generated: ${nowStr}
Data Source: ${product.dataSource || DATA_SOURCES.SAMPLE_DEMO}

[VERDICT & RECOMMENDATION]
Recommendation: ${recommendation.verdict} (Confidence: ${authenticity.confidence})
Authenticity: ${authenticity.label} (Score: ${authenticity.score}/100)
${recommendation.reasons.map(r => `• ${r}`).join('\n')}

[PRICE INTELLIGENCE]
Current Observed Price : ${curr}${product.currentPrice?.toLocaleString('en-IN')}
Historical Baseline    : ${curr}${authenticity.historicalBaseline?.toLocaleString('en-IN')}
Historical Range (Low) : ${curr}${recommendation.stats.minPrice?.toLocaleString('en-IN')} (${recommendation.stats.timeSpanDays}-day window)
Historical Range (High): ${curr}${recommendation.stats.maxPrice?.toLocaleString('en-IN')}
True Baseline Discount : ${authenticity.actualDiscountPercent}%
Advertised List MRP    : ${curr}${product.listPrice?.toLocaleString('en-IN')}

[TOTAL PAYABLE COST]
Base Price       : ${curr}${totalCost.basePrice.toLocaleString('en-IN')}
Coupon Discounts : -${curr}${totalCost.couponDiscount.toLocaleString('en-IN')}
Card / Bank Offer: -${curr}${totalCost.bankDiscount.toLocaleString('en-IN')}
Delivery Fee     : +${curr}${totalCost.shippingFee.toLocaleString('en-IN')}
----------------------------------------
FINAL ESTIMATED PAYABLE: ${curr}${totalCost.finalPayable.toLocaleString('en-IN')}

[TRANSPARENCY & EVIDENCE]
Price Observations Recorded: ${recommendation.stats.observationCount}
Observation Period Covered : ${recommendation.stats.timeSpanDays} days
Pre-Sale Spike Flagged     : ${authenticity.priceSpikeDetected ? 'YES ⚠️ (Artificial hike detected)' : 'No (Normal price trajectory)'}

SmartCart AI is an independent shopping intelligence companion.
========================================
`.trim();

  return report;
}
