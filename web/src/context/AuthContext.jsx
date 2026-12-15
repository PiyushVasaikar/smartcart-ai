import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';

const AuthContext = createContext(null);

const DEFAULT_ORDERS = [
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
];

const DEFAULT_EMAILS = [
  {
    id: 'EML-101',
    to: 'rahul.sharma@gmail.com',
    subject: 'Your Amazon Pay ₹500 Gift Voucher is Ready!',
    type: 'Voucher Delivery',
    status: 'Delivered',
    sentAt: new Date(Date.now() - 3600000 * 5).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    content: 'Voucher Code: AMZN-9824-7102-4581 | PIN: 839201. Use within 12 months.',
  },
  {
    id: 'EML-102',
    to: 'priya.verma@outlook.com',
    subject: 'Price Drop Alert: Apple iPhone 15 dropped by ₹2,100 on Flipkart',
    type: 'Deal Alert',
    status: 'Delivered',
    sentAt: new Date(Date.now() - 3600000 * 12).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    content: 'iPhone 15 128GB reached your target price of ₹58,900. Buy before deal expires.',
  },
];

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('smartcart_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('smartcart_giftcard_orders');
      return saved ? JSON.parse(saved) : DEFAULT_ORDERS;
    } catch {
      return DEFAULT_ORDERS;
    }
  });

  const [emailLogs, setEmailLogs] = useState(() => {
    try {
      const saved = localStorage.getItem('smartcart_admin_emails');
      return saved ? JSON.parse(saved) : DEFAULT_EMAILS;
    } catch {
      return DEFAULT_EMAILS;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('login');

  const openAuthModal = (initialTab = 'login') => {
    setAuthModalTab(initialTab);
    setIsAuthModalOpen(true);
  };

  // Sync user state with backend on mount
  useEffect(() => {
    if (user?.email) {
      api.getMe(user.email)
        .then(res => {
          if (res?.success && res.user) {
            setUser(res.user);
          }
        })
        .catch(() => {});

      api.getUserOrders(user.email)
        .then(res => {
          if (res?.success && Array.isArray(res.orders)) {
            setOrders(prev => {
              // Merge backend orders with any local orders
              const otherOrders = prev.filter(o => o.userEmail?.toLowerCase() !== user.email.toLowerCase());
              return [...res.orders, ...otherOrders];
            });
          }
        })
        .catch(() => {});
    }
  }, []);

  useEffect(() => {
    try {
      if (user) {
        localStorage.setItem('smartcart_auth_user', JSON.stringify(user));
      } else {
        localStorage.removeItem('smartcart_auth_user');
      }
    } catch {}
  }, [user]);

  useEffect(() => {
    try {
      localStorage.setItem('smartcart_giftcard_orders', JSON.stringify(orders));
    } catch {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('smartcart_admin_emails', JSON.stringify(emailLogs));
    } catch {}
  }, [emailLogs]);

  // ── BACKEND AUTH: Sign Up with Email & Password ────────────────────────────
  const signupWithEmail = async (name, email, password) => {
    try {
      const res = await api.signup({ name, email, password });
      if (res?.success && res.user) {
        setUser(res.user);
        setIsAuthModalOpen(false);

        // Record welcome email in admin log
        setEmailLogs(prev => [
          {
            id: 'EML-' + (prev.length + 101),
            to: res.user.email,
            subject: `Welcome to SmartCart AI, ${res.user.name}! Your ₹250 Welcome Reward is Active`,
            type: 'Welcome',
            status: 'Delivered',
            sentAt: 'Just now',
            content: `Welcome to SmartCart AI! Use your ₹250 welcome balance towards your first gift card purchase.`,
          },
          ...prev,
        ]);

        return { success: true, user: res.user };
      }
      return { success: false, error: res.error || 'Failed to register account.' };
    } catch (err) {
      return { success: false, error: err.message || 'Signup failed' };
    }
  };

  // ── BACKEND AUTH: Login with Email & Password ──────────────────────────────
  const loginWithEmail = async (email, password) => {
    try {
      const res = await api.login({ email, password });
      if (res?.success && res.user) {
        setUser(res.user);
        setIsAuthModalOpen(false);

        // Load user's saved orders from backend
        try {
          const ordRes = await api.getUserOrders(res.user.email);
          if (ordRes?.success && Array.isArray(ordRes.orders)) {
            setOrders(prev => {
              const otherOrders = prev.filter(o => o.userEmail?.toLowerCase() !== res.user.email.toLowerCase());
              return [...ordRes.orders, ...otherOrders];
            });
          }
        } catch {}

        return { success: true, user: res.user };
      }
      return { success: false, error: res.error || 'Failed to authenticate.' };
    } catch (err) {
      return {
        success: false,
        notFound: Boolean(err.notFound || err.status === 404 || err.message?.toLowerCase().includes('no account found')),
        error: err.message || 'Login failed'
      };
    }
  };

  // ── BACKEND AUTH: Google OAuth ─────────────────────────────────────────────
  const loginWithGoogle = async (googleProfile = null) => {
    try {
      const payload = {
        name: googleProfile?.name || 'Google User',
        email: (googleProfile?.email || 'mygoogle.user@gmail.com').trim().toLowerCase(),
        avatar: googleProfile?.avatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(googleProfile?.name || 'Google User')}`,
      };

      const res = await api.googleAuth(payload);
      if (res?.success && res.user) {
        setUser(res.user);
        setIsAuthModalOpen(false);

        // If newly registered, log welcome email
        if (res.isNew) {
          setEmailLogs(prev => [
            {
              id: 'EML-' + (prev.length + 101),
              to: res.user.email,
              subject: `Welcome to SmartCart AI, ${res.user.name}! Your ₹250 Welcome Credit is Active`,
              type: 'Welcome',
              status: 'Delivered',
              sentAt: 'Just now',
              content: `Welcome to SmartCart AI! Use your ₹250 welcome reward towards any gift card.`,
            },
            ...prev,
          ]);
        }

        // Fetch their orders
        try {
          const ordRes = await api.getUserOrders(res.user.email);
          if (ordRes?.success && Array.isArray(ordRes.orders)) {
            setOrders(prev => {
              const otherOrders = prev.filter(o => o.userEmail?.toLowerCase() !== res.user.email.toLowerCase());
              return [...ordRes.orders, ...otherOrders];
            });
          }
        } catch {}

        return { success: true, user: res.user };
      }
      return { success: false, error: res.error || 'Google authentication failed' };
    } catch (err) {
      return { success: false, error: err.message || 'Google login failed' };
    }
  };

  // ── BACKEND AUTH: Membership Plan Upgrade ──────────────────────────────────
  const upgradePlan = async (targetPlan, billingCycle = 'annual') => {
    if (!user) return { success: false, error: 'User must be signed in to upgrade.' };

    try {
      const res = await api.upgradePlan({
        email: user.email,
        plan: targetPlan,
        billingCycle
      });

      if (res?.success && res.user) {
        setUser(res.user);

        // Record membership log
        setEmailLogs(prev => [
          {
            id: 'EML-' + (prev.length + 101),
            to: user.email,
            subject: `👑 Welcome to ${res.planLabel}! Your ${targetPlan === 'elite' ? '+3.0%' : '+1.5%'} Bonus & ₹${res.bonusCredits} Reward are Active`,
            type: 'Membership Activation',
            status: 'Delivered',
            sentAt: 'Just now',
            content: `Congratulations ${user.name}! Your ${res.planLabel} (${billingCycle}) membership is now active with extra discounts on all 34+ retail brands and ₹${res.bonusCredits} voucher bonus.`,
          },
          ...prev,
        ]);

        return { success: true, user: res.user, bonusCredits: res.bonusCredits, planLabel: res.planLabel };
      }
      return { success: false, error: res?.error || 'Upgrade failed' };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  // ── BACKEND AUTH: Plan Subscription Payment Submission (Pending Admin Verification)
  const submitPlanPayment = async (planData) => {
    if (!user) return { success: false, error: 'User must be signed in to submit payment.' };
    try {
      const res = await api.submitPlanRequest({
        email: user.email,
        name: user.name,
        ...planData
      });
      return res;
    } catch (err) {
      return { success: false, error: err.message || 'Payment submission failed' };
    }
  };

  const refreshUser = async () => {
    if (user?.email) {
      try {
        const res = await api.getMe(user.email);
        if (res?.success && res.user) {
          setUser(res.user);
          return res.user;
        }
      } catch {}
    }
    return null;
  };

  const verifyAdminLogin = (adminEmail, adminKey) => {
    const normalizedEmail = (adminEmail || '').trim().toLowerCase();
    const normalizedKey = (adminKey || '').trim();
    if (
      normalizedEmail === 'admin@smartcart.ai' &&
      (normalizedKey === 'admin123' || normalizedKey === 'SMARTCART_ADMIN_2026')
    ) {
      const adminUser = {
        id: 'ADM-MASTER-01',
        name: 'Platform Administrator',
        email: 'admin@smartcart.ai',
        role: 'admin',
        plan: 'elite',
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop',
        walletBalance: 50000,
        totalSaved: 42000,
        joinedDate: 'Jan 2026',
      };
      setUser(adminUser);
      return { success: true, user: adminUser };
    }
    return { success: false, error: 'Access Denied: Invalid administrator email or master security key.' };
  };

  const loginAsAdmin = () => {
    return loginWithEmail('admin@smartcart.ai', 'admin123');
  };

  const loginAsDemoCustomer = () => {
    return loginWithEmail('rahul.sharma@gmail.com', 'password123');
  };

  const logout = () => {
    setUser(null);
  };

  // ── BACKEND AUTH: Record Gift Card Voucher Order ───────────────────────────
  const addGiftCardOrder = async (newOrder) => {
    const orderWithMeta = {
      ...newOrder,
      id: newOrder.id || 'ORD-' + Math.floor(10000 + Math.random() * 90000),
      purchasedAt: new Date().toISOString(),
      expiresAt: new Date(Date.now() + 365 * 86400000).toISOString(),
      userEmail: user?.email || newOrder.userEmail || 'guest@smartcart.ai',
    };

    setOrders(prev => [orderWithMeta, ...prev]);

    // Persist to backend database
    try {
      await api.saveUserOrder({
        email: orderWithMeta.userEmail,
        order: orderWithMeta
      });
    } catch (e) {
      console.warn('Could not persist order to backend:', e.message);
    }

    // Send confirmation email entry
    setEmailLogs(prev => [
      {
        id: 'EML-' + (prev.length + 101),
        to: orderWithMeta.userEmail,
        subject: `Order Confirmed: Your ${orderWithMeta.brandName} ₹${orderWithMeta.amount} Voucher`,
        type: 'Voucher Delivery',
        status: 'Delivered',
        sentAt: 'Just now',
        content: `Voucher Code: ${orderWithMeta.code} | PIN: ${orderWithMeta.pin}. Paid: ₹${orderWithMeta.paidAmount}.`,
      },
      ...prev,
    ]);

    return orderWithMeta;
  };

  const sendBroadcastEmail = (subject, content) => {
    const newBroadcast = {
      id: 'EML-' + (emailLogs.length + 101),
      to: 'All Subscribers (1,248 customers)',
      subject,
      type: 'Marketing Campaign',
      status: 'Delivered',
      sentAt: 'Just now',
      content,
    };
    setEmailLogs(prev => [newBroadcast, ...prev]);
    return newBroadcast;
  };

  return (
    <AuthContext.Provider value={{
      user,
      orders,
      emailLogs,
      isAuthModalOpen,
      authModalTab,
      setAuthModalTab,
      openAuthModal,
      closeAuthModal: () => setIsAuthModalOpen(false),
      loginWithGoogle,
      loginWithEmail,
      signupWithEmail,
      loginAsAdmin,
      verifyAdminLogin,
      loginAsDemoCustomer,
      logout,
      upgradePlan,
      submitPlanPayment,
      refreshUser,
      addGiftCardOrder,
      sendBroadcastEmail,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}

