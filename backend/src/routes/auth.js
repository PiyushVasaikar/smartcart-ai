/**
 * SmartCart AI Backend — Authentication & Customer Account Persistence Router
 * 
 * Endpoints:
 * POST /api/auth/signup        — Register new customer account with password & ₹250 bonus
 * POST /api/auth/login         — Authenticate customer email & password
 * POST /api/auth/google        — Authenticate or register via Google Identity
 * GET  /api/auth/me            — Retrieve current user account details from backend
 * POST /api/auth/upgrade-plan  — Upgrade user plan (VIP / Elite) & credit welcome bonus
 * GET  /api/auth/orders        — Retrieve customer's isolated voucher orders
 * POST /api/auth/orders        — Record new gift card voucher purchase
 * GET  /api/auth/users         — Admin list of registered accounts
 */

import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = Router();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Database file path: backend/data/users.json
const DATA_DIR = path.join(__dirname, '../../data');
const USERS_FILE = path.join(DATA_DIR, 'users.json');
const PLAN_REQUESTS_FILE = path.join(DATA_DIR, 'plan_requests.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Initial seed plan requests
const DEFAULT_PLAN_REQUESTS = [
  {
    id: 'PLN-REQ-101',
    userEmail: 'rahul.sharma@gmail.com',
    userName: 'Rahul Sharma',
    plan: 'vip',
    billingCycle: 'annual',
    amount: 199,
    paymentMethod: 'UPI (Google Pay)',
    transactionRef: 'UPI-928410294810',
    status: 'approved',
    bonusCredits: 500,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    verifiedAt: new Date(Date.now() - 86400000).toISOString(),
    verifiedBy: 'admin@smartcart.ai',
    notes: 'Verified via ICICI UPI Settlement'
  }
];

function loadPlanRequests() {
  try {
    if (!fs.existsSync(PLAN_REQUESTS_FILE)) {
      savePlanRequests(DEFAULT_PLAN_REQUESTS);
      return DEFAULT_PLAN_REQUESTS;
    }
    const data = fs.readFileSync(PLAN_REQUESTS_FILE, 'utf8');
    return JSON.parse(data);
  } catch (err) {
    console.error('[AUTH] Error loading plan requests:', err.message);
    return DEFAULT_PLAN_REQUESTS;
  }
}

function savePlanRequests(reqs) {
  try {
    fs.writeFileSync(PLAN_REQUESTS_FILE, JSON.stringify(reqs, null, 2), 'utf8');
  } catch (err) {
    console.error('[AUTH] Error saving plan requests:', err.message);
  }
}

let planRequestsCache = loadPlanRequests();

// Initial seed accounts
const DEFAULT_ACCOUNTS = [
  {
    id: 'ADM-MASTER-01',
    name: 'Platform Administrator',
    email: 'admin@smartcart.ai',
    password: 'admin123',
    role: 'admin',
    plan: 'elite',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
    walletBalance: 50000,
    totalSaved: 42000,
    joinedDate: 'Jan 2026',
    orders: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
  {
    id: 'USR-RAHUL-01',
    name: 'Rahul Sharma',
    email: 'rahul.sharma@gmail.com',
    password: 'password123',
    role: 'customer',
    plan: 'vip',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&h=100&fit=crop',
    walletBalance: 1250,
    totalSaved: 8420,
    joinedDate: 'Jan 2026',
    orders: [
      {
        id: 'ORD-89421',
        brandId: 'amazon-pay',
        brandName: 'Amazon Pay',
        brandLogo: '/logos/amazon-pay.svg',
        amount: 500,
        paidAmount: 497.5,
        discountPercent: 0.5,
        code: 'AMZN-9824-7102-4581',
        pin: '839201',
        status: 'Active',
        paymentMethod: 'UPI (Google Pay)',
        purchasedAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
        userEmail: 'rahul.sharma@gmail.com',
      },
      {
        id: 'ORD-87103',
        brandId: 'flipkart',
        brandName: 'Flipkart',
        brandLogo: '/logos/flipkart.png',
        amount: 1000,
        paidAmount: 980,
        discountPercent: 2.0,
        code: 'FKRT-1928-4019-3382',
        pin: '501928',
        status: 'Active',
        paymentMethod: 'UPI (PhonePe)',
        purchasedAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
        userEmail: 'rahul.sharma@gmail.com',
      },
    ],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  },
];

// Helper: load users from JSON file
function loadUsers() {
  try {
    if (fs.existsSync(USERS_FILE)) {
      const data = fs.readFileSync(USERS_FILE, 'utf8');
      const parsed = JSON.parse(data);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch (err) {
    console.error('Error reading users.json, using defaults:', err.message);
  }
  // Initialize with defaults if empty
  saveUsers(DEFAULT_ACCOUNTS);
  return DEFAULT_ACCOUNTS;
}

// Helper: save users to JSON file
function saveUsers(users) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
  } catch (err) {
    console.error('Error writing users.json:', err.message);
  }
}

// In-memory cache
let accountsCache = loadUsers();

// Helper: strip password for response safety
function safeUser(user) {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
}

// ── 1. POST /api/auth/signup ─────────────────────────────────────────────────
router.post('/signup', (req, res) => {
  try {
    const { name, email, password } = req.body || {};
    const normEmail = (email || '').trim().toLowerCase();

    if (!normEmail || !normEmail.includes('@')) {
      return res.status(400).json({ success: false, error: 'A valid email address is required.' });
    }
    if (!password || password.length < 6) {
      return res.status(400).json({ success: false, error: 'Password must be at least 6 characters.' });
    }

    accountsCache = loadUsers();
    const existing = accountsCache.find(u => u.email.toLowerCase() === normEmail);
    if (existing) {
      return res.status(409).json({
        success: false,
        error: 'An account with this email already exists. Please sign in instead.'
      });
    }

    const displayName = (name || '').trim() || normEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const newUser = {
      id: 'USR-' + Math.floor(10000 + Math.random() * 90000),
      name: displayName,
      email: normEmail,
      password: String(password).trim(),
      role: 'customer',
      plan: 'free',
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`,
      walletBalance: 250, // Welcome ₹250 bonus credit
      totalSaved: 0,
      joinedDate: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      orders: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    accountsCache.push(newUser);
    saveUsers(accountsCache);

    console.log(`[AUTH] ✓ New customer account registered: ${normEmail} (${displayName}) with ₹250 bonus`);
    return res.status(201).json({
      success: true,
      user: safeUser(newUser),
      message: 'Account successfully registered! ₹250 welcome bonus credited.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Signup failed: ' + err.message });
  }
});

// ── 2. POST /api/auth/login ──────────────────────────────────────────────────
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normEmail = (email || '').trim().toLowerCase();
    const normPass = String(password || '').trim();

    if (!normEmail) {
      return res.status(400).json({ success: false, error: 'Email address is required.' });
    }
    if (!normPass) {
      return res.status(400).json({ success: false, error: 'Password is required.' });
    }

    accountsCache = loadUsers();
    const user = accountsCache.find(u => u.email.toLowerCase() === normEmail);

    if (!user) {
      return res.status(404).json({
        success: false,
        notFound: true,
        error: 'No account found with this email. Please click "Sign Up" to create an account.'
      });
    }

    if (user.password !== normPass) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect password. Please verify and try again.'
      });
    }

    console.log(`[AUTH] ✓ Customer signed in: ${normEmail}`);
    return res.json({
      success: true,
      user: safeUser(user),
      message: 'Sign in successful.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Login failed: ' + err.message });
  }
});

// ── 3. POST /api/auth/google ─────────────────────────────────────────────────
router.post('/google', (req, res) => {
  try {
    const { email, name, avatar } = req.body || {};
    const normEmail = (email || 'google.user@gmail.com').trim().toLowerCase();

    accountsCache = loadUsers();
    let user = accountsCache.find(u => u.email.toLowerCase() === normEmail);

    if (user) {
      console.log(`[AUTH] ✓ Existing Google customer authenticated: ${normEmail}`);
      return res.json({
        success: true,
        user: safeUser(user),
        isNew: false,
      });
    }

    // Register new Google customer
    const displayName = (name || '').trim() || normEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
    const newUser = {
      id: 'USR-G' + Math.floor(10000 + Math.random() * 90000),
      name: displayName,
      email: normEmail,
      password: 'GOOGLE_OAUTH_VERIFIED',
      role: 'customer',
      plan: 'free',
      avatar: avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(displayName)}`,
      walletBalance: 250, // Welcome ₹250 bonus
      totalSaved: 0,
      joinedDate: new Date().toLocaleDateString('en-IN', { month: 'short', year: 'numeric' }),
      orders: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    accountsCache.push(newUser);
    saveUsers(accountsCache);

    console.log(`[AUTH] ✓ New Google customer registered in backend: ${normEmail}`);
    return res.status(201).json({
      success: true,
      user: safeUser(newUser),
      isNew: true,
      message: 'Welcome to SmartCart AI! ₹250 welcome reward credited.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: 'Google authentication failed: ' + err.message });
  }
});

// ── 4. GET /api/auth/me ──────────────────────────────────────────────────────
router.get('/me', (req, res) => {
  try {
    const normEmail = (req.query.email || '').trim().toLowerCase();
    if (!normEmail) {
      return res.status(400).json({ success: false, error: 'Email parameter required.' });
    }

    accountsCache = loadUsers();
    const user = accountsCache.find(u => u.email.toLowerCase() === normEmail);
    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found.' });
    }

    return res.json({
      success: true,
      user: safeUser(user),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 5. POST /api/auth/upgrade-plan ───────────────────────────────────────────
router.post('/upgrade-plan', (req, res) => {
  try {
    const { email, plan, billingCycle = 'annual' } = req.body || {};
    const normEmail = (email || '').trim().toLowerCase();

    accountsCache = loadUsers();
    const userIndex = accountsCache.findIndex(u => u.email.toLowerCase() === normEmail);
    if (userIndex === -1) {
      return res.status(404).json({ success: false, error: 'Customer account not found.' });
    }

    const bonus = plan === 'elite' ? 1500 : plan === 'vip' ? 500 : 0;
    const planLabel = plan === 'elite' ? 'SmartCart Elite 💎' : plan === 'vip' ? 'SmartCart VIP 👑' : 'Explorer';

    accountsCache[userIndex].plan = plan;
    accountsCache[userIndex].walletBalance = (accountsCache[userIndex].walletBalance || 0) + bonus;
    accountsCache[userIndex].updatedAt = new Date().toISOString();

    saveUsers(accountsCache);

    console.log(`[AUTH] ✓ Plan upgraded for ${normEmail}: ${planLabel} (+₹${bonus} bonus credited)`);
    return res.json({
      success: true,
      user: safeUser(accountsCache[userIndex]),
      bonusCredits: bonus,
      planLabel,
      message: `Upgraded to ${planLabel}! ₹${bonus} deposited into your wallet.`,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 6. GET /api/auth/orders ──────────────────────────────────────────────────
router.get('/orders', (req, res) => {
  try {
    const normEmail = (req.query.email || '').trim().toLowerCase();
    if (!normEmail) {
      return res.status(400).json({ success: false, error: 'Email parameter required.' });
    }

    accountsCache = loadUsers();
    const user = accountsCache.find(u => u.email.toLowerCase() === normEmail);
    const orders = user?.orders || [];

    return res.json({
      success: true,
      orders,
      count: orders.length,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 7. POST /api/auth/orders ─────────────────────────────────────────────────
router.post('/orders', (req, res) => {
  try {
    const { email, order } = req.body || {};
    const normEmail = (email || order?.userEmail || '').trim().toLowerCase();

    if (!normEmail) {
      return res.status(400).json({ success: false, error: 'Recipient email required.' });
    }

    accountsCache = loadUsers();
    const userIndex = accountsCache.findIndex(u => u.email.toLowerCase() === normEmail);

    const savedOrder = {
      ...order,
      id: order.id || 'ORD-' + Math.floor(10000 + Math.random() * 90000),
      userEmail: normEmail,
      purchasedAt: order.purchasedAt || new Date().toISOString(),
      expiresAt: order.expiresAt || new Date(Date.now() + 365 * 86400000).toISOString(),
    };

    if (userIndex !== -1) {
      accountsCache[userIndex].orders = [savedOrder, ...(accountsCache[userIndex].orders || [])];
      accountsCache[userIndex].totalSaved = (accountsCache[userIndex].totalSaved || 0) + (savedOrder.savings || 0);
      accountsCache[userIndex].updatedAt = new Date().toISOString();
      saveUsers(accountsCache);
    }

    console.log(`[AUTH] ✓ New voucher order ${savedOrder.id} (${savedOrder.brandName}) saved for ${normEmail}`);
    return res.status(201).json({
      success: true,
      order: savedOrder,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 8. GET /api/auth/users (Admin Overview) ───────────────────────────────────
router.get('/users', (_req, res) => {
  try {
    accountsCache = loadUsers();
    return res.json({
      success: true,
      totalUsers: accountsCache.length,
      users: accountsCache.map(u => ({
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        plan: u.plan,
        walletBalance: u.walletBalance,
        orderCount: (u.orders || []).length,
        joinedDate: u.joinedDate,
      })),
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 9. GET /api/auth/plan-requests (Customer & Admin Listing) ────────────────
router.get('/plan-requests', (req, res) => {
  try {
    const { email } = req.query || {};
    planRequestsCache = loadPlanRequests();
    
    if (email) {
      const normEmail = String(email).trim().toLowerCase();
      const userRequests = planRequestsCache.filter(r => (r.userEmail || '').toLowerCase() === normEmail);
      return res.json({ success: true, requests: userRequests });
    }

    return res.json({
      success: true,
      totalRequests: planRequestsCache.length,
      pendingCount: planRequestsCache.filter(r => r.status === 'pending').length,
      requests: planRequestsCache,
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 10. POST /api/auth/plan-requests (Customer Submits Payment for Verification) ──
router.post('/plan-requests', (req, res) => {
  try {
    const { email, name, plan, billingCycle, amount, paymentMethod, transactionRef } = req.body || {};
    const normEmail = (email || '').trim().toLowerCase();

    if (!normEmail) {
      return res.status(400).json({ success: false, error: 'Customer email is required.' });
    }

    const targetPlan = (plan || 'vip').toLowerCase();
    if (!['vip', 'elite'].includes(targetPlan)) {
      return res.status(400).json({ success: false, error: 'Invalid plan selected. Choose VIP or Elite.' });
    }

    const bonusCredits = targetPlan === 'elite' ? 1500 : 500;
    const newRequest = {
      id: 'PLN-REQ-' + Math.floor(10000 + Math.random() * 90000),
      userEmail: normEmail,
      userName: (name || normEmail.split('@')[0]).trim(),
      plan: targetPlan,
      billingCycle: billingCycle || 'annual',
      amount: Number(amount) || (targetPlan === 'elite' ? 499 : 199),
      paymentMethod: paymentMethod || 'UPI (Google Pay)',
      transactionRef: transactionRef || 'UPI-' + Math.floor(100000000000 + Math.random() * 900000000000),
      status: 'pending', // Pending Admin Verification
      bonusCredits,
      createdAt: new Date().toISOString(),
      verifiedAt: null,
      verifiedBy: null,
      notes: 'Payment submitted via checkout portal. Pending verification.',
    };

    planRequestsCache = loadPlanRequests();
    planRequestsCache = [newRequest, ...planRequestsCache];
    savePlanRequests(planRequestsCache);

    console.log(`[AUTH] ✓ Plan payment request submitted: ${newRequest.id} by ${normEmail} for ${targetPlan.toUpperCase()} (₹${newRequest.amount}, ${newRequest.paymentMethod})`);

    return res.status(201).json({
      success: true,
      request: newRequest,
      message: 'Plan payment submitted successfully! Verification in progress by Admin team.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

// ── 11. POST /api/auth/plan-requests/:id/verify (Admin Verifies & Activates Plan) ──
router.post('/plan-requests/:id/verify', (req, res) => {
  try {
    const { id } = req.params;
    const { action, adminEmail, notes } = req.body || {};

    if (!['approve', 'reject'].includes(action)) {
      return res.status(400).json({ success: false, error: 'Action must be "approve" or "reject".' });
    }

    planRequestsCache = loadPlanRequests();
    const reqIndex = planRequestsCache.findIndex(r => r.id === id);

    if (reqIndex === -1) {
      return res.status(404).json({ success: false, error: `Plan request with ID ${id} not found.` });
    }

    const targetReq = planRequestsCache[reqIndex];
    let updatedUser = null;

    if (action === 'approve') {
      targetReq.status = 'approved';
      targetReq.verifiedAt = new Date().toISOString();
      targetReq.verifiedBy = adminEmail || 'admin@smartcart.ai';
      targetReq.notes = notes || 'Payment verified via payment gateway/bank settlement. Plan activated.';

      // Activate plan in customer record (users.json)
      accountsCache = loadUsers();
      const userIndex = accountsCache.findIndex(u => u.email.toLowerCase() === targetReq.userEmail.toLowerCase());

      if (userIndex !== -1) {
        accountsCache[userIndex].plan = targetReq.plan;
        accountsCache[userIndex].walletBalance = (accountsCache[userIndex].walletBalance || 0) + targetReq.bonusCredits;
        accountsCache[userIndex].updatedAt = new Date().toISOString();
        saveUsers(accountsCache);
        updatedUser = safeUser(accountsCache[userIndex]);
        console.log(`[AUTH] 👑 Plan ACTIVATED for ${targetReq.userEmail}: ${targetReq.plan.toUpperCase()} +₹${targetReq.bonusCredits} wallet bonus credited by ${targetReq.verifiedBy}`);
      }
    } else {
      targetReq.status = 'rejected';
      targetReq.verifiedAt = new Date().toISOString();
      targetReq.verifiedBy = adminEmail || 'admin@smartcart.ai';
      targetReq.notes = notes || 'Payment reference could not be verified.';
      console.log(`[AUTH] ✕ Plan request ${targetReq.id} REJECTED by ${targetReq.verifiedBy}`);
    }

    savePlanRequests(planRequestsCache);

    return res.json({
      success: true,
      request: targetReq,
      updatedUser,
      message: action === 'approve'
        ? `Plan successfully verified! Customer upgraded to ${targetReq.plan.toUpperCase()} with ₹${targetReq.bonusCredits} bonus.`
        : 'Plan subscription request rejected.',
    });
  } catch (err) {
    return res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
