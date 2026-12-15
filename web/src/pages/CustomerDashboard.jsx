import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { api, assetUrl } from '../services/api.js';

export default function CustomerDashboard() {
  const { user, orders, openAuthModal, logout, upgradePlan, submitPlanPayment, refreshUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get('tab');
  const [activeTab, setActiveTab] = useState(() => tabParam || 'vouchers'); // 'vouchers' | 'plans' | 'alerts' | 'onelist' | 'rewards'

  useEffect(() => {
    if (tabParam) setActiveTab(tabParam);
  }, [tabParam]);

  const selectTab = (tabId) => {
    setActiveTab(tabId);
    setSearchParams({ tab: tabId }, { replace: true });
  };
  const [copiedId, setCopiedId] = useState(null);
  const [revealedPins, setRevealedPins] = useState({});

  // Membership upgrade & payment state
  const [billingCycle, setBillingCycle] = useState('annual'); // 'annual' | 'monthly'
  const [upgradingPlan, setUpgradingPlan] = useState(null);
  const [upgradeSuccess, setUpgradeSuccess] = useState(null);

  // Real-time Plan Payment & Admin Verification State
  const [planRequests, setPlanRequests] = useState([]);
  const [fetchingRequests, setFetchingRequests] = useState(false);
  const [paymentModal, setPaymentModal] = useState(null); // { plan, name, amount, billingCycle, bonusCredits, discountBoost }
  const [paymentMethod, setPaymentMethod] = useState('UPI (Google Pay)');
  const [customUtr, setCustomUtr] = useState('');
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentSuccessToast, setPaymentSuccessToast] = useState(null);

  const loadRequests = async () => {
    if (!user?.email) return;
    try {
      setFetchingRequests(true);
      const res = await api.getPlanRequests(user.email);
      if (res?.success && Array.isArray(res.requests)) {
        setPlanRequests(res.requests);
      }
    } catch {} finally {
      setFetchingRequests(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [user?.email]);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) setActiveTab(tabParam);
  }, [searchParams]);

  // STRICT PRIVACY ISOLATION: Only show orders belonging to THIS logged-in user
  const userOrders = useMemo(() => {
    if (!user?.email) return [];
    return orders.filter(o => o.userEmail?.toLowerCase() === user.email.toLowerCase());
  }, [orders, user]);

  const handleOpenPayment = (tier) => {
    const isElite = tier === 'elite';
    const amount = billingCycle === 'annual' ? (isElite ? 499 : 199) : (isElite ? 59 : 29);
    const generatedRef = 'UPI-' + Math.floor(100000000000 + Math.random() * 900000000000);
    setCustomUtr(generatedRef);
    setPaymentModal({
      plan: tier,
      name: isElite ? 'SmartCart Elite 💎' : 'SmartCart VIP 👑',
      amount,
      billingCycle,
      bonusCredits: isElite ? 1500 : 500,
      discountBoost: isElite ? '+3.0%' : '+1.5%',
    });
  };

  const handleConfirmPayment = async (e) => {
    e.preventDefault();
    if (!paymentModal) return;
    setSubmittingPayment(true);
    try {
      const res = await submitPlanPayment({
        plan: paymentModal.plan,
        billingCycle: paymentModal.billingCycle,
        amount: paymentModal.amount,
        paymentMethod,
        transactionRef: customUtr.trim() || ('UPI-' + Date.now()),
      });
      if (res.success) {
        setPaymentSuccessToast({
          reqId: res.request?.id || 'PLN-REQ',
          planName: paymentModal.name,
          amount: paymentModal.amount,
          method: paymentMethod,
        });
        setPaymentModal(null);
        await loadRequests();
        setTimeout(() => setPaymentSuccessToast(null), 8000);
      } else {
        alert(res.error || 'Failed to submit payment.');
      }
    } catch (err) {
      alert(err.message || 'Payment submission failed.');
    } finally {
      setSubmittingPayment(false);
    }
  };

  const handleFreeSwitch = (tier) => {
    setUpgradingPlan(tier);
    setTimeout(() => {
      const res = upgradePlan(tier, billingCycle);
      setUpgradingPlan(null);
      if (res.success) {
        setUpgradeSuccess(res);
        setTimeout(() => setUpgradeSuccess(null), 5000);
      }
    }, 600);
  };

  if (!user) {
    return (
      <div style={{ maxWidth: 600, margin: '80px auto', padding: '0 20px', textAlign: 'center' }}>
        <div style={{
          background: '#fff', borderRadius: 20, padding: '48px 32px',
          boxShadow: '0 10px 30px rgba(0,0,0,0.06)', border: '1px solid #ede9fe'
        }}>
          <div style={{ fontSize: 56, marginBottom: 16 }}>👤</div>
          <h2 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 10px' }}>
            Customer Dashboard
          </h2>
          <p style={{ fontSize: 14, color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
            Sign in to access your private gift card voucher vault, live price drop tracking, VIP membership perks, and universal OneList shopping cart.
          </p>
          <button
            onClick={openAuthModal}
            style={{
              background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
              color: '#fff', border: 'none', borderRadius: 12, padding: '12px 32px',
              fontSize: 15, fontWeight: 700, cursor: 'pointer',
              boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)'
            }}
          >
            Sign In / Create Account →
          </button>
        </div>
      </div>
    );
  }

  const copyCode = (code, id) => {
    navigator.clipboard?.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const togglePin = (id) => {
    setRevealedPins(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const downloadReceipt = (order) => {
    const text = `
========================================
       SMARTCART AI GIFT VOUCHER
========================================
Order ID    : ${order.id}
Brand       : ${order.brandName}
Denomination: ₹${order.amount}
Amount Paid : ₹${order.paidAmount} (${order.discountPercent}% Instant Off)
Purchased On: ${new Date(order.purchasedAt).toLocaleString()}
Expires On  : ${new Date(order.expiresAt).toLocaleDateString()}
Payment     : ${order.paymentMethod}
Customer    : ${user.email}

----------------------------------------
VOUCHER CODE: ${order.code}
PIN / SECRET: ${order.pin}
----------------------------------------

Redemption Instructions:
1. Open the ${order.brandName} app or website.
2. Go to Gift Cards / Voucher Section.
3. Enter Voucher Code and PIN to add balance.

Thank you for shopping with SmartCart AI!
Support: support@smartcart.ai
========================================
`;
    const blob = new Blob([text], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `SmartCart_${order.brandName}_${order.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const currentPlan = user.plan || 'free';

  return (
    <div style={{ maxWidth: 1100, margin: '28px auto 60px', padding: '0 20px' }}>
      {/* ── Upgrade Toast Banner ── */}
      {upgradeSuccess && (
        <div style={{
          background: 'linear-gradient(90deg, #10b981, #059669)', color: '#fff',
          borderRadius: 14, padding: '16px 22px', marginBottom: 20,
          boxShadow: '0 8px 24px rgba(16, 185, 129, 0.3)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={{ fontSize: 24 }}>🎉</span>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15 }}>
                {upgradeSuccess.planLabel} Activated Successfully!
              </div>
              <div style={{ fontSize: 12.5, opacity: 0.9 }}>
                +₹{upgradeSuccess.bonusCredits} welcome voucher credit has been deposited into your wallet!
              </div>
            </div>
          </div>
          <button
            onClick={() => setUpgradeSuccess(null)}
            style={{ background: 'none', border: 'none', color: '#fff', fontSize: 18, cursor: 'pointer' }}
          >
            ×
          </button>
        </div>
      )}

      {/* ── User Overview Banner ── */}
      <div style={{
        background: currentPlan === 'elite'
          ? 'linear-gradient(135deg, #090d16 0%, #1e1b4b 50%, #042f2e 100%)'
          : currentPlan === 'vip'
          ? 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #4338ca 100%)'
          : 'linear-gradient(135deg, #1e293b 0%, #334155 100%)',
        borderRadius: 20, padding: '28px 32px', color: '#fff',
        boxShadow: currentPlan === 'elite'
          ? '0 12px 36px rgba(4, 47, 46, 0.4)'
          : '0 12px 36px rgba(49, 46, 129, 0.25)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: 20, marginBottom: 28, position: 'relative', overflow: 'hidden',
        border: currentPlan === 'elite' ? '1px solid rgba(45, 212, 191, 0.4)' : 'none'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
            alt={user.name}
            style={{
              width: 64, height: 64, borderRadius: '50%',
              border: currentPlan === 'elite' ? '3px solid #2dd4bf' : currentPlan === 'vip' ? '3px solid #fbbf24' : '3px solid #94a3b8',
              objectFit: 'cover', background: '#fff'
            }}
          />
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
              <h1 style={{ fontSize: 22, fontWeight: 800, margin: 0 }}>{user.name}</h1>
              {currentPlan === 'elite' ? (
                <span style={{
                  background: 'linear-gradient(90deg, #2dd4bf, #06b6d4)', color: '#042f2e', fontSize: 10.5,
                  fontWeight: 900, padding: '3px 10px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: 0.5
                }}>
                  💎 ELITE (+3% OFF)
                </span>
              ) : currentPlan === 'vip' ? (
                <span style={{
                  background: 'linear-gradient(90deg, #facc15, #f59e0b)', color: '#78350f', fontSize: 10.5,
                  fontWeight: 900, padding: '3px 10px', borderRadius: 999, textTransform: 'uppercase', letterSpacing: 0.5
                }}>
                  👑 VIP (+1.5% OFF)
                </span>
              ) : (
                <span style={{
                  background: 'rgba(255,255,255,0.2)', color: '#e2e8f0', fontSize: 10,
                  fontWeight: 700, padding: '3px 8px', borderRadius: 999
                }}>
                  EXPLORER (FREE)
                </span>
              )}
            </div>
            <div style={{ fontSize: 13, color: '#c7d2fe' }}>
              {user.email} • Joined {user.joinedDate || '2026'} • 🔒 Private Vault
            </div>
          </div>
        </div>

        {/* Quick Stats & Plan Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)',
            borderRadius: 14, padding: '10px 18px', border: '1px solid rgba(255,255,255,0.15)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 10.5, color: '#c7d2fe', fontWeight: 600, textTransform: 'uppercase' }}>Wallet Balance</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#38bdf8' }}>₹{user.walletBalance?.toLocaleString()}</div>
          </div>

          <div style={{
            background: 'rgba(255, 255, 255, 0.1)', backdropFilter: 'blur(10px)',
            borderRadius: 14, padding: '10px 18px', border: '1px solid rgba(255,255,255,0.15)',
            textAlign: 'center'
          }}>
            <div style={{ fontSize: 10.5, color: '#c7d2fe', fontWeight: 600, textTransform: 'uppercase' }}>Active Vouchers</div>
            <div style={{ fontSize: 20, fontWeight: 800, color: '#4ade80' }}>{userOrders.length}</div>
          </div>

          {currentPlan !== 'elite' && (
            <button
              onClick={() => selectTab('plans')}
              style={{
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                color: '#fff', border: 'none', borderRadius: 12, padding: '12px 18px',
                fontSize: 13, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6,
                boxShadow: '0 4px 14px rgba(217, 119, 6, 0.4)'
              }}
            >
              <span>⭐ Upgrade Plan</span>
            </button>
          )}
        </div>
      </div>

      {/* ── Nav Tabs ── */}
      <div style={{
        display: 'flex', gap: 8, borderBottom: '2px solid #e2e8f0',
        marginBottom: 24, overflowX: 'auto', paddingBottom: 2
      }}>
        {[
          { id: 'vouchers', label: '🎟️ My Vouchers Vault', count: userOrders.length },
          { id: 'plans',    label: '👑 VIP & Premium Plans', count: currentPlan === 'elite' ? 'Elite' : currentPlan === 'vip' ? 'VIP' : 'Get +3%' },
          { id: 'alerts',   label: '🔔 Deals Lens & Alerts', count: 4 },
          { id: 'onelist',  label: '🛒 Universal OneList', count: 3 },
          { id: 'rewards',  label: '💰 Cashback & Rewards', count: null },
        ].map(t => (
          <button
            key={t.id}
            onClick={() => selectTab(t.id)}
            style={{
              padding: '12px 18px', border: 'none', background: 'none',
              fontSize: 14, fontWeight: activeTab === t.id ? 800 : 600,
              color: activeTab === t.id ? '#4f46e5' : '#64748b',
              borderBottom: activeTab === t.id ? '3px solid #4f46e5' : '3px solid transparent',
              cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
              marginBottom: -2, whiteSpace: 'nowrap'
            }}
          >
            <span>{t.label}</span>
            {t.count !== null && (
              <span style={{
                background: activeTab === t.id ? '#4f46e5' : t.id === 'plans' ? '#fef3c7' : '#e2e8f0',
                color: activeTab === t.id ? '#fff' : t.id === 'plans' ? '#92400e' : '#475569',
                fontSize: 11, fontWeight: 700, padding: '2px 8px', borderRadius: 999
              }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* ── Tab Content ── */}

      {/* TAB 1: Vouchers Vault (Strictly User Isolated) */}
      {activeTab === 'vouchers' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                {user.name.split(' ')[0]}'s Private Voucher Vault
              </h2>
              <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>
                Secure, encrypted vouchers purchased by your account ({user.email}).
              </p>
            </div>
            <Link to="/gift-cards" style={{
              background: '#4f46e5', color: '#fff', textDecoration: 'none',
              padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700
            }}>
              + Buy New Gift Card
            </Link>
          </div>

          {userOrders.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: 16, border: '1.5px dashed #cbd5e1',
              padding: '50px 24px', textAlign: 'center'
            }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>🎟️</div>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>
                Your Voucher Vault is Fresh & Ready!
              </h3>
              <p style={{ fontSize: 13.5, color: '#64748b', maxWidth: 460, margin: '0 auto 20px', lineHeight: 1.5 }}>
                You have <strong>₹{user.walletBalance}</strong> welcome reward credit in your wallet. Select any gift card from 34+ retail brands to get instant discounts!
              </p>
              <Link to="/gift-cards" style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, background: '#4f46e5',
                color: '#fff', padding: '11px 24px', borderRadius: 10, fontSize: 13.5, fontWeight: 700,
                textDecoration: 'none', boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)'
              }}>
                Browse 34+ Brands & Claim Savings →
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {userOrders.map(order => (
                <div key={order.id} style={{
                  background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0',
                  padding: '20px 24px', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', flexWrap: 'wrap', gap: 18,
                  boxShadow: '0 2px 8px rgba(0,0,0,0.03)'
                }}>
                  {/* Brand & Value */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 220 }}>
                    <div style={{
                      width: 52, height: 52, borderRadius: 12, background: '#f8fafc',
                      border: '1px solid #e2e8f0', display: 'flex', alignItems: 'center',
                      justifyContent: 'center', padding: 6, flexShrink: 0
                    }}>
                      <img src={assetUrl(order.brandLogo)} alt={order.brandName} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                    </div>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <span style={{ fontSize: 16, fontWeight: 800, color: '#0f172a' }}>{order.brandName}</span>
                        <span style={{
                          background: order.status === 'Active' ? '#dcfce7' : '#f1f5f9',
                          color: order.status === 'Active' ? '#15803d' : '#64748b',
                          fontSize: 10, fontWeight: 800, padding: '2px 8px', borderRadius: 999
                        }}>
                          {order.status}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: '#64748b' }}>
                        Denomination: <strong style={{ color: '#0f172a' }}>₹{order.amount}</strong> • Paid: ₹{order.paidAmount}
                      </div>
                      <div style={{ fontSize: 11, color: '#94a3b8' }}>Order {order.id} • {order.paymentMethod}</div>
                    </div>
                  </div>

                  {/* Voucher Code & PIN Box */}
                  <div style={{
                    background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: 12,
                    padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 20
                  }}>
                    <div>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>VOUCHER CODE</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#4f46e5', letterSpacing: 1, fontFamily: 'monospace' }}>
                        {order.code}
                      </div>
                    </div>

                    <div style={{ borderLeft: '1px solid #cbd5e1', paddingLeft: 16 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: '#64748b', textTransform: 'uppercase' }}>PIN</div>
                      <div style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', letterSpacing: 2, fontFamily: 'monospace' }}>
                        {revealedPins[order.id] ? order.pin : '••••••'}
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: 6 }}>
                      <button
                        onClick={() => togglePin(order.id)}
                        title="Reveal PIN"
                        style={{
                          background: '#fff', border: '1px solid #cbd5e1', borderRadius: 6,
                          width: 32, height: 32, cursor: 'pointer', fontSize: 14,
                          display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }}
                      >
                        {revealedPins[order.id] ? '🙈' : '👁️'}
                      </button>
                      <button
                        onClick={() => copyCode(order.code, order.id)}
                        title="Copy Code"
                        style={{
                          background: copiedId === order.id ? '#16a34a' : '#4f46e5',
                          color: '#fff', border: 'none', borderRadius: 6,
                          padding: '0 10px', height: 32, fontSize: 12, fontWeight: 700,
                          cursor: 'pointer', transition: 'background 0.2s'
                        }}
                      >
                        {copiedId === order.id ? '✓ Copied' : 'Copy'}
                      </button>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      onClick={() => downloadReceipt(order)}
                      style={{
                        background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8,
                        padding: '8px 12px', fontSize: 12, fontWeight: 700, color: '#475569',
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                      }}
                    >
                      <span>📥</span>
                      <span>Receipt</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: VIP & PREMIUM MEMBERSHIP PLANS */}
      {activeTab === 'plans' && (
        <div>
          {/* Header & Billing Toggle */}
          <div style={{ textAlign: 'center', maxWidth: 640, margin: '0 auto 32px' }}>
            <div style={{
              display: 'inline-block', background: '#fef3c7', color: '#92400e',
              fontSize: 11, fontWeight: 800, padding: '4px 12px', borderRadius: 999, marginBottom: 10,
              textTransform: 'uppercase', letterSpacing: 0.5
            }}>
              ⭐ Premium Customer Club
            </div>
            <h2 style={{ fontSize: 26, fontWeight: 900, color: '#0f172a', margin: '0 0 10px' }}>
              Unlock Exclusive Cashback & Supercharged Savings
            </h2>
            <p style={{ fontSize: 14, color: '#64748b', margin: '0 0 24px', lineHeight: 1.5 }}>
              Upgrade to VIP or Elite to get boosted discounts on all 34+ retail brands, instant 30-second price drop flash alerts, and direct wallet bonus bundles.
            </p>

            {/* Toggle */}
            <div style={{
              display: 'inline-flex', background: '#f1f5f9', padding: 4, borderRadius: 12, border: '1px solid #e2e8f0'
            }}>
              <button
                onClick={() => setBillingCycle('annual')}
                style={{
                  padding: '8px 18px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700,
                  cursor: 'pointer',
                  background: billingCycle === 'annual' ? '#fff' : 'transparent',
                  color: billingCycle === 'annual' ? '#4f46e5' : '#64748b',
                  boxShadow: billingCycle === 'annual' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none'
                }}
              >
                Annual Billing <span style={{ color: '#16a34a', fontSize: 11 }}>(Save 40%)</span>
              </button>
              <button
                onClick={() => setBillingCycle('monthly')}
                style={{
                  padding: '8px 18px', border: 'none', borderRadius: 8, fontSize: 13, fontWeight: 700,
                  cursor: 'pointer',
                  background: billingCycle === 'monthly' ? '#fff' : 'transparent',
                  color: billingCycle === 'monthly' ? '#4f46e5' : '#64748b',
                  boxShadow: billingCycle === 'monthly' ? '0 1px 4px rgba(0,0,0,0.08)' : 'none'
                }}
              >
                Monthly Billing
              </button>
            </div>
          </div>

          {/* Pricing Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 24, alignItems: 'stretch' }}>
            
            {/* TIER 1: Explorer (Free) */}
            <div style={{
              background: '#fff', borderRadius: 20, border: '1.5px solid #e2e8f0',
              padding: 28, display: 'flex', flexDirection: 'column', position: 'relative'
            }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#64748b', marginBottom: 4 }}>Explorer Tier</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 16 }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: '#0f172a' }}>₹0</span>
                <span style={{ fontSize: 13, color: '#64748b' }}>forever free</span>
              </div>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5, marginBottom: 20 }}>
                Standard shopping intelligence with baseline discounts across retail brands.
              </p>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 18, marginBottom: 24, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>Standard discounts up to 5%</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>Daily email price drop alerts</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>Universal OneList up to 10 items</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#94a3b8' }}>
                  <span>✕</span>
                  <span style={{ textDecoration: 'line-through' }}>No extra VIP discount boost</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#94a3b8' }}>
                  <span>✕</span>
                  <span style={{ textDecoration: 'line-through' }}>No priority flash alerts</span>
                </div>
              </div>

              {currentPlan === 'free' ? (
                <div style={{
                  padding: '11px', borderRadius: 10, background: '#f1f5f9', color: '#475569',
                  textAlign: 'center', fontSize: 13, fontWeight: 700
                }}>
                  ✓ Your Current Plan
                </div>
              ) : (
                <button
                  onClick={() => handleFreeSwitch('free')}
                  style={{
                    padding: '11px', borderRadius: 10, border: '1px solid #cbd5e1', background: '#fff',
                    color: '#64748b', textAlign: 'center', fontSize: 13, fontWeight: 700, cursor: 'pointer'
                  }}
                >
                  Switch to Free
                </button>
              )}
            </div>

            {/* TIER 2: SmartCart VIP (Featured) */}
            <div style={{
              background: '#fff', borderRadius: 20, border: '2px solid #6366f1',
              padding: 28, display: 'flex', flexDirection: 'column', position: 'relative',
              boxShadow: '0 12px 32px rgba(99, 102, 241, 0.15)'
            }}>
              <div style={{
                position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)',
                background: 'linear-gradient(90deg, #4f46e5, #7c3aed)', color: '#fff',
                fontSize: 11, fontWeight: 800, padding: '4px 14px', borderRadius: 999, textTransform: 'uppercase'
              }}>
                ⭐ Most Popular Choice
              </div>

              <div style={{ fontSize: 14, fontWeight: 700, color: '#4f46e5', marginBottom: 4 }}>SmartCart VIP</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 16 }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: '#0f172a' }}>
                  ₹{billingCycle === 'annual' ? '199' : '29'}
                </span>
                <span style={{ fontSize: 13, color: '#64748b' }}>
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.5, marginBottom: 20 }}>
                The ideal pass for smart shoppers. Extra cashback on every single gift card and instant flash alerts.
              </p>

              <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 18, marginBottom: 24, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#0f172a', fontWeight: 700 }}>
                  <span style={{ color: '#4f46e5', fontSize: 16 }}>👑</span>
                  <span>+1.5% Extra Instant Off on ALL Gift Cards</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>30-second priority SMS & WhatsApp flash price alerts</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span><strong>₹500 Welcome Voucher Bonus</strong> credited to wallet</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>Zero-fee lost voucher re-issuance & secret recovery</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#334155' }}>
                  <span style={{ color: '#16a34a', fontWeight: 800 }}>✓</span>
                  <span>Priority 24/7 VIP chat support</span>
                </div>
              </div>

              {currentPlan === 'vip' ? (
                <div style={{
                  padding: '12px', borderRadius: 10, background: '#e0e7ff', color: '#4338ca',
                  textAlign: 'center', fontSize: 13.5, fontWeight: 800
                }}>
                  👑 Active VIP Member
                </div>
              ) : (
                <button
                  disabled={upgradingPlan === 'vip'}
                  onClick={() => handleOpenPayment('vip')}
                  style={{
                    padding: '12px', borderRadius: 10, border: 'none',
                    background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', color: '#fff',
                    textAlign: 'center', fontSize: 13.5, fontWeight: 800, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)', transition: 'transform 0.15s'
                  }}
                >
                  {upgradingPlan === 'vip' ? 'Activating VIP…' : 'Upgrade to SmartCart VIP (₹' + (billingCycle === 'annual' ? '199' : '29') + ') →'}
                </button>
              )}
            </div>

            {/* TIER 3: SmartCart Elite (Super Premium) */}
            <div style={{
              background: '#090d16', borderRadius: 20, border: '2px solid #2dd4bf',
              padding: 28, display: 'flex', flexDirection: 'column', position: 'relative',
              boxShadow: '0 12px 36px rgba(45, 212, 191, 0.2)', color: '#fff'
            }}>
              <div style={{
                position: 'absolute', top: -13, left: '50%', transform: 'translateX(-50%)',
                background: 'linear-gradient(90deg, #2dd4bf, #06b6d4)', color: '#042f2e',
                fontSize: 11, fontWeight: 900, padding: '4px 14px', borderRadius: 999, textTransform: 'uppercase'
              }}>
                💎 Ultimate Power Shopper
              </div>

              <div style={{ fontSize: 14, fontWeight: 700, color: '#2dd4bf', marginBottom: 4 }}>SmartCart Elite</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 4, marginBottom: 16 }}>
                <span style={{ fontSize: 32, fontWeight: 900, color: '#fff' }}>
                  ₹{billingCycle === 'annual' ? '499' : '59'}
                </span>
                <span style={{ fontSize: 13, color: '#94a3b8' }}>
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <p style={{ fontSize: 13, color: '#cbd5e1', lineHeight: 1.5, marginBottom: 20 }}>
                The definitive shopping concierge for maximum cashback, predictive AI, and unlimited cart synchronization.
              </p>

              <div style={{ borderTop: '1px solid #1e293b', paddingTop: 18, marginBottom: 24, flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#2dd4bf', fontWeight: 800 }}>
                  <span style={{ fontSize: 16 }}>💎</span>
                  <span>+3.0% Extra Instant Off across ALL 34+ Brands</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#f1f5f9' }}>
                  <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span>
                  <span><strong>AI Price Predictor</strong> ("Buy Now vs Wait 48h")</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#f1f5f9' }}>
                  <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span>
                  <span><strong>₹1,500 Welcome Voucher Bundle</strong></span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#f1f5f9' }}>
                  <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span>
                  <span>Unlimited Universal OneList auto-matching</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#f1f5f9' }}>
                  <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span>
                  <span>1-Hour Early Access to Amazon & Flipkart Flash Deals</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13, color: '#f1f5f9' }}>
                  <span style={{ color: '#2dd4bf', fontWeight: 800 }}>✓</span>
                  <span>Dedicated Personal Concierge Account Manager</span>
                </div>
              </div>

              {currentPlan === 'elite' ? (
                <div style={{
                  padding: '12px', borderRadius: 10, background: '#042f2e', color: '#2dd4bf',
                  border: '1px solid #2dd4bf', textAlign: 'center', fontSize: 13.5, fontWeight: 800
                }}>
                  💎 Active Elite Member
                </div>
              ) : (
                <button
                  disabled={upgradingPlan === 'elite'}
                  onClick={() => handleOpenPayment('elite')}
                  style={{
                    padding: '12px', borderRadius: 10, border: 'none',
                    background: 'linear-gradient(135deg, #2dd4bf, #06b6d4)', color: '#042f2e',
                    textAlign: 'center', fontSize: 13.5, fontWeight: 900, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(45, 212, 191, 0.4)'
                  }}
                >
                  {upgradingPlan === 'elite' ? 'Activating Elite…' : 'Upgrade to SmartCart Elite (₹' + (billingCycle === 'annual' ? '499' : '59') + ') 💎'}
                </button>
              )}
            </div>

          </div>

          {/* ── Subscriptions & Verification History Section ── */}
          <div style={{
            marginTop: 40, background: '#fff', borderRadius: 20, border: '1.5px solid #e2e8f0',
            padding: 24, boxShadow: '0 4px 16px rgba(0,0,0,0.04)'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, flexWrap: 'wrap', gap: 12 }}>
              <div>
                <h3 style={{ fontSize: 17, fontWeight: 800, color: '#0f172a', margin: '0 0 4px', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span>📋</span>
                  <span>My Plan Subscriptions & Verification Status</span>
                </h3>
                <p style={{ fontSize: 12.5, color: '#64748b', margin: 0 }}>
                  Payments made are submitted directly to the Admin operations team for verification and plan activation.
                </p>
              </div>

              <button
                onClick={async () => {
                  await loadRequests();
                  await refreshUser();
                }}
                disabled={fetchingRequests}
                style={{
                  background: '#f8fafc', border: '1.5px solid #cbd5e1', borderRadius: 8,
                  padding: '7px 14px', fontSize: 12, fontWeight: 700, color: '#334155',
                  cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6
                }}
              >
                <span>🔄</span>
                <span>{fetchingRequests ? 'Refreshing…' : 'Refresh Status'}</span>
              </button>
            </div>

            {planRequests.length === 0 ? (
              <div style={{
                background: '#f8fafc', borderRadius: 12, border: '1px dashed #cbd5e1',
                padding: '30px 20px', textAlign: 'center'
              }}>
                <div style={{ fontSize: 32, marginBottom: 8 }}>💳</div>
                <div style={{ fontSize: 13.5, fontWeight: 700, color: '#334155', marginBottom: 4 }}>
                  No Active Subscription Payments Submitted Yet
                </div>
                <div style={{ fontSize: 12, color: '#64748b' }}>
                  Choose VIP or Elite above to initiate your membership payment.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {planRequests.map(req => {
                  const isApproved = req.status === 'approved';
                  const isPending = req.status === 'pending';
                  const isRejected = req.status === 'rejected';

                  return (
                    <div
                      key={req.id}
                      style={{
                        background: isPending ? '#fefce8' : isApproved ? '#f0fdf4' : '#fef2f2',
                        border: isPending ? '1.5px solid #fef08a' : isApproved ? '1.5px solid #bbf7d0' : '1.5px solid #fecaca',
                        borderRadius: 14, padding: '16px 18px', display: 'flex',
                        alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: 12,
                          background: isPending ? '#fef08a' : isApproved ? '#dcfce7' : '#fee2e2',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 20
                        }}>
                          {req.plan === 'elite' ? '💎' : '👑'}
                        </div>
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>
                              SmartCart {req.plan?.toUpperCase()} Plan
                            </span>
                            <span style={{
                              background: '#fff', border: '1px solid #cbd5e1', padding: '1px 7px',
                              borderRadius: 6, fontSize: 10.5, fontWeight: 700, color: '#475569'
                            }}>
                              {req.id}
                            </span>
                          </div>
                          <div style={{ fontSize: 12, color: '#475569', marginTop: 3 }}>
                            Paid <strong>₹{req.amount}</strong> via {req.paymentMethod} • Ref: <code style={{ background: 'rgba(0,0,0,0.05)', padding: '1px 5px', borderRadius: 4 }}>{req.transactionRef}</code>
                          </div>
                          <div style={{ fontSize: 11, color: '#64748b', marginTop: 2 }}>
                            Submitted: {new Date(req.createdAt).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          padding: '6px 12px', borderRadius: 999, fontSize: 11.5, fontWeight: 800,
                          background: isPending ? '#ca8a04' : isApproved ? '#16a34a' : '#dc2626',
                          color: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.1)'
                        }}>
                          <span>{isPending ? '⏳' : isApproved ? '✓' : '✕'}</span>
                          <span>{isPending ? 'Pending Admin Verification' : isApproved ? 'Approved & Activated' : 'Payment Rejected'}</span>
                        </span>
                        {isPending && (
                          <div style={{ fontSize: 11, color: '#854d0e', marginTop: 4, fontWeight: 600 }}>
                            Admin is verifying settlement
                          </div>
                        )}
                        {isApproved && (
                          <div style={{ fontSize: 11, color: '#15803d', marginTop: 4, fontWeight: 600 }}>
                            +₹{req.bonusCredits} Bonus Deposited
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Deals Lens & Price Drop Alerts */}
      {activeTab === 'alerts' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>Tracked Items (Deals Lens)</h2>
              <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>Automated price monitors checking Amazon, Flipkart, and Myntra 24/7.</p>
            </div>
            <Link to="/deals" style={{
              background: '#4f46e5', color: '#fff', textDecoration: 'none',
              padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700
            }}>
              Browse Live Deals →
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
            {[
              {
                name: 'Samsung Galaxy S24 Ultra 256GB',
                current: '₹89,999', target: '₹85,000', drop: '₹4,999 to go',
                store: 'Amazon', status: 'Monitoring', img: '/products/sm-s24u.png'
              },
              {
                name: 'Apple iPhone 15 128GB Black',
                current: '₹58,900', target: '₹59,000', drop: 'Target Met! (-₹100)',
                store: 'Flipkart', status: 'TARGET REACHED', img: '/products/sm-ip15.jpg'
              },
              {
                name: 'Sony WH-1000XM5 Wireless Headphone',
                current: '₹19,596', target: '₹18,000', drop: '₹1,596 to go',
                store: 'Amazon', status: 'Monitoring', img: '/products/hp-swh5.jpg'
              },
              {
                name: 'Apple MacBook Air M2 8GB 256GB',
                current: '₹91,669', target: '₹88,000', drop: '₹3,669 to go',
                store: 'Amazon', status: 'Monitoring', img: '/products/lp-mba.jpg'
              },
            ].map(item => (
              <div key={item.name} style={{
                background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0',
                padding: 18, display: 'flex', gap: 14, position: 'relative'
              }}>
                <img src={assetUrl(item.img)} alt={item.name} style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 8 }} />
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: 10, fontWeight: 800, textTransform: 'uppercase', marginBottom: 4,
                    color: item.status.includes('REACHED') ? '#16a34a' : '#6366f1'
                  }}>
                    {item.status}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>
                    {item.name}
                  </div>
                  <div style={{ display: 'flex', gap: 12, fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                    <span>Current: <strong style={{ color: '#0f172a' }}>{item.current}</strong></span>
                    <span>Target: <strong>{item.target}</strong></span>
                  </div>
                  <div style={{ fontSize: 11, color: item.status.includes('REACHED') ? '#16a34a' : '#d97706', fontWeight: 700 }}>
                    {item.drop}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: Universal OneList */}
      {activeTab === 'onelist' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
            <div>
              <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>Universal OneList (Cross-Store Cart)</h2>
              <p style={{ fontSize: 13, color: '#64748b', margin: '4px 0 0' }}>Your single shopping list aggregating items across Amazon, Flipkart, Myntra & Swiggy.</p>
            </div>
            <Link to="/compare" style={{
              background: '#4f46e5', color: '#fff', textDecoration: 'none',
              padding: '9px 16px', borderRadius: 8, fontSize: 13, fontWeight: 700
            }}>
              + Add Product via Link
            </Link>
          </div>

          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', color: '#64748b', fontSize: 11, fontWeight: 700 }}>
                  <th style={{ padding: '12px 18px' }}>PRODUCT</th>
                  <th style={{ padding: '12px 18px' }}>LOWEST STORE</th>
                  <th style={{ padding: '12px 18px' }}>BEST PRICE</th>
                  <th style={{ padding: '12px 18px' }}>SAVINGS VS OTHER STORES</th>
                  <th style={{ padding: '12px 18px', textAlign: 'right' }}>ACTION</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { name: 'Samsung 55" Crystal 4K UHD TV', store: 'Amazon India', price: '₹42,752', diff: 'Save ₹3,248 vs Flipkart', img: '/products/tv-sg55.jpg', url: 'https://www.amazon.in/s?k=Samsung+55+inch+4K+Smart+TV' },
                  { name: 'Sony PlayStation 5 Disc Edition', store: 'Flipkart', price: '₹49,033', diff: 'Save ₹957 vs Amazon', img: '/products/gm-ps5.png', url: 'https://www.flipkart.com/search?q=PlayStation+5' },
                  { name: 'Daikin 1.5T 5★ Split AC', store: 'Amazon India', price: '₹41,490', diff: 'Save ₹2,100 vs Croma', img: '/products/ac-dkn.jpg', url: 'https://www.amazon.in/s?k=Daikin+1.5+ton+Inverter+AC' },
                ].map((row, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '14px 18px', display: 'flex', alignItems: 'center', gap: 12 }}>
                      <img src={assetUrl(row.img)} alt={row.name} style={{ width: 36, height: 36, objectFit: 'contain' }} />
                      <span style={{ fontWeight: 700, color: '#0f172a' }}>{row.name}</span>
                    </td>
                    <td style={{ padding: '14px 18px', color: '#4f46e5', fontWeight: 600 }}>{row.store}</td>
                    <td style={{ padding: '14px 18px', fontWeight: 800, color: '#0f172a' }}>{row.price}</td>
                    <td style={{ padding: '14px 18px', color: '#16a34a', fontWeight: 600 }}>{row.diff}</td>
                    <td style={{ padding: '14px 18px', textAlign: 'right' }}>
                      <a
                        href={row.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          display: 'inline-block', textDecoration: 'none', color: '#0f172a',
                          background: '#f1f5f9', border: '1px solid #cbd5e1', borderRadius: 6,
                          padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer'
                        }}
                      >
                        Buy at Lowest →
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: Rewards & Cashback */}
      {activeTab === 'rewards' && (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 12px' }}>Your Referral Link</h3>
            <p style={{ fontSize: 13, color: '#64748b', margin: '0 0 16px', lineHeight: 1.5 }}>
              Share SmartCart AI with your friends. When they buy their first gift card or save using the Chrome Extension, you both earn ₹100 instant wallet credit!
            </p>
            <div style={{
              background: '#f8fafc', border: '1.5px dashed #cbd5e1', borderRadius: 10,
              padding: '12px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
            }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: '#4f46e5', fontFamily: 'monospace' }}>
                https://smartcart.ai/ref/{user.id}
              </span>
              <button
                onClick={() => copyCode(`https://smartcart.ai/ref/${user.id}`, 'ref')}
                style={{
                  background: copiedId === 'ref' ? '#16a34a' : '#4f46e5',
                  color: '#fff', border: 'none', borderRadius: 6,
                  padding: '6px 12px', fontSize: 12, fontWeight: 700, cursor: 'pointer'
                }}
              >
                {copiedId === 'ref' ? '✓ Copied' : 'Copy Link'}
              </button>
            </div>
          </div>

          <div style={{ background: '#fff', borderRadius: 16, border: '1px solid #e2e8f0', padding: 24 }}>
            <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: '0 0 12px' }}>Cashback Earnings Breakdown</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Gift Cards Instant Cashback:</span>
                <strong style={{ color: '#16a34a' }}>+₹640.00</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Referral Bonuses (3 friends):</span>
                <strong style={{ color: '#16a34a' }}>+₹300.00</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                <span style={{ color: '#64748b' }}>Welcome Bonus Credit:</span>
                <strong style={{ color: '#16a34a' }}>+₹250.00</strong>
              </div>
              <div style={{
                borderTop: '1px solid #e2e8f0', paddingTop: 10, marginTop: 4,
                display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800
              }}>
                <span>Total Redeemable Balance:</span>
                <span style={{ color: '#4f46e5' }}>₹{user.walletBalance?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast: Payment Submitted for Admin Verification ── */}
      {paymentSuccessToast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          background: '#042f2e', color: '#fff', borderRadius: 14,
          padding: '16px 20px', boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
          border: '1.5px solid #2dd4bf', maxWidth: 420, animation: 'fadeIn 0.3s ease'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>⏳</span>
              <div style={{ fontWeight: 800, fontSize: 14 }}>
                Payment Submitted for Verification!
              </div>
            </div>
            <button
              onClick={() => setPaymentSuccessToast(null)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer', fontSize: 16 }}
            >
              ×
            </button>
          </div>
          <div style={{ fontSize: 12.5, opacity: 0.9, lineHeight: 1.45 }}>
            Request <strong>#{paymentSuccessToast.reqId}</strong> for <strong>{paymentSuccessToast.planName}</strong> (₹{paymentSuccessToast.amount}) has been registered in the backend. Once verified by the Admin team, your discount perks & wallet bonus will activate automatically!
          </div>
        </div>
      )}

      {/* ── Modal: Plan Checkout & Payment Submission ── */}
      {paymentModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 99999,
          background: 'rgba(15, 23, 42, 0.7)', backdropFilter: 'blur(5px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16
        }}>
          <div style={{
            background: '#fff', width: '100%', maxWidth: 460, borderRadius: 20,
            boxShadow: '0 25px 60px rgba(0,0,0,0.3)', overflow: 'hidden', border: '1px solid #e2e8f0'
          }}>
            {/* Header */}
            <div style={{
              padding: '22px 24px 18px',
              background: paymentModal.plan === 'elite'
                ? 'linear-gradient(135deg, #090d16 0%, #042f2e 100%)'
                : 'linear-gradient(135deg, #312e81 0%, #4338ca 100%)',
              color: '#fff', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start'
            }}>
              <div>
                <div style={{ fontSize: 11, fontWeight: 800, color: paymentModal.plan === 'elite' ? '#2dd4bf' : '#fbbf24', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  Membership Checkout
                </div>
                <h3 style={{ fontSize: 19, fontWeight: 900, margin: '4px 0 2px' }}>
                  Upgrade to {paymentModal.name}
                </h3>
                <div style={{ fontSize: 12, opacity: 0.85 }}>
                  Billing: {paymentModal.billingCycle === 'annual' ? 'Annual (Best Value)' : 'Monthly'}
                </div>
              </div>
              <button
                onClick={() => setPaymentModal(null)}
                style={{
                  background: 'rgba(255,255,255,0.15)', border: 'none', color: '#fff',
                  width: 30, height: 30, borderRadius: '50%', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16
                }}
              >
                ×
              </button>
            </div>

            {/* Body */}
            <form onSubmit={handleConfirmPayment} style={{ padding: '20px 24px 24px' }}>
              {/* Order Summary Strip */}
              <div style={{
                background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12,
                padding: '12px 16px', marginBottom: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center'
              }}>
                <div>
                  <div style={{ fontSize: 11, color: '#64748b', fontWeight: 700, textTransform: 'uppercase' }}>PAYABLE AMOUNT</div>
                  <div style={{ fontSize: 22, fontWeight: 900, color: '#0f172a' }}>₹{paymentModal.amount}</div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 800 }}>+{paymentModal.discountBoost} Extra Off</div>
                  <div style={{ fontSize: 11, color: '#4f46e5', fontWeight: 800 }}>+₹{paymentModal.bonusCredits} Bonus Credit</div>
                </div>
              </div>

              {/* Payment Method Selector */}
              <div style={{ marginBottom: 14 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 6 }}>
                  SELECT PAYMENT METHOD
                </label>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                  {[
                    { id: 'UPI (Google Pay)', label: 'GPay / UPI', icon: '📱' },
                    { id: 'UPI (PhonePe)', label: 'PhonePe', icon: '🟣' },
                    { id: 'Credit/Debit Card', label: 'Card', icon: '💳' },
                  ].map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setPaymentMethod(m.id)}
                      style={{
                        padding: '10px 8px', borderRadius: 10,
                        border: paymentMethod === m.id ? '2px solid #4f46e5' : '1px solid #e2e8f0',
                        background: paymentMethod === m.id ? '#eef2ff' : '#fff',
                        cursor: 'pointer', textAlign: 'center',
                        fontSize: 12, fontWeight: paymentMethod === m.id ? 800 : 600,
                        color: paymentMethod === m.id ? '#4f46e5' : '#475569'
                      }}
                    >
                      <div style={{ fontSize: 16, marginBottom: 2 }}>{m.icon}</div>
                      <div>{m.label}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* UPI QR & Payment Instruction */}
              <div style={{
                background: '#f1f5f9', borderRadius: 10, padding: '12px 14px',
                marginBottom: 14, display: 'flex', alignItems: 'center', gap: 12
              }}>
                <div style={{
                  width: 44, height: 44, background: '#fff', borderRadius: 8,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 22, border: '1px solid #cbd5e1'
                }}>
                  📷
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>
                    Pay to Merchant UPI ID
                  </div>
                  <div style={{ fontSize: 11.5, color: '#4f46e5', fontWeight: 800 }}>
                    pay@smartcart.ai
                  </div>
                  <div style={{ fontSize: 10.5, color: '#64748b' }}>
                    Instant settlement with ICICI Bank
                  </div>
                </div>
              </div>

              {/* Transaction Reference / UTR Input */}
              <div style={{ marginBottom: 18 }}>
                <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
                  TRANSACTION ID / UPI REFERENCE (UTR) <span style={{ color: '#ef4444' }}>*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customUtr}
                  onChange={e => setCustomUtr(e.target.value)}
                  placeholder="e.g. UPI-928410294810 or 12-digit UTR"
                  style={{
                    width: '100%', height: 42, borderRadius: 10, border: '1.5px solid #cbd5e1',
                    padding: '0 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box',
                    fontFamily: 'monospace', color: '#0f172a', background: '#f8fafc'
                  }}
                />
                <span style={{ fontSize: 10.5, color: '#64748b', marginTop: 4, display: 'block' }}>
                  Auto-populated with simulated reference ID. You can also paste your real bank UTR.
                </span>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={submittingPayment}
                style={{
                  width: '100%', height: 46, borderRadius: 12, border: 'none',
                  background: paymentModal.plan === 'elite'
                    ? 'linear-gradient(135deg, #0d9488, #059669)'
                    : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                  color: '#fff', fontSize: 14, fontWeight: 800, cursor: submittingPayment ? 'wait' : 'pointer',
                  boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8
                }}
              >
                <span>{submittingPayment ? 'Submitting to Backend…' : `Pay ₹${paymentModal.amount} & Submit for Admin Verification →`}</span>
              </button>

              <div style={{
                textAlign: 'center', fontSize: 11, color: '#64748b', marginTop: 12,
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4
              }}>
                <span>🛡️</span>
                <span>Admin verifies transaction against banking records before activating VIP perks.</span>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
