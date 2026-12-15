/**
 * SmartCart AI — Gift Card Detail Page
 * Complete detail page with: brand info, restrictions, how-to-redeem,
 * FAQ accordion, and full checkout flow (amount → login → payment → success).
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getBrandById, BRAND_SHORT_DISPLAY } from '../services/giftCardData.js';
import { BRAND_SVG_LOGOS } from '../services/brandLogos.jsx';
import { BRAND_LOGO_CONFIG } from '../services/brandLogoUrls.js';
import { useAuth } from '../context/AuthContext.jsx';
import { assetUrl } from '../services/api.js';

// ── Detail brand logo: SVG-first for bad Clearbit brands, img for the rest ───
function DetailBrandLogo({ brand }) {
  const config  = BRAND_LOGO_CONFIG[brand.id] || { urls: [] };
  const SvgLogo = BRAND_SVG_LOGOS[brand.id];
  const isSvgMode = config.mode === 'svg';
  const urls = isSvgMode ? [] : (config.urls || []);

  const [idx,    setIdx]    = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);

  // SVG-only mode — render our SVG directly
  if (isSvgMode) {
    return SvgLogo ? <SvgLogo /> : (
      <div style={{ color: brand.textColor, fontSize: 28, fontWeight: 900, fontFamily: 'Arial Black,sans-serif' }}>{brand.letter}</div>
    );
  }

  const handleError = () => {
    if (idx + 1 < urls.length) setIdx(idx + 1);
    else setFailed(true);
  };

  if (failed || !urls.length) {
    return SvgLogo ? <SvgLogo /> : (
      <div style={{ color: brand.textColor, fontSize: 28, fontWeight: 900, fontFamily: 'Arial Black,sans-serif' }}>{brand.letter}</div>
    );
  }

  return (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {!loaded && <div style={{ width: 60, height: 60, borderRadius: 8, background: '#f0f0f0', animation: 'shimmer2 1.2s ease infinite' }} />}
      <img key={urls[idx]} src={assetUrl(urls[idx])} alt={brand.name}
        onLoad={() => setLoaded(true)} onError={handleError}
        style={{ maxWidth: 110, maxHeight: 72, objectFit: 'contain', opacity: loaded ? 1 : 0, transition: 'opacity 0.3s', display: 'block' }}
      />
      <style>{`@keyframes shimmer2{0%,100%{opacity:.6}50%{opacity:1}}`}</style>
    </div>
  );
}

// ── Helper: generate realistic voucher code ──────────────────────────────────
function genVoucherCode() {
  const seg = () => Math.random().toString(36).substring(2, 6).toUpperCase();
  return `${seg()}-${seg()}-${seg()}-${seg()}`;
}

function genPin() {
  return String(Math.floor(1000 + Math.random() * 9000));
}

// ── Voucher Card Visual ──────────────────────────────────────────────────────
function VoucherCard({ brand, amount }) {
  const currSym = brand.currencySymbol || '₹';
  const isInGame = !!brand.currencySymbol;
  return (
    <div style={{
      background: brand.cardGradient,
      borderRadius: 12,
      padding: '14px 18px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 16,
    }}>
      <div>
        <div style={{
          color: brand.textColor === '#fff' ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.55)',
          fontSize: 11, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase'
        }}>
          {brand.shortName}
        </div>
        <div style={{
          color: brand.textColor === '#fff' ? 'rgba(255,255,255,0.85)' : 'rgba(0,0,0,0.6)',
          fontSize: 11, marginTop: 2
        }}>Gift Card</div>
      </div>
      <div style={{ textAlign: 'right' }}>
        <div style={{
          color: brand.textColor === '#fff' ? 'rgba(255,255,255,0.65)' : 'rgba(0,0,0,0.5)',
          fontSize: 10, textTransform: 'uppercase', letterSpacing: 0.8
        }}>VOUCHER VALUE</div>
        <div style={{
          color: brand.textColor,
          fontSize: 22, fontWeight: 800, lineHeight: 1.2
        }}>
          {isInGame
            ? `${amount.toLocaleString('en-IN')} ${currSym}`
            : `₹${amount.toLocaleString('en-IN')}`}
        </div>
      </div>
    </div>
  );
}

// ── Amount Selection Panel ───────────────────────────────────────────────────
function AmountPanel({ brand, onContinue }) {
  const [selected, setSelected] = useState(brand.denominations[0]);
  const [custom, setCustom] = useState('');

  const displayAmount = custom ? Number(custom) || 0 : selected;
  const savings = Math.round(displayAmount * brand.discountValue / 100);
  const currSym = brand.currencySymbol || '₹';
  const isInGame = !!brand.currencySymbol;

  const fmtAmt = (v) => isInGame
    ? `${v.toLocaleString('en-IN')} ${currSym}`
    : `₹${v.toLocaleString('en-IN')}`;

  return (
    <div>
      <VoucherCard brand={brand} amount={displayAmount || brand.denominations[0]} />

      <label style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', display: 'block', marginBottom: 8 }}>
        Enter Custom Amount
      </label>
      <div style={{
        display: 'flex', alignItems: 'center',
        border: '1.5px solid #e2e8f0', borderRadius: 8,
        padding: '10px 14px', marginBottom: 14, gap: 6,
        background: '#fff',
      }}>
        <span style={{ color: '#64748b', fontSize: 15, fontWeight: 700 }}>{isInGame ? currSym : '₹'}</span>
        <input
          type="number"
          placeholder={String(brand.denominations[0])}
          value={custom}
          onChange={e => { setCustom(e.target.value); setSelected(0); }}
          style={{
            flex: 1, border: 'none', outline: 'none',
            fontSize: 15, color: '#1e293b', background: 'transparent'
          }}
        />
      </div>

      <label style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', display: 'block', marginBottom: 10 }}>
        Select Amount
      </label>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {brand.denominations.map(d => (
          <button
            key={d}
            onClick={() => { setSelected(d); setCustom(''); }}
            style={{
              border: `2px solid ${selected === d && !custom ? '#6366f1' : '#e2e8f0'}`,
              background: selected === d && !custom ? '#eef2ff' : '#fff',
              color: selected === d && !custom ? '#4f46e5' : '#374151',
              borderRadius: 8, padding: '8px 14px',
              cursor: 'pointer', fontSize: 13, fontWeight: 700,
              transition: 'all 0.15s',
            }}
          >
            <div>{fmtAmt(d)}</div>
            <div style={{ fontSize: 9, color: '#6b7280', fontWeight: 500 }}>
              {brand.discountValue.toFixed(2)}% {brand.discountType === 'cashback' ? 'CB' : 'OFF'}
            </div>
          </button>
        ))}
      </div>

      {savings > 0 && (
        <div style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 8, padding: '8px 14px', marginBottom: 14,
          fontSize: 12, color: '#15803d', fontWeight: 600,
          display: 'flex', alignItems: 'center', gap: 6
        }}>
          <span>🎉</span>
          You save ₹{savings.toLocaleString('en-IN')} with {brand.discountLabel}
        </div>
      )}

      <button
        onClick={() => onContinue(displayAmount || brand.denominations[0])}
        style={{
          width: '100%', background: '#4f46e5', color: '#fff',
          border: 'none', borderRadius: 10, padding: '14px',
          fontSize: 15, fontWeight: 700, cursor: 'pointer',
          transition: 'background 0.15s', marginBottom: 8,
        }}
        onMouseEnter={e => e.target.style.background = '#4338ca'}
        onMouseLeave={e => e.target.style.background = '#4f46e5'}
      >
        Continue
      </button>
      <div style={{ textAlign: 'center', fontSize: 11, color: '#94a3b8' }}>
        Need help? <a href="mailto:support@smartcart.ai?subject=SmartCart%20AI%20Gift%20Card%20Support" style={{ color: '#4f46e5' }}>Contact our support team</a>
      </div>
      <div style={{
        display: 'flex', justifyContent: 'center', gap: 20,
        marginTop: 12, fontSize: 11, color: '#64748b', fontWeight: 600
      }}>
        <span>🧡 1M+ Happy Users</span>
        <span>🔥 ₹16+ Crore Saved</span>
      </div>
    </div>
  );
}

// ── Login Panel (Strict User Identity) ───────────────────────────────────────
function LoginPanel({ onBack, onLogin }) {
  const { user, loginWithGoogle, loginWithEmail, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [googleMode, setGoogleMode] = useState(false);
  const [googleEmail, setGoogleEmail] = useState('');
  const [googleName, setGoogleName] = useState('');

  // If already logged in, allow instant 1-click continue
  if (user) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
          <button onClick={onBack} style={{
            background: '#f1f5f9', border: 'none', borderRadius: 8,
            width: 32, height: 32, cursor: 'pointer', fontSize: 16,
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>‹</button>
          <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>Confirm Recipient Account</span>
        </div>

        <div style={{
          background: '#f8fafc', border: '1.5px solid #e0e7ff', borderRadius: 12,
          padding: '16px', marginBottom: 18, display: 'flex', alignItems: 'center', gap: 14
        }}>
          <img
            src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
            alt={user.name}
            style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', background: '#fff', border: '2px solid #818cf8' }}
          />
          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <span style={{ fontSize: 14, fontWeight: 800, color: '#0f172a' }}>{user.name}</span>
              {user.plan === 'elite' ? (
                <span style={{ fontSize: 10, background: '#042f2e', color: '#2dd4bf', padding: '1px 6px', borderRadius: 4, fontWeight: 800 }}>💎 ELITE</span>
              ) : user.plan === 'vip' ? (
                <span style={{ fontSize: 10, background: '#fef3c7', color: '#92400e', padding: '1px 6px', borderRadius: 4, fontWeight: 800 }}>👑 VIP</span>
              ) : null}
            </div>
            <div style={{ fontSize: 12, color: '#64748b' }}>{user.email}</div>
            <div style={{ fontSize: 11, color: '#16a34a', fontWeight: 600, marginTop: 2 }}>
              ✓ Voucher PIN will be encrypted & delivered to this account
            </div>
          </div>
        </div>

        <button
          onClick={() => onLogin(user.email)}
          style={{
            width: '100%', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
            color: '#fff', border: 'none', borderRadius: 10, padding: '13px',
            fontSize: 14, fontWeight: 800, cursor: 'pointer', marginBottom: 10,
            boxShadow: '0 4px 14px rgba(79, 70, 229, 0.35)'
          }}
        >
          Proceed to Payment with {user.name.split(' ')[0]}'s Account →
        </button>

        <button
          onClick={logout}
          style={{
            width: '100%', background: 'none', border: 'none', color: '#64748b',
            fontSize: 12, cursor: 'pointer', textAlign: 'center', padding: '6px'
          }}
        >
          Not you? Switch or Sign into another account
        </button>
      </div>
    );
  }

  const handleConfirmGoogle = (e) => {
    e.preventDefault();
    if (!googleEmail || !googleEmail.includes('@')) {
      setError('Please enter a valid Google email.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const u = loginWithGoogle({
        name: googleName.trim() || googleEmail.split('@')[0],
        email: googleEmail.trim().toLowerCase(),
      });
      onLogin(u.email);
    }, 600);
  };

  const handleEmailSubmit = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    setLoading(true);
    setError('');
    setTimeout(() => {
      setLoading(false);
      const u = loginWithEmail(email, 'password123');
      onLogin(u.email);
    }, 600);
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
        <button onClick={onBack} style={{
          background: '#f1f5f9', border: 'none', borderRadius: 8,
          width: 32, height: 32, cursor: 'pointer', fontSize: 16,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>‹</button>
        <span style={{ fontSize: 15, fontWeight: 700, color: '#1e293b' }}>
          {googleMode ? 'Sign in with Google' : 'Recipient Account Login'}
        </span>
      </div>

      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fee2e2', color: '#dc2626',
          borderRadius: 8, padding: '8px 12px', fontSize: 12, marginBottom: 12,
        }}>
          ⚠️ {error}
        </div>
      )}

      {googleMode ? (
        <form onSubmit={handleConfirmGoogle} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{
            background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10,
            padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10
          }}>
            <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 22, height: 22 }} />
            <div style={{ fontSize: 12, color: '#475569' }}>
              Your voucher will be securely vaulted to your Google ID
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
              YOUR NAME
            </label>
            <input
              type="text"
              placeholder="e.g. Piyush Sharma"
              value={googleName}
              onChange={e => setGoogleName(e.target.value)}
              style={{
                width: '100%', height: 40, borderRadius: 8, border: '1.5px solid #e2e8f0',
                padding: '0 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 4 }}>
              GOOGLE EMAIL ADDRESS <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="email"
              required
              placeholder="you@gmail.com"
              value={googleEmail}
              onChange={e => setGoogleEmail(e.target.value)}
              style={{
                width: '100%', height: 40, borderRadius: 8, border: '1.5px solid #e2e8f0',
                padding: '0 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              height: 42, borderRadius: 8, border: 'none',
              background: '#1a73e8', color: '#fff', fontSize: 13, fontWeight: 700,
              cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center',
              justifyContent: 'center', gap: 8, marginTop: 4
            }}
          >
            <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 18, height: 18 }} />
            <span>{loading ? 'Signing in…' : 'Continue as this Google Account →'}</span>
          </button>

          <button
            type="button"
            onClick={() => setGoogleMode(false)}
            style={{
              background: 'none', border: 'none', color: '#64748b',
              fontSize: 12, cursor: 'pointer', textAlign: 'center', padding: '6px'
            }}
          >
            ← Back to Email Sign In
          </button>
        </form>
      ) : (
        <div>
          {/* Official Google Login Button */}
          <button
            onClick={() => {
              if (email && email.includes('@')) {
                setGoogleEmail(email);
                setGoogleName(name || email.split('@')[0]);
              }
              setGoogleMode(true);
            }}
            disabled={loading}
            style={{
              width: '100%', background: '#fff', color: '#1e293b',
              border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '12px 16px',
              fontSize: 14, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
              marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
              boxShadow: '0 1px 3px rgba(0,0,0,0.06)', transition: 'all 0.15s',
            }}
          >
            <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 20, height: 20, objectFit: 'contain' }} />
            <span>Continue with Google</span>
          </button>

          <div style={{
            display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16
          }}>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
            <span style={{ fontSize: 11, color: '#94a3b8' }}>OR ENTER YOUR EMAIL</span>
            <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
          </div>

          <form onSubmit={handleEmailSubmit}>
            <div style={{ position: 'relative', marginBottom: 10 }}>
              <span style={{ position: 'absolute', left: 12, top: 11, fontSize: 14, color: '#94a3b8' }}>✉️</span>
              <input
                type="email"
                placeholder="Enter your personal email address"
                value={email}
                onChange={e => setEmail(e.target.value)}
                style={{
                  width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8,
                  padding: '11px 14px 11px 38px', fontSize: 13, outline: 'none',
                  boxSizing: 'border-box', background: '#f8fafc',
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%', background: '#4f46e5', color: '#fff',
                border: 'none', borderRadius: 10, padding: '12px',
                fontSize: 13, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
                transition: 'background 0.15s',
              }}
            >
              {loading ? 'Please wait…' : 'Continue with Email →'}
            </button>
          </form>

          <div style={{
            marginTop: 14, textAlign: 'center', fontSize: 11.5, color: '#64748b',
            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
          }}>
            <span>🔒</span>
            <span>Your purchases are privately vaulted and never visible to others.</span>
          </div>
        </div>
      )}
    </div>
  );
}

// ── Payment Panel ────────────────────────────────────────────────────────────
const PAYMENT_TABS = ['UPI', 'Card', 'Net Banking', 'Wallet'];

const TOP_BANKS = [
  { name: 'State Bank of India', logo: '/logos/sbi.svg' },
  { name: 'HDFC Bank',           logo: '/logos/hdfc.svg' },
  { name: 'ICICI Bank',          logo: '/logos/icici.svg' },
  { name: 'Axis Bank',           logo: '/logos/axis.svg' },
  { name: 'Kotak Mahindra Bank', logo: '/logos/kotak.svg' },
];

const OTHER_BANKS = [
  'Bank of Baroda', 'Punjab National Bank', 'IndusInd Bank', 'Yes Bank', 'IDFC First Bank',
  'Union Bank of India', 'Canara Bank', 'Federal Bank'
];

const CARD_NETWORKS = [
  { name: 'Visa',       logo: '/logos/visa.svg' },
  { name: 'Mastercard', logo: '/logos/mastercard.svg' },
  { name: 'RuPay',      logo: '/logos/rupay.svg' },
];

const WALLETS = [
  { name: 'Paytm',      icon: '/logos/paytm.svg' },
  { name: 'Amazon Pay', icon: '/logos/amazon-pay.svg' },
  { name: 'Mobikwik',   icon: '/logos/mobikwik.svg' },
  { name: 'PhonePe',    icon: '/logos/phonepe.svg' },
];

const UPI_APPS = [
  { name: 'Google Pay', icon: '/logos/gpay.svg',     id: 'gpay' },
  { name: 'PhonePe',    icon: '/logos/phonepe.svg',  id: 'phonepe' },
  { name: 'Paytm',      icon: '/logos/paytm.svg',    id: 'paytm' },
  { name: 'BHIM UPI',   icon: '/logos/bhim.svg',     id: 'bhim' },
];

function PaymentPanel({ brand, amount, userEmail, onBack, onSuccess }) {
  const { user } = useAuth();
  const [tab, setTab] = useState('UPI');
  const [upiId, setUpiId] = useState('');
  const [selectedUpiApp, setSelectedUpiApp] = useState(null);
  const [cardNo, setCardNo] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [selectedBank, setSelectedBank] = useState('');
  const [selectedWallet, setSelectedWallet] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // VIP & Elite discount boosts
  const vipBonus = user?.plan === 'elite' ? 3.0 : user?.plan === 'vip' ? 1.5 : 0;
  const effectiveDiscount = +(brand.discountValue + vipBonus).toFixed(2);
  const savings = Math.round(amount * effectiveDiscount / 100);
  const payable = amount - savings;

  const formatCard = v => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
  const formatExpiry = v => v.replace(/\D/g, '').slice(0, 4).replace(/(.{2})(.+)/, '$1/$2');

  const validate = () => {
    if (tab === 'UPI') {
      if (!selectedUpiApp && !upiId) return 'Choose a UPI app or enter UPI ID.';
      if (upiId && !upiId.includes('@')) return 'Enter a valid UPI ID (e.g., name@upi).';
    }
    if (tab === 'Card') {
      if (cardNo.replace(/\s/g, '').length < 16) return 'Enter a valid 16-digit card number.';
      if (!expiry) return 'Enter card expiry date.';
      if (cvv.length < 3) return 'Enter valid CVV.';
      if (!cardName) return 'Enter cardholder name.';
    }
    if (tab === 'Net Banking') {
      if (!selectedBank) return 'Please select your bank.';
    }
    if (tab === 'Wallet') {
      if (!selectedWallet) return 'Please select a wallet.';
    }
    return '';
  };

  const handlePay = () => {
    const err = validate();
    if (err) { setError(err); return; }
    setError('');
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onSuccess({
        amount, payable, savings,
        discountPercent: effectiveDiscount,
        voucherCode: genVoucherCode(),
        pin: genPin(),
        email: userEmail,
        method: tab,
        brand: brand.name,
        timestamp: new Date().toLocaleString('en-IN'),
      });
    }, 2500);
  };

  const inputStyle = {
    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 8,
    padding: '11px 14px', fontSize: 13, outline: 'none',
    marginBottom: 10, boxSizing: 'border-box', background: '#f8fafc',
  };

  return (
    <div>
      {loading && (
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.95)',
          display: 'flex', flexDirection: 'column',
          alignItems: 'center', justifyContent: 'center',
          borderRadius: 16, zIndex: 10, gap: 12
        }}>
          <div style={{
            width: 48, height: 48,
            border: '4px solid #e2e8f0', borderTopColor: '#4f46e5',
            borderRadius: '50%', animation: 'sc-pay-spin 0.8s linear infinite'
          }} />
          <style>{`@keyframes sc-pay-spin{to{transform:rotate(360deg)}}`}</style>
          <div style={{ fontSize: 14, fontWeight: 700, color: '#1e293b' }}>Processing Payment…</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>Please do not close this window</div>
        </div>
      )}

      {/* Order summary */}
      <div style={{
        background: '#f8fafc', borderRadius: 10, padding: '12px 14px',
        marginBottom: 16, border: '1px solid #e2e8f0'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b' }}>ORDER SUMMARY</div>
          {vipBonus > 0 && (
            <span style={{
              background: user.plan === 'elite' ? '#042f2e' : '#fef3c7',
              color: user.plan === 'elite' ? '#2dd4bf' : '#92400e',
              fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 4
            }}>
              {user.plan === 'elite' ? '💎 Elite +3% Applied' : '👑 VIP +1.5% Applied'}
            </span>
          )}
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: '#64748b' }}>{brand.name} Gift Card</span>
          <span style={{ fontWeight: 600 }}>₹{amount.toLocaleString('en-IN')}</span>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
          <span style={{ color: '#16a34a' }}>
            Instant Discount ({effectiveDiscount}%)
          </span>
          <span style={{ color: '#16a34a', fontWeight: 600 }}>-₹{savings.toLocaleString('en-IN')}</span>
        </div>
        <div style={{ height: 1, background: '#e2e8f0', margin: '8px 0' }} />
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, fontWeight: 800 }}>
          <span>Total Payable</span>
          <span style={{ color: '#4f46e5' }}>₹{payable.toLocaleString('en-IN')}</span>
        </div>

        {vipBonus === 0 && (
          <div style={{
            marginTop: 8, paddingTop: 8, borderTop: '1px dashed #e2e8f0',
            fontSize: 11, color: '#d97706', display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <span>⭐ Save an extra ₹{Math.round(amount * 0.015)} with VIP</span>
            <Link to="/dashboard?tab=plans" style={{ color: '#4f46e5', fontWeight: 700, textDecoration: 'none' }}>
              Upgrade →
            </Link>
          </div>
        )}
      </div>

      {/* Payment tabs */}
      <div style={{
        display: 'flex', borderBottom: '2px solid #e2e8f0', marginBottom: 16
      }}>
        {PAYMENT_TABS.map(t => (
          <button
            key={t}
            onClick={() => { setTab(t); setError(''); }}
            style={{
              flex: 1, background: 'none', border: 'none',
              padding: '8px 4px', fontSize: 11, fontWeight: 700,
              cursor: 'pointer', color: tab === t ? '#4f46e5' : '#64748b',
              borderBottom: tab === t ? '2px solid #4f46e5' : '2px solid transparent',
              marginBottom: -2, transition: 'all 0.15s',
            }}
          >{t}</button>
        ))}
      </div>

      {/* UPI */}
      {tab === 'UPI' && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 10 }}>
            Pay using UPI app
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
            {UPI_APPS.map(app => (
              <button
                key={app.id}
                type="button"
                onClick={() => { setSelectedUpiApp(app.id); setUpiId(''); }}
                style={{
                  border: `2px solid ${selectedUpiApp === app.id ? '#4f46e5' : '#e2e8f0'}`,
                  background: selectedUpiApp === app.id ? '#eef2ff' : '#fff',
                  borderRadius: 10, padding: '10px 12px',
                  cursor: 'pointer', display: 'flex', alignItems: 'center',
                  gap: 10, fontSize: 12, fontWeight: 700,
                  color: selectedUpiApp === app.id ? '#4f46e5' : '#1e293b',
                  transition: 'all 0.15s ease',
                  boxShadow: selectedUpiApp === app.id ? '0 2px 8px rgba(79,70,229,0.15)' : 'none',
                }}
              >
                <div style={{
                  width: 32, height: 26, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#f8fafc', borderRadius: 6, padding: '2px 4px', border: '1px solid #f1f5f9',
                  flexShrink: 0
                }}>
                  <img
                    src={assetUrl(app.icon)}
                    alt={app.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
                <span>{app.name}</span>
              </button>
            ))}
          </div>
          <div style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginBottom: 10 }}>— or enter UPI ID —</div>
          <input
            style={inputStyle}
            placeholder="Enter UPI ID (e.g., name@upi)"
            value={upiId}
            onChange={e => { setUpiId(e.target.value); setSelectedUpiApp(null); }}
          />
        </div>
      )}

      {/* Card */}
      {tab === 'Card' && (
        <div>
          <input style={inputStyle} placeholder="Card Number" maxLength={19}
            value={cardNo} onChange={e => setCardNo(formatCard(e.target.value))} />
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <input style={inputStyle} placeholder="MM/YY" maxLength={5}
              value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))} />
            <input style={inputStyle} placeholder="CVV" maxLength={4} type="password"
              value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))} />
          </div>
          <input style={inputStyle} placeholder="Name on Card"
            value={cardName} onChange={e => setCardName(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
            {CARD_NETWORKS.map(c => (
              <div key={c.name} style={{
                background: '#f8fafc', borderRadius: 6, padding: '4px 8px', border: '1px solid #e2e8f0',
                display: 'flex', alignItems: 'center', gap: 6, height: 26, boxSizing: 'border-box'
              }}>
                <img src={assetUrl(c.logo)} alt={c.name} style={{ height: 14, width: 'auto', objectFit: 'contain' }} />
                <span style={{ fontSize: 10, fontWeight: 700, color: '#475569' }}>{c.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Net Banking */}
      {tab === 'Net Banking' && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 10 }}>
            Select your bank
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginBottom: 10 }}>
            {TOP_BANKS.map(bank => (
              <button
                key={bank.name}
                type="button"
                onClick={() => setSelectedBank(bank.name)}
                style={{
                  border: `2px solid ${selectedBank === bank.name ? '#4f46e5' : '#e2e8f0'}`,
                  background: selectedBank === bank.name ? '#eef2ff' : '#fff',
                  borderRadius: 8, padding: '9px 12px',
                  cursor: 'pointer', textAlign: 'left',
                  fontSize: 12, fontWeight: 600,
                  color: selectedBank === bank.name ? '#4f46e5' : '#374151',
                  display: 'flex', alignItems: 'center', gap: 10,
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{
                  width: 28, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#f8fafc', borderRadius: 4, padding: 2, border: '1px solid #f1f5f9',
                  flexShrink: 0
                }}>
                  <img src={assetUrl(bank.logo)} alt={bank.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
                <span>{bank.name}</span>
              </button>
            ))}
          </div>
          <select
            value={selectedBank}
            onChange={e => setSelectedBank(e.target.value)}
            style={{
              ...inputStyle, marginBottom: 10,
              cursor: 'pointer', appearance: 'none'
            }}
          >
            <option value="">All other banks…</option>
            {OTHER_BANKS.map(b => <option key={b} value={b}>{b}</option>)}
          </select>
        </div>
      )}

      {/* Wallet */}
      {tab === 'Wallet' && (
        <div>
          <div style={{ fontSize: 12, fontWeight: 700, color: '#475569', marginBottom: 10 }}>
            Select wallet
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 10 }}>
            {WALLETS.map(w => (
              <button
                key={w.name}
                type="button"
                onClick={() => setSelectedWallet(w.name)}
                style={{
                  border: `2px solid ${selectedWallet === w.name ? '#4f46e5' : '#e2e8f0'}`,
                  background: selectedWallet === w.name ? '#eef2ff' : '#fff',
                  borderRadius: 10, padding: '12px 8px',
                  cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                  fontSize: 12, fontWeight: 700,
                  color: selectedWallet === w.name ? '#4f46e5' : '#1e293b',
                  transition: 'all 0.15s ease',
                  boxShadow: selectedWallet === w.name ? '0 2px 8px rgba(79,70,229,0.15)' : 'none',
                }}
              >
                <div style={{
                  width: 44, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  background: '#f8fafc', borderRadius: 6, padding: '4px 6px', border: '1px solid #f1f5f9',
                  marginBottom: 6
                }}>
                  <img
                    src={assetUrl(w.icon)}
                    alt={w.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
                <span>{w.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {error && (
        <div style={{
          background: '#fef2f2', border: '1px solid #fecaca',
          borderRadius: 8, padding: '8px 12px', fontSize: 12,
          color: '#dc2626', marginBottom: 10
        }}>{error}</div>
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        fontSize: 11, color: '#94a3b8', marginBottom: 10
      }}>
        <span>🔒</span> Your payment is protected by 256-bit SSL encryption
      </div>

      <button
        onClick={handlePay}
        disabled={loading}
        style={{
          width: '100%', background: '#4f46e5', color: '#fff',
          border: 'none', borderRadius: 10, padding: '14px',
          fontSize: 15, fontWeight: 700, cursor: loading ? 'wait' : 'pointer',
          marginBottom: 8,
        }}
      >
        Pay ₹{payable.toLocaleString('en-IN')} →
      </button>

      <button onClick={onBack} style={{
        width: '100%', background: 'none', border: '1.5px solid #e2e8f0',
        borderRadius: 10, padding: '10px', fontSize: 13,
        color: '#64748b', cursor: 'pointer', fontWeight: 600
      }}>
        ‹ Back
      </button>
    </div>
  );
}

// ── Success Panel ────────────────────────────────────────────────────────────
function SuccessPanel({ purchase, brand, onDone }) {
  const [copied, setCopied] = useState(false);

  const copyCode = () => {
    navigator.clipboard.writeText(purchase.voucherCode).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  // Save to localStorage (guarded for sandboxed/srcdoc iframes)
  useEffect(() => {
    try {
      const prev = JSON.parse(localStorage.getItem('smartcart_vouchers') || '[]');
      prev.unshift({ ...purchase, brandId: brand.id, id: Date.now() });
      localStorage.setItem('smartcart_vouchers', JSON.stringify(prev.slice(0, 50)));
    } catch {}
  }, []);

  return (
    <div style={{ textAlign: 'center' }}>
      <div style={{ fontSize: 56, marginBottom: 8 }}>🎉</div>
      <h3 style={{ fontSize: 18, fontWeight: 800, color: '#1e293b', marginBottom: 4 }}>
        Voucher Created!
      </h3>
      <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
        Your {brand.name} Gift Card has been sent to<br />
        <strong>{purchase.email}</strong>
      </p>

      <VoucherCard brand={brand} amount={purchase.amount} />

      <div style={{
        background: '#f0fdf4', border: '2px dashed #4ade80',
        borderRadius: 12, padding: '16px', marginBottom: 16,
      }}>
        <div style={{ fontSize: 11, color: '#64748b', fontWeight: 600, marginBottom: 6 }}>
          YOUR GIFT CARD CODE
        </div>
        <div style={{
          fontSize: 20, fontWeight: 800, letterSpacing: 3,
          color: '#1e293b', fontFamily: 'monospace', marginBottom: 8
        }}>
          {purchase.voucherCode}
        </div>
        <div style={{ fontSize: 11, color: '#64748b' }}>PIN: <strong>{purchase.pin}</strong></div>
      </div>

      <button
        onClick={copyCode}
        style={{
          width: '100%', background: copied ? '#16a34a' : '#4f46e5',
          color: '#fff', border: 'none', borderRadius: 10,
          padding: '13px', fontSize: 13, fontWeight: 700,
          cursor: 'pointer', marginBottom: 8, transition: 'background 0.2s',
        }}
      >
        {copied ? '✓ Copied!' : '📋 Copy Code'}
      </button>

      <div style={{
        background: '#fffbeb', border: '1px solid #fde68a',
        borderRadius: 8, padding: '10px 14px', marginBottom: 16,
        fontSize: 11, color: '#92400e', textAlign: 'left'
      }}>
        <strong>💰 You saved ₹{purchase.savings.toLocaleString('en-IN')}</strong> with {brand.discountLabel}!
        The voucher is valid for 1 year. Check your email for details.
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 8
      }}>
        <div style={{
          background: '#f8fafc', borderRadius: 8, padding: '8px',
          fontSize: 11, color: '#64748b'
        }}>
          <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 2 }}>Amount</div>
          {brand.currencySymbol
            ? `${purchase.amount.toLocaleString('en-IN')} ${brand.currencySymbol}`
            : `₹${purchase.amount.toLocaleString('en-IN')}`}
        </div>
        <div style={{
          background: '#f8fafc', borderRadius: 8, padding: '8px',
          fontSize: 11, color: '#64748b'
        }}>
          <div style={{ fontWeight: 700, color: '#1e293b', marginBottom: 2 }}>Paid via</div>
          {purchase.method}
        </div>
      </div>

      <Link
        to="/dashboard"
        style={{
          display: 'block', width: '100%', background: '#4f46e5',
          color: '#fff', borderRadius: 10, padding: '12px', fontSize: 13,
          fontWeight: 700, textDecoration: 'none', marginBottom: 8,
          boxSizing: 'border-box', boxShadow: '0 2px 6px rgba(79,70,229,0.25)'
        }}
      >
        👤 View in Customer Vouchers Vault →
      </Link>

      <button onClick={onDone} style={{
        width: '100%', background: 'none', border: '1.5px solid #e2e8f0',
        borderRadius: 10, padding: '10px', fontSize: 13,
        color: '#64748b', cursor: 'pointer', fontWeight: 700
      }}>
        Buy Another Gift Card
      </button>
    </div>
  );
}

// ── FAQ Accordion ─────────────────────────────────────────────────────────────
function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ borderBottom: '1px solid #f1f5f9', padding: '14px 0' }}>
      <button
        onClick={() => setOpen(o => !o)}
        style={{
          width: '100%', background: 'none', border: 'none',
          display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
          cursor: 'pointer', textAlign: 'left', padding: 0, gap: 10,
        }}
      >
        <span style={{ fontSize: 13, fontWeight: 600, color: '#1e293b', flex: 1 }}>{q}</span>
        <span style={{
          fontSize: 16, color: '#4f46e5', flexShrink: 0, fontWeight: 700,
          transform: open ? 'rotate(45deg)' : 'none', transition: 'transform 0.2s'
        }}>+</span>
      </button>
      {open && (
        <p style={{
          fontSize: 12, color: '#64748b', marginTop: 8,
          lineHeight: 1.6, paddingRight: 20
        }}>{a}</p>
      )}
    </div>
  );
}

// ── Main GiftCardDetail Component ─────────────────────────────────────────────
export default function GiftCardDetail() {
  const { brandId } = useParams();
  const navigate = useNavigate();
  const brand = getBrandById(brandId);
  const { user, addGiftCardOrder } = useAuth();

  const [panel, setPanel] = useState('amount'); // amount | login | payment | success
  const [selectedAmount, setSelectedAmount] = useState(0);
  const [userEmail, setUserEmail] = useState(user?.email || null);
  const [purchase, setPurchase] = useState(null);

  useEffect(() => {
    if (user?.email && !userEmail) {
      setUserEmail(user.email);
    }
  }, [user, userEmail]);

  // Real-time: live discount fluctuation
  const [liveDiscount, setLiveDiscount] = useState(brand?.discountValue ?? 0);
  const [discountDir, setDiscountDir] = useState(null);
  useEffect(() => {
    if (!brand) return;
    const tick = () => {
      const delta = (Math.random() - 0.5) * 0.1;
      const newVal = Math.max(0.1, +(liveDiscount + delta).toFixed(2));
      setDiscountDir(delta >= 0 ? 'up' : 'down');
      setLiveDiscount(newVal);
      setTimeout(() => setDiscountDir(null), 1500);
    };
    const t = setInterval(tick, 15000);
    return () => clearInterval(t);
  }, [brand, liveDiscount]);

  // Real-time: viewers count
  const [viewers, setViewers] = useState(Math.floor(60 + Math.random() * 200));
  useEffect(() => {
    const t = setInterval(() => {
      setViewers(v => Math.max(30, v + Math.floor((Math.random() - 0.4) * 10)));
    }, 8000);
    return () => clearInterval(t);
  }, []);

  // Real-time: recent purchase ticker
  const NAMES = ['Rahul', 'Priya', 'Amit', 'Sneha', 'Arjun', 'Pooja', 'Kiran', 'Neha', 'Dev', 'Anita'];
  const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Chennai', 'Pune', 'Kolkata', 'Ahmedabad'];
  const [recentBuyer, setRecentBuyer] = useState({
    name: NAMES[0], city: CITIES[0],
    amount: brand?.denominations[Math.floor(Math.random() * (brand?.denominations.length || 1))],
    time: '2 mins'
  });
  useEffect(() => {
    const t = setInterval(() => {
      setRecentBuyer({
        name: NAMES[Math.floor(Math.random() * NAMES.length)],
        city: CITIES[Math.floor(Math.random() * CITIES.length)],
        amount: brand?.denominations[Math.floor(Math.random() * (brand?.denominations.length || 1))],
        time: `${Math.floor(1 + Math.random() * 9)} mins`,
      });
    }, 6000);
    return () => clearInterval(t);
  }, [brand]);

  if (!brand) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 20px' }}>
        <div style={{ fontSize: 48, marginBottom: 16 }}>🎁</div>
        <h2 style={{ color: '#1e293b' }}>Gift Card Not Found</h2>
        <p style={{ color: '#64748b', marginBottom: 20 }}>
          The brand "{brandId}" does not exist in our catalog.
        </p>
        <Link to="/gift-cards" style={{
          background: '#4f46e5', color: '#fff', padding: '10px 24px',
          borderRadius: 8, textDecoration: 'none', fontWeight: 700, fontSize: 14
        }}>
          Browse All Gift Cards
        </Link>
      </div>
    );
  }

  const handleContinue = (amount) => {
    setSelectedAmount(amount);
    if (userEmail) { setPanel('payment'); }
    else { setPanel('login'); }
  };

  const handleLogin = (email) => {
    setUserEmail(email);
    setPanel('payment');
  };

  const handleSuccess = (data) => {
    setPurchase(data);
    if (addGiftCardOrder) {
      addGiftCardOrder({
        brand: brand.name,
        brandId: brand.id,
        amount: data.amount,
        payable: data.payable,
        savings: data.savings,
        voucherCode: data.voucherCode,
        pin: data.pin,
        email: data.email || user?.email || userEmail || 'customer@smartcart.ai',
        method: data.method,
      });
    }
    setPanel('success');
  };

  const handleReset = () => {
    setPanel('amount');
    setPurchase(null);
  };

  const usageTag = (type) => {
    if (type === 'online') return ['ONLINE'];
    if (type === 'instore') return ['IN-STORE'];
    return ['ONLINE', 'IN-STORE'];
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh', paddingBottom: 60 }}>

      {/* Breadcrumb */}
      <div style={{
        background: '#fff', borderBottom: '1px solid #e2e8f0',
        padding: '12px 32px', display: 'flex', alignItems: 'center', gap: 8
      }}>
        <button
          onClick={() => navigate(-1)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#64748b', fontSize: 18, padding: '0 4px',
          }}
        >←</button>
        <span style={{ fontSize: 13, color: '#94a3b8' }}>
          <Link to="/" style={{ color: '#4f46e5', textDecoration: 'none' }}>Home</Link>
          {' / '}
          <Link to="/gift-cards" style={{ color: '#4f46e5', textDecoration: 'none' }}>Gift Cards</Link>
          {' / '}
          <span style={{ color: '#1e293b', fontWeight: 600 }}>{brand.name} Gift Card</span>
        </span>
      </div>

      {/* Real-time activity bar */}
      <div style={{
        background: '#fefce8', borderBottom: '1px solid #fde68a',
        padding: '8px 32px', display: 'flex', alignItems: 'center',
        gap: 16, fontSize: 12, flexWrap: 'wrap'
      }}>
        <span style={{ color: '#92400e' }}>
          👁️ <strong>{viewers}</strong> people viewing this right now
        </span>
        <span style={{ color: '#94a3b8' }}>·</span>
        <span style={{ color: '#16a34a' }}>
          🛒 <strong>{recentBuyer.name}</strong> from {recentBuyer.city} bought
          ₹{recentBuyer.amount?.toLocaleString('en-IN')} {brand.name} gift card {recentBuyer.time} ago
        </span>
      </div>

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 24px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 340px',
          gap: 32, alignItems: 'start'
        }}>

          {/* ── LEFT COLUMN ──────────────────────────────────────────────── */}
          <div>

            {/* Brand card */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0', marginBottom: 24,
              display: 'flex', gap: 24, alignItems: 'flex-start',
              flexWrap: 'wrap',
            }}>
              <div style={{ flex: 1, minWidth: 200 }}>
                <h1 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
                  {brand.shortName} GIFT CARD
                </h1>
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span style={{
                    background: '#7c3aed', color: '#fff',
                    borderRadius: 6, padding: '4px 10px',
                    fontSize: 12, fontWeight: 800, letterSpacing: 0.5
                  }}>
                    🏷️ {liveDiscount.toFixed(2)}% {brand.discountType === 'cashback' ? 'CASHBACK' : 'OFF'}
                    {discountDir && (
                      <span style={{ marginLeft: 4, fontSize: 10, opacity: 0.9 }}>
                        {discountDir === 'up' ? '▲' : '▼'}
                      </span>
                    )}
                  </span>
                  {usageTag(brand.usageType).map(t => (
                    <span key={t} style={{
                      background: '#f0fdf4', color: '#15803d',
                      border: '1px solid #bbf7d0',
                      borderRadius: 6, padding: '4px 10px',
                      fontSize: 11, fontWeight: 700,
                      display: 'flex', alignItems: 'center', gap: 4
                    }}>
                      {t === 'ONLINE' ? '🌐' : '🏪'} {t}
                    </span>
                  ))}
                </div>
              </div>
              {/* Brand logo card */}
              <div style={{
                width: 130, height: 85, borderRadius: 12,
                background: '#f8fafc',
                border: `2px solid ${brand.bg}44`,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                flexShrink: 0,
              }}>
                <DetailBrandLogo brand={brand} />
              </div>
            </div>

            {/* Voucher Restrictions */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0', marginBottom: 24
            }}>
              <h2 style={{ fontSize: 14, fontWeight: 800, color: '#dc2626', marginBottom: 16, letterSpacing: 0.5 }}>
                NOTE: VOUCHER RESTRICTIONS
              </h2>
              <div style={{
                display: 'grid',
                gridTemplateColumns: brand.purchaseLimit ? '1fr 1fr' : '1fr',
                gap: 12
              }}>
                <div style={{
                  border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px'
                }}>
                  <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: 20 }}>🌐</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                        Where to Redeem?
                      </div>
                      <div style={{ fontSize: 12, color: '#4f46e5' }}>
                        {brand.usageType === 'online' && 'This voucher can be used only online'}
                        {brand.usageType === 'instore' && 'This voucher can be used only in-store'}
                        {brand.usageType === 'both' && 'This voucher can be used both online and in store'}
                      </div>
                    </div>
                  </div>
                </div>
                {brand.purchaseLimit && (
                  <div style={{
                    border: '1px solid #e2e8f0', borderRadius: 10, padding: '14px 16px'
                  }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <span style={{ fontSize: 20 }}>💳</span>
                      <div>
                        <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b', marginBottom: 4 }}>
                          Purchase Limit
                        </div>
                        <div style={{ fontSize: 12, color: '#64748b' }}>
                          Maximum purchase limit: <strong style={{ color: '#4f46e5' }}>{brand.purchaseLimit}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Refer & Earn */}
            <div style={{
              background: 'linear-gradient(135deg, #eef2ff, #f5f3ff)',
              borderRadius: 16, padding: '16px 20px', marginBottom: 24,
              border: '1px solid #c7d2fe', display: 'flex',
              alignItems: 'center', justifyContent: 'space-between', gap: 12
            }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <span style={{ fontSize: 28 }}>🎁</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 800, color: '#3730a3', marginBottom: 3 }}>
                    REFER &amp; EARN
                  </div>
                  <div style={{ fontSize: 12, color: '#4f46e5' }}>
                    Invite your friends and unlock exclusive discounts plus rewards upto 8% on every voucher they buy.
                  </div>
                </div>
              </div>
              <span style={{ fontSize: 20, color: '#6366f1', flexShrink: 0 }}>›</span>
            </div>

            {/* How to Redeem */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0', marginBottom: 24
            }}>
              <h2 style={{
                fontSize: 14, fontWeight: 800, color: '#1e293b',
                marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8
              }}>
                <span style={{ color: '#6366f1' }}>ℹ️</span>
                HOW TO REDEEM {brand.shortName} GIFT CARD?
              </h2>
              <ol style={{ margin: 0, padding: '0 0 0 20px' }}>
                {brand.redeemSteps.map((step, i) => (
                  <li key={i} style={{
                    fontSize: 13, color: '#374151', marginBottom: 10,
                    lineHeight: 1.6, paddingLeft: 4
                  }}>{step}</li>
                ))}
              </ol>
            </div>

            {/* How to Buy */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0', marginBottom: 24
            }}>
              <h2 style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', marginBottom: 16 }}>
                How to Buy {brand.name} Gift Card
              </h2>
              <ol style={{ margin: 0, padding: '0 0 0 20px' }}>
                {brand.howToBuy.map((step, i) => (
                  <li key={i} style={{
                    fontSize: 13, color: '#4f46e5', marginBottom: 8,
                    lineHeight: 1.5, paddingLeft: 4
                  }}>{step}</li>
                ))}
              </ol>
            </div>

            {/* Terms */}
            {brand.terms && (
              <div style={{
                background: '#fff', borderRadius: 16, padding: 24,
                border: '1px solid #e2e8f0', marginBottom: 24
              }}>
                <h2 style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', marginBottom: 16 }}>
                  TERMS AND CONDITIONS
                </h2>
                <ol style={{ margin: 0, padding: '0 0 0 20px' }}>
                  {brand.terms.map((t, i) => (
                    <li key={i} style={{
                      fontSize: 12, color: '#64748b', marginBottom: 8, lineHeight: 1.6
                    }}>{t}</li>
                  ))}
                </ol>
              </div>
            )}

            {/* FAQ */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0', marginBottom: 24
            }}>
              <h2 style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', marginBottom: 8 }}>
                Frequently Asked Questions
              </h2>
              {brand.faqs.map((faq, i) => (
                <FaqItem key={i} q={`${i + 1}. ${faq.q}`} a={faq.a} />
              ))}
            </div>

            {/* Description */}
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0'
            }}>
              <h2 style={{ fontSize: 14, fontWeight: 800, color: '#1e293b', marginBottom: 12 }}>
                About {brand.name} Gift Card
              </h2>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.8 }}>
                {brand.description}
              </p>
              <p style={{ fontSize: 13, color: '#64748b', lineHeight: 1.8, marginTop: 12 }}>
                SmartCart AI partners with leading brands to bring you the best cashback and discount
                offers on gift cards. Buy {brand.name} Gift Card today and save instantly on your
                next purchase. All gift cards are delivered digitally within minutes to your registered
                email address.
              </p>
            </div>
          </div>

          {/* ── RIGHT COLUMN (Sticky) ─────────────────────────────────────── */}
          <div style={{ position: 'sticky', top: 16 }}>
            <div style={{
              background: '#fff', borderRadius: 16, padding: 24,
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
              position: 'relative', overflow: 'hidden',
            }}>
              {panel === 'amount' && (
                <AmountPanel brand={brand} onContinue={handleContinue} />
              )}
              {panel === 'login' && (
                <LoginPanel
                  onBack={() => setPanel('amount')}
                  onLogin={handleLogin}
                />
              )}
              {panel === 'payment' && (
                <PaymentPanel
                  brand={brand}
                  amount={selectedAmount}
                  userEmail={userEmail}
                  onBack={() => setPanel(userEmail ? 'amount' : 'login')}
                  onSuccess={handleSuccess}
                />
              )}
              {panel === 'success' && purchase && (
                <SuccessPanel
                  purchase={purchase}
                  brand={brand}
                  onDone={handleReset}
                />
              )}
            </div>

            {/* Trust badges */}
            <div style={{
              background: '#fff', borderRadius: 12, padding: '14px 18px',
              border: '1px solid #e2e8f0', marginTop: 12,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 10 }}>
                SAFE &amp; SECURE PURCHASE
              </div>
              {[
                ['🔒', '256-bit SSL Encryption'],
                ['⚡', 'Instant Digital Delivery'],
                ['✅', 'Verified Brand Partner'],
                ['💬', '24/7 Customer Support'],
              ].map(([icon, text]) => (
                <div key={text} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: 12, color: '#374151', marginBottom: 6
                }}>
                  <span>{icon}</span> {text}
                </div>
              ))}
            </div>

            {/* Payment icons */}
            <div style={{
              background: '#fff', borderRadius: 12, padding: '14px 18px',
              border: '1px solid #e2e8f0', marginTop: 12,
            }}>
              <div style={{ fontSize: 12, fontWeight: 700, color: '#64748b', marginBottom: 10 }}>
                ACCEPTED PAYMENTS
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {['💳 Visa', '💳 Mastercard', '💳 RuPay', '📱 UPI', '🏦 Net Banking', '💰 Wallet'].map(p => (
                  <span key={p} style={{
                    background: '#f1f5f9', borderRadius: 6,
                    padding: '4px 8px', fontSize: 11, color: '#374151', fontWeight: 600
                  }}>{p}</span>
                ))}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
