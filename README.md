# 🛒 SmartCart AI — Intelligent Shopping Companion

> **A full-stack, portfolio-quality project: Chrome Extension (MV3) + REST API Backend + React Dashboard**

![CI Status](https://img.shields.io/badge/Tests-52%20Passed-10B981)
![Chrome MV3](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?logo=googlechrome&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-v24-339933?logo=node.js)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![SQLite](https://img.shields.io/badge/SQLite-Prisma%20ORM-003B57?logo=sqlite)
![Privacy First](https://img.shields.io/badge/Privacy-First%20Architecture-6366F1)

---

## 📐 Architecture Overview

```
smartcart-ai/
├── extension/          ← Chrome MV3 Extension (Popup, Content Scripts, Background SW)
│   ├── shared/         ← Core engine: statistics, authenticity analyzer, recommendation
│   ├── content/        ← In-page product extractor + floating pill (Amazon, Flipkart)
│   └── assets/         ← Icons (16/32/48/128px PNG)
│
├── backend/            ← Node.js + Express REST API
│   ├── src/
│   │   ├── routes/     ← /api/products  /api/watchlist  /api/health
│   │   ├── services/   ← priceEngine.js (standalone intelligence logic)
│   │   ├── repositories/ ← Prisma DB queries
│   │   └── middleware/ ← Error handling, input validation
│   ├── prisma/         ← SQLite schema + seed script
│   └── tests/          ← Unit + HTTP integration tests
│
├── web/                ← React + Vite dashboard
│   └── src/
│       ├── pages/      ← Overview, Products, Watchlist, Alerts, Compare
│       ├── components/ ← Recharts charts, shared UI atoms
│       ├── hooks/      ← useToast, useApi
│       └── services/   ← API client, utility formatters
│
├── tests/              ← Extension-level unit tests (Node native runner)
└── .github/workflows/  ← GitHub Actions CI (tests + build on every push)
```

---

## 🚀 Quick Start — All Three Systems

### Prerequisites
- Node.js v18 or newer (v24.x confirmed working)
- Google Chrome

---

### 1️⃣ Chrome Extension (no server needed)

1. Open Chrome → `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select `D:\smartcart-ai\extension`
5. Pin the extension and click it — the popup opens instantly with demo data

> The extension works fully offline with realistic sample products (Sony WH-1000XM5, iPhone 15 with fake spike detection, etc.)

---

### 2️⃣ Backend REST API

```powershell
cd D:\smartcart-ai\backend

# Install dependencies (first time only)
npm.cmd install
npm.cmd install-scripts approve @prisma/client prisma @prisma/engines

# Set up database
node node_modules/prisma/build/index.js generate
node node_modules/prisma/build/index.js db push
node prisma/seed.js

# Start server
node src/server.js
```

Server runs at **http://localhost:3001**

**Quick test:**
```
http://localhost:3001/api/health
http://localhost:3001/api/products
http://localhost:3001/api/stats
```

---

### 3️⃣ Web Dashboard

```powershell
cd D:\smartcart-ai\web

# Install dependencies (first time only)
npm.cmd install
npm.cmd install-scripts approve esbuild

# Start dev server (backend must be running)
node node_modules/vite/bin/vite.js
```

Dashboard opens at **http://localhost:5173**

> API calls are automatically proxied from the dashboard to the backend via Vite's proxy config.

---

## 🧪 Test Results

```
Extension Tests:     26 passed / 0 failed
Backend Tests:       26 passed / 0 failed (14 unit + 12 HTTP integration)
──────────────────────────────────────────
Total:               52 passed / 0 failed
```

### Run all tests:

```powershell
# Extension tests (no server needed)
cd D:\smartcart-ai
node --test tests/*.test.js

# Backend unit + integration tests (start server first)
cd D:\smartcart-ai\backend
node src/server.js         # in one terminal
node --test tests/*.test.js  # in another terminal
```

---

## 📡 API Reference

### Products
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/products` | Paginated list (`?page=1&limit=20&store=&category=`) |
| `POST` | `/api/products` | Create/upsert product |
| `GET` | `/api/products/:id` | Product with full price history |
| `DELETE` | `/api/products/:id` | Delete product |
| `POST` | `/api/products/:id/observations` | Record price observation (`{price, listPrice, source}`) |
| `GET` | `/api/products/:id/history` | Price history (`?days=90`) |
| `GET` | `/api/products/:id/analysis` | Full statistical analysis + deal authenticity |
| `GET` | `/api/products/:id/recommendation` | Buy/Wait/Skip (`?targetPrice=&urgency=&monthlyBudget=`) |
| `GET` | `/api/products/:id/compare/:otherId` | Compare two products |

### Watchlist
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/watchlist` | Full watchlist with current prices |
| `POST` | `/api/watchlist` | Add to watchlist (`{productId, targetPrice}`) |
| `PATCH` | `/api/watchlist/:id` | Update target price (`{targetPrice}`) |
| `DELETE` | `/api/watchlist/:id` | Remove from watchlist |
| `GET` | `/api/watchlist/alerts` | Alert history (`?unreadOnly=true`) |
| `PATCH` | `/api/watchlist/alerts/:id/read` | Mark alert as read |
| `POST` | `/api/watchlist/alerts/mark-all-read` | Mark all as read |

### System
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/health` | Health check + DB status |
| `GET` | `/api/stats` | Dashboard summary counts |

---

## 🌟 What Makes SmartCart AI Different

| Problem | How SmartCart AI Solves It |
|---------|---------------------------|
| **Fake "50% OFF" claims** | Analyses 14+ day price baseline; flags artificial pre-sale hikes with evidence |
| **Misleading MRP comparisons** | Computes true discount vs. historical baseline, not vs. seller's MRP |
| **Impulse purchases** | Shopping Regret Reducer checks budget share and enforces 24h cooling-off |
| **Total cost confusion** | Adds coupon clips + bank offers − shipping to show real checkout cost |
| **One-size-fits-all advice** | Personalises Buy/Wait/Skip by urgency timeline, target price, and budget |
| **Black-box recommendations** | Every recommendation shows the exact factors behind it (Trust Center) |
| **Variant mismatch traps** | Variant engine detects 128GB vs 256GB model before price comparison |
| **CDN dependency in MV3** | Self-contained pure-SVG chart renderer, zero external script loading |

---

## 🗺 Feature Status

| Feature | Status |
|---------|--------|
| Chrome MV3 Extension with full popup UI | ✅ Complete |
| Smart Deal Authenticity Analyzer | ✅ Complete + Tested |
| Buy / Wait / Skip Decision Engine | ✅ Complete + Tested |
| Pure-SVG Price History Chart | ✅ Complete |
| Watchlist + Target Price Alerts | ✅ Complete |
| Total Cost Calculator | ✅ Complete + Tested |
| Shopping Regret Reducer | ✅ Complete + Tested |
| Trust Center & Transparency | ✅ Complete |
| Deal Evidence Report (shareable) | ✅ Complete |
| Product Variant Matcher | ✅ Complete + Tested |
| Amazon India + Flipkart Adapters | ✅ Complete |
| Settings + Privacy Controls | ✅ Complete |
| REST API (Express + Prisma + SQLite) | ✅ Complete + Tested |
| HTTP Integration Tests (live API) | ✅ Complete — 12 tests |
| React Web Dashboard | ✅ Complete + Builds |
| Overview with live stat cards | ✅ Complete |
| Products page with analysis panel | ✅ Complete |
| Watchlist with inline target editing | ✅ Complete |
| Alerts page with mark-as-read | ✅ Complete |
| Compare page (side-by-side analysis) | ✅ Complete |
| GitHub Actions CI Pipeline | ✅ Complete |
| PostgreSQL migration (production) | 🔜 Future (schema ready) |
| Price crawl worker / scheduled jobs | 🔜 Future |
| Email / push alert delivery | 🔜 Future |

---

## 🔒 Environment Variables

```bash
# backend/.env
DATABASE_URL="file:./dev.db"   # SQLite (dev) | postgresql://... (prod)
PORT=3001
CORS_ORIGIN=http://localhost:5173
NODE_ENV=development
```

---

## 💼 Interview Talking Points

- **Why Manifest V3?** Background pages replaced by service workers, requiring alarm-based polling rather than long-lived connections — better memory and security.
- **Why pure-SVG charts instead of Chart.js?** MV3 CSP blocks remotely loaded scripts. Building an internal SVG generator ensures zero external dependencies and sub-millisecond rendering.
- **Why SQLite + Prisma?** Zero config for local development; the same Prisma schema works with PostgreSQL in production by changing one environment variable.
- **Pre-sale spike detection algorithm:** Isolates observations older than 14 days as the baseline, then compares the 2-14 day pre-sale window. A rise ≥8% that results in a "discounted" price near the original baseline is flagged.
- **Separation of concerns:** The intelligence engine is a standalone pure-function module shared between the extension (browser), backend (Node.js), and tested independently with no mocking.
