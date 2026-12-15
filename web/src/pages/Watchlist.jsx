import { useState, useEffect, useCallback } from 'react';
import { api, assetUrl } from '../services/api.js';
import { formatMoney, formatRelative } from '../services/utils.js';
import { LoadingState, EmptyState, ErrorBanner } from '../components/ui/Shared.jsx';
import PriceHistoryChart from '../components/charts/PriceHistoryChart.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function Watchlist() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(null); // id of item being edited
  const [newTarget, setNewTarget] = useState('');
  const [selected, setSelected] = useState(null);
  const [history, setHistory] = useState([]);
  const { showToast } = useToast();

  const loadWatchlist = useCallback(() => {
    setLoading(true);
    api.getWatchlist()
      .then(d => { setItems(d.watchlist || []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  useEffect(loadWatchlist, []);

  const loadHistory = useCallback(async (item) => {
    setSelected(item);
    const res = await api.getPriceHistory(item.productId, 90).catch(() => null);
    setHistory(res?.history || []);
  }, []);

  const handleRemove = async (id) => {
    try {
      await api.removeFromWatchlist(id);
      showToast('Removed from watchlist');
      if (selected?.id === id) { setSelected(null); setHistory([]); }
      loadWatchlist();
    } catch (e) { showToast(`⚠️ ${e.message}`); }
  };

  const handleUpdateTarget = async (id) => {
    const val = Number(newTarget);
    if (!val || val <= 0) { showToast('Enter a valid target price'); return; }
    try {
      await api.updateTargetPrice(id, val);
      showToast('✅ Target price updated');
      setEditing(null);
      setNewTarget('');
      loadWatchlist();
    } catch (e) { showToast(`⚠️ ${e.message}`); }
  };

  if (loading) return <LoadingState message="Loading watchlist..." />;
  if (error) return <ErrorBanner message={error} />;
  if (items.length === 0) {
    return <EmptyState title="Your Watchlist is Empty"
      description="Add products to your watchlist using the Chrome extension or the Products page."
      icon="🔔" />;
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20, alignItems: 'start' }}>
      {/* Watchlist Table */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid #f1f5f9' }}>
          <div className="card-title">Watchlist ({items.length} Items)</div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Product</th>
              <th>Current</th>
              <th>Target</th>
              <th>Status</th>
              <th>Last Checked</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {items.map(item => {
              const currentPrice = item.currentPrice ?? item.product?.priceHistory?.[0]?.price;
              const targetMet = item.isTargetMet;
              const isEditing = editing === item.id;

              return (
                <tr
                  key={item.id}
                  style={{ cursor: 'pointer', background: selected?.id === item.id ? '#f8f9ff' : 'transparent' }}
                  onClick={() => loadHistory(item)}
                >
                  <td style={{ maxWidth: 260 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      {item.product?.imageUrl && (
                        <img
                          src={assetUrl(item.product.imageUrl)}
                          alt={item.product?.title}
                          style={{ width: 38, height: 38, objectFit: 'contain', borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', padding: 2, flexShrink: 0 }}
                        />
                      )}
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600, fontSize: 13, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {item.product?.title}
                        </div>
                        <div style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span>{item.product?.store}</span>
                          {item.product?.url && (
                            <a
                              href={item.product.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={e => e.stopPropagation()}
                              style={{ color: '#4f46e5', fontWeight: 700, textDecoration: 'none' }}
                            >
                              Visit →
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td style={{ fontWeight: 700 }}>{formatMoney(currentPrice)}</td>
                  <td>
                    {isEditing ? (
                      <div style={{ display: 'flex', gap: 4 }} onClick={e => e.stopPropagation()}>
                        <input
                          type="number"
                          value={newTarget}
                          onChange={e => setNewTarget(e.target.value)}
                          className="form-control"
                          style={{ width: 90, padding: '4px 8px' }}
                          placeholder="₹"
                          autoFocus
                        />
                        <button className="btn btn-primary btn-sm" onClick={() => handleUpdateTarget(item.id)}>✓</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => setEditing(null)}>✗</button>
                      </div>
                    ) : (
                      <div
                        style={{ cursor: 'text', color: '#64748b', fontSize: 13 }}
                        onClick={e => { e.stopPropagation(); setEditing(item.id); setNewTarget(item.targetPrice || ''); }}
                      >
                        {item.targetPrice ? formatMoney(item.targetPrice) : <span style={{ color: '#cbd5e1' }}>Set target</span>}
                        <span style={{ color: '#94a3b8', fontSize: 11, marginLeft: 4 }}>✏️</span>
                      </div>
                    )}
                  </td>
                  <td>
                    {targetMet ? (
                      <span className="badge badge-genuine">🎉 Target Met</span>
                    ) : (
                      <span className="badge badge-fair">Watching</span>
                    )}
                  </td>
                  <td style={{ fontSize: 11, color: '#94a3b8' }}>
                    {formatRelative(item.product?.priceHistory?.[0]?.checkedAt)}
                  </td>
                  <td onClick={e => e.stopPropagation()}>
                    <button
                      className="btn btn-icon"
                      title="Remove from Watchlist"
                      onClick={() => handleRemove(item.id)}
                      style={{ color: '#ef4444', borderColor: '#fecaca' }}
                    >🗑</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Price History Side Panel */}
      {selected && (
        <div className="card">
          <div className="card-header" style={{ marginBottom: 8 }}>
            <div>
              <div className="card-title">Price History</div>
              <div className="card-subtitle" style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {selected.product?.title}
              </div>
            </div>
          </div>
          <PriceHistoryChart history={history} targetPrice={selected.targetPrice} />
        </div>
      )}
    </div>
  );
}
