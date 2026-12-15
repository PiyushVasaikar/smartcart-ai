# SmartCart AI — Architecture & Design Document

SmartCart AI is an explainable shopping intelligence browser extension built on Chrome Manifest V3. It transforms ordinary price tracking into a transparent, consumer-advocate decision engine.

```
                          ┌───────────────────────────┐
                          │   SmartCart AI (MV3)      │
                          └─────────────┬─────────────┘
                                        │
             ┌──────────────────────────┼───────────────────────────┐
             │                          │                           │
             ▼                          ▼                           ▼
    ┌─────────────────┐        ┌─────────────────┐         ┌─────────────────┐
    │  Content Script │        │  Popup & UI     │         │ Background SW   │
    │  & Store        │◄──────►│  5 Tabs / Modal │◄───────►│ Alarms / Badge  │
    │  Adapters       │        │  SVG Chart      │         │ Notifications   │
    └────────┬────────┘        └────────┬────────┘         └────────┬────────┘
             │                          │                           │
             │                          ▼                           │
             │                 ┌─────────────────┐                  │
             │                 │ Intelligence    │                  │
             │                 │ Engine          │                  │
             │                 │ - Authenticity  │                  │
             │                 │ - Buy/Wait/Skip │                  │
             │                 │ - Total Cost    │                  │
             │                 │ - Regret Guard  │                  │
             │                 └────────┬────────┘                  │
             │                          │                           │
             └──────────────────────────┼───────────────────────────┘
                                        │
                                        ▼
                               ┌─────────────────┐
                               │ Unified Storage │
                               │ chrome.storage  │
                               │ / localStorage  │
                               └─────────────────┘
```

---

## 1. System Layers

### A. Presentation Layer (`popup.html`, `popup.css`, `popup.js`, `options.html`)
- **Modern Design System**: Built with accessible contrast ratios, rounded cards, slate/navy backgrounds, violet/emerald/amber semantic status chips.
- **Tabbed Experience**:
  - **Intelligence**: Primary recommendation banner (`BUY`, `WAIT`, `SKIP`), deal authenticity meter (0-100), baseline discount comparison, timeline urgency selector, and target-price presets.
  - **Price History**: Interactive zero-dependency SVG chart rendering historical trends, lowest/average/highest markers, and target threshold lines with hover tooltips.
  - **Cost & Regret**: Total cost breakdown (base price - coupons - card discounts + shipping) and a Shopping Regret Reducer measuring budget share.
  - **Trust Center**: Explicit audit log showing data source, freshness, product match confidence, and algorithmic factors.
  - **Watchlist**: Tracked items with live target-price status badges (`Target Met!` vs `Watching`).
- **Options & Privacy Page**: User budget limits, default currency, notification preferences, JSON export, and complete local data purge controls.

### B. Store Integration Layer (`content/store-adapters/`)
- **Base Store Adapter**: Defines the contract for all e-commerce extractors (`canHandle`, `cleanPrice`, `safeQueryText`, `safeQueryAttr`).
- **Amazon India Adapter (`amazon-in.js`)**: Extracts ASIN, canonical titles, current buybox price, MRP list price, high-resolution product imagery, and star ratings using fallback selectors resilient to DOM changes.
- **Flipkart Adapter (`flipkart.js`)**: Resolves product IDs (PID), current selling price, MRP, and product category.
- **In-Page Floating Pill**: Non-intrusive bottom-right pill showing current detected price with 1-click watchlist tracking.

### C. Intelligence Engine (`shared/engine.js`)
- **Statistical Analyzer**: Computes moving average, median, true minimum, maximum, and percentage deviations over dynamic observation windows.
- **Smart Deal Authenticity Analyzer**:
  - Isolates observations older than 14 days to compute a true historical baseline.
  - Examines the 3-14 day pre-sale window to detect artificial price hikes designed to make festive discounts appear larger than they are.
  - Classifies deals into `Genuine Deal`, `Fair Price`, `Suspicious Pre-Sale Spike`, `Higher Than Normal`, or `Insufficient History`.
- **Personal Shopping Decision Engine**:
  - Implements an explainable decision matrix combining urgency, target prices, historical extremes, and monthly budget constraints.
- **Total Cost Calculator**:
  - Factors in clip coupons, instant bank card offers, delivery fees, and taxes to derive the actual checkout total.
- **Shopping Regret Reducer**:
  - Evaluates impulse risk based on user-configured monthly budget share and enforces a 24-hour cooling-off suggestion on high-value purchases.
- **Deal Evidence Report**:
  - Formats an auditable, shareable text/markdown dossier that shoppers can export or send to friends before purchasing.

### D. Data Persistence & Service Worker (`shared/storage.js`, `background.js`)
- **Unified Storage Service**: Transparently routes reads and writes to `chrome.storage.local` with automatic fallback to `localStorage` or in-memory storage for standalone previews.
- **Background Worker**: Handles periodic `chrome.alarms` to evaluate watchlist target prices and update the extension icon badge without keeping persistent processes in memory.

---

## 2. Security & Manifest V3 Compliance
- **No Remote Code Execution**: All charts and renderers are self-contained SVG modules. Zero external CDNs or dynamic `eval()` scripts.
- **Strict Least-Privilege Permissions**:
  - Permissions: `"storage"`, `"alarms"`.
  - Host Permissions: Scoped exclusively to supported shopping domains (`*.amazon.in`, `*.flipkart.com`).
  - No access to browsing history, passwords, or checkout forms.
