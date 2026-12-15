import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext.jsx';
import { assetUrl } from '../../services/api.js';

export default function AuthModal() {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalTab,
    loginWithGoogle,
    loginWithEmail,
    signupWithEmail
  } = useAuth();

  const [tab, setTab] = useState(authModalTab || 'login'); // 'login' | 'signup' | 'google-picker'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [notFoundAccount, setNotFoundAccount] = useState(false);
  const [loading, setLoading] = useState(false);

  // Google OAuth custom account state
  const [googleName, setGoogleName] = useState('');
  const [googleEmail, setGoogleEmail] = useState('');

  // Sync tab whenever modal opens or parent requests a specific tab
  useEffect(() => {
    if (authModalTab) {
      setTab(authModalTab);
      setError('');
      setNotFoundAccount(false);
    }
  }, [authModalTab, isAuthModalOpen]);

  if (!isAuthModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotFoundAccount(false);

    if (!email || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!password || password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (tab === 'signup' && !name.trim()) {
      setError('Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      if (tab === 'signup') {
        const res = await signupWithEmail(name, email, password);
        if (!res.success) {
          setError(res.error || 'Registration failed.');
        }
      } else {
        const res = await loginWithEmail(email, password);
        if (!res.success) {
          if (res.notFound) {
            setNotFoundAccount(true);
            setError(res.error || 'No account found with this email.');
          } else {
            setNotFoundAccount(false);
            setError(res.error || 'Sign in failed.');
          }
        }
      }
    } catch (err) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  const handleStartGoogle = () => {
    if (email && email.includes('@')) {
      setGoogleEmail(email);
      setGoogleName(name || email.split('@')[0]);
    }
    setTab('google-picker');
    setError('');
    setNotFoundAccount(false);
  };

  const handleConfirmGoogle = async (e) => {
    e.preventDefault();
    if (!googleEmail || !googleEmail.includes('@')) {
      setError('Please enter your valid Google email address.');
      return;
    }
    setLoading(true);
    try {
      const res = await loginWithGoogle({
        name: googleName.trim() || googleEmail.split('@')[0],
        email: googleEmail.trim().toLowerCase(),
      });
      if (!res.success) {
        setError(res.error || 'Google authentication failed.');
      }
    } catch (err) {
      setError(err.message || 'Google login error');
    } finally {
      setLoading(false);
    }
  };

  const switchToSignup = () => {
    setTab('signup');
    setError('');
    setNotFoundAccount(false);
  };

  const switchToLogin = () => {
    setTab('login');
    setError('');
    setNotFoundAccount(false);
  };

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 9999,
      background: 'rgba(15, 23, 42, 0.65)', backdropFilter: 'blur(5px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 16, boxSizing: 'border-box'
    }}>
      <div style={{
        background: '#fff', width: '100%', maxWidth: 430,
        borderRadius: 20, boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
        overflow: 'hidden', position: 'relative', border: '1px solid #ede9fe'
      }}>
        {/* Close button */}
        <button
          onClick={closeAuthModal}
          style={{
            position: 'absolute', top: 16, right: 16, width: 32, height: 32,
            borderRadius: '50%', border: 'none', background: '#f1f5f9',
            color: '#64748b', fontSize: 18, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10
          }}
        >
          ×
        </button>

        {/* Header */}
        <div style={{
          padding: '26px 28px 18px',
          background: tab === 'signup'
            ? 'linear-gradient(135deg, #ecfdf5 0%, #e0e7ff 100%)'
            : 'linear-gradient(135deg, #f5f3ff 0%, #ede9fe 100%)',
          textAlign: 'center', borderBottom: '1px solid #e0d9fb'
        }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: tab === 'signup'
              ? 'linear-gradient(135deg, #059669, #4f46e5)'
              : 'linear-gradient(135deg, #0078ff, #7928ca)',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontWeight: 800, fontSize: 20, marginBottom: 8,
            boxShadow: '0 4px 12px rgba(79, 70, 229, 0.25)'
          }}>
            {tab === 'signup' ? '🎁' : 'S'}
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>
            {tab === 'signup'
              ? 'Create Your Free Account'
              : tab === 'google-picker'
              ? 'Connect with Google'
              : 'Welcome to SmartCart AI'}
          </h2>
          <p style={{ fontSize: 12.5, color: '#64748b', margin: 0 }}>
            {tab === 'signup'
              ? 'Instant ₹250 welcome bonus credited immediately to your wallet!'
              : tab === 'google-picker'
              ? 'Isolated private wallet & automatic discount vault'
              : 'Sign in to access your vouchers, private vault, and alerts'}
          </p>
        </div>

        <div style={{ padding: '22px 26px 26px' }}>
          {/* ── GOOGLE ACCOUNT PICKER VIEW ── */}
          {tab === 'google-picker' ? (
            <div>
              <form onSubmit={handleConfirmGoogle} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div style={{
                  background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 12,
                  padding: '12px 14px', display: 'flex', alignItems: 'center', gap: 12
                }}>
                  <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 28, height: 28 }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 700, color: '#1e293b' }}>Google Identity Service</div>
                    <div style={{ fontSize: 11, color: '#64748b' }}>smartcart.ai will access your profile & email</div>
                  </div>
                </div>

                {error && (
                  <div style={{
                    background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
                    padding: '8px 12px', color: '#991b1b', fontSize: 12
                  }}>
                    {error}
                  </div>
                )}

                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
                    YOUR FULL NAME
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Piyush Sharma"
                    value={googleName}
                    onChange={e => setGoogleName(e.target.value)}
                    style={{
                      width: '100%', height: 42, borderRadius: 10, border: '1.5px solid #e2e8f0',
                      padding: '0 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box', background: '#f8fafc'
                    }}
                  />
                </div>

                <div>
                  <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#475569', marginBottom: 5 }}>
                    GOOGLE EMAIL ADDRESS <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="you@gmail.com"
                    value={googleEmail}
                    onChange={e => setGoogleEmail(e.target.value)}
                    style={{
                      width: '100%', height: 42, borderRadius: 10, border: '1.5px solid #e2e8f0',
                      padding: '0 12px', fontSize: 13, outline: 'none', boxSizing: 'border-box', background: '#f8fafc'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    height: 44, borderRadius: 10, border: 'none',
                    background: '#1a73e8', color: '#fff', fontSize: 14, fontWeight: 700,
                    cursor: loading ? 'wait' : 'pointer', display: 'flex', alignItems: 'center',
                    justifyContent: 'center', gap: 8, marginTop: 4,
                    boxShadow: '0 4px 12px rgba(26, 115, 232, 0.3)'
                  }}
                >
                  <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 18, height: 18 }} />
                  <span>{loading ? 'Authenticating…' : 'Continue as this Google Account →'}</span>
                </button>

                <button
                  type="button"
                  onClick={switchToLogin}
                  style={{
                    background: 'none', border: 'none', color: '#64748b',
                    fontSize: 12.5, fontWeight: 600, cursor: 'pointer', textAlign: 'center', padding: '6px 0'
                  }}
                >
                  ← Back to Email Sign In
                </button>
              </form>
            </div>
          ) : (
            <div>
              {/* Google Sign In Button */}
              <button
                onClick={handleStartGoogle}
                disabled={loading}
                type="button"
                style={{
                  width: '100%', height: 44, borderRadius: 10,
                  border: '1.5px solid #e2e8f0', background: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                  fontSize: 13.5, fontWeight: 700, color: '#1e293b',
                  cursor: loading ? 'wait' : 'pointer',
                  transition: 'all 0.15s ease', boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
                }}
              >
                <img src={assetUrl('/logos/google.svg')} alt="Google" style={{ width: 18, height: 18 }} />
                <span>Continue with Google</span>
              </button>

              {/* Divider */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12, margin: '16px 0'
              }}>
                <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
                <span style={{ fontSize: 10.5, fontWeight: 700, color: '#94a3b8', letterSpacing: 0.5 }}>
                  OR CONTINUE WITH EMAIL
                </span>
                <div style={{ flex: 1, height: 1, background: '#e2e8f0' }} />
              </div>

              {/* Tab Selector */}
              <div style={{
                display: 'flex', background: '#f1f5f9', padding: 4, borderRadius: 10, marginBottom: 16
              }}>
                <button
                  type="button"
                  onClick={switchToLogin}
                  style={{
                    flex: 1, padding: '8px 0', border: 'none', borderRadius: 8,
                    fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
                    background: tab === 'login' ? '#fff' : 'transparent',
                    color: tab === 'login' ? '#4f46e5' : '#64748b',
                    boxShadow: tab === 'login' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    transition: 'all 0.15s'
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={switchToSignup}
                  style={{
                    flex: 1, padding: '8px 0', border: 'none', borderRadius: 8,
                    fontSize: 12.5, fontWeight: 700, cursor: 'pointer',
                    background: tab === 'signup' ? '#fff' : 'transparent',
                    color: tab === 'signup' ? '#059669' : '#64748b',
                    boxShadow: tab === 'signup' ? '0 1px 3px rgba(0,0,0,0.08)' : 'none',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5
                  }}
                >
                  <span>Sign Up</span>
                  <span style={{
                    background: '#dcfce7', color: '#15803d', fontSize: 10,
                    padding: '1px 6px', borderRadius: 999, fontWeight: 800
                  }}>
                    +₹250
                  </span>
                </button>
              </div>

              {/* ── NEW CUSTOMER NOTICE (If login failed because account doesn't exist) ── */}
              {notFoundAccount && (
                <div style={{
                  background: 'linear-gradient(135deg, #eff6ff 0%, #f0fdf4 100%)',
                  border: '1.5px solid #93c5fd',
                  borderRadius: 12,
                  padding: '14px 16px',
                  marginBottom: 16,
                  boxShadow: '0 4px 14px rgba(37, 99, 235, 0.12)'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 20 }}>👋</span>
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 800, color: '#1e40af' }}>
                        New to SmartCart AI?
                      </div>
                      <div style={{ fontSize: 11.5, color: '#3b82f6', fontWeight: 600 }}>
                        No account found for <span style={{ textDecoration: 'underline' }}>{email}</span>
                      </div>
                    </div>
                  </div>
                  <p style={{ fontSize: 12, color: '#1e3a8a', margin: '0 0 10px', lineHeight: 1.45 }}>
                    Create your personal account in seconds to unlock exclusive gift card discounts and receive a <strong>₹250 Welcome Bonus</strong>!
                  </p>
                  <button
                    type="button"
                    onClick={switchToSignup}
                    style={{
                      width: '100%',
                      padding: '10px 14px',
                      borderRadius: 8,
                      border: 'none',
                      background: 'linear-gradient(135deg, #2563eb, #059669)',
                      color: '#fff',
                      fontSize: 13,
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: 6,
                      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
                    }}
                  >
                    <span>Create Account with This Email (Claim ₹250) →</span>
                  </button>
                </div>
              )}

              {/* Regular Error message */}
              {error && !notFoundAccount && (
                <div style={{
                  background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8,
                  padding: '10px 12px', color: '#991b1b', fontSize: 12.5, marginBottom: 14,
                  display: 'flex', alignItems: 'center', gap: 8
                }}>
                  <span>⚠️</span>
                  <span style={{ flex: 1 }}>{error}</span>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {tab === 'signup' && (
                  <div>
                    <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                      FULL NAME <span style={{ color: '#ef4444' }}>*</span>
                    </label>
                    <div style={{
                      display: 'flex', alignItems: 'center', border: '1.5px solid #e2e8f0',
                      borderRadius: 10, padding: '0 12px', background: '#f8fafc', height: 42
                    }}>
                      <span style={{ color: '#94a3b8', fontSize: 15, marginRight: 8 }}>👤</span>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Piyush Sharma"
                        value={name}
                        onChange={e => setName(e.target.value)}
                        style={{
                          border: 'none', background: 'transparent', outline: 'none',
                          fontSize: 13, width: '100%', color: '#0f172a'
                        }}
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    EMAIL ADDRESS <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{
                    display: 'flex', alignItems: 'center', border: '1.5px solid #e2e8f0',
                    borderRadius: 10, padding: '0 12px', background: '#f8fafc', height: 42
                  }}>
                    <span style={{ color: '#94a3b8', fontSize: 15, marginRight: 8 }}>✉️</span>
                    <input
                      type="email"
                      required
                      placeholder="name@example.com"
                      value={email}
                      onChange={e => {
                        setEmail(e.target.value);
                        if (notFoundAccount) setNotFoundAccount(false);
                      }}
                      style={{
                        border: 'none', background: 'transparent', outline: 'none',
                        fontSize: 13, width: '100%', color: '#0f172a'
                      }}
                    />
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: 11, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 5 }}>
                    PASSWORD <span style={{ color: '#ef4444' }}>*</span>
                  </label>
                  <div style={{
                    display: 'flex', alignItems: 'center', border: '1.5px solid #e2e8f0',
                    borderRadius: 10, padding: '0 12px', background: '#f8fafc', height: 42
                  }}>
                    <span style={{ color: '#94a3b8', fontSize: 15, marginRight: 8 }}>🔒</span>
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="•••••••• (min 6 chars)"
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      style={{
                        border: 'none', background: 'transparent', outline: 'none',
                        fontSize: 13, width: '100%', color: '#0f172a'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      style={{
                        background: 'none', border: 'none', cursor: 'pointer',
                        fontSize: 14, color: '#94a3b8', padding: 0
                      }}
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  style={{
                    marginTop: 6, height: 44, borderRadius: 10, border: 'none',
                    background: tab === 'signup'
                      ? 'linear-gradient(135deg, #059669, #4f46e5)'
                      : 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                    color: '#fff', fontSize: 14, fontWeight: 700,
                    cursor: loading ? 'wait' : 'pointer',
                    boxShadow: tab === 'signup'
                      ? '0 4px 14px rgba(5, 150, 105, 0.35)'
                      : '0 4px 14px rgba(79, 70, 229, 0.35)',
                    transition: 'opacity 0.15s'
                  }}
                >
                  {loading
                    ? 'Processing…'
                    : tab === 'login'
                    ? 'Sign In →'
                    : 'Create Account & Claim ₹250 →'}
                </button>
              </form>

              {/* Bottom Switcher Helper */}
              {tab === 'login' ? (
                <div style={{
                  marginTop: 14, textAlign: 'center', fontSize: 12.5, color: '#64748b'
                }}>
                  New customer?{' '}
                  <button
                    type="button"
                    onClick={switchToSignup}
                    style={{
                      background: 'none', border: 'none', color: '#4f46e5',
                      fontWeight: 700, cursor: 'pointer', padding: 0,
                      textDecoration: 'underline'
                    }}
                  >
                    Create an account & claim ₹250 →
                  </button>
                </div>
              ) : (
                <div style={{
                  marginTop: 14, textAlign: 'center', fontSize: 12.5, color: '#64748b'
                }}>
                  Already have an account?{' '}
                  <button
                    type="button"
                    onClick={switchToLogin}
                    style={{
                      background: 'none', border: 'none', color: '#4f46e5',
                      fontWeight: 700, cursor: 'pointer', padding: 0,
                      textDecoration: 'underline'
                    }}
                  >
                    Sign In here →
                  </button>
                </div>
              )}

              {/* Private Vault Guarantee */}
              <div style={{
                marginTop: 16, paddingTop: 12, borderTop: '1px solid #f1f5f9',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                color: '#64748b', fontSize: 11.5, textAlign: 'center'
              }}>
                <span>🔒</span>
                <span>Isolated private vault. Credentials and vouchers are encrypted.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
