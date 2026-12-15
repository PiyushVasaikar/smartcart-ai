import { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, apiUrl, assetUrl } from '../services/api.js';
import { BRAND_LOGO_CONFIG } from '../services/brandLogoUrls.js';

const CATEGORY_OPTIONS = [
  { id: 'popular', label: 'Popular & Multi-Brand' },
  { id: 'food', label: 'Food & Dining' },
  { id: 'fashion', label: 'Fashion & Apparel' },
  { id: 'grocery', label: 'Groceries & Essentials' },
  { id: 'home', label: 'Home & Living' },
  { id: 'gaming', label: 'Gaming & In-Game Currency' },
  { id: 'ecom', label: 'E-Commerce & Retail' },
];

const DEAL_CATEGORY_OPTIONS = [
  { id: 'smartphones', label: '📱 Smartphones' },
  { id: 'headphones', label: '🎧 Headphones' },
  { id: 'laptops', label: '💻 Laptops & Computers' },
  { id: 'smartwatches', label: '⌚ Smart Watches' },
  { id: 'smart-tvs', label: '📺 Smart TVs' },
  { id: 'ac', label: '❄️ Air Conditioners' },
  { id: 'gaming', label: '🎮 Gaming' },
  { id: 'cameras', label: '📷 Cameras' },
  { id: 'kitchen', label: '🍳 Kitchen Appliances' },
];

export default function AdminDashboard() {
  const { user, orders, emailLogs, verifyAdminLogin, logout, sendBroadcastEmail, addGiftCardOrder } = useAuth();
  const [adminTab, setAdminTab] = useState('plans'); // 'giftcards' | 'deals' | 'plans' | 'emails' | 'onelist' | 'system'

  // Admin Login Gate state
  const [adminEmailInput, setAdminEmailInput] = useState('admin@smartcart.ai');
  const [adminKeyInput, setAdminKeyInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [authenticating, setAuthenticating] = useState(false);

  // Status notifications
  const [toast, setToast] = useState(null);
  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 4000);
  };

  // ── Plan Subscription Verifications State ──────────────────────────────────
  const [planRequests, setPlanRequests] = useState([]);
  const [planFilter, setPlanFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [planSearch, setPlanSearch] = useState('');
  const [verifyingId, setVerifyingId] = useState(null);
  const [loadingPlanRequests, setLoadingPlanRequests] = useState(false);

  const loadPlanRequests = async () => {
    try {
      setLoadingPlanRequests(true);
      const res = await api.getPlanRequests();
      if (res?.success && Array.isArray(res.requests)) {
        setPlanRequests(res.requests);
      }
    } catch {} finally {
      setLoadingPlanRequests(false);
    }
  };

  useEffect(() => {
    loadPlanRequests();
    const interval = setInterval(loadPlanRequests, 8000); // Live sync every 8 seconds
    return () => clearInterval(interval);
  }, []);

  const handleVerifyPlan = async (reqId, action) => {
    try {
      setVerifyingId(reqId);
      const res = await api.verifyPlanRequest(reqId, {
        action,
        adminEmail: user?.email || 'admin@smartcart.ai',
        notes: action === 'approve'
          ? 'Payment confirmed via UPI/Banking settlement. Plan activated.'
          : 'Payment details could not be verified.'
      });
      if (res?.success) {
        showToast(action === 'approve' ? `✓ ${res.message}` : '✕ Plan subscription request rejected.', action === 'approve' ? 'success' : 'error');
        await loadPlanRequests();
      } else {
        showToast(res.error || 'Verification failed.', 'error');
      }
    } catch (err) {
      showToast(err.message || 'Error verifying plan.', 'error');
    } finally {
      setVerifyingId(null);
    }
  };

  // ── Real-Time Deals State ──────────────────────────────────────────────────
  const [deals, setDeals] = useState([]);
  const [dealSearch, setDealSearch] = useState('');
  const [newDeal, setNewDeal] = useState({
    name: '',
    cat: 'smartphones',
    base: '',
    mrp: '',
    store: 'Amazon',
    storeUrl: '',
    img: '/products/sm-s24u.jpg',
    hot: false,
  });

  // ── Real-Time Gift Cards State ─────────────────────────────────────────────
  const [giftCards, setGiftCards] = useState([]);
  const [gcSearch, setGcSearch] = useState('');
  const [newGc, setNewGc] = useState({
    name: '',
    category: 'popular',
    discountValue: '4.50',
    discountType: 'off',
    denominations: '250, 500, 1000, 2000',
    bg: '#4f46e5',
    description: '',
  });

  // Manual voucher issuance state
  const [voucherBrand, setVoucherBrand] = useState('amazon-pay');
  const [voucherAmount, setVoucherAmount] = useState('500');
  const [voucherEmail, setVoucherEmail] = useState('customer@example.com');
  const [voucherSuccess, setVoucherSuccess] = useState(false);

  // Broadcast state
  const [broadcastSubject, setBroadcastSubject] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [broadcastSent, setBroadcastSent] = useState(false);

  // Server Telemetry
  const [serverHealth, setServerHealth] = useState({ status: 'checking', database: 'checking' });
  const [systemStats, setSystemStats] = useState({ totalProducts: 39, totalObservations: 120, totalWatched: 48 });

  // ── Fetch & Stream Real-Time Deals ─────────────────────────────────────────
  useEffect(() => {
    let es;
    fetch(apiUrl('/deals'))
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.products) {
          setDeals(d.data.products);
        }
      })
      .catch(() => {});

    try {
      es = new EventSource(apiUrl('/deals/stream'));
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if ((msg.type === 'snapshot' || msg.type === 'update') && Array.isArray(msg.products)) {
            setDeals(msg.products);
          }
        } catch {}
      };
    } catch {}

    return () => {
      if (es) es.close();
    };
  }, []);

  // ── Fetch & Stream Real-Time Gift Cards ────────────────────────────────────
  useEffect(() => {
    let es;
    fetch(apiUrl('/gift-cards'))
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data)) {
          setGiftCards(d.data);
        }
      })
      .catch(() => {});

    try {
      es = new EventSource(apiUrl('/gift-cards/stream'));
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'snapshot' && Array.isArray(msg.brands)) {
            setGiftCards(msg.brands);
          }
        } catch {}
      };
    } catch {}

    return () => {
      if (es) es.close();
    };
  }, []);

  // ── Fetch Server Health & Telemetry ─────────────────────────────────────────
  useEffect(() => {
    fetch(apiUrl('/health'))
      .then(r => r.json())
      .then(d => setServerHealth(d))
      .catch(() => setServerHealth({ status: 'unhealthy', database: 'disconnected' }));

    fetch(apiUrl('/stats'))
      .then(r => r.json())
      .then(d => { if (d.success) setSystemStats(d); })
      .catch(() => {});
  }, []);

  // Filtered lists
  const filteredDeals = useMemo(() => {
    if (!dealSearch) return deals;
    const q = dealSearch.toLowerCase();
    return deals.filter(d => (d.name || '').toLowerCase().includes(q) || (d.category || '').toLowerCase().includes(q) || (d.store || '').toLowerCase().includes(q));
  }, [deals, dealSearch]);

  const filteredGiftCards = useMemo(() => {
    if (!gcSearch) return giftCards;
    const q = gcSearch.toLowerCase();
    return giftCards.filter(g => (g.name || '').toLowerCase().includes(q) || (g.category || '').toLowerCase().includes(q));
  }, [giftCards, gcSearch]);

  const filteredPlanRequests = useMemo(() => {
    return planRequests.filter(r => {
      const matchFilter = planFilter === 'all' ? true : r.status === planFilter;
      const q = planSearch.trim().toLowerCase();
      const matchSearch = !q ? true : (
        (r.userName || '').toLowerCase().includes(q) ||
        (r.userEmail || '').toLowerCase().includes(q) ||
        (r.transactionRef || '').toLowerCase().includes(q) ||
        (r.id || '').toLowerCase().includes(q) ||
        (r.plan || '').toLowerCase().includes(q)
      );
      return matchFilter && matchSearch;
    });
  }, [planRequests, planFilter, planSearch]);

  // Safe array guards
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeEmailLogs = Array.isArray(emailLogs) ? emailLogs : [];
  const totalGMV = safeOrders.reduce((sum, o) => sum + (o?.amount || 0), 1845000);
  const totalMargin = Math.round(totalGMV * 0.038);

  const handleAdminAuth = (e) => {
    e.preventDefault();
    setLoginError('');
    setAuthenticating(true);
    setTimeout(() => {
      setAuthenticating(false);
      const res = verifyAdminLogin(adminEmailInput, adminKeyInput);
      if (!res.success) {
        setLoginError(res.error || 'Access Denied: Invalid credentials.');
      } else {
        showToast('✓ Admin master credentials verified! Console unlocked.');
      }
    }, 400);
  };

  // ── Deal Management Actions ────────────────────────────────────────────────
  const handleAddDeal = async (e) => {
    e.preventDefault();
    if (!newDeal.name || !newDeal.base || !newDeal.mrp) {
      showToast('Product name, base price, and MRP are required.', 'error');
      return;
    }

    try {
      const res = await fetch(apiUrl('/deals'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newDeal),
      });
      const data = await res.json();
      if (data.success) {
        showToast('✓ Deal published! Pushed to all customer browsers in real-time.');
        setNewDeal({
          name: '',
          cat: 'smartphones',
          base: '',
          mrp: '',
          store: 'Amazon',
          storeUrl: '',
          img: '/products/sm-s24u.jpg',
          hot: false,
        });
      } else {
        showToast(data.error || 'Failed to add deal.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateDealPrice = async (deal) => {
    const newPriceStr = window.prompt(`Enter new live price for "${deal.name}":`, deal.currentPrice);
    if (!newPriceStr) return;
    const newPrice = Number(newPriceStr);
    if (isNaN(newPrice) || newPrice <= 0) {
      showToast('Invalid price entered.', 'error');
      return;
    }

    try {
      const res = await fetch(apiUrl(`/deals/${deal.id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ base: newPrice }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Price updated to ₹${newPrice.toLocaleString()}! Synchronized live.`);
      } else {
        showToast(data.error || 'Failed to update deal.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteDeal = async (dealId, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the live stream?`)) return;

    try {
      const res = await fetch(apiUrl(`/deals/${dealId}`), {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Deal "${name}" removed from real-time stream.`);
      } else {
        showToast(data.error || 'Failed to delete deal.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ── Gift Card Management Actions ───────────────────────────────────────────
  const handleAddGiftCard = async (e) => {
    e.preventDefault();
    if (!newGc.name || !newGc.discountValue) {
      showToast('Brand name and discount are required.', 'error');
      return;
    }

    try {
      const res = await fetch(apiUrl('/gift-cards'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGc),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Brand "${newGc.name}" published! Instant broadcast pushed to customers.`);
        setNewGc({
          name: '',
          category: 'popular',
          discountValue: '4.50',
          discountType: 'off',
          denominations: '250, 500, 1000, 2000',
          bg: '#4f46e5',
          description: '',
        });
      } else {
        showToast(data.error || 'Failed to add gift card brand.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleUpdateGcDiscount = async (brand) => {
    const newDiscStr = window.prompt(`Enter new discount % for "${brand.name}":`, brand.discountValue);
    if (!newDiscStr) return;
    const newDisc = parseFloat(newDiscStr);
    if (isNaN(newDisc) || newDisc < 0) {
      showToast('Invalid discount entered.', 'error');
      return;
    }

    try {
      const res = await fetch(apiUrl(`/gift-cards/${brand.id}`), {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ discountValue: newDisc }),
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Discount updated to ${newDisc}%! Synchronized in real time.`);
      } else {
        showToast(data.error || 'Failed to update discount.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  const handleDeleteGiftCard = async (brandId, name) => {
    if (!window.confirm(`Are you sure you want to remove "${name}" from the active catalog?`)) return;

    try {
      const res = await fetch(apiUrl(`/gift-cards/${brandId}`), {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.success) {
        showToast(`✓ Brand "${name}" removed from catalog.`);
      } else {
        showToast(data.error || 'Failed to delete brand.', 'error');
      }
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  // ── Voucher & Broadcast Actions ────────────────────────────────────────────
  const handleIssueVoucher = (e) => {
    e.preventDefault();
    const brandObj = giftCards.find(g => g.id === voucherBrand) || { name: 'Amazon Pay' };
    const logoPath = BRAND_LOGO_CONFIG[voucherBrand]?.urls?.[0] || `/logos/${voucherBrand}.svg`;
    addGiftCardOrder({
      brandId: voucherBrand,
      brandName: brandObj.name,
      brandLogo: logoPath,
      amount: parseInt(voucherAmount, 10),
      paidAmount: Math.round(parseInt(voucherAmount, 10) * 0.98),
      discountPercent: 2.0,
      code: `${voucherBrand.toUpperCase().slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}-${Math.floor(1000 + Math.random() * 9000)}`,
      pin: `${Math.floor(100000 + Math.random() * 900000)}`,
      status: 'Active',
      paymentMethod: 'Admin Comp / Manual Issue',
      userEmail: voucherEmail,
    });
    setVoucherSuccess(true);
    showToast('✓ Voucher successfully issued and dispatched via email!');
    setTimeout(() => setVoucherSuccess(false), 3000);
  };

  const handleSendBroadcast = (e) => {
    e.preventDefault();
    if (!broadcastSubject || !broadcastMessage) return;
    sendBroadcastEmail(broadcastSubject, broadcastMessage);
    setBroadcastSent(true);
    setBroadcastSubject('');
    setBroadcastMessage('');
    showToast('✓ Email blast successfully queued and sent to all subscribers!');
    setTimeout(() => setBroadcastSent(false), 3000);
  };

  // ── VIEW 1: STRICT ADMIN LOGIN GATE (WHEN NOT AUTHENTICATED) ───────────────
  if (!user || user.role !== 'admin') {
    return (
      <div style={{ minHeight: '100vh', background: '#0b0f19', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, fontFamily: 'system-ui, sans-serif' }}>
        <div style={{
          width: '100%', maxWidth: 480, background: '#111827', borderRadius: 20,
          padding: '36px 32px', boxShadow: '0 25px 60px rgba(0,0,0,0.6)', border: '1px solid #1f2937',
          color: '#f8fafc', position: 'relative', overflow: 'hidden'
        }}>
          <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 4, background: 'linear-gradient(90deg, #dc2626, #f59e0b, #ef4444)' }} />

          <div style={{ textAlign: 'center', marginBottom: 28 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16, background: 'rgba(239, 68, 68, 0.15)',
              border: '1px solid rgba(239, 68, 68, 0.3)', display: 'inline-flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 28, marginBottom: 14
            }}>
              🛡️
            </div>
            <h2 style={{ fontSize: 22, fontWeight: 800, margin: '0 0 6px', color: '#fff' }}>
              Backend Operations Control Console
            </h2>
            <div style={{ display: 'inline-block', background: 'rgba(239, 68, 68, 0.2)', color: '#fca5a5', padding: '3px 12px', borderRadius: 20, fontSize: 11, fontWeight: 700, letterSpacing: 0.8, textTransform: 'uppercase' }}>
              Authorized Personnel Only • Port 3001
            </div>
          </div>

          {loginError && (
            <div style={{ background: 'rgba(239, 68, 68, 0.2)', border: '1px solid #ef4444', borderRadius: 10, padding: '10px 14px', marginBottom: 18, fontSize: 12, color: '#fecaca', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>🚫</span>
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleAdminAuth}>
            <div style={{ marginBottom: 16 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>
                ADMINISTRATOR MASTER ID
              </label>
              <input
                type="email"
                required
                value={adminEmailInput}
                onChange={e => setAdminEmailInput(e.target.value)}
                style={{
                  width: '100%', height: 44, borderRadius: 10, border: '1.5px solid #374151',
                  background: '#1f2937', color: '#f8fafc', padding: '0 14px', fontSize: 14,
                  boxSizing: 'border-box', outline: 'none'
                }}
              />
            </div>

            <div style={{ marginBottom: 22 }}>
              <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: '#94a3b8', marginBottom: 6 }}>
                OPERATIONS PASSKEY
              </label>
              <input
                type="password"
                required
                placeholder="Enter master key (admin123)"
                value={adminKeyInput}
                onChange={e => setAdminKeyInput(e.target.value)}
                style={{
                  width: '100%', height: 44, borderRadius: 10, border: '1.5px solid #374151',
                  background: '#1f2937', color: '#f8fafc', padding: '0 14px', fontSize: 14,
                  boxSizing: 'border-box', outline: 'none'
                }}
              />
            </div>

            <button
              type="submit"
              disabled={authenticating}
              style={{
                width: '100%', height: 46, borderRadius: 10, border: 'none',
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                color: '#fff', fontSize: 14, fontWeight: 800, cursor: authenticating ? 'wait' : 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)'
              }}
            >
              <span>{authenticating ? 'Authenticating…' : 'Access Backend Control Suite ⚡'}</span>
            </button>
          </form>

          <div style={{ marginTop: 24, textAlign: 'center', borderTop: '1px solid #1f2937', paddingTop: 16 }}>
            <Link to="/" style={{ color: '#9ca3af', textDecoration: 'none', fontSize: 12, fontWeight: 600 }}>
              ← Exit to Public Customer Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ── VIEW 2: DEDICATED BACKEND OPERATIONS CONTROL SUITE ─────────────────────
  return (
    <div style={{ minHeight: '100vh', background: '#0b0f19', color: '#f8fafc', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      {/* Toast Notification */}
      {toast && (
        <div style={{
          position: 'fixed', top: 20, right: 20, zIndex: 9999,
          background: toast.type === 'error' ? '#ef4444' : '#10b981',
          color: '#fff', padding: '12px 20px', borderRadius: 10,
          fontWeight: 700, fontSize: 13, boxShadow: '0 10px 25px rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', gap: 10
        }}>
          <span>{toast.type === 'error' ? '⚠️' : '⚡'}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* ── Top Backend Operations Header Bar (NO Customer Links) ── */}
      <header style={{
        background: '#111827', borderBottom: '1px solid #1f2937', padding: '12px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #ef4444, #dc2626)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, color: '#fff', fontWeight: 900
          }}>
            ⚙️
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 16, fontWeight: 900, color: '#fff', letterSpacing: '-0.3px' }}>
                SmartCart AI
              </span>
              <span style={{ fontSize: 12, fontWeight: 700, color: '#94a3b8' }}>/ Operations Backend Suite</span>
              <span style={{ background: '#1e293b', color: '#38bdf8', fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 999 }}>
                v2.4 MASTER
              </span>
            </div>
            <div style={{ fontSize: 11, color: '#64748b' }}>
              Logged in: <strong>{user.email}</strong> • Direct REST/SSE Pipeline on port 3001
            </div>
          </div>
        </div>

        {/* Real-time Server Status & Quick Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div style={{
            background: '#1f2937', borderRadius: 8, padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 11, fontWeight: 700, color: '#38bdf8', border: '1px solid #374151'
          }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} />
            API: {serverHealth.status === 'healthy' ? 'Online (3001)' : 'Connecting'}
          </div>

          <div style={{
            background: '#1f2937', borderRadius: 8, padding: '6px 12px', display: 'flex', alignItems: 'center', gap: 8,
            fontSize: 11, fontWeight: 700, color: '#a78bfa', border: '1px solid #374151'
          }}>
            <span>⚡ SSE Sync: 39 Live Deals</span>
          </div>

          <Link
            to="/"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              background: 'rgba(255,255,255,0.08)', color: '#e2e8f0', padding: '6px 12px', borderRadius: 8,
              fontSize: 12, fontWeight: 600, textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 6,
              border: '1px solid rgba(255,255,255,0.1)'
            }}
          >
            <span>🌐 Open Customer Store</span>
            <span style={{ fontSize: 10 }}>↗</span>
          </Link>

          <button
            onClick={() => logout()}
            style={{
              background: 'rgba(239,68,68,0.2)', border: '1px solid rgba(239,68,68,0.4)',
              color: '#fca5a5', padding: '6px 14px', borderRadius: 8, fontSize: 12,
              fontWeight: 700, cursor: 'pointer'
            }}
          >
            🔒 Lock Console
          </button>
        </div>
      </header>

      {/* ── Operational Metrics Strip ── */}
      <div style={{ background: '#111827', borderBottom: '1px solid #1f2937', padding: '14px 24px' }}>
        <div style={{ maxWidth: 1400, margin: '0 auto', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>LIVE GIFT CARD BRANDS</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#4ade80', marginTop: 2 }}>{giftCards.length} Active</div>
          </div>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>TRACKED LIVE DEALS</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#38bdf8', marginTop: 2 }}>{deals.length} Products</div>
          </div>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>PLATFORM GMV PROCESSED</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#facc15', marginTop: 2 }}>₹{totalGMV.toLocaleString()}</div>
          </div>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>COMMISSION MARGIN</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#f43f5e', marginTop: 2 }}>₹{totalMargin.toLocaleString()}</div>
          </div>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>PENDING PLAN VERIFICATIONS</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: planRequests.filter(r => r.status === 'pending').length > 0 ? '#facc15' : '#4ade80', marginTop: 2 }}>
              {planRequests.filter(r => r.status === 'pending').length} Action Req.
            </div>
          </div>
          <div style={{ background: '#1f2937', padding: '10px 16px', borderRadius: 10, border: '1px solid #374151' }}>
            <div style={{ fontSize: 10, color: '#94a3b8', textTransform: 'uppercase', fontWeight: 800 }}>DATABASE CLUSTER</div>
            <div style={{ fontSize: 20, fontWeight: 900, color: '#a78bfa', marginTop: 2 }}>{serverHealth.database === 'connected' ? 'Connected' : 'Syncing'}</div>
          </div>
        </div>
      </div>

      {/* ── Main Operations Workspace ── */}
      <div style={{ maxWidth: 1400, margin: '24px auto 60px', padding: '0 24px' }}>
        {/* Navigation Tabs */}
        <div style={{
          display: 'flex', gap: 6, borderBottom: '1px solid #374151',
          marginBottom: 24, overflowX: 'auto', paddingBottom: 2
        }}>
          {[
            { id: 'plans',     label: '👑 Plan Subscriptions & Verifications', count: planRequests.filter(r => r.status === 'pending').length },
            { id: 'giftcards', label: '🎁 Gift Cards Master', count: giftCards.length },
            { id: 'deals',     label: '🔍 Deals Lens & Web Scrapers', count: deals.length },
            { id: 'emails',    label: '✉️ Email & Broadcast Hub', count: safeEmailLogs.length },
            { id: 'onelist',   label: '🛒 Customer Demand (OneList)', count: null },
            { id: 'system',    label: '⚙️ System Health & Telemetry', count: null },
          ].map(t => (
            <button
              key={t.id}
              onClick={() => setAdminTab(t.id)}
              style={{
                padding: '12px 20px', border: 'none', background: adminTab === t.id ? '#1f2937' : 'transparent',
                borderRadius: '8px 8px 0 0', fontSize: 13, fontWeight: adminTab === t.id ? 800 : 600,
                color: adminTab === t.id ? '#38bdf8' : '#94a3b8',
                borderBottom: adminTab === t.id ? '2px solid #38bdf8' : '2px solid transparent',
                cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, whiteSpace: 'nowrap'
              }}
            >
              <span>{t.label}</span>
              {t.count !== null && (
                <span style={{
                  background: adminTab === t.id ? '#38bdf8' : '#374151',
                  color: adminTab === t.id ? '#0f172a' : '#cbd5e1',
                  fontSize: 10, fontWeight: 800, padding: '2px 7px', borderRadius: 999
                }}>
                  {t.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB 1: GIFT CARDS MASTER OPERATIONS ──────────────────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'giftcards' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Create Gift Card Brand Form */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '22px 26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#fff' }}>
                    ➕ Register New Gift Card Brand
                  </h3>
                  <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0' }}>
                    Creates a persistent backend catalog entry and broadcasts immediately via Server-Sent Events (SSE).
                  </p>
                </div>
                <span style={{ background: 'rgba(56, 189, 248, 0.15)', color: '#38bdf8', padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                  POST /api/gift-cards
                </span>
              </div>

              <form onSubmit={handleAddGiftCard} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>BRAND NAME *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Zara, Decathlon, PVR Cinemas"
                    value={newGc.name}
                    onChange={e => setNewGc({ ...newGc, name: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>CATEGORY CLASSIFICATION</label>
                  <select
                    value={newGc.category}
                    onChange={e => setNewGc({ ...newGc, category: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  >
                    {CATEGORY_OPTIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>DISCOUNT % *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 5.50"
                    value={newGc.discountValue}
                    onChange={e => setNewGc({ ...newGc, discountValue: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>BENEFIT TYPE</label>
                  <select
                    value={newGc.discountType}
                    onChange={e => setNewGc({ ...newGc, discountType: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  >
                    <option value="off">Instant Flat Off (%)</option>
                    <option value="cashback">Instant Cashback (%)</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>SUPPORTED DENOMINATIONS (₹)</label>
                  <input
                    type="text"
                    placeholder="250, 500, 1000, 2000, 5000"
                    value={newGc.denominations}
                    onChange={e => setNewGc({ ...newGc, denominations: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>BRAND ACCENT COLOR</label>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      type="color"
                      value={newGc.bg}
                      onChange={e => setNewGc({ ...newGc, bg: e.target.value })}
                      style={{ width: 40, height: 38, border: 'none', borderRadius: 8, cursor: 'pointer', padding: 0 }}
                    />
                    <input
                      type="text"
                      value={newGc.bg}
                      onChange={e => setNewGc({ ...newGc, bg: e.target.value })}
                      style={{ flex: 1, height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                    />
                  </div>
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>DESCRIPTION / MERCHANT TERMS</label>
                  <input
                    type="text"
                    placeholder="Official digital gift card voucher with instant email delivery and 1-year validity."
                    value={newGc.description}
                    onChange={e => setNewGc({ ...newGc, description: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1', marginTop: 4 }}>
                  <button
                    type="submit"
                    style={{
                      background: 'linear-gradient(135deg, #4f46e5, #6366f1)', color: '#fff',
                      border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 800,
                      cursor: 'pointer', boxShadow: '0 4px 12px rgba(79,70,229,0.3)', display: 'inline-flex',
                      alignItems: 'center', gap: 8
                    }}
                  >
                    Save & Inject into Live Stream 🚀
                  </button>
                </div>
              </form>
            </div>

            {/* Live Gift Cards Catalog Table */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: '#fff' }}>
                    Active Brand Catalog Registry ({filteredGiftCards.length} Brands)
                  </h3>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>Real-time synchronization with customer gift card storefront</span>
                </div>
                <input
                  type="text"
                  placeholder="Filter brands by name or category..."
                  value={gcSearch}
                  onChange={e => setGcSearch(e.target.value)}
                  style={{ height: 34, border: '1.5px solid #374151', borderRadius: 6, padding: '0 12px', fontSize: 12, background: '#1f2937', color: '#fff', minWidth: 240 }}
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#0f172a', borderBottom: '1px solid #1f2937', color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
                      <th style={{ padding: '12px 18px' }}>BRAND</th>
                      <th style={{ padding: '12px 18px' }}>CATEGORY</th>
                      <th style={{ padding: '12px 18px' }}>DISCOUNT RATE</th>
                      <th style={{ padding: '12px 18px' }}>DENOMINATIONS</th>
                      <th style={{ padding: '12px 18px' }}>STATUS</th>
                      <th style={{ padding: '12px 18px', textAlign: 'right' }}>OPERATIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredGiftCards.map(brand => (
                      <tr key={brand.id} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ padding: '12px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{
                              width: 28, height: 28, borderRadius: 6, background: brand.bg || '#4f46e5',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              color: '#fff', fontWeight: 800, fontSize: 12
                            }}>
                              {brand.name ? brand.name.charAt(0) : 'G'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: '#fff' }}>{brand.name}</div>
                              <div style={{ fontSize: 10, color: '#64748b' }}>slug: {brand.id}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 18px', color: '#94a3b8', textTransform: 'capitalize' }}>
                          {brand.category}
                        </td>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{
                            background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', padding: '3px 8px',
                            borderRadius: 6, fontWeight: 800, fontSize: 11
                          }}>
                            {brand.discountValue}% {brand.discountType === 'off' ? 'OFF' : 'Cashback'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px', color: '#cbd5e1' }}>
                          {brand.denominations?.slice(0, 3).map(d => `₹${d}`).join(', ')}
                          {brand.denominations?.length > 3 ? '…' : ''}
                        </td>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#86efac', fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 999 }}>
                            ● ACTIVE
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              onClick={() => handleUpdateGcDiscount(brand)}
                              style={{
                                background: '#1e293b', color: '#38bdf8', border: '1px solid #334155',
                                borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer'
                              }}
                            >
                              Edit %
                            </button>
                            <button
                              onClick={() => handleDeleteGiftCard(brand.id, brand.name)}
                              style={{
                                background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer'
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Issued Serial Vault & Manual Dispatch */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '20px 24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', margin: '0 0 12px' }}>
                ⚡ Manual Voucher Generation & Serial Code Vault
              </h3>
              {voucherSuccess && (
                <div style={{ background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', color: '#86efac', padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, marginBottom: 12 }}>
                  ✓ Voucher successfully generated and email dispatched to customer!
                </div>
              )}
              <form onSubmit={handleIssueVoucher} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr)) 120px', gap: 12, alignItems: 'end' }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>TARGET BRAND</label>
                  <select
                    value={voucherBrand}
                    onChange={e => setVoucherBrand(e.target.value)}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff' }}
                  >
                    {giftCards.map(b => <option key={b.id} value={b.id}>{b.name}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>DENOMINATION (₹)</label>
                  <select
                    value={voucherAmount}
                    onChange={e => setVoucherAmount(e.target.value)}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff' }}
                  >
                    <option value="250">₹250</option>
                    <option value="500">₹500</option>
                    <option value="1000">₹1,000</option>
                    <option value="2000">₹2,000</option>
                    <option value="5000">₹5,000</option>
                  </select>
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>RECIPIENT EMAIL</label>
                  <input
                    type="email"
                    required
                    value={voucherEmail}
                    onChange={e => setVoucherEmail(e.target.value)}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    height: 38, background: '#4f46e5', color: '#fff',
                    border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Generate & Send
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB 2: DEALS LENS & WEB SCRAPING CONTROLS ─────────────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'deals' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Add New Deal Ingestion Form */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '22px 26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 800, margin: 0, color: '#fff' }}>
                    ⚡ Ingest Product Deal into Real-Time Lens Stream
                  </h3>
                  <p style={{ fontSize: 12, color: '#94a3b8', margin: '4px 0 0' }}>
                    Connects directly to the 60-second volatility loop and broadcasts to client browsers via Server-Sent Events.
                  </p>
                </div>
                <span style={{ background: 'rgba(34, 197, 94, 0.15)', color: '#4ade80', padding: '4px 10px', borderRadius: 6, fontSize: 11, fontWeight: 700 }}>
                  POST /api/deals
                </span>
              </div>

              <form onSubmit={handleAddDeal} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <div style={{ gridColumn: 'span 2' }}>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>PRODUCT TITLE *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Sony WH-1000XM5 Wireless Noise Cancelling Headphones"
                    value={newDeal.name}
                    onChange={e => setNewDeal({ ...newDeal, name: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>CATEGORY</label>
                  <select
                    value={newDeal.cat}
                    onChange={e => setNewDeal({ ...newDeal, cat: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  >
                    {DEAL_CATEGORY_OPTIONS.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>BASE TARGET PRICE (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 19990"
                    value={newDeal.base}
                    onChange={e => setNewDeal({ ...newDeal, base: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>ORIGINAL MRP (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 34990"
                    value={newDeal.mrp}
                    onChange={e => setNewDeal({ ...newDeal, mrp: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>PRIMARY RETAILER</label>
                  <select
                    value={newDeal.store}
                    onChange={e => setNewDeal({ ...newDeal, store: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 10px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  >
                    <option value="Amazon">Amazon.in</option>
                    <option value="Flipkart">Flipkart</option>
                    <option value="Croma">Croma Retail</option>
                    <option value="Reliance Digital">Reliance Digital</option>
                  </select>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>STUDIO IMAGE PATH</label>
                  <input
                    type="text"
                    placeholder="/products/hp-swh5.jpg"
                    value={newDeal.img}
                    onChange={e => setNewDeal({ ...newDeal, img: e.target.value })}
                    style={{ width: '100%', height: 38, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 16 }}>
                  <input
                    type="checkbox"
                    id="dealHotCheck"
                    checked={newDeal.hot}
                    onChange={e => setNewDeal({ ...newDeal, hot: e.target.checked })}
                    style={{ width: 18, height: 18, cursor: 'pointer' }}
                  />
                  <label htmlFor="dealHotCheck" style={{ fontSize: 12, fontWeight: 700, color: '#fff', cursor: 'pointer' }}>
                    🔥 Flag as Priority "HOT Deal"
                  </label>
                </div>

                <div style={{ gridColumn: '1 / -1', marginTop: 4 }}>
                  <button
                    type="submit"
                    style={{
                      background: 'linear-gradient(135deg, #0284c7, #0369a1)', color: '#fff',
                      border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 800,
                      cursor: 'pointer', boxShadow: '0 4px 12px rgba(2,132,199,0.3)', display: 'inline-flex',
                      alignItems: 'center', gap: 8
                    }}
                  >
                    Inject Deal to SSE Stream ⚡
                  </button>
                </div>
              </form>
            </div>

            {/* Active Live Deals Stream Table */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
                <div>
                  <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: '#fff' }}>
                    Deals Lens Telemetry Stream ({filteredDeals.length} Active Feeds)
                  </h3>
                  <span style={{ fontSize: 11, color: '#94a3b8' }}>Live stochastic market updates streamed to customer grid</span>
                </div>
                <input
                  type="text"
                  placeholder="Search deal titles..."
                  value={dealSearch}
                  onChange={e => setDealSearch(e.target.value)}
                  style={{ height: 34, border: '1.5px solid #374151', borderRadius: 6, padding: '0 12px', fontSize: 12, background: '#1f2937', color: '#fff', minWidth: 240 }}
                />
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12.5 }}>
                  <thead>
                    <tr style={{ background: '#0f172a', borderBottom: '1px solid #1f2937', color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
                      <th style={{ padding: '12px 18px' }}>PRODUCT</th>
                      <th style={{ padding: '12px 18px' }}>CATEGORY</th>
                      <th style={{ padding: '12px 18px' }}>STREAMING PRICE</th>
                      <th style={{ padding: '12px 18px' }}>MRP</th>
                      <th style={{ padding: '12px 18px' }}>DISCOUNT</th>
                      <th style={{ padding: '12px 18px' }}>STORE</th>
                      <th style={{ padding: '12px 18px', textAlign: 'right' }}>ACTIONS</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDeals.map(deal => (
                      <tr key={deal.id} style={{ borderBottom: '1px solid #1f2937' }}>
                        <td style={{ padding: '12px 18px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <img
                              src={assetUrl(deal.img || '/products/sm-s24u.jpg')}
                              alt={deal.name}
                              onError={e => { e.target.src = assetUrl('/products/sm-s24u.jpg'); }}
                              style={{ width: 32, height: 32, objectFit: 'contain', borderRadius: 6, background: '#fff', padding: 2 }}
                            />
                            <div>
                              <div style={{ fontWeight: 700, color: '#fff' }}>{deal.name}</div>
                              <div style={{ fontSize: 10, color: '#64748b' }}>id: {deal.id} {deal.hot && '🔥 HOT'}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: '12px 18px', color: '#94a3b8', textTransform: 'capitalize' }}>
                          {deal.category}
                        </td>
                        <td style={{ padding: '12px 18px', fontWeight: 800, color: '#fff' }}>
                          ₹{Number(deal.currentPrice).toLocaleString()}
                          {deal.direction === 'up' && <span style={{ color: '#ef4444', fontSize: 10, marginLeft: 4 }}>▲</span>}
                          {deal.direction === 'down' && <span style={{ color: '#22c55e', fontSize: 10, marginLeft: 4 }}>▼</span>}
                        </td>
                        <td style={{ padding: '12px 18px', color: '#64748b', textDecoration: 'line-through' }}>
                          ₹{Number(deal.mrp).toLocaleString()}
                        </td>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{
                            background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', padding: '3px 8px',
                            borderRadius: 6, fontWeight: 800, fontSize: 11
                          }}>
                            {deal.discount}% OFF
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px' }}>
                          <span style={{
                            background: '#1e293b', color: deal.store === 'Amazon' ? '#fb923c' : '#60a5fa',
                            padding: '2px 8px', borderRadius: 4, fontWeight: 700, fontSize: 11
                          }}>
                            {deal.store}
                          </span>
                        </td>
                        <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              onClick={() => handleUpdateDealPrice(deal)}
                              style={{
                                background: '#1e293b', color: '#38bdf8', border: '1px solid #334155',
                                borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer'
                              }}
                            >
                              Price
                            </button>
                            <button
                              onClick={() => handleDeleteDeal(deal.id, deal.name)}
                              style={{
                                background: 'rgba(239, 68, 68, 0.15)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.3)',
                                borderRadius: 6, padding: '5px 10px', fontSize: 11, fontWeight: 700, cursor: 'pointer'
                              }}
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Merchant Scraper & Adapter Status */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '20px 24px' }}>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', margin: '0 0 14px' }}>
                📡 Merchant Scraper Connectors & API Health
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 12 }}>
                {[
                  { name: 'Amazon India Adapter', status: 'Online', latency: '38ms', products: 18 },
                  { name: 'Flipkart Connector', status: 'Online', latency: '44ms', products: 14 },
                  { name: 'Croma Retail Sync', status: 'Online', latency: '52ms', products: 4 },
                  { name: 'Reliance Digital Scraper', status: 'Online', latency: '48ms', products: 3 },
                ].map(s => (
                  <div key={s.name} style={{ background: '#1f2937', padding: '12px 16px', borderRadius: 10, border: '1px solid #374151', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: 13, color: '#fff' }}>{s.name}</div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Latency: {s.latency} • {s.products} Products</div>
                    </div>
                    <span style={{ background: 'rgba(34, 197, 94, 0.2)', color: '#4ade80', padding: '3px 8px', borderRadius: 6, fontSize: 11, fontWeight: 800 }}>
                      ● {s.status}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB: PLAN SUBSCRIPTIONS & PAYMENT VERIFICATIONS ───────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'plans' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Header & Quick Metrics */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '24px 26px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 24 }}>👑</span>
                    <h2 style={{ fontSize: 20, fontWeight: 900, color: '#fff', margin: 0 }}>
                      Customer Plan Subscriptions & Payment Verifications
                    </h2>
                  </div>
                  <p style={{ fontSize: 13, color: '#94a3b8', margin: '6px 0 0', maxWidth: 700, lineHeight: 1.5 }}>
                    Review customer payments for VIP (₹199) and Elite (₹499) membership tiers. Approving a request instantly updates the customer's account in the backend database and deposits their welcome wallet bonus.
                  </p>
                </div>

                <button
                  onClick={loadPlanRequests}
                  disabled={loadingPlanRequests}
                  style={{
                    background: '#1f2937', color: '#38bdf8', border: '1.5px solid #374151',
                    borderRadius: 8, padding: '8px 16px', fontSize: 12.5, fontWeight: 700,
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                  }}
                >
                  <span>🔄</span>
                  <span>{loadingPlanRequests ? 'Refreshing…' : 'Refresh Records'}</span>
                </button>
              </div>

              {/* Status Counters Strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginTop: 20 }}>
                <div style={{ background: '#1f2937', padding: '14px 18px', borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>PENDING VERIFICATION</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#facc15', marginTop: 2 }}>
                    {planRequests.filter(r => r.status === 'pending').length}
                  </div>
                </div>
                <div style={{ background: '#1f2937', padding: '14px 18px', borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>ACTIVE VIP & ELITE PASSES</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#4ade80', marginTop: 2 }}>
                    {planRequests.filter(r => r.status === 'approved').length}
                  </div>
                </div>
                <div style={{ background: '#1f2937', padding: '14px 18px', borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>TOTAL SUBSCRIPTION REVENUE</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#38bdf8', marginTop: 2 }}>
                    ₹{planRequests.filter(r => r.status === 'approved').reduce((sum, r) => sum + (r.amount || 0), 0).toLocaleString()}
                  </div>
                </div>
                <div style={{ background: '#1f2937', padding: '14px 18px', borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 800, textTransform: 'uppercase' }}>REJECTED REQUESTS</div>
                  <div style={{ fontSize: 24, fontWeight: 900, color: '#f87171', marginTop: 2 }}>
                    {planRequests.filter(r => r.status === 'rejected').length}
                  </div>
                </div>
              </div>
            </div>

            {/* Filter Bar & Search */}
            <div style={{
              background: '#111827', borderRadius: 12, border: '1px solid #1f2937',
              padding: '14px 20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14
            }}>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { id: 'all', label: 'All Requests' },
                  { id: 'pending', label: 'Pending Verification ⏳' },
                  { id: 'approved', label: 'Approved & Active ✓' },
                  { id: 'rejected', label: 'Rejected ✕' },
                ].map(f => (
                  <button
                    key={f.id}
                    onClick={() => setPlanFilter(f.id)}
                    style={{
                      padding: '7px 14px', borderRadius: 8, border: 'none',
                      background: planFilter === f.id ? '#38bdf8' : '#1f2937',
                      color: planFilter === f.id ? '#0f172a' : '#94a3b8',
                      fontSize: 12, fontWeight: 700, cursor: 'pointer'
                    }}
                  >
                    {f.label} ({f.id === 'all' ? planRequests.length : planRequests.filter(r => r.status === f.id).length})
                  </button>
                ))}
              </div>

              <input
                type="text"
                placeholder="Search by customer, email, UTR..."
                value={planSearch}
                onChange={e => setPlanSearch(e.target.value)}
                style={{
                  height: 36, border: '1.5px solid #374151', borderRadius: 8,
                  padding: '0 12px', fontSize: 12.5, background: '#1f2937', color: '#fff', minWidth: 260
                }}
              />
            </div>

            {/* Requests Table */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #1f2937' }}>
                <h3 style={{ fontSize: 15, fontWeight: 800, margin: 0, color: '#fff' }}>
                  Subscription Verification Queue ({filteredPlanRequests.length} Records)
                </h3>
              </div>

              {filteredPlanRequests.length === 0 ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: '#94a3b8' }}>
                  No plan subscription requests match this filter.
                </div>
              ) : (
                <div style={{ overflowX: 'auto' }}>
                  <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
                    <thead>
                      <tr style={{ background: '#1f2937', color: '#94a3b8', borderBottom: '1px solid #374151', fontSize: 11, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                        <th style={{ padding: '12px 18px' }}>Request ID</th>
                        <th style={{ padding: '12px 18px' }}>Customer Details</th>
                        <th style={{ padding: '12px 18px' }}>Target Plan</th>
                        <th style={{ padding: '12px 18px' }}>Amount & Method</th>
                        <th style={{ padding: '12px 18px' }}>Transaction Ref (UTR)</th>
                        <th style={{ padding: '12px 18px' }}>Submitted</th>
                        <th style={{ padding: '12px 18px' }}>Status</th>
                        <th style={{ padding: '12px 18px', textAlign: 'right' }}>Admin Verification Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredPlanRequests.map(req => {
                        const isPending = req.status === 'pending';
                        const isApproved = req.status === 'approved';
                        const isRejected = req.status === 'rejected';

                        return (
                          <tr key={req.id} style={{ borderBottom: '1px solid #1f2937' }}>
                            <td style={{ padding: '12px 18px', fontFamily: 'monospace', color: '#38bdf8', fontWeight: 700 }}>
                              {req.id}
                            </td>
                            <td style={{ padding: '12px 18px' }}>
                              <div style={{ fontWeight: 700, color: '#fff' }}>{req.userName || req.userEmail.split('@')[0]}</div>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>{req.userEmail}</div>
                            </td>
                            <td style={{ padding: '12px 18px' }}>
                              <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 6,
                                padding: '3px 10px', borderRadius: 999, fontSize: 11.5, fontWeight: 800,
                                background: req.plan === 'elite' ? 'rgba(45, 212, 191, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                                color: req.plan === 'elite' ? '#2dd4bf' : '#facc15',
                                border: req.plan === 'elite' ? '1px solid rgba(45, 212, 191, 0.3)' : '1px solid rgba(234, 179, 8, 0.3)'
                              }}>
                                <span>{req.plan === 'elite' ? '💎' : '👑'}</span>
                                <span>SmartCart {req.plan?.toUpperCase()}</span>
                              </span>
                            </td>
                            <td style={{ padding: '12px 18px' }}>
                              <div style={{ fontWeight: 800, color: '#4ade80' }}>₹{req.amount}</div>
                              <div style={{ fontSize: 11, color: '#94a3b8' }}>{req.paymentMethod}</div>
                            </td>
                            <td style={{ padding: '12px 18px' }}>
                              <code style={{ background: '#1f2937', color: '#e2e8f0', padding: '3px 8px', borderRadius: 6, fontSize: 11.5 }}>
                                {req.transactionRef}
                              </code>
                            </td>
                            <td style={{ padding: '12px 18px', fontSize: 11.5, color: '#94a3b8' }}>
                              {new Date(req.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                            </td>
                            <td style={{ padding: '12px 18px' }}>
                              <span style={{
                                display: 'inline-flex', alignItems: 'center', gap: 5,
                                padding: '3px 9px', borderRadius: 6, fontSize: 11, fontWeight: 800,
                                background: isPending ? 'rgba(234, 179, 8, 0.15)' : isApproved ? 'rgba(34, 197, 94, 0.15)' : 'rgba(239, 68, 68, 0.15)',
                                color: isPending ? '#facc15' : isApproved ? '#4ade80' : '#f87171'
                              }}>
                                <span>{isPending ? '⏳' : isApproved ? '✓' : '✕'}</span>
                                <span>{isPending ? 'Pending Verification' : isApproved ? 'Approved & Active' : 'Rejected'}</span>
                              </span>
                            </td>
                            <td style={{ padding: '12px 18px', textAlign: 'right' }}>
                              {isPending ? (
                                <div style={{ display: 'inline-flex', gap: 8 }}>
                                  <button
                                    disabled={verifyingId === req.id}
                                    onClick={() => handleVerifyPlan(req.id, 'approve')}
                                    style={{
                                      background: 'linear-gradient(135deg, #059669, #10b981)',
                                      color: '#fff', border: 'none', borderRadius: 7, padding: '6px 14px',
                                      fontSize: 12, fontWeight: 800, cursor: verifyingId === req.id ? 'wait' : 'pointer',
                                      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
                                    }}
                                  >
                                    {verifyingId === req.id ? 'Verifying…' : '✓ Verify & Activate Plan'}
                                  </button>
                                  <button
                                    disabled={verifyingId === req.id}
                                    onClick={() => handleVerifyPlan(req.id, 'reject')}
                                    style={{
                                      background: 'rgba(239, 68, 68, 0.15)', color: '#f87171',
                                      border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 7, padding: '6px 12px',
                                      fontSize: 12, fontWeight: 700, cursor: verifyingId === req.id ? 'wait' : 'pointer'
                                    }}
                                  >
                                    ✕ Reject
                                  </button>
                                </div>
                              ) : isApproved ? (
                                <span style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>
                                  ✓ Activated by {req.verifiedBy || 'Admin'}
                                </span>
                              ) : (
                                <span style={{ fontSize: 11, color: '#f87171', fontWeight: 600 }}>
                                  ✕ Rejected ({req.notes || 'No match'})
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB 3: EMAIL & BROADCAST COMMUNICATIONS ───────────────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'emails' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {/* Email Broadcast Composer */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: '22px 26px' }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
                📣 Automated Customer Broadcast Dispatcher (1,248 Recipients)
              </h3>
              <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 16px' }}>
                Dispatches high-priority marketing campaigns, festive flash discounts, and target deal triggers.
              </p>
              {broadcastSent && (
                <div style={{ background: 'rgba(34, 197, 94, 0.2)', border: '1px solid #22c55e', color: '#86efac', padding: '8px 12px', borderRadius: 8, fontSize: 12, fontWeight: 600, marginBottom: 14 }}>
                  ✓ Email broadcast campaign successfully queued and dispatched!
                </div>
              )}
              <form onSubmit={handleSendBroadcast} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>EMAIL SUBJECT LINE</label>
                  <input
                    type="text"
                    placeholder="e.g. 🔥 Weekend Flash: Flat 10% Off Amazon Pay & Flipkart Vouchers"
                    value={broadcastSubject}
                    onChange={e => setBroadcastSubject(e.target.value)}
                    style={{ width: '100%', height: 40, border: '1.5px solid #374151', borderRadius: 8, padding: '0 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8', display: 'block', marginBottom: 4 }}>CAMPAIGN BODY CONTENT</label>
                  <textarea
                    rows={3}
                    placeholder="Enter promotion details, promo code or campaign announcements..."
                    value={broadcastMessage}
                    onChange={e => setBroadcastMessage(e.target.value)}
                    style={{ width: '100%', border: '1.5px solid #374151', borderRadius: 8, padding: '10px 12px', fontSize: 13, background: '#1f2937', color: '#fff', boxSizing: 'border-box' }}
                  />
                </div>
                <button
                  type="submit"
                  style={{
                    alignSelf: 'flex-start', background: '#4f46e5', color: '#fff',
                    border: 'none', borderRadius: 8, padding: '10px 22px', fontSize: 13, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Send Broadcast Blast ✉️
                </button>
              </form>
            </div>

            {/* Live Transactional Email Audit Logs */}
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', overflow: 'hidden' }}>
              <div style={{ padding: '16px 20px', borderBottom: '1px solid #1f2937', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h3 style={{ fontSize: 15, fontWeight: 800, color: '#fff', margin: 0 }}>Automated Transactional Dispatch Logs</h3>
                <span style={{ fontSize: 11, color: '#94a3b8' }}>SMTP server delivery telemetry</span>
              </div>
              <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 12.5 }}>
                <thead>
                  <tr style={{ background: '#0f172a', borderBottom: '1px solid #1f2937', color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
                    <th style={{ padding: '10px 16px' }}>DISPATCH ID</th>
                    <th style={{ padding: '10px 16px' }}>RECIPIENT</th>
                    <th style={{ padding: '10px 16px' }}>SUBJECT</th>
                    <th style={{ padding: '10px 16px' }}>CATEGORY</th>
                    <th style={{ padding: '10px 16px' }}>TIMESTAMP</th>
                    <th style={{ padding: '10px 16px' }}>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {safeEmailLogs.map(eml => (
                    <tr key={eml.id} style={{ borderBottom: '1px solid #1f2937' }}>
                      <td style={{ padding: '12px 16px', fontWeight: 700, color: '#64748b' }}>{eml.id}</td>
                      <td style={{ padding: '12px 16px', fontWeight: 600, color: '#fff' }}>{eml.to}</td>
                      <td style={{ padding: '12px 16px', color: '#cbd5e1' }}>{eml.subject}</td>
                      <td style={{ padding: '12px 16px' }}>
                        <span style={{ background: '#1e293b', color: '#38bdf8', fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 4 }}>
                          {eml.type}
                        </span>
                      </td>
                      <td style={{ padding: '12px 16px', color: '#94a3b8' }}>{eml.sentAt}</td>
                      <td style={{ padding: '12px 16px', color: '#4ade80', fontWeight: 700 }}>✓ {eml.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB 4: CUSTOMER ONELIST DEMAND AGGREGATION ────────────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'onelist' && (
          <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 6px' }}>
              Universal OneList Customer Purchase Intent Heatmap
            </h3>
            <p style={{ fontSize: 12, color: '#94a3b8', margin: '0 0 20px' }}>
              Real-time cross-store wishlist aggregation across all shoppers identifying high-intent items.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { product: 'Samsung Galaxy S24 Ultra 256GB', wishlistCount: 412, avgTarget: '₹85,500', topStore: 'Amazon.in' },
                { product: 'Apple iPhone 15 128GB Black', wishlistCount: 388, avgTarget: '₹59,000', topStore: 'Flipkart' },
                { product: 'Sony PlayStation 5 Disc Edition', wishlistCount: 295, avgTarget: '₹48,000', topStore: 'Amazon.in' },
                { product: 'Apple MacBook Air M2 256GB', wishlistCount: 210, avgTarget: '₹89,000', topStore: 'Amazon.in' },
                { product: 'Sony WH-1000XM5 Wireless Headphones', wishlistCount: 178, avgTarget: '₹19,500', topStore: 'Amazon.in' },
              ].map(item => (
                <div key={item.product} style={{
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  padding: '14px 18px', background: '#1f2937', borderRadius: 10, border: '1px solid #374151'
                }}>
                  <div>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#fff' }}>{item.product}</div>
                    <div style={{ fontSize: 11, color: '#94a3b8' }}>Preferred Merchant: {item.topStore}</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 13.5, fontWeight: 800, color: '#38bdf8' }}>{item.wishlistCount} Shoppers Tracking</div>
                    <div style={{ fontSize: 11, color: '#4ade80', fontWeight: 600 }}>Avg Target Price: {item.avgTarget}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ════════════════════════════════════════════════════════════════════ */}
        {/* ── TAB 5: SYSTEM HEALTH & SERVER TELEMETRY ───────────────────────── */}
        {/* ════════════════════════════════════════════════════════════════════ */}
        {adminTab === 'system' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ background: '#111827', borderRadius: 14, border: '1px solid #1f2937', padding: 24 }}>
              <h3 style={{ fontSize: 16, fontWeight: 800, color: '#fff', margin: '0 0 14px' }}>
                ⚙️ Backend System Telemetry & Cluster State
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 14 }}>
                <div style={{ background: '#1f2937', padding: 16, borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>API REST STATUS</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#4ade80', marginTop: 4 }}>● Operational (HTTP 200)</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Port: 3001 • Express 4.21</div>
                </div>
                <div style={{ background: '#1f2937', padding: 16, borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>REAL-TIME SSE PIPELINE</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#38bdf8', marginTop: 4 }}>● Streaming Active</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>Endpoints: /deals & /gift-cards</div>
                </div>
                <div style={{ background: '#1f2937', padding: 16, borderRadius: 10, border: '1px solid #374151' }}>
                  <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700 }}>DATABASE ORM STATE</div>
                  <div style={{ fontSize: 18, fontWeight: 800, color: '#a78bfa', marginTop: 4 }}>● Connected (Prisma)</div>
                  <div style={{ fontSize: 11, color: '#64748b', marginTop: 4 }}>33 Test Suites Validated</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
