/**
 * SmartCart AI — Top Navigation Bar
 * Horizontal navbar with dropdowns, search, watchlist shortcut, and Get App modal.
 */
import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../hooks/useToast.jsx';

const DROPDOWNS = {
  compare: [
    { to: '/compare',  icon: '⚖️', label: 'Compare Two Products', desc: 'Side-by-side price & deal score' },
    { to: '/products', icon: '📦', label: 'All Tracked Products', desc: 'Price history & buy/wait advice' },
  ],
  lens: [
    { to: '/grocery', icon: '🛒', label: 'Grocery Compare',  desc: 'Blinkit, Zepto, BigBasket & more' },
    { to: '/food',    icon: '🍔', label: 'Food Delivery',    desc: 'Swiggy, Zomato & Magicpin' },
    { to: '/flights', icon: '✈️', label: 'Flight Tracker',   desc: 'Cheapest fares & coupons' },
    { to: '/hotels',  icon: '🏨', label: 'Hotel Deals',      desc: 'Compare stay rates & offers' },
  ],
  alerts: [
    { to: '/alerts',    icon: '⚡', label: 'Price Alerts',       desc: 'Target hits & spike warnings' },
    { to: '/watchlist', icon: '💜', label: 'Watchlist (Onelist)', desc: 'Saved products & target prices' },
  ],
};

export default function Navbar({ unreadAlerts = 0 }) {
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [appModalOpen, setAppModalOpen] = useState(false);
  const { user, openAuthModal, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const menuRef = useRef(null);
  const navRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setAppModalOpen(false);
        setOpenDropdown(null);
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // Close menus on route change and clear search input when leaving /products
  useEffect(() => {
    setOpenDropdown(null);
    setUserMenuOpen(false);
    if (!location.pathname.startsWith('/products')) {
      setQuery('');
    }
  }, [location.pathname]);

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (trimmed) {
      navigate(`/products?q=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
  };

  const handleVoiceSearch = () => {
    const SpeechRec =
      typeof window !== 'undefined' &&
      (window.SpeechRecognition || window.webkitSpeechRecognition);
    if (!SpeechRec) {
      showToast('🎙️ Voice search works in Chrome when microphone access is allowed.');
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = 'en-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      showToast('🎙️ Listening… speak a product name');
      rec.onresult = (evt) => {
        const spoken = evt.results?.[0]?.[0]?.transcript || '';
        if (spoken.trim()) {
          setQuery(spoken.trim());
          navigate(`/products?q=${encodeURIComponent(spoken.trim())}`);
        }
      };
      rec.onerror = () => showToast('🎙️ Microphone unavailable — type your search instead.');
      rec.start();
    } catch {
      showToast('🎙️ Microphone unavailable — type your search instead.');
    }
  };

  const isDropdownActive = (key) =>
    DROPDOWNS[key].some((item) => location.pathname === item.to);

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: '#fff', boxShadow: '0 1px 4px rgba(79,70,229,0.08)',
    }}>
      {/* ── Top Row ── */}
      <div style={{
        display: 'flex', alignItems: 'center', flexWrap: 'wrap',
        padding: '10px 20px', gap: 14,
        borderBottom: '1px solid #ede9fe',
      }}>
        {/* Logo */}
        <Link to="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: 'linear-gradient(135deg, #0078ff, #7928ca)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 15,
          }}>S</div>
          <span style={{
            fontWeight: 800, fontSize: 17,
            background: 'linear-gradient(135deg, #0078ff, #7928ca)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>SmartCart AI</span>
        </Link>

        {/* Nav links & dropdowns */}
        <nav ref={navRef} style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1, flexWrap: 'wrap' }}>
          <NavLink
            to="/deals"
            style={({ isActive }) => ({
              textDecoration: 'none',
              padding: '6px 11px',
              borderRadius: 6,
              fontSize: 13.5,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#4f46e5' : '#374151',
              background: isActive ? '#eef2ff' : 'transparent',
              whiteSpace: 'nowrap',
            })}
          >
            Deals
          </NavLink>

          {[
            { key: 'compare', label: 'Compare' },
            { key: 'lens',    label: 'Lens' },
          ].map(({ key, label }) => {
            const active = isDropdownActive(key);
            const open = openDropdown === key;
            return (
              <div key={key} style={{ position: 'relative' }}>
                <button
                  type="button"
                  onClick={() => setOpenDropdown(open ? null : key)}
                  style={{
                    border: 'none',
                    cursor: 'pointer',
                    padding: '6px 11px',
                    borderRadius: 6,
                    fontSize: 13.5,
                    fontWeight: active || open ? 700 : 500,
                    color: active || open ? '#4f46e5' : '#374151',
                    background: active || open ? '#eef2ff' : 'transparent',
                    whiteSpace: 'nowrap',
                    display: 'flex', alignItems: 'center', gap: 4,
                  }}
                >
                  <span>{label}</span>
                  <span style={{ fontSize: 10 }}>▾</span>
                </button>

                {open && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: 240,
                    background: '#fff', borderRadius: 12,
                    boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
                    border: '1px solid #ede9fe', padding: 6, zIndex: 2000,
                  }}>
                    {DROPDOWNS[key].map((item) => (
                      <Link
                        key={item.to}
                        to={item.to}
                        onClick={() => setOpenDropdown(null)}
                        style={{
                          display: 'flex', alignItems: 'flex-start', gap: 10,
                          padding: '9px 10px', borderRadius: 8, textDecoration: 'none',
                          background: location.pathname === item.to ? '#eef2ff' : 'transparent',
                        }}
                      >
                        <span style={{ fontSize: 16, lineHeight: 1.2 }}>{item.icon}</span>
                        <div>
                          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.label}</div>
                          <div style={{ fontSize: 11, color: '#64748b' }}>{item.desc}</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <NavLink
            to="/gift-cards"
            style={({ isActive }) => ({
              textDecoration: 'none',
              padding: '6px 11px',
              borderRadius: 6,
              fontSize: 13.5,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#4f46e5' : '#374151',
              background: isActive ? '#eef2ff' : 'transparent',
              whiteSpace: 'nowrap',
            })}
          >
            Gift Cards
          </NavLink>

          {/* Alerts Dropdown */}
          <div style={{ position: 'relative' }}>
            <button
              type="button"
              onClick={() => setOpenDropdown(openDropdown === 'alerts' ? null : 'alerts')}
              style={{
                border: 'none',
                cursor: 'pointer',
                padding: '6px 11px',
                borderRadius: 6,
                fontSize: 13.5,
                fontWeight: isDropdownActive('alerts') || openDropdown === 'alerts' ? 700 : 500,
                color: isDropdownActive('alerts') || openDropdown === 'alerts' ? '#4f46e5' : '#374151',
                background: isDropdownActive('alerts') || openDropdown === 'alerts' ? '#eef2ff' : 'transparent',
                whiteSpace: 'nowrap',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              <span>Alerts</span>
              {unreadAlerts > 0 && (
                <span style={{
                  background: '#ef4444', color: '#fff', fontSize: 10,
                  fontWeight: 800, padding: '1px 5px', borderRadius: 999,
                }}>
                  {unreadAlerts}
                </span>
              )}
              <span style={{ fontSize: 10 }}>▾</span>
            </button>

            {openDropdown === 'alerts' && (
              <div style={{
                position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: 240,
                background: '#fff', borderRadius: 12,
                boxShadow: '0 12px 30px rgba(15, 23, 42, 0.14)',
                border: '1px solid #ede9fe', padding: 6, zIndex: 2000,
              }}>
                {DROPDOWNS.alerts.map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => setOpenDropdown(null)}
                    style={{
                      display: 'flex', alignItems: 'flex-start', gap: 10,
                      padding: '9px 10px', borderRadius: 8, textDecoration: 'none',
                      background: location.pathname === item.to ? '#eef2ff' : 'transparent',
                    }}
                  >
                    <span style={{ fontSize: 16, lineHeight: 1.2 }}>{item.icon}</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{item.label}</div>
                      <div style={{ fontSize: 11, color: '#64748b' }}>{item.desc}</div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          <NavLink
            to="/watchlist"
            style={({ isActive }) => ({
              textDecoration: 'none',
              padding: '6px 11px',
              borderRadius: 6,
              fontSize: 13.5,
              fontWeight: isActive ? 700 : 500,
              color: isActive ? '#4f46e5' : '#374151',
              background: isActive ? '#eef2ff' : 'transparent',
              whiteSpace: 'nowrap',
            })}
          >
            Onelist
          </NavLink>
        </nav>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0, flexWrap: 'wrap' }}>
          <Link
            to="/dashboard?tab=plans"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', borderRadius: 8,
              background: 'linear-gradient(135deg, #fef3c7, #fef08a)',
              border: '1px solid #fde047', color: '#854d0e',
              fontSize: 12.5, fontWeight: 800, textDecoration: 'none',
              boxShadow: '0 1px 3px rgba(234, 179, 8, 0.2)',
              whiteSpace: 'nowrap',
            }}
          >
            <span>👑 VIP Club</span>
            <span style={{
              background: '#b45309', color: '#fff', fontSize: 10,
              padding: '1px 6px', borderRadius: 999, fontWeight: 900,
            }}>
              +3% OFF
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setAppModalOpen(true)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 12px', borderRadius: 8,
              border: '1px solid #e2e8f0', background: '#fafbff',
              fontSize: 12.5, cursor: 'pointer', color: '#374151', fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            📱 Get App
          </button>

          {!user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                style={{
                  padding: '6px 13px', borderRadius: 8,
                  border: '1.5px solid #cbd5e1', background: '#fff',
                  fontSize: 12.5, fontWeight: 700, cursor: 'pointer', color: '#334155',
                  transition: 'all 0.15s ease', whiteSpace: 'nowrap',
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => openAuthModal('signup')}
                style={{
                  padding: '6px 13px', borderRadius: 8,
                  border: 'none',
                  background: 'linear-gradient(135deg, #059669, #4f46e5)',
                  fontSize: 12.5, fontWeight: 700, cursor: 'pointer', color: '#fff',
                  boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                  transition: 'all 0.15s ease',
                  display: 'flex', alignItems: 'center', gap: 6, whiteSpace: 'nowrap',
                }}
              >
                <span>Create Account</span>
                <span style={{
                  background: '#dcfce7', color: '#15803d', fontSize: 10,
                  padding: '1px 5px', borderRadius: 999, fontWeight: 800,
                }}>
                  +₹250
                </span>
              </button>
            </div>
          ) : (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                type="button"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '4px 10px', borderRadius: 999, border: '1.5px solid #e0d9fb',
                  background: '#f8fafc', cursor: 'pointer',
                }}
              >
                <img
                  src={user.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(user.name)}`}
                  alt={user.name}
                  style={{ width: 28, height: 28, borderRadius: '50%', objectFit: 'cover', background: '#fff' }}
                />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>
                  {user.name.split(' ')[0]}
                </span>
                {user.plan === 'elite' ? (
                  <span style={{ fontSize: 11 }}>💎</span>
                ) : user.plan === 'vip' ? (
                  <span style={{ fontSize: 11 }}>👑</span>
                ) : null}
                <span style={{ fontSize: 10, color: '#64748b' }}>▾</span>
              </button>

              {userMenuOpen && (
                <div style={{
                  position: 'absolute', top: 42, right: 0, width: 230,
                  background: '#fff', borderRadius: 14, boxShadow: '0 12px 32px rgba(0,0,0,0.12)',
                  border: '1px solid #ede9fe', padding: '8px 0', zIndex: 2000,
                }}>
                  <div style={{ padding: '8px 16px 10px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all' }}>{user.email}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <span style={{
                        fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
                        background: user.plan === 'elite' ? '#042f2e' : user.plan === 'vip' ? '#fef3c7' : '#f1f5f9',
                        color: user.plan === 'elite' ? '#2dd4bf' : user.plan === 'vip' ? '#92400e' : '#475569',
                      }}>
                        {user.plan === 'elite' ? '💎 Elite (+3%)' : user.plan === 'vip' ? '👑 VIP (+1.5%)' : 'Explorer (Free)'}
                      </span>
                      <span style={{
                        fontSize: 11, fontWeight: 700, color: '#4f46e5',
                        background: '#eef2ff', padding: '2px 8px', borderRadius: 4,
                      }}>
                        ₹{user.walletBalance?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/dashboard?tab=vouchers"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                      fontSize: 13, color: '#334155', textDecoration: 'none', fontWeight: 600,
                    }}
                  >
                    🎁 My Vouchers Vault
                  </Link>

                  <Link
                    to="/dashboard?tab=plans"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                      fontSize: 13, color: '#d97706', textDecoration: 'none', fontWeight: 700,
                    }}
                  >
                    👑 VIP &amp; Premium Plans
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                        fontSize: 13, color: '#b45309', textDecoration: 'none', fontWeight: 700,
                        background: '#fef3c7',
                      }}
                    >
                      🛡️ Admin Console (Restricted)
                    </Link>
                  )}

                  <div style={{ borderTop: '1px solid #f1f5f9', margin: '4px 0' }} />

                  <button
                    type="button"
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    style={{
                      width: '100%', textAlign: 'left', padding: '10px 16px',
                      background: 'none', border: 'none', fontSize: 13, fontWeight: 600,
                      color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8,
                    }}
                  >
                    🚪 Logout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ── Search Bar Row ── */}
      <div style={{
        padding: '8px 20px',
        display: 'flex', alignItems: 'center', gap: 10,
        background: '#fafbff',
      }}>
        <form onSubmit={handleSearch} style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            background: '#fff', border: '1.5px solid #e0d9fb',
            borderRadius: 10, padding: '0 12px', height: 42, gap: 8,
          }}>
            <button
              type="submit"
              title="Search products"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, color: '#4f46e5', padding: 0 }}
            >
              🔍
            </button>
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search for any product or paste any flipkart / amazon link"
              style={{
                flex: 1, minWidth: 0, border: 'none', outline: 'none',
                fontSize: 13.5, color: '#1e293b', background: 'transparent',
              }}
            />
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#94a3b8', fontSize: 11.5, flexShrink: 0 }}>
              <span className="sc-supports-label">supports</span>
              {[
                { label: 'Amazon',   bg: '#ff9900' },
                { label: 'Flipkart', bg: '#2874f0' },
                { label: 'Myntra',   bg: '#e91e63' },
              ].map((s) => (
                <span key={s.label} style={{
                  background: s.bg, color: '#fff',
                  borderRadius: 4, padding: '1px 6px',
                  fontSize: 10.5, fontWeight: 700,
                }}>{s.label}</span>
              ))}
            </div>
            <button
              type="button"
              onClick={handleVoiceSearch}
              title="Voice search"
              style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 17, color: '#7928ca', flexShrink: 0 }}
            >
              🎙️
            </button>
          </div>
        </form>
        <button
          type="button"
          onClick={() => navigate('/watchlist')}
          style={{
            background: 'linear-gradient(135deg, #4f46e5, #7928ca)',
            color: '#fff', border: 'none', borderRadius: 10,
            padding: '0 18px', height: 42,
            fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
            display: 'flex', alignItems: 'center', gap: 8,
            whiteSpace: 'nowrap', flexShrink: 0,
          }}
        >
          💜 Onelist
        </button>
      </div>

      {/* ── Get App / Chrome Extension Modal ── */}
      {appModalOpen && (
        <div
          onClick={() => setAppModalOpen(false)}
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 3000, padding: 16,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: '#fff', borderRadius: 16, maxWidth: 460, width: '100%',
              padding: 24, boxShadow: '0 20px 50px rgba(0,0,0,0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
              <h3 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>
                🧩 Get SmartCart AI Extension
              </h3>
              <button
                type="button"
                onClick={() => setAppModalOpen(false)}
                style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}
              >
                ×
              </button>
            </div>
            <p style={{ fontSize: 13.5, color: '#475569', lineHeight: 1.6, marginBottom: 14 }}>
              Get real-time 90-day price history charts, store comparison across 5 Indian stores, and active coupons right inside Amazon, Flipkart, Myntra, AJIO, Nykaa &amp; Meesho.
            </p>
            <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 12, fontSize: 12.5, color: '#334155', marginBottom: 16 }}>
              <div style={{ fontWeight: 700, marginBottom: 6 }}>How to load in Chrome right now:</div>
              <div>1. Open <code>chrome://extensions/</code> and turn on <strong>Developer mode</strong></div>
              <div>2. Click <strong>Load unpacked</strong></div>
              <div>3. Select folder: <code>D:\projects\smartcart-ai\extension</code></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText('D:\\projects\\smartcart-ai\\extension')
                    .then(() => showToast('✓ Extension folder path copied!'))
                    .catch(() => showToast('Folder: D:\\projects\\smartcart-ai\\extension'));
                }}
                className="btn btn-secondary btn-sm"
              >
                Copy Folder Path
              </button>
              <button
                type="button"
                onClick={() => setAppModalOpen(false)}
                className="btn btn-primary btn-sm"
              >
                Got It
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
