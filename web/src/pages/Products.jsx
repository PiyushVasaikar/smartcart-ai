import { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api.js';
import { formatMoney, formatRelative, authBadgeClass, verdictBadgeClass } from '../services/utils.js';
import { LoadingState, EmptyState, ErrorBanner, VerdictBlock, AuthMeter } from '../components/ui/Shared.jsx';
import PriceHistoryChart from '../components/charts/PriceHistoryChart.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [recommendation, setRecommendation] = useState(null);
  const [history, setHistory] = useState([]);
  const [detailLoading, setDetailLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    setLoading(true);
    api.getProducts({ limit: 50 })
      .then(d => { setProducts(d.products || []); setLoading(false); })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const loadProduct = useCallback(async (product) => {
    setSelected(product);
    setDetailLoading(true);
    setAnalysis(null);
    setRecommendation(null);
    setHistory([]);
    try {
      const [analysisRes, recRes, histRes] = await Promise.all([
        api.getAnalysis(product.id),
        api.getRecommendation(product.id),
        api.getPriceHistory(product.id, 90)
      ]);
      setAnalysis(analysisRes);
      setRecommendation(recRes);
      setHistory(histRes?.history || []);
    } catch (e) {
      showToast('Failed to load product analysis');
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const handleAddToWatchlist = async () => {
    if (!selected) return;
    try {
      await api.addToWatchlist({ productId: selected.id, targetPrice: null });
      showToast('✅ Added to watchlist!');
    } catch (e) {
      showToast(`⚠️ ${e.message}`);
    }
  };

  if (loading) return <LoadingState message="Loading products..." />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 20, alignItems: 'start' }}>
      {/* Product List */}
      <div>
        <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 14 }}>
          Products ({products.length})
        </div>
        {products.length === 0 ? (
          <EmptyState title="No products" description="Add products via the API or Chrome extension." icon="📦" />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {products.map(p => (
              <div
                key={p.id}
                onClick={() => loadProduct(p)}
                style={{
                  padding: '12px 14px',
                  background: selected?.id === p.id ? '#e0e7ff' : '#fff',
                  border: `1px solid ${selected?.id === p.id ? '#6366f1' : '#e2e8f0'}`,
                  borderRadius: 10,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                <div style={{ fontWeight: 600, fontSize: 13, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {p.title}
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 12 }}>
                  <span style={{ color: '#64748b' }}>{p.store}</span>
                  <strong style={{ color: p.currentPrice ? '#0f172a' : '#94a3b8' }}>
                    {p.currentPrice ? formatMoney(p.currentPrice) : 'No price'}
                  </strong>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Panel */}
      <div>
        {!selected ? (
          <div className="card" style={{ textAlign: 'center', padding: 48 }}>
            <div style={{ fontSize: 40 }}>📊</div>
            <h3 style={{ marginTop: 12, color: '#64748b', fontSize: 14 }}>
              Select a product to view its full analysis
            </h3>
          </div>
        ) : detailLoading ? (
          <LoadingState message="Loading analysis..." />
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Product Header Card */}
            <div className="card">
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                <div>
                  <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{selected.title}</h2>
                  <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>
                    {selected.store} · {selected.category}
                  </div>
                  <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>
                    {formatMoney(selected.currentPrice)}
                  </div>
                </div>
                <button className="btn btn-primary btn-sm" onClick={handleAddToWatchlist}>
                  🔔 Track
                </button>
              </div>
            </div>

            {/* Recommendation */}
            {recommendation && (
              <div className="card">
                <div className="card-header" style={{ marginBottom: 12 }}>
                  <div className="card-title">🤖 AI Recommendation</div>
                  <span style={{ fontSize: 12, color: '#64748b' }}>{recommendation.auth?.confidence}</span>
                </div>
                <VerdictBlock
                  verdict={recommendation.verdict}
                  reasons={recommendation.reasons}
                  score={recommendation.score}
                />
                {recommendation.auth && (
                  <AuthMeter score={recommendation.auth.score} label={recommendation.auth.label} />
                )}
                {recommendation.auth?.explanation && (
                  <p style={{ fontSize: 12, color: '#475569', marginTop: 8 }}>
                    {recommendation.auth.explanation}
                  </p>
                )}
              </div>
            )}

            {/* Stats Row */}
            {analysis?.stats?.hasHistory && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                {[
                  { label: 'Historical Low', value: formatMoney(analysis.stats.minPrice), color: '#10b981' },
                  { label: 'Historical Avg', value: formatMoney(analysis.stats.avgPrice), color: '#0f172a' },
                  { label: 'Historical High', value: formatMoney(analysis.stats.maxPrice), color: '#ef4444' },
                ].map(({ label, value, color }) => (
                  <div key={label} className="card" style={{ padding: '12px 14px', textAlign: 'center' }}>
                    <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>{label}</div>
                    <div style={{ fontSize: 16, fontWeight: 800, color }}>{value}</div>
                    <div style={{ fontSize: 10, color: '#94a3b8' }}>
                      {analysis.stats.timeSpanDays}D Window
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Price History Chart */}
            {history.length > 0 && (
              <div className="card">
                <div className="card-header" style={{ marginBottom: 8 }}>
                  <div className="card-title">📈 Price History ({analysis?.stats?.timeSpanDays || 90} Days)</div>
                </div>
                <PriceHistoryChart history={history} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
