/**
 * SmartCart AI - Unified Storage Service
 * Works seamlessly with chrome.storage.local with automatic fallback to localStorage or in-memory
 */

import { STORAGE_KEYS, DEFAULT_PREFERENCES } from './constants.js';

class StorageService {
  constructor() {
    this.isChromeStorageAvailable = typeof chrome !== 'undefined' && chrome.storage && chrome.storage.local;
    this.memoryFallback = new Map();
  }

  async get(key, defaultValue = null) {
    if (this.isChromeStorageAvailable) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.get([key], (result) => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('[SmartCart Storage] chrome.storage error:', chrome.runtime.lastError);
              resolve(this._getFromLocalOrMemory(key, defaultValue));
            } else {
              resolve(result[key] !== undefined ? result[key] : defaultValue);
            }
          });
        } catch (e) {
          console.warn('[SmartCart Storage] Exception reading chrome.storage:', e);
          resolve(this._getFromLocalOrMemory(key, defaultValue));
        }
      });
    }
    return this._getFromLocalOrMemory(key, defaultValue);
  }

  async set(key, value) {
    if (this.isChromeStorageAvailable) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.set({ [key]: value }, () => {
            if (chrome.runtime && chrome.runtime.lastError) {
              console.warn('[SmartCart Storage] chrome.storage write error:', chrome.runtime.lastError);
              this._setToLocalOrMemory(key, value);
            }
            resolve(true);
          });
        } catch (e) {
          console.warn('[SmartCart Storage] Exception writing chrome.storage:', e);
          this._setToLocalOrMemory(key, value);
          resolve(true);
        }
      });
    }
    this._setToLocalOrMemory(key, value);
    return Promise.resolve(true);
  }

  async remove(key) {
    if (this.isChromeStorageAvailable) {
      return new Promise((resolve) => {
        try {
          chrome.storage.local.remove([key], () => {
            this._removeFromLocalOrMemory(key);
            resolve(true);
          });
        } catch (e) {
          this._removeFromLocalOrMemory(key);
          resolve(true);
        }
      });
    }
    this._removeFromLocalOrMemory(key);
    return Promise.resolve(true);
  }

  _getFromLocalOrMemory(key, defaultValue) {
    if (typeof localStorage !== 'undefined') {
      try {
        const item = localStorage.getItem(key);
        return item ? JSON.parse(item) : defaultValue;
      } catch (e) {
        return defaultValue;
      }
    }
    return this.memoryFallback.has(key) ? this.memoryFallback.get(key) : defaultValue;
  }

  _setToLocalOrMemory(key, value) {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return;
      } catch (e) {
        // Fall through to memory
      }
    }
    this.memoryFallback.set(key, value);
  }

  _removeFromLocalOrMemory(key) {
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    }
    this.memoryFallback.delete(key);
  }

  // --- High Level Domain Operations ---

  async getWatchlist() {
    const list = await this.get(STORAGE_KEYS.WATCHLIST, []);
    return Array.isArray(list) ? list : [];
  }

  async addToWatchlist(product) {
    if (!product || !product.id) return false;
    const list = await this.getWatchlist();
    const existingIndex = list.findIndex(item => item.id === product.id);

    const itemToSave = {
      ...product,
      addedAt: existingIndex >= 0 ? list[existingIndex].addedAt : Date.now(),
      updatedAt: Date.now(),
      targetPrice: product.targetPrice || product.currentPrice
    };

    if (existingIndex >= 0) {
      list[existingIndex] = itemToSave;
    } else {
      list.unshift(itemToSave);
    }

    await this.set(STORAGE_KEYS.WATCHLIST, list);
    return itemToSave;
  }

  async removeFromWatchlist(productId) {
    const list = await this.getWatchlist();
    const filtered = list.filter(item => item.id !== productId);
    await this.set(STORAGE_KEYS.WATCHLIST, filtered);
    return true;
  }

  async updateTargetPrice(productId, newTargetPrice) {
    const list = await this.getWatchlist();
    const item = list.find(it => it.id === productId);
    if (item) {
      item.targetPrice = Number(newTargetPrice);
      item.updatedAt = Date.now();
      await this.set(STORAGE_KEYS.WATCHLIST, list);
      return item;
    }
    return null;
  }

  async isProductWatchlisted(productId) {
    const list = await this.getWatchlist();
    return list.some(item => item.id === productId);
  }

  async getPreferences() {
    const prefs = await this.get(STORAGE_KEYS.PREFERENCES, {});
    return { ...DEFAULT_PREFERENCES, ...prefs };
  }

  async savePreferences(newPrefs) {
    const current = await this.getPreferences();
    const updated = { ...current, ...newPrefs };
    await this.set(STORAGE_KEYS.PREFERENCES, updated);
    return updated;
  }

  async getAlertHistory() {
    return await this.get(STORAGE_KEYS.ALERTS, []);
  }

  async logAlert(alert) {
    const alerts = await this.getAlertHistory();
    alerts.unshift({
      id: 'alert_' + Date.now(),
      timestamp: Date.now(),
      ...alert
    });
    // Keep last 50 alerts
    await this.set(STORAGE_KEYS.ALERTS, alerts.slice(0, 50));
  }

  async clearAllData() {
    await this.remove(STORAGE_KEYS.WATCHLIST);
    await this.remove(STORAGE_KEYS.PREFERENCES);
    await this.remove(STORAGE_KEYS.ALERTS);
    await this.remove(STORAGE_KEYS.HISTORY);
    return true;
  }
}

export const storage = new StorageService();
