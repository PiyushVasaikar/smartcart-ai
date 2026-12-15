/**
 * SmartCart AI - Core Constants & Enums
 */

export const VERDICTS = {
  BUY: 'BUY',
  WAIT: 'WAIT',
  SKIP: 'SKIP'
};

export const AUTHENTICITY_LABELS = {
  GENUINE_DEAL: 'Genuine Deal',
  FAIR_PRICE: 'Fair Price',
  SUSPICIOUS_HIKE: 'Suspicious Pre-Sale Spike',
  OVERPRICED: 'Higher Than Normal',
  INSUFFICIENT_DATA: 'Insufficient History'
};

export const CONFIDENCE_LEVELS = {
  HIGH: 'High Confidence',
  MEDIUM: 'Moderate Confidence',
  LOW: 'Preliminary Data'
};

export const DATA_SOURCES = {
  LIVE_OBSERVATION: 'Live Page Observation',
  CACHED_HISTORY: 'Local Historical Cache',
  SAMPLE_DEMO: 'Demonstration Dataset (Local)'
};

export const STORAGE_KEYS = {
  WATCHLIST: 'smartcart_watchlist_v1',
  PREFERENCES: 'smartcart_preferences_v1',
  ALERTS: 'smartcart_alerts_v1',
  HISTORY: 'smartcart_price_history_v1'
};

export const DEFAULT_PREFERENCES = {
  currency: 'INR',
  currencySymbol: '₹',
  defaultTargetDropPercent: 10,
  monthlyBudget: 25000,
  enableNotifications: true,
  checkFrequencyHours: 12,
  userUrgency: 'moderate', // 'immediate' | 'moderate' | 'flexible'
  showBadgeOnStores: true
};
