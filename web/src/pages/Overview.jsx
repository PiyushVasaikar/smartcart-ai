import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { api, apiUrl, assetUrl } from '../services/api.js';
import { formatMoney, formatRelative } from '../services/utils.js';
import { LoadingState, ErrorBanner } from '../components/ui/Shared.jsx';

export default function Overview() {
  const [stats, setStats] = useState(null);
  const [liveDeals, setLiveDeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    Promise.all([
      api.stats(),
      fetch(apiUrl('/deals/live')).then(r => r.json()).catch(() => null),
    ])
      .then(([d, dealsRes]) => {
        if (!cancelled) {
          setStats(d);
          if (dealsRes?.success && dealsRes.data?.sections) {
            const all = dealsRes.data.sections.flatMap(s => s.products);
            setLiveDeals(all.slice(0, 8));
          }
          setLoading(false);
        }
      })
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
          Track prices across Amazon, Flipkart, Croma, Reliance Digital &amp; Tata CLiQ, detect fake deals, and buy at the lowest price.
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

      {/* Live Multi-Store Deals Showcase */}
      {liveDeals.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div className="card-header">
            <div>
              <div className="card-title">🔥 Live Deals Across Amazon, Flipkart, Croma &amp; More</div>
              <div className="card-subtitle">Real-time tracked prices with direct store links</div>
            </div>
            <Link to="/deals" style={{ fontSize: 12.5, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}>
              View All 39+ Deals →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {liveDeals.map(deal => (
              <div key={deal.id} style={{
                border: '1px solid #e2e8f0', borderRadius: 12, padding: 12,
                background: '#fafbff', display: 'flex', flexDirection: 'column', gap: 8,
              }}>
                <div style={{ height: 110, background: '#fff', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 6 }}>
                  <img
                    src={assetUrl(deal.img)}
                    alt={deal.name}
                    style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
                <div style={{ fontSize: 12.5, fontWeight: 600, color: '#0f172a', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', minHeight: 34 }}>
                  {deal.name}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 6 }}>
                  <span style={{ fontSize: 15, fontWeight: 800, color: '#0f172a' }}>{formatMoney(deal.currentPrice)}</span>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#16a34a' }}>{deal.discount}% OFF</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
                  <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{deal.store}</span>
                  <a
                    href={deal.storeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ fontSize: 11.5, fontWeight: 700, color: '#4f46e5', textDecoration: 'none', background: '#eef2ff', padding: '4px 10px', borderRadius: 6 }}
                  >
                    Buy on {deal.store} →
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Activity */}
      {stats.recentObservations?.length > 0 && (
        <div className="card">
          <div className="card-header">
            <div>
              <div className="card-title">Recent Price Observations</div>
              <div className="card-subtitle">Latest price data recorded in the database</div>
            </div>
            <Link to="/products" style={{ fontSize: 12.5, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}>
              Analyze All Products →
            </Link>
          </div>
          <table className="data-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Store</th>
                <th>Price</th>
                <th>Recorded</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {stats.recentObservations.map(obs => (
                <tr key={obs.id}>
                  <td>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {obs.product?.imageUrl && (
                        <img
                          src={assetUrl(obs.product.imageUrl)}
                          alt={obs.product?.title}
                          style={{ width: 34, height: 34, objectFit: 'contain', borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', padding: 2, flexShrink: 0 }}
                        />
                      )}
                      <span style={{ fontWeight: 500 }}>{obs.product?.title?.slice(0, 48)}…</span>
                    </div>
                  </td>
                  <td>{obs.product?.store}</td>
                  <td style={{ fontWeight: 700, color: '#0f172a' }}>{formatMoney(obs.price)}</td>
                  <td style={{ color: '#64748b', fontSize: 12 }}>{formatRelative(obs.checkedAt)}</td>
                  <td style={{ textAlign: 'right' }}>
                    {obs.product?.url && (
                      <a
                        href={obs.product.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 11.5, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}
                      >
                        Visit Store →
                      </a>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Feature Summary */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 16, marginTop: 16 }}>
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
            <li>True baseline discount calculation (median/avg)</li>
            <li>Urgency &amp; budget-aware Buy/Wait/Skip advice</li>
            <li>Total cost calculator (coupons + bank + shipping)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
