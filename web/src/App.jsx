import { useState, useEffect } from 'react';
import { BrowserRouter, MemoryRouter, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/ui/Navbar.jsx';
import AuthModal from './components/ui/AuthModal.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ToastProvider } from './hooks/useToast.jsx';
import ErrorBoundary from './components/ui/ErrorBoundary.jsx';
import Overview from './pages/Overview.jsx';
import Products from './pages/Products.jsx';
import Watchlist from './pages/Watchlist.jsx';
import Alerts from './pages/Alerts.jsx';
import Compare from './pages/Compare.jsx';
import GiftCards from './pages/GiftCards.jsx';
import GiftCardDetail from './pages/GiftCardDetail.jsx';
import Deals from './pages/Deals.jsx';
import Flights from './pages/Flights.jsx';
import Hotels from './pages/Hotels.jsx';
import Grocery from './pages/Grocery.jsx';
import Food from './pages/Food.jsx';
import CustomerDashboard from './pages/CustomerDashboard.jsx';
import AdminDashboard from './pages/AdminDashboard.jsx';
import { api } from './services/api.js';

function PageContainer({ children }) {
  return (
    <div style={{ maxWidth: 1240, width: '100%', margin: '0 auto', padding: '24px 24px 48px', boxSizing: 'border-box' }}>
      {children}
    </div>
  );
}

function AppInner() {
  const [unreadAlerts, setUnreadAlerts] = useState(0);
  const location = useLocation();
  const isAdminPath = location.pathname.startsWith('/admin');

  useEffect(() => {
    const fetchCount = () =>
      api.getAlerts({ unreadOnly: true, limit: 50 })
        .then(d => setUnreadAlerts(d.count || 0))
        .catch(() => {});
    fetchCount();
    const timer = setInterval(fetchCount, 60000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ minHeight: '100vh', background: isAdminPath ? '#0b0f19' : '#f5f3ff', display: 'flex', flexDirection: 'column' }}>
      {!isAdminPath && <Navbar unreadAlerts={unreadAlerts} />}
      {!isAdminPath && <AuthModal />}
      <main style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <ErrorBoundary>
          <Routes>
            <Route path="/"               element={<PageContainer><Overview /></PageContainer>} />
            <Route path="/products"       element={<PageContainer><Products /></PageContainer>} />
            <Route path="/watchlist"      element={<PageContainer><Watchlist /></PageContainer>} />
            <Route path="/alerts"         element={<PageContainer><Alerts /></PageContainer>} />
            <Route path="/compare"        element={<PageContainer><Compare /></PageContainer>} />
            <Route path="/deals"          element={<Deals />} />
            <Route path="/flights"        element={<Flights />} />
            <Route path="/hotels"         element={<Hotels />} />
            <Route path="/grocery"        element={<Grocery />} />
            <Route path="/food"           element={<Food />} />
            <Route path="/gift-cards"     element={<GiftCards />} />
            <Route path="/gift-cards/:brandId" element={<GiftCardDetail />} />
            <Route path="/dashboard"      element={<CustomerDashboard />} />
            <Route path="/customer"       element={<CustomerDashboard />} />
            <Route path="/admin"          element={<AdminDashboard />} />
            <Route path="*" element={
              <div style={{ textAlign: 'center', padding: 80, color: '#64748b' }}>
                <div style={{ fontSize: 48 }}>🔍</div>
                <h2 style={{ marginTop: 16 }}>Page not found</h2>
              </div>
            } />
          </Routes>
        </ErrorBoundary>
      </main>
    </div>
  );
}

const isEmbeddedApp =
  typeof window !== 'undefined' &&
  (window.__SMARTCART_STREAMLIT__ === true ||
    window.location.protocol === 'about:' ||
    window.location.origin === 'null' ||
    window.location.pathname.includes('srcdoc') ||
    window.location.port === '8501' ||
    window.location.port === '8502');

const Router = isEmbeddedApp ? MemoryRouter : BrowserRouter;

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <ToastProvider>
          <AppInner />
        </ToastProvider>
      </AuthProvider>
    </Router>
  );
}
