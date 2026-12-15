/**
 * SmartCart AI - Background Service Worker (Manifest V3)
 * Manages periodic alarms, notification alerts, and badge indicators.
 */

const DEFAULT_PREFERENCES = {
  currency: 'INR',
  currencySymbol: '₹',
  defaultTargetDropPercent: 10,
  monthlyBudget: 25000,
  enableNotifications: true,
  checkFrequencyHours: 12,
  userUrgency: 'moderate',
  showBadgeOnStores: true
};

// Initialize extension defaults on installation
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('[SmartCart AI] Extension installed/updated:', details.reason);

  // Set default preferences if not yet present
  chrome.storage.local.get(['smartcart_preferences_v1'], (result) => {
    if (!result.smartcart_preferences_v1) {
      chrome.storage.local.set({ smartcart_preferences_v1: DEFAULT_PREFERENCES });
    }
  });

  // Setup periodic price-checking alarm (every 60 minutes for local testing)
  chrome.alarms.create('smartcart_price_check', {
    periodInMinutes: 60
  });

  // Set initial badge
  chrome.action.setBadgeBackgroundColor({ color: '#4F46E5' });
});

// Periodic alarm handler for price alerts
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name === 'smartcart_price_check') {
    checkWatchlistAlerts();
  }
});

async function checkWatchlistAlerts() {
  chrome.storage.local.get(['smartcart_watchlist_v1', 'smartcart_preferences_v1'], (res) => {
    const list = res.smartcart_watchlist_v1 || [];
    const prefs = res.smartcart_preferences_v1 || DEFAULT_PREFERENCES;

    if (!Array.isArray(list) || list.length === 0) return;

    let targetMetCount = 0;
    list.forEach(item => {
      if (item.targetPrice && item.currentPrice <= item.targetPrice) {
        targetMetCount++;
      }
    });

    if (targetMetCount > 0) {
      chrome.action.setBadgeText({ text: String(targetMetCount) });
      chrome.action.setBadgeBackgroundColor({ color: '#10B981' });

      // Optional desktop notification
      if (prefs.enableNotifications && chrome.notifications) {
        chrome.notifications.create('price_drop_' + Date.now(), {
          type: 'basic',
          iconUrl: 'assets/icon128.png',
          title: 'SmartCart AI — Target Price Reached!',
          message: `${targetMetCount} item(s) on your watchlist reached their target price!`,
          priority: 2
        });
      }
    } else {
      chrome.action.setBadgeText({ text: '' });
    }
  });
}

// Handle messages from content script or popup
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'PILL_CLICKED') {
    console.log('[SmartCart AI] In-page pill clicked for item:', message.product?.title);
    sendResponse({ received: true });
  } else if (message.type === 'TRIGGER_ALERTS_CHECK') {
    checkWatchlistAlerts();
    sendResponse({ status: 'ok' });
  }
  return true;
});
