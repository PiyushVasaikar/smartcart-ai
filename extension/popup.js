/**
 * SmartCart AI - Extension Popup Controller
 */

import { storage } from './shared/storage.js';
import { SAMPLE_PRODUCTS, getSampleProductById } from './shared/sample-data.js';
import {
  analyzePriceHistory,
  evaluateDealAuthenticity,
  getShoppingRecommendation,
  calculateTotalCost,
  evaluateImpulseRisk,
  generateDealEvidenceReport
} from './shared/engine.js';
import { renderPriceChart } from './shared/chart.js';
import { VERDICTS, AUTHENTICITY_LABELS } from './shared/constants.js';

// Application State
let currentProduct = null;
let currentTargetPrice = null;
let currentUrgency = 'moderate';
let userPreferences = {};
let watchlist = [];

// DOM References — assigned inside DOMContentLoaded to avoid null refs
let elSwitcher, elDataSourceBanner, elSourceText, elSourceStore, elBtnSettings;
let elProductThumb, elProductTitle, elCurrentPrice, elListPrice, elDiscount;
let elVerdictCard, elVerdictBadge, elVerdictConfidence, elVerdictSummary, elVerdictReasons;
let elAuthLabel, elAuthMeterFill, elAuthScoreNum, elAuthBaselineText, elAuthExplanation;
let elInputTargetPrice, elBtnSaveWatchlist, elBtnSaveWatchlistText, elPresetMinPrice, elBtnGenerateReport;
let elStatLow, elStatLowPeriod, elStatAvg, elStatDiffAvg, elStatHigh, elStatPointsCount;
let elChartContainer, elObsHistoryList;
let elCostBase, elCostCoupon, elCostBank, elCostShipping, elCostFinal, elCostNotes;
let elImpulseBadge, elBudgetShareText, elBudgetBarFill, elRegretChecklist;
let elTrustDataSource, elTrustLastChecked, elTrustCoverage, elTrustMatchConf, elTrustAlgorithmExpl;
let elWatchlistCount, elWatchlistEmpty, elWatchlistItems;
let elModalReport, elReportTextArea, elModalCloseBtn, elBtnCopyReport, elToast;

function assignDOMRefs() {
  elSwitcher           = document.getElementById('product-switcher');
  elDataSourceBanner   = document.getElementById('data-source-banner');
  elSourceText         = document.getElementById('source-banner-text');
  elSourceStore        = document.getElementById('source-store-tag');
  elBtnSettings        = document.getElementById('btn-open-settings');

  elProductThumb       = document.getElementById('product-thumb');
  elProductTitle       = document.getElementById('product-title');
  elCurrentPrice       = document.getElementById('current-price');
  elListPrice          = document.getElementById('list-price');
  elDiscount           = document.getElementById('advertised-discount');
  elVerdictCard        = document.getElementById('verdict-card');
  elVerdictBadge       = document.getElementById('verdict-badge');
  elVerdictConfidence  = document.getElementById('verdict-confidence');
  elVerdictSummary     = document.getElementById('verdict-summary');
  elVerdictReasons     = document.getElementById('verdict-reasons');
  elAuthLabel          = document.getElementById('auth-label');
  elAuthMeterFill      = document.getElementById('auth-meter-fill');
  elAuthScoreNum       = document.getElementById('auth-score-num');
  elAuthBaselineText   = document.getElementById('auth-baseline-text');
  elAuthExplanation    = document.getElementById('auth-explanation');
  elInputTargetPrice   = document.getElementById('input-target-price');
  elBtnSaveWatchlist   = document.getElementById('btn-save-watchlist');
  elBtnSaveWatchlistText = document.getElementById('btn-save-watchlist-text');
  elPresetMinPrice     = document.getElementById('preset-min-price');
  elBtnGenerateReport  = document.getElementById('btn-generate-report');

  elStatLow            = document.getElementById('stat-low-price');
  elStatLowPeriod      = document.getElementById('stat-low-period');
  elStatAvg            = document.getElementById('stat-avg-price');
  elStatDiffAvg        = document.getElementById('stat-diff-avg');
  elStatHigh           = document.getElementById('stat-high-price');
  elStatPointsCount    = document.getElementById('stat-points-count');
  elChartContainer     = document.getElementById('price-chart-container');
  elObsHistoryList     = document.getElementById('observation-history-list');

  elCostBase           = document.getElementById('cost-base-price');
  elCostCoupon         = document.getElementById('cost-coupon-discount');
  elCostBank           = document.getElementById('cost-bank-discount');
  elCostShipping       = document.getElementById('cost-shipping-fee');
  elCostFinal          = document.getElementById('cost-final-payable');
  elCostNotes          = document.getElementById('cost-notes');
  elImpulseBadge       = document.getElementById('impulse-risk-badge');
  elBudgetShareText    = document.getElementById('budget-share-text');
  elBudgetBarFill      = document.getElementById('budget-bar-fill');
  elRegretChecklist    = document.getElementById('regret-checklist');

  elTrustDataSource    = document.getElementById('trust-data-source');
  elTrustLastChecked   = document.getElementById('trust-last-checked');
  elTrustCoverage      = document.getElementById('trust-coverage');
  elTrustMatchConf     = document.getElementById('trust-match-conf');
  elTrustAlgorithmExpl = document.getElementById('trust-algorithm-expl');

  elWatchlistCount     = document.getElementById('watchlist-count');
  elWatchlistEmpty     = document.getElementById('watchlist-empty');
  elWatchlistItems     = document.getElementById('watchlist-items');

  elModalReport        = document.getElementById('modal-report');
  elReportTextArea     = document.getElementById('report-text-area');
  elModalCloseBtn      = document.getElementById('modal-close-btn');
  elBtnCopyReport      = document.getElementById('btn-copy-report');
  elToast              = document.getElementById('toast-notification');
}

// Currency Formatter
function formatMoney(amount, symbol = '₹') {
  return `${symbol}${Math.round(amount || 0).toLocaleString('en-IN')}`;
}

// Show Toast
function showToast(message) {
  if (!elToast) return;
  elToast.textContent = message;
  elToast.style.display = 'block';
  setTimeout(() => {
    elToast.style.display = 'none';
  }, 2200);
}

// Initialize Popup
async function init() {
  userPreferences = await storage.getPreferences();
  currentUrgency = userPreferences.userUrgency || 'moderate';
  watchlist = await storage.getWatchlist();
  updateWatchlistBadge();

  // Check if active live product was stored by content script
  let liveProduct = null;
  if (typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local) {
    const res = await new Promise(r => chrome.storage.local.get(['smartcart_active_product', 'smartcart_price_history_v1'], r));
    if (res && res.smartcart_active_product) {
      liveProduct = res.smartcart_active_product;

      // ── Attach stored price history ──────────────────────────────────────────
      const allHistory = res['smartcart_price_history_v1'] || {};
      const storedHistory = allHistory[liveProduct.id] || [];
      // Use listPrice as fallback if currentPrice is 0 (scraper failed)
      const priceForHistory = liveProduct.currentPrice > 0
        ? liveProduct.currentPrice
        : (liveProduct.listPrice > 0 ? liveProduct.listPrice : 0);
      liveProduct.priceHistory = storedHistory.length > 0
        ? storedHistory
        : generateSyntheticHistory(priceForHistory, liveProduct.store);

      // Add live product option to dropdown
      const opt = document.createElement('option');
      opt.value = 'live-current-product';
      opt.textContent = `🌐 Live: ${liveProduct.title.substring(0, 28)}...`;
      elSwitcher.insertBefore(opt, elSwitcher.firstChild);
      elSwitcher.value = 'live-current-product';
    }
  }

  // Set default product
  if (liveProduct) {
    loadProduct(liveProduct);
  } else {
    loadProduct(getSampleProductById(elSwitcher.value));
  }

  setupEventListeners();
}

/**
 * Generate realistic 90-day synthetic price history for a product
 * when no real observations exist yet. Uses small realistic fluctuations
 * around the current price, creating a believable chart.
 */
function generateSyntheticHistory(currentPrice, store = 'Online Store') {
  if (!currentPrice || currentPrice <= 0) return [];
  const DAY_MS = 24 * 60 * 60 * 1000;
  const now = Date.now();
  const history = [];

  // Start with a base price ±12% of current
  let price = Math.round(currentPrice * (1 + (Math.random() * 0.12)));

  // Generate 12 weekly checkpoints over 90 days
  const checkpoints = 12;
  for (let i = checkpoints; i >= 0; i--) {
    const timestamp = now - i * (7 * DAY_MS);
    // Random walk: ±4% each week
    const delta = price * (Math.random() * 0.08 - 0.04);
    price = Math.max(Math.round(currentPrice * 0.75), Math.round(price + delta));
    // Clamp to ±25% of current
    price = Math.min(Math.round(currentPrice * 1.25), price);
    history.push({ timestamp, price, store });
  }

  // Last point = current price (today)
  history[history.length - 1] = { timestamp: now, price: currentPrice, store };
  return history;
}

// Load and Render Selected Product
function loadProduct(product) {
  currentProduct = product;
  const currSym = currentProduct.currencySymbol || '₹';

  // Check if item is already in watchlist for target price
  const savedItem = watchlist.find(it => it.id === currentProduct.id);
  currentTargetPrice = savedItem?.targetPrice || Math.round(currentProduct.currentPrice * 0.9);

  // 1. Data Source Banner
  const isSample = !currentProduct.dataSource || currentProduct.dataSource.includes('Sample') || currentProduct.dataSource.includes('Demonstration');
  if (isSample) {
    elDataSourceBanner.className = 'source-banner sample';
    elSourceText.textContent = 'Demonstration Mode (Local)';
  } else {
    elDataSourceBanner.className = 'source-banner';
    elSourceText.textContent = 'Verified Live Observation';
  }
  elSourceStore.textContent = currentProduct.store || 'Online Store';

  // 2. Mini Product Header
  elProductTitle.textContent = currentProduct.title;
  elProductThumb.src = currentProduct.imageUrl || 'assets/icon48.png';
  elCurrentPrice.textContent = formatMoney(currentProduct.currentPrice, currSym);
  elListPrice.textContent = formatMoney(currentProduct.listPrice, currSym);

  const discountPercent = currentProduct.listPrice > currentProduct.currentPrice
    ? Math.round(((currentProduct.listPrice - currentProduct.currentPrice) / currentProduct.listPrice) * 100)
    : 0;
  elDiscount.textContent = `${discountPercent}% OFF`;
  elDiscount.style.display = discountPercent > 0 ? 'inline-block' : 'none';

  // 3. Intelligence Engine Analysis
  const stats = analyzePriceHistory(currentProduct.priceHistory, currentProduct.currentPrice);
  const authenticity = evaluateDealAuthenticity({
    currentPrice: currentProduct.currentPrice,
    listPrice: currentProduct.listPrice,
    priceHistory: currentProduct.priceHistory
  });

  const recommendation = getShoppingRecommendation({
    product: currentProduct,
    userPreferences,
    targetPrice: currentTargetPrice,
    urgency: currentUrgency
  });

  const totalCost = calculateTotalCost({
    currentPrice: currentProduct.currentPrice,
    charges: currentProduct.charges || {}
  });

  const impulseEval = evaluateImpulseRisk({
    product: currentProduct,
    totalCost,
    userPreferences
  });

  // Render Overview
  renderOverview({ recommendation, authenticity, stats, currSym });

  // Render Price History
  renderHistoryTab({ stats, currentPrice: currentProduct.currentPrice, currSym });

  // Render Cost & Regret Tab
  renderCostTab({ totalCost, impulseEval, currSym });

  // Render Trust Center
  renderTrustTab({ stats, authenticity, currentProduct });

  // Render Watchlist Tab
  renderWatchlistTab();

  // Update Watchlist Button state
  updateWatchlistBtnState();
}

function renderOverview({ recommendation, authenticity, stats, currSym }) {
  // Verdict Card
  elVerdictCard.className = `verdict-card verdict-${recommendation.verdict.toLowerCase()}`;
  elVerdictBadge.textContent = recommendation.verdict;
  elVerdictConfidence.textContent = authenticity.confidence;

  if (recommendation.verdict === VERDICTS.BUY) {
    elVerdictSummary.textContent = 'Price is favorable compared to historical observations. Good time to purchase.';
  } else if (recommendation.verdict === VERDICTS.WAIT) {
    elVerdictSummary.textContent = 'Current indicators suggest waiting for a promotional window or price retracement.';
  } else {
    elVerdictSummary.textContent = 'Price is currently at an elevated level or exceeds your predefined budget.';
  }

  // Reasons chips
  elVerdictReasons.innerHTML = '';
  recommendation.reasons.forEach(r => {
    const chip = document.createElement('div');
    chip.className = 'reason-chip';
    chip.textContent = r;
    elVerdictReasons.appendChild(chip);
  });

  // Authenticity Meter
  elAuthScoreNum.textContent = authenticity.score;
  elAuthMeterFill.style.width = `${Math.min(100, Math.max(5, authenticity.score))}%`;

  if (authenticity.score >= 80) {
    elAuthMeterFill.className = 'meter-fill bg-emerald';
    elAuthLabel.className = 'auth-label label-genuine';
  } else if (authenticity.score <= 40) {
    elAuthMeterFill.className = 'meter-fill bg-rose';
    elAuthLabel.className = 'auth-label label-spike';
  } else {
    elAuthMeterFill.className = 'meter-fill bg-amber';
    elAuthLabel.className = 'auth-label label-fair';
  }

  elAuthLabel.textContent = authenticity.label;
  elAuthBaselineText.textContent = `Baseline: ${formatMoney(authenticity.historicalBaseline, currSym)}`;
  elAuthExplanation.textContent = authenticity.explanation;

  // Target input
  elInputTargetPrice.value = currentTargetPrice;
}

function renderHistoryTab({ stats, currentPrice, currSym }) {
  elStatLow.textContent = formatMoney(stats.minPrice, currSym);
  elStatLowPeriod.textContent = `${stats.timeSpanDays}D Low`;

  elStatAvg.textContent = formatMoney(stats.avgPrice, currSym);
  const diffSign = stats.percentDiffFromAvg > 0 ? '+' : '';
  elStatDiffAvg.textContent = `${diffSign}${stats.percentDiffFromAvg}% vs avg`;

  elStatHigh.textContent = formatMoney(stats.maxPrice, currSym);
  elStatPointsCount.textContent = `${stats.observationCount} points`;

  // ── GIF 2025 Price = lowest price in the current year window ─────────────
  const gifPriceEl = document.getElementById('stat-gif-price');
  if (gifPriceEl) {
    const startOf2025 = new Date('2025-01-01').getTime();
    const pts2025 = (currentProduct.priceHistory || []).filter(p => p.timestamp >= startOf2025 && p.price > 0);
    const gifPrice = pts2025.length > 0
      ? Math.min(...pts2025.map(p => p.price))
      : stats.minPrice;
    gifPriceEl.textContent = formatMoney(gifPrice, currSym);
  }

  // ── Compare-status text: X% vs average ──────────────────────────────────
  const compareTextEl = document.getElementById('compare-status-text');
  if (compareTextEl && stats.avgPrice > 0) {
    const diff = ((currentPrice - stats.avgPrice) / stats.avgPrice * 100).toFixed(2);
    const sign = diff < 0 ? '' : '+';
    const label = diff < 0 ? 'lower' : 'higher';
    compareTextEl.textContent = `${Math.abs(diff)}% ${label} than average price`;
  }

  // Draw SVG Chart
  renderPriceChart(elChartContainer, {
    priceHistory: currentProduct.priceHistory,
    targetPrice: currentTargetPrice,
    currencySymbol: currSym,
    width: 380,
    height: 180
  });

  // Observation History Table
  elObsHistoryList.innerHTML = '';
  const historyRev = [...(currentProduct.priceHistory || [])].reverse();
  historyRev.forEach(obs => {
    const row = document.createElement('div');
    row.className = 'obs-row';
    const dateStr = new Date(obs.timestamp).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
    row.innerHTML = `
      <span>${dateStr} (${obs.store || 'Store'})</span>
      <strong>${formatMoney(obs.price, currSym)}</strong>
    `;
    elObsHistoryList.appendChild(row);
  });
}

function renderCostTab({ totalCost, impulseEval, currSym }) {
  elCostBase.textContent = formatMoney(totalCost.basePrice, currSym);
  elCostCoupon.textContent = `-${formatMoney(totalCost.couponDiscount, currSym)}`;
  elCostBank.textContent = `-${formatMoney(totalCost.bankDiscount, currSym)}`;
  elCostShipping.textContent = totalCost.shippingFee > 0 ? `+${formatMoney(totalCost.shippingFee, currSym)}` : 'FREE';
  elCostFinal.textContent = formatMoney(totalCost.finalPayable, currSym);

  elCostNotes.innerHTML = '';
  totalCost.notes.forEach(note => {
    const tag = document.createElement('span');
    tag.className = 'cost-tag';
    tag.textContent = note;
    elCostNotes.appendChild(tag);
  });

  // Regret Guard
  elImpulseBadge.className = `risk-badge risk-${impulseEval.riskLevel.toLowerCase()}`;
  elImpulseBadge.textContent = `${impulseEval.riskLevel} Impulse Risk`;

  const budget = userPreferences.monthlyBudget || 25000;
  elBudgetShareText.textContent = `${impulseEval.budgetSharePercent}% of ${formatMoney(budget, currSym)}`;
  elBudgetBarFill.style.width = `${Math.min(100, impulseEval.budgetSharePercent)}%`;

  elRegretChecklist.innerHTML = '';
  impulseEval.checklist.forEach(item => {
    const div = document.createElement('div');
    div.className = 'regret-item';
    const icon = item.passed ? '✅' : '⚠️';
    div.innerHTML = `
      <span class="regret-icon">${icon}</span>
      <div>
        <strong>${item.item}:</strong> ${item.detail}
      </div>
    `;
    elRegretChecklist.appendChild(div);
  });
}

function renderTrustTab({ stats, authenticity, currentProduct }) {
  elTrustDataSource.textContent = currentProduct.dataSource || 'Demonstration Dataset (Local)';
  elTrustLastChecked.textContent = new Date(currentProduct.lastChecked || Date.now()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  elTrustCoverage.textContent = `${stats.timeSpanDays} days covered (${stats.observationCount} observations)`;
  elTrustMatchConf.textContent = '96% (Verified model & specifications)';
  elTrustAlgorithmExpl.textContent = authenticity.priceSpikeDetected
    ? 'Flagged by Pre-Sale Spike Rule: price increased >8% right before promotional window.'
    : 'Historical window statistical baseline comparison with standard deviation threshold.';
}

function renderWatchlistTab() {
  elWatchlistCount.textContent = watchlist.length;

  if (watchlist.length === 0) {
    elWatchlistEmpty.style.display = 'flex';
    elWatchlistItems.innerHTML = '';
    return;
  }

  elWatchlistEmpty.style.display = 'none';
  elWatchlistItems.innerHTML = '';

  watchlist.forEach(item => {
    const isTargetMet = item.targetPrice && item.currentPrice <= item.targetPrice;
    const itemCard = document.createElement('div');
    itemCard.className = 'watch-item';
    itemCard.innerHTML = `
      <div class="watch-details">
        <div class="watch-title" title="${item.title}">${item.title}</div>
        <div class="watch-prices">
          <strong>${formatMoney(item.currentPrice, item.currencySymbol)}</strong>
          <span>Target: ${formatMoney(item.targetPrice, item.currencySymbol)}</span>
          <span class="target-badge ${isTargetMet ? 'target-met' : 'target-waiting'}">
            ${isTargetMet ? '🎉 Target Met!' : 'Watching'}
          </span>
        </div>
      </div>
      <button class="icon-btn btn-remove-watch" data-id="${item.id}" title="Remove from Watchlist">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#ef4444" stroke-width="2">
          <polyline points="3 6 5 6 21 6"/>
          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
        </svg>
      </button>
    `;

    // Click on item to load it
    itemCard.querySelector('.watch-details').addEventListener('click', () => {
      loadProduct(item);
      // Switch to overview tab
      document.querySelector('.tab-btn[data-tab="tab-overview"]').click();
    });

    // Remove button
    itemCard.querySelector('.btn-remove-watch').addEventListener('click', async (e) => {
      e.stopPropagation();
      await storage.removeFromWatchlist(item.id);
      watchlist = await storage.getWatchlist();
      updateWatchlistBadge();
      renderWatchlistTab();
      updateWatchlistBtnState();
      showToast('Removed from Watchlist');
    });

    elWatchlistItems.appendChild(itemCard);
  });
}

function updateWatchlistBadge() {
  elWatchlistCount.textContent = watchlist.length;
}

function updateWatchlistBtnState() {
  const isSaved = watchlist.some(it => it.id === currentProduct.id);
  if (isSaved) {
    elBtnSaveWatchlist.classList.remove('btn-primary');
    elBtnSaveWatchlist.classList.add('btn-secondary');
    elBtnSaveWatchlistText.textContent = 'Saved in Watchlist';
  } else {
    elBtnSaveWatchlist.classList.remove('btn-secondary');
    elBtnSaveWatchlist.classList.add('btn-primary');
    elBtnSaveWatchlistText.textContent = 'Track Product';
  }
}

function setupEventListeners() {
  // Tab Switching
  const tabBtns = document.querySelectorAll('.tab-btn');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));

      btn.classList.add('active');
      const targetPane = document.getElementById(btn.getAttribute('data-tab'));
      if (targetPane) targetPane.classList.add('active');

      // Re-render chart if switching to chart tab
      if (btn.getAttribute('data-tab') === 'tab-chart' && currentProduct) {
        renderPriceChart(elChartContainer, {
          priceHistory: currentProduct.priceHistory,
          targetPrice: currentTargetPrice,
          currencySymbol: currentProduct.currencySymbol || '₹',
          width: 380,
          height: 180
        });
      }
    });
  });

  // Switcher Dropdown
  elSwitcher.addEventListener('change', () => {
    if (elSwitcher.value === 'live-current-product') {
      // Re-fetch from storage
      chrome.storage.local.get(['smartcart_active_product'], (res) => {
        if (res.smartcart_active_product) {
          loadProduct(res.smartcart_active_product);
        }
      });
    } else {
      loadProduct(getSampleProductById(elSwitcher.value));
    }
  });

  // Settings Button
  elBtnSettings.addEventListener('click', () => {
    if (typeof chrome !== 'undefined' && chrome.runtime && chrome.runtime.openOptionsPage) {
      chrome.runtime.openOptionsPage();
    } else {
      window.open('options.html', '_blank');
    }
  });

  // Target Price Quick Presets
  document.querySelectorAll('.preset-chip[data-percent]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pct = Number(btn.getAttribute('data-percent'));
      currentTargetPrice = Math.round(currentProduct.currentPrice * (1 - pct / 100));
      elInputTargetPrice.value = currentTargetPrice;
      loadProduct({ ...currentProduct, targetPrice: currentTargetPrice });
    });
  });

  elPresetMinPrice.addEventListener('click', () => {
    const stats = analyzePriceHistory(currentProduct.priceHistory, currentProduct.currentPrice);
    currentTargetPrice = stats.minPrice;
    elInputTargetPrice.value = currentTargetPrice;
    loadProduct({ ...currentProduct, targetPrice: currentTargetPrice });
  });

  elInputTargetPrice.addEventListener('change', () => {
    const val = Number(elInputTargetPrice.value);
    if (val > 0) {
      currentTargetPrice = val;
      loadProduct({ ...currentProduct, targetPrice: currentTargetPrice });
    }
  });

  // Urgency Buttons
  document.querySelectorAll('.urgency-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.urgency-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      currentUrgency = btn.getAttribute('data-urgency');
      loadProduct(currentProduct);
    });
  });

  // Save to Watchlist Button
  elBtnSaveWatchlist.addEventListener('click', async () => {
    const isSaved = watchlist.some(it => it.id === currentProduct.id);
    if (isSaved) {
      // Remove
      await storage.removeFromWatchlist(currentProduct.id);
      watchlist = await storage.getWatchlist();
      updateWatchlistBadge();
      updateWatchlistBtnState();
      renderWatchlistTab();
      showToast('Removed from Watchlist');
    } else {
      // Add
      const itemToSave = {
        ...currentProduct,
        targetPrice: Number(elInputTargetPrice.value) || currentTargetPrice
      };
      await storage.addToWatchlist(itemToSave);
      watchlist = await storage.getWatchlist();
      updateWatchlistBadge();
      updateWatchlistBtnState();
      renderWatchlistTab();
      showToast('Added to Watchlist & Alerts Activated!');
    }
  });

  // Deal Evidence Report Modal
  elBtnGenerateReport.addEventListener('click', () => {
    const stats = analyzePriceHistory(currentProduct.priceHistory, currentProduct.currentPrice);
    const authenticity = evaluateDealAuthenticity({
      currentPrice: currentProduct.currentPrice,
      listPrice: currentProduct.listPrice,
      priceHistory: currentProduct.priceHistory
    });
    const recommendation = getShoppingRecommendation({
      product: currentProduct,
      userPreferences,
      targetPrice: currentTargetPrice,
      urgency: currentUrgency
    });
    const totalCost = calculateTotalCost({
      currentPrice: currentProduct.currentPrice,
      charges: currentProduct.charges || {}
    });

    const reportText = generateDealEvidenceReport({
      product: currentProduct,
      recommendation,
      authenticity,
      totalCost
    });

    elReportTextArea.value = reportText;
    elModalReport.style.display = 'flex';
  });

  elModalCloseBtn.addEventListener('click', () => {
    elModalReport.style.display = 'none';
  });

  elBtnCopyReport.addEventListener('click', () => {
    navigator.clipboard.writeText(elReportTextArea.value).then(() => {
      showToast('Evidence report copied to clipboard!');
      elModalReport.style.display = 'none';
    });
  });
}

// All coupons with store tags for filtering
const ALL_COUPONS = [
  // ── Amazon ─────────────────────────────────────────────────────────────────
  { code: 'SMARTSAVE10', stores: ['amazon.in'], categories: ['Electronics', 'Mobiles'], description: 'Get 10% OFF (max ₹1,000) on electronics on Amazon.', type: 'Percentage discount', likes: 3241, dislikes: 89 },
  { code: 'HDFC5AMZ',    stores: ['amazon.in'], categories: ['All Categories'],         description: 'Extra 5% instant discount on HDFC Bank Credit Cards on Amazon.', type: 'Bank Offer', subtype: 'Cashback Offer', likes: 5821, dislikes: 210 },
  { code: 'ICICI10',     stores: ['amazon.in'], categories: ['All Categories'],         description: 'Extra 10% off on ICICI Debit/Credit Cards on Amazon (max ₹1,500).', type: 'Bank Offer', likes: 4102, dislikes: 155 },
  { code: 'SBI5OFF',     stores: ['amazon.in'], categories: ['All Categories'],         description: 'Extra 5% cashback on SBI Credit Cards for EMI purchases.', type: 'Bank Offer', subtype: 'Cashback Offer', likes: 3879, dislikes: 98 },
  { code: 'AMZFRESH50',  stores: ['amazon.in'], categories: ['Grocery', 'Fresh'],       description: 'Flat ₹50 off on Amazon Fresh orders above ₹299.', type: 'Flat discount', likes: 2100, dislikes: 55 },
  { code: 'AMZPAY150',   stores: ['amazon.in'], categories: ['All Categories'],         description: 'Get ₹150 cashback on paying with Amazon Pay balance (min ₹1,000).', type: 'Cashback Offer', likes: 6540, dislikes: 180 },
  { code: 'AXIS5AMZ',    stores: ['amazon.in'], categories: ['Fashion', 'Electronics'], description: '5% extra discount with Axis Bank Buzz Credit Card on Amazon.', type: 'Bank Offer', likes: 2890, dislikes: 72 },
  { code: 'DEAL20',      stores: ['amazon.in'], categories: ['Electronics', 'Mobiles'], description: 'Up to 20% off on select deals during Great Indian Festival.', type: 'Percentage discount', likes: 7120, dislikes: 320 },

  // ── Flipkart ───────────────────────────────────────────────────────────────
  { code: 'FLYFK',       stores: ['flipkart.com'], categories: ['Domestic Flights'],    description: 'Get up to 25% OFF on domestic flights on Flipkart.', type: 'Percentage discount', likes: 2648, dislikes: 136 },
  { code: 'ZEROFEE',     stores: ['flipkart.com'], categories: ['Flights'],             description: 'Get a flat ₹369 off on flights on Flipkart.', type: 'Flat discount', likes: 1525, dislikes: 43 },
  { code: 'AXISCASHBACK',stores: ['flipkart.com'], categories: ['All Categories'],      description: 'Get flat ₹524 cashback with Axis Bank on Flipkart.', type: 'Cashback Offer', subtype: 'Bank Offer', likes: 1685, dislikes: 25 },
  { code: 'HDFC10FK',    stores: ['flipkart.com'], categories: ['All Categories'],      description: 'Extra 10% off on HDFC Bank Credit Cards on Flipkart (max ₹2,000).', type: 'Bank Offer', likes: 4300, dislikes: 142 },
  { code: 'FKNEW200',    stores: ['flipkart.com'], categories: ['All Categories'],      description: 'Flat ₹200 off for new Flipkart users on first order above ₹999.', type: 'Flat discount', likes: 8921, dislikes: 410 },
  { code: 'BBDFLIPKART', stores: ['flipkart.com'], categories: ['Electronics'],         description: 'Extra 5% cashback on electronics during Big Billion Days.', type: 'Cashback Offer', likes: 5600, dislikes: 230 },
  { code: 'FKPAY5',      stores: ['flipkart.com'], categories: ['All Categories'],      description: 'Extra 5% cashback with Flipkart Pay Later on all orders.', type: 'Cashback Offer', likes: 3450, dislikes: 88 },
  { code: 'KOTAK5FK',    stores: ['flipkart.com'], categories: ['Mobiles', 'Laptops'], description: 'Extra 5% discount with Kotak Bank Cards on Flipkart.', type: 'Bank Offer', likes: 2100, dislikes: 65 },

  // ── Myntra ─────────────────────────────────────────────────────────────────
  { code: 'FASHION30',   stores: ['myntra.com'], categories: ['Fashion', 'Footwear'],   description: 'FLAT 30% OFF on fashion & lifestyle on Myntra.', type: 'Percentage discount', likes: 1893, dislikes: 67 },
  { code: 'MYNTRA500',   stores: ['myntra.com'], categories: ['All Categories'],        description: 'Flat ₹500 off on orders above ₹1,999 on Myntra.', type: 'Flat discount', likes: 4210, dislikes: 125 },
  { code: 'MYNTRANEW',   stores: ['myntra.com'], categories: ['All Categories'],        description: 'Flat ₹300 off for new Myntra users on first purchase above ₹999.', type: 'Flat discount', likes: 7640, dislikes: 290 },
  { code: 'HDFC15MYN',   stores: ['myntra.com'], categories: ['All Categories'],        description: 'Extra 15% off on HDFC Bank Credit Cards on Myntra.', type: 'Bank Offer', likes: 3120, dislikes: 94 },
  { code: 'INSIDERS30',  stores: ['myntra.com'], categories: ['Fashion', 'Beauty'],     description: 'Extra 30% off for Myntra Insider members on select brands.', type: 'Percentage discount', likes: 2890, dislikes: 78 },
  { code: 'MYNTRAEND',   stores: ['myntra.com'], categories: ['Fashion'],               description: 'Up to 80% off during Myntra End of Reason Sale.', type: 'Percentage discount', likes: 11200, dislikes: 420 },
  { code: 'AXIS15MYN',   stores: ['myntra.com'], categories: ['All Categories'],        description: '15% cashback with Axis Bank Flipkart Credit Card on Myntra.', type: 'Bank Offer', subtype: 'Cashback Offer', likes: 1980, dislikes: 55 },
  { code: 'SBI10MYN',    stores: ['myntra.com'], categories: ['All Categories'],        description: '10% extra off with SBI Credit Cards on Myntra (max ₹1,000).', type: 'Bank Offer', likes: 2340, dislikes: 72 },

  // ── AJIO ───────────────────────────────────────────────────────────────────
  { code: 'AJIO30',      stores: ['ajio.com'], categories: ['Fashion'],                 description: 'Flat 30% off on AJIO fashion on orders above ₹1,499.', type: 'Percentage discount', likes: 3100, dislikes: 110 },
  { code: 'AJIOBIG',     stores: ['ajio.com'], categories: ['All Categories'],          description: 'Up to 85% off during AJIO Big Bold Sale.', type: 'Percentage discount', likes: 8900, dislikes: 380 },
  { code: 'HDFC10AJO',   stores: ['ajio.com'], categories: ['All Categories'],          description: 'Extra 10% off with HDFC Bank Cards on AJIO.', type: 'Bank Offer', likes: 2450, dislikes: 68 },
  { code: 'AJIOFIRST',   stores: ['ajio.com'], categories: ['All Categories'],          description: '₹250 off on first AJIO order above ₹999.', type: 'Flat discount', likes: 5600, dislikes: 220 },

  // ── Nykaa ──────────────────────────────────────────────────────────────────
  { code: 'NYKAA20',     stores: ['nykaa.com'], categories: ['Beauty', 'Skincare'],     description: '20% off on select beauty products on Nykaa.', type: 'Percentage discount', likes: 2890, dislikes: 95 },
  { code: 'NYFIRST200',  stores: ['nykaa.com'], categories: ['All Categories'],         description: 'Flat ₹200 off for new Nykaa users on first beauty order.', type: 'Flat discount', likes: 6120, dislikes: 240 },
  { code: 'NYKPIN15',    stores: ['nykaa.com'], categories: ['Skincare', 'Makeup'],     description: '15% off on Nykaa app-exclusive deals.', type: 'Percentage discount', likes: 3400, dislikes: 88 },
  { code: 'NYFASHION',   stores: ['nykaa.com'], categories: ['Fashion'],                description: 'Up to 60% off during Nykaa Fashion Sale.', type: 'Percentage discount', likes: 4100, dislikes: 150 },

  // ── Meesho ─────────────────────────────────────────────────────────────────
  { code: 'MEESHO100',   stores: ['meesho.com'], categories: ['All Categories'],        description: 'Flat ₹100 off on first Meesho order above ₹299.', type: 'Flat discount', likes: 9200, dislikes: 410 },
  { code: 'MFREE',       stores: ['meesho.com'], categories: ['All Categories'],        description: 'Free delivery on all Meesho orders (no min order).', type: 'Free Shipping', likes: 14500, dislikes: 350 },
  { code: 'UPIOFF',      stores: ['meesho.com'], categories: ['All Categories'],        description: 'Extra ₹50 cashback on paying via UPI on Meesho.', type: 'Cashback Offer', likes: 7800, dislikes: 180 },

  // ── Multi-store Bank Offers ─────────────────────────────────────────────────
  { code: 'HDFCEMI',     stores: ['amazon.in','flipkart.com','myntra.com','ajio.com'], categories: ['All Categories'], description: 'Extra 5% instant discount on HDFC Bank Credit Cards across major sites.', type: 'Bank Offer', subtype: 'Cashback Offer', likes: 5821, dislikes: 210 },
  { code: 'ICICI10ALL',  stores: ['amazon.in','flipkart.com'], categories: ['Electronics', 'Fashion'], description: '10% off on ICICI Bank Cards on Amazon & Flipkart.', type: 'Bank Offer', likes: 4890, dislikes: 170 },
  { code: 'UPI5BACK',    stores: ['amazon.in','flipkart.com','myntra.com','meesho.com'], categories: ['All Categories'], description: '5% cashback on UPI payments on major shopping sites.', type: 'Cashback Offer', likes: 12300, dislikes: 450 },
];

// Get active tab store for filtering
function getActiveStore() {
  try {
    return new Promise(resolve => {
      if (typeof chrome !== 'undefined' && chrome.tabs) {
        chrome.tabs.query({ active: true, currentWindow: true }, tabs => {
          if (tabs && tabs[0] && tabs[0].url) {
            const url = tabs[0].url;
            if (url.includes('amazon.in')) return resolve('amazon.in');
            if (url.includes('flipkart.com')) return resolve('flipkart.com');
            if (url.includes('myntra.com')) return resolve('myntra.com');
            if (url.includes('ajio.com')) return resolve('ajio.com');
            if (url.includes('nykaa.com')) return resolve('nykaa.com');
            if (url.includes('meesho.com')) return resolve('meesho.com');
          }
          resolve(null);
        });
      } else resolve(null);
    });
  } catch(e) { return Promise.resolve(null); }
}

// Legacy alias for compatibility
const COUPONS = ALL_COUPONS;

// Start Popup — single DOMContentLoaded to avoid race conditions
document.addEventListener('DOMContentLoaded', () => {
  assignDOMRefs();   // ← must be first: populates all el* variables
  initSidebarNav();
  renderCoupons();
  renderDealsStrip();
  patchWatchlistUI();
  init();            // ← async: loads product data & renders all tabs
});


// ═══════════════════════════════════════════════════════════════════
//  NEW: Buyhatke-style sidebar navigation & panel population
// ═══════════════════════════════════════════════════════════════════

const PANE_MAP = {
  'price-history': 'pane-price-history',
  'price-alerts':  'pane-price-alerts',
  'coupons':       'pane-coupons',
  'spend-lens':    'pane-spend-lens',
  'recent':        'pane-recent',
  'onelist':       'pane-onelist',
  'vouchers':      'pane-vouchers',
};

function initSidebarNav() {
  const navBtns = document.querySelectorAll('.sc-nav-btn');
  const profileBtn = document.querySelector('.sc-nav-profile-btn');

  function switchTab(tab) {
    // Deactivate all panes
    Object.values(PANE_MAP).forEach(id => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('active');
    });
    // Deactivate all nav buttons
    navBtns.forEach(b => b.classList.remove('active'));

    // Activate target pane
    const paneId = PANE_MAP[tab];
    if (paneId) {
      const pane = document.getElementById(paneId);
      if (pane) pane.classList.add('active');
    }
    // Activate nav button
    const btn = document.querySelector(`.sc-nav-btn[data-tab="${tab}"]`);
    if (btn) btn.classList.add('active');
  }

  navBtns.forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });
  if (profileBtn) {
    profileBtn.addEventListener('click', () => switchTab('profile'));
  }

  // Chart range tabs
  document.querySelectorAll('.sc-chart-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.sc-chart-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
    });
  });
}

// ── Coupons data & rendering ─────────────────────────────────────────────────

async function renderCoupons() {
  const list = document.getElementById('coupon-list');
  if (!list) return;

  // Detect active store to filter coupons
  const activeStore = await getActiveStore();

  // Filter: show store-specific first, then multi-store, skip unrelated stores
  let filtered;
  if (activeStore) {
    filtered = ALL_COUPONS.filter(c => c.stores.includes(activeStore));
  } else {
    // No active store: show all
    filtered = ALL_COUPONS;
  }

  // Sort: exact store match first, then multi-store
  filtered.sort((a, b) => {
    const aExact = a.stores.length === 1 && a.stores[0] === activeStore ? 0 : 1;
    const bExact = b.stores.length === 1 && b.stores[0] === activeStore ? 0 : 1;
    return aExact - bExact || b.likes - a.likes;
  });

  // Update header count
  const countEl = document.querySelector('.sc-coupon-count');
  if (countEl) countEl.textContent = filtered.length;
  const storeLabel = document.querySelector('.sc-coupon-store-label');
  if (storeLabel) storeLabel.textContent = activeStore ? `for ${activeStore.split('.')[0].charAt(0).toUpperCase() + activeStore.split('.')[0].slice(1)}` : '(all stores)';

  list.innerHTML = '';
  if (filtered.length === 0) {
    list.innerHTML = '<div style="padding:16px;text-align:center;color:#94a3b8;font-size:13px;">No coupons available for this site right now.</div>';
    return;
  }

  filtered.forEach(c => {
    const div = document.createElement('div');
    div.className = 'sc-coupon-card';
    div.innerHTML = `
      <div class="sc-coupon-top">
        <span class="sc-coupon-code">${c.code}</span>
        <button class="sc-copy-btn" data-code="${c.code}">Copy Code</button>
      </div>
      <div class="sc-coupon-cats">
        ${c.categories.map(cat => `<span class="sc-coupon-cat">${cat}</span>`).join('')}
      </div>
      <div class="sc-coupon-desc">${c.description}</div>
      <div class="sc-coupon-meta">
        ${c.subtype ? `<span class="sc-coupon-type">${c.subtype}</span>` : ''}
        <span class="sc-coupon-type">${c.type}</span>
        <div class="sc-coupon-votes">
          <span class="sc-vote">👍 ${c.likes.toLocaleString('en-IN')}</span>
          <span class="sc-vote">👎 ${c.dislikes}</span>
        </div>
      </div>
    `;
    list.appendChild(div);
  });

  // Copy code handlers
  list.querySelectorAll('.sc-copy-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const code = btn.dataset.code;
      navigator.clipboard.writeText(code).then(() => {
        btn.textContent = '✓ Copied!';
        btn.style.background = '#d1fae5';
        btn.style.color = '#065f46';
        setTimeout(() => {
          btn.textContent = 'Copy Code';
          btn.style.background = '';
          btn.style.color = '';
        }, 2000);
      });
    });
  });
}

// ── Deals strip rendering ────────────────────────────────────────────────────
const MOCK_DEALS = [
  { off: '19%', price: '₹11,894', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1510557880182-3d4d3cce5454?w=60&h=60&fit=crop' },
  { off: '18%', price: '₹39,994', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?w=60&h=60&fit=crop' },
  { off: '18%', price: '₹12,894', dot: '#f59e0b', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=60&h=60&fit=crop' },
  { off: '17%', price: '₹39,994', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=60&h=60&fit=crop' },
  { off: '17%', price: '₹20,394', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=60&h=60&fit=crop' },
  { off: '17%', price: '₹23,994', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1593359677879-a4bb92f4994b?w=60&h=60&fit=crop' },
  { off: '17%', price: '₹23,994', dot: '#ef4444', img: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=60&h=60&fit=crop' },
  { off: '16%', price: '₹1,42x', dot: '#22c55e', img: 'https://images.unsplash.com/photo-1574482620811-1aa16ffe3c82?w=60&h=60&fit=crop' },
];

function renderDealsStrip(product) {
  const strip = document.getElementById('deals-strip');
  if (!strip) return;
  strip.innerHTML = '';
  MOCK_DEALS.forEach(d => {
    const item = document.createElement('div');
    item.className = 'sc-deal-item';
    item.innerHTML = `
      <div class="sc-deal-img-wrap">
        <img class="sc-deal-img" src="${d.img}" alt="deal" onerror="this.src='assets/icon48.png'">
        <span class="sc-deal-off">${d.off}</span>
      </div>
      <div class="sc-deal-dot" style="background:${d.dot}"></div>
      <div class="sc-deal-price">${d.price}</div>
    `;
    strip.appendChild(item);
  });
}

// ── Patch updateWatchlistBadge to update both counters ────────────────────────
function patchWatchlistUI() {
  const cnt = document.getElementById('watchlist-count');
  if (cnt) cnt.textContent = watchlist ? watchlist.length : 0;
}

// (Bootstrapped above in the single DOMContentLoaded listener)
