/**
 * SmartCart AI - Options & Settings Controller
 */

import { storage } from './shared/storage.js';

const elCurrency = document.getElementById('currency-select');
const elBudget = document.getElementById('budget-input');
const elUrgency = document.getElementById('urgency-select');
const elNotifications = document.getElementById('toggle-notifications');
const elBadge = document.getElementById('toggle-badge');
const elFreq = document.getElementById('freq-select');
const elBtnSave = document.getElementById('btn-save-settings');
const elSaveStatus = document.getElementById('save-status');
const elBtnExportJson = document.getElementById('btn-export-json');
const elBtnClearAll = document.getElementById('btn-clear-all');

async function loadSettings() {
  const prefs = await storage.getPreferences();
  
  elCurrency.value = prefs.currency || 'INR';
  elBudget.value = prefs.monthlyBudget || 25000;
  elUrgency.value = prefs.userUrgency || 'moderate';
  elNotifications.checked = prefs.enableNotifications !== false;
  elBadge.checked = prefs.showBadgeOnStores !== false;
  elFreq.value = String(prefs.checkFrequencyHours || 12);
}

async function saveSettings() {
  const newPrefs = {
    currency: elCurrency.value,
    currencySymbol: elCurrency.value === 'USD' ? '$' : elCurrency.value === 'EUR' ? '€' : '₹',
    monthlyBudget: Number(elBudget.value) || 25000,
    userUrgency: elUrgency.value,
    enableNotifications: elNotifications.checked,
    showBadgeOnStores: elBadge.checked,
    checkFrequencyHours: Number(elFreq.value)
  };

  await storage.savePreferences(newPrefs);

  elSaveStatus.textContent = 'Settings saved successfully!';
  setTimeout(() => {
    elSaveStatus.textContent = '';
  }, 2500);
}

async function exportWatchlist() {
  const watchlist = await storage.getWatchlist();
  const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(watchlist, null, 2));
  const downloadAnchor = document.createElement('a');
  downloadAnchor.setAttribute('href', dataStr);
  downloadAnchor.setAttribute('download', `smartcart-watchlist-${new Date().toISOString().slice(0, 10)}.json`);
  document.body.appendChild(downloadAnchor);
  downloadAnchor.click();
  downloadAnchor.remove();
}

async function clearAllData() {
  const confirmed = confirm('Are you sure you want to clear all SmartCart AI data? This will remove all watchlisted items and reset your preferences.');
  if (confirmed) {
    await storage.clearAllData();
    await loadSettings();
    alert('All local SmartCart AI data has been reset.');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  loadSettings();
  elBtnSave.addEventListener('click', saveSettings);
  elBtnExportJson.addEventListener('click', exportWatchlist);
  elBtnClearAll.addEventListener('click', clearAllData);
});
