import { useState, useEffect } from 'react';
import { api } from '../services/api.js';
import { formatMoney, formatRelative } from '../services/utils.js';
import { LoadingState, ErrorBanner } from '../components/ui/Shared.jsx';

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api.stats()
      .then(d => { if (!cancelled) { setStats(d); setLoading(false); } })
      .catch(e => { if (!cancelled) { setError(e.message); setLoading(false); } });
    return () => { cancelled = true; };
  }, []);

  if (loading) return <LoadingState message="Loading dashboard..." />;
  if (error) return <ErrorBanner message={error} />;
  if (!stats) return null;

  const statCards = [
    { label: 'Products Tracked', value: stats.totalProducts, icon: '📦', cls: 'indigo' },
    { label: 'Price Observations', value: stats.totalObservations.toLocaleString(), icon: '📈', cls: 'emerald' },
    { label: 'Watchlisted Items', value: stats.totalWatched, icon: '🔔', cls: 'amber' },
    { label: 'Unread Alerts', value: stats.unreadAlerts, icon: '⚡', cls: 'rose' },
  ];

  return (
    <div>
      {/* Hero */}
      <div style={{ marginBottom: 24 }}>
        <h2 style={{ fontSize: 22, fontWeight: 800 }}>Shopping Intelligence Dashboard</h2>
        <p style={{ color: '#64748b', marginTop: 4, fontSize: 14 }}>
          Track prices, detect fake deals, and make smarter purchasing decisions.
        </p>
      </div>

      {/* Stats Row */}
      <div className="stats-row">
        {statCards.map(({ label, value, icon, cls }) => (
          <div key={label} className="stat-card">
            <div className={`stat-icon ${cls}`}>{icon}</div>
            <div>
              <div className="stat-number">{value}</div>
              <div className="stat-label">{label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Activity */}
      {stats.recentObservations?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Price Observations</div>
              <div className="card-subtitle">Latest price data recorded in the database</div>
            </div>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Store</th>
                <th>Price</th>
                <th>Recorded</th>
              </tr>
            </thead>
            <tbody>
              {stats.recentObservations.map(obs => (
                <tr key={obs.id}>
                  <td style={{ fontWeight: 500 }}>{obs.product?.title?.slice(0, 48)}…</td>
                  <td>{obs.product?.store}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{formatMoney(obs.price)}</td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>{formatRelative(obs.checkedAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Feature Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginTop: 16 }}>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>🛡️ Privacy-First Architecture</div>
          <ul style={{ fontSize: 13, color: '#475569', lineHeight: 1.7, paddingLeft: 16 }}>
            <li>No checkout credentials collected</li>
            <li>Watchlist stored locally &amp; on your server</li>
            <li>Minimal API permissions required</li>
            <li>Full data export and deletion controls</li>
          </ul>
        </div>
        <div className="card">
          <div className="card-title" style={{ marginBottom: 12 }}>⚙️ Intelligence Engine</div>
          <ul style={{ fontSize: 13, color: '#475569', lineHeight: 1.7, paddingLeft: 16 }}>
            <li>Pre-sale price spike detection algorithm</li>
            <li>Buy / Wait / Skip decision matrix</li>
            <li>Total checkout cost calculator</li>
            <li>Shopping Regret Reducer &amp; budget guard</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
