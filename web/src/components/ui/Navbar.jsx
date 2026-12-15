/**
 * SmartCart AI — Top Navigation Bar
 * Matches the Buyhatke-style horizontal navbar with search.
 */
import { useState, useRef, useEffect } from 'react';
import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar() {
  const [query, setQuery] = useState('');
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { user, openAuthModal, logout } = useAuth();
  const navigate = useNavigate();
  const menuRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/compare?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header style={{
      position: 'sticky', top: 0, zIndex: 1000,
      background: '#fff', boxShadow: '0 1px 4px rgba(79,70,229,0.08)',
    }}>
      {/* ── Top Row ── */}
      <div style={{
        display: 'flex', alignItems: 'center',
        padding: '10px 24px', gap: 24,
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

        {/* Nav links */}
        <nav style={{ display: 'flex', alignItems: 'center', gap: 2, flex: 1 }}>
          {[
            { to: '/deals',      label: 'Deals' },
            { to: '/compare',    label: 'Compare ▾' },
            { to: '/grocery',    label: 'Lens ▾' },
            { to: '/gift-cards', label: 'Gift Cards' },
            { to: '/alerts',     label: 'Alerts ▾' },
            { to: '/flights',    label: 'Onelist' },
          ].map(({ to, label }) => (
            <NavLink key={to} to={to}
              style={({ isActive }) => ({
                textDecoration: 'none',
                padding: '6px 11px',
                borderRadius: 6,
                fontSize: 13.5,
                fontWeight: isActive ? 700 : 500,
                color: isActive ? '#4f46e5' : '#374151',
                background: isActive ? '#eef2ff' : 'transparent',
                whiteSpace: 'nowrap',
              })}>
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <Link
            to="/dashboard?tab=plans"
            style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 13px', borderRadius: 8,
              background: 'linear-gradient(135deg, #fef3c7, #fef08a)',
              border: '1px solid #fde047', color: '#854d0e',
              fontSize: 12.5, fontWeight: 800, textDecoration: 'none',
              boxShadow: '0 1px 3px rgba(234, 179, 8, 0.2)'
            }}
          >
            <span>👑 VIP Club</span>
            <span style={{
              background: '#b45309', color: '#fff', fontSize: 10,
              padding: '1px 6px', borderRadius: 999, fontWeight: 900
            }}>
              +3% OFF
            </span>
          </Link>

          <button style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 14px', borderRadius: 8,
            border: '1px solid #e2e8f0', background: '#fafbff',
            fontSize: 13, cursor: 'pointer', color: '#374151', fontWeight: 500,
          }}>
            📱 Get App
          </button>

          {!user ? (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                onClick={() => openAuthModal('login')}
                style={{
                  padding: '6px 14px', borderRadius: 8,
                  border: '1.5px solid #cbd5e1', background: '#fff',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', color: '#334155',
                  transition: 'all 0.15s ease'
                }}
              >
                Sign In
              </button>
              <button
                onClick={() => openAuthModal('signup')}
                style={{
                  padding: '6px 14px', borderRadius: 8,
                  border: 'none',
                  background: 'linear-gradient(135deg, #059669, #4f46e5)',
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', color: '#fff',
                  boxShadow: '0 2px 8px rgba(5, 150, 105, 0.25)',
                  transition: 'all 0.15s ease',
                  display: 'flex', alignItems: 'center', gap: 6
                }}
              >
                <span>Create Account</span>
                <span style={{
                  background: '#dcfce7', color: '#15803d', fontSize: 10,
                  padding: '1px 5px', borderRadius: 999, fontWeight: 800
                }}>
                  +₹250
                </span>
              </button>
            </div>
          ) : (
            <div ref={menuRef} style={{ position: 'relative' }}>
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '4px 10px', borderRadius: 999, border: '1.5px solid #e0d9fb',
                  background: '#f8fafc', cursor: 'pointer'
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
                  border: '1px solid #ede9fe', padding: '8px 0', zIndex: 2000
                }}>
                  <div style={{ padding: '8px 16px 10px', borderBottom: '1px solid #f1f5f9' }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{user.name}</div>
                    <div style={{ fontSize: 11, color: '#64748b', wordBreak: 'break-all' }}>{user.email}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 6 }}>
                      <span style={{
                        fontSize: 10.5, fontWeight: 800, padding: '2px 8px', borderRadius: 4,
                        background: user.plan === 'elite' ? '#042f2e' : user.plan === 'vip' ? '#fef3c7' : '#f1f5f9',
                        color: user.plan === 'elite' ? '#2dd4bf' : user.plan === 'vip' ? '#92400e' : '#475569'
                      }}>
                        {user.plan === 'elite' ? '💎 Elite (+3%)' : user.plan === 'vip' ? '👑 VIP (+1.5%)' : 'Explorer (Free)'}
                      </span>
                      <span style={{
                        fontSize: 11, fontWeight: 700, color: '#4f46e5',
                        background: '#eef2ff', padding: '2px 8px', borderRadius: 4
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
                      fontSize: 13, color: '#334155', textDecoration: 'none', fontWeight: 600
                    }}
                  >
                    🎁 My Vouchers Vault
                  </Link>

                  <Link
                    to="/dashboard?tab=plans"
                    onClick={() => setUserMenuOpen(false)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                      fontSize: 13, color: '#d97706', textDecoration: 'none', fontWeight: 700
                    }}
                  >
                    👑 VIP & Premium Plans
                  </Link>

                  {user.role === 'admin' && (
                    <Link
                      to="/admin"
                      onClick={() => setUserMenuOpen(false)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8, padding: '10px 16px',
                        fontSize: 13, color: '#b45309', textDecoration: 'none', fontWeight: 700,
                        background: '#fef3c7'
                      }}
                    >
                      🛡️ Admin Console (Restricted)
                    </Link>
                  )}

                  <div style={{ borderTop: '1px solid #f1f5f9', margin: '4px 0' }} />

                  <button
                    onClick={() => { logout(); setUserMenuOpen(false); }}
                    style={{
                      width: '100%', textAlign: 'left', padding: '10px 16px',
                      background: 'none', border: 'none', fontSize: 13, fontWeight: 600,
                      color: '#ef4444', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8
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
        padding: '8px 24px',
        display: 'flex', alignItems: 'center', gap: 12,
        background: '#fafbff',
      }}>
        <form onSubmit={handleSearch} style={{ flex: 1 }}>
          <div style={{
            display: 'flex', alignItems: 'center',
            background: '#fff', border: '1.5px solid #e0d9fb',
            borderRadius: 10, padding: '0 14px', height: 42, gap: 10,
          }}>
            <span style={{ fontSize: 15, color: '#94a3b8' }}>🔍</span>
            <input
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search for any product or paste any flipkart / amazon link"
              style={{
                flex: 1, border: 'none', outline: 'none',
                fontSize: 13.5, color: '#1e293b', background: 'transparent',
              }}
            />
            {/* Store chips */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#94a3b8', fontSize: 11.5 }}>
              <span>supports</span>
              {[
                { label: 'cilory', bg: '#e91e63' },
                { label: 'D',      bg: '#e41e26' },
                { label: '🛒',     bg: '#ff9900' },
                { label: '1K+',    bg: '#0078ff' },
              ].map((s) => (
                <span key={s.label} style={{
                  background: s.bg, color: '#fff',
                  borderRadius: 4, padding: '1px 6px',
                  fontSize: 11, fontWeight: 700,
                }}>{s.label}</span>
              ))}
            </div>
            <button type="button" style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#7928ca' }}>🎙️</button>
          </div>
        </form>
        <button style={{
          background: 'linear-gradient(135deg, #4f46e5, #7928ca)',
          color: '#fff', border: 'none', borderRadius: 10,
          padding: '0 20px', height: 42,
          fontSize: 13.5, fontWeight: 600, cursor: 'pointer',
          display: 'flex', alignItems: 'center', gap: 8,
          whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          💜 Onelist
        </button>
      </div>
    </header>
  );
}
