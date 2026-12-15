import { useState, useEffect, useCallback, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { api, apiUrl, assetUrl } from '../services/api.js';
import { formatMoney } from '../services/utils.js';
import { LoadingState, EmptyState, ErrorBanner, VerdictBlock, AuthMeter } from '../components/ui/Shared.jsx';
import PriceHistoryChart from '../components/charts/PriceHistoryChart.jsx';
import { useToast } from '../hooks/useToast.jsx';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = (searchParams.get('q') || '').trim();

  const [products, setProducts] = useState([]);
  const [liveDeals, setLiveDeals] = useState([]);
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
    Promise.all([
      api.getProducts({ limit: 50 }),
      fetch(apiUrl('/deals/live')).then(r => r.json()).catch(() => null),
    ])
      .then(([d, dealsRes]) => {
        setProducts(d.products || []);
        if (dealsRes?.success && dealsRes.data?.sections) {
          setLiveDeals(dealsRes.data.sections.flatMap(s => s.products));
        }
        setLoading(false);
      })
      .catch(e => { setError(e.message); setLoading(false); });
  }, []);

  const filteredProducts = useMemo(() => {
    if (!query) return products;
    const q = query.toLowerCase();
    return products.filter(p =>
      (p.title || '').toLowerCase().includes(q) ||
      (p.store || '').toLowerCase().includes(q) ||
      (p.category || '').toLowerCase().includes(q)
    );
  }, [products, query]);

  const matchingLiveDeals = useMemo(() => {
    if (!query) return [];
    const q = query.toLowerCase();
    return liveDeals.filter(d =>
      (d.name || '').toLowerCase().includes(q) ||
      (d.store || '').toLowerCase().includes(q) ||
      (d.category || '').toLowerCase().includes(q)
    );
  }, [liveDeals, query]);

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
    } catch {
      showToast('Failed to load product analysis');
    } finally {
      setDetailLoading(false);
    }
  }, [showToast]);

  // Auto-select first product (or first match when searching)
  useEffect(() => {
    if (filteredProducts.length > 0 && (!selected || !filteredProducts.some(p => p.id === selected.id))) {
      loadProduct(filteredProducts[0]);
    }
  }, [filteredProducts, selected, loadProduct]);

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
    <div>
      {query && (
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          background: '#eef2ff', border: '1px solid #c7d2fe', borderRadius: 10,
          padding: '10px 14px', marginBottom: 16, fontSize: 13, color: '#3730a3',
        }}>
          <span>
            Search results for <strong>"{query}"</strong> — {filteredProducts.length} tracked, {matchingLiveDeals.length} live deal{matchingLiveDeals.length === 1 ? '' : 's'}
          </span>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSearchParams({})}
          >
            Clear Search
          </button>
        </div>
      )}

      {matchingLiveDeals.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div className="card-title">🔥 Matching Live Deals ({matchingLiveDeals.length})</div>
            <Link to="/deals" style={{ fontSize: 12, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}>
              All Live Deals →
            </Link>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12 }}>
            {matchingLiveDeals.map(deal => (
              <a
                key={deal.id}
                href={deal.storeUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: 'flex', alignItems: 'center', gap: 10, padding: 10,
                  borderRadius: 10, border: '1px solid #e2e8f0', textDecoration: 'none', color: '#0f172a',
                  background: '#fafbff',
                }}
              >
                <img
                  src={assetUrl(deal.img)}
                  alt={deal.name}
                  style={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 6, background: '#fff', flexShrink: 0 }}
                />
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 12, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {deal.name}
                  </div>
                  <div style={{ fontSize: 13, fontWeight: 800, color: '#4f46e5' }}>
                    {formatMoney(deal.currentPrice)} <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500 }}>· {deal.store}</span>
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(260px, 320px) 1fr', gap: 20, alignItems: 'start' }}>
        {/* Product List */}
        <div>
          <div style={{ marginBottom: 12, fontWeight: 700, fontSize: 14 }}>
            Tracked Products ({filteredProducts.length})
          </div>
          {filteredProducts.length === 0 ? (
            <EmptyState
              title={query ? 'No tracked products match' : 'No products'}
              description={query ? 'Try another search term or view matching Live Deals above.' : 'Add products via the API or Chrome extension.'}
              icon="📦"
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {filteredProducts.map(p => (
                <div
                  key={p.id}
                  onClick={() => loadProduct(p)}
                  style={{
                    padding: '10px 12px',
                    background: selected?.id === p.id ? '#e0e7ff' : '#fff',
                    border: `1px solid ${selected?.id === p.id ? '#6366f1' : '#e2e8f0'}`,
                    borderRadius: 10,
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', gap: 10
                  }}
                >
                  {p.imageUrl && (
                    <img
                      src={assetUrl(p.imageUrl)}
                      alt={p.title}
                      style={{ width: 42, height: 42, objectFit: 'contain', borderRadius: 6, background: '#fff', border: '1px solid #e2e8f0', padding: 2, flexShrink: 0 }}
                    />
                  )}
                  <div style={{ flex: 1, minWidth: 0 }}>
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
                <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 14, flex: 1, minWidth: 220 }}>
                    {selected.imageUrl && (
                      <img
                        src={assetUrl(selected.imageUrl)}
                        alt={selected.title}
                        style={{ width: 72, height: 72, objectFit: 'contain', borderRadius: 10, background: '#f8fafc', border: '1px solid #e2e8f0', padding: 4, flexShrink: 0 }}
                      />
                    )}
                    <div>
                      <h2 style={{ fontSize: 16, fontWeight: 700, marginBottom: 6 }}>{selected.title}</h2>
                      <div style={{ fontSize: 13, color: '#64748b', marginBottom: 8 }}>
                        {selected.store} · {selected.category}
                      </div>
                      <div style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>
                        {formatMoney(selected.currentPrice)}
                      </div>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                    {selected.url && (
                      <a
                        href={selected.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-secondary btn-sm"
                      >
                        Open on {selected.store} →
                      </a>
                    )}
                    <button className="btn btn-primary btn-sm" onClick={handleAddToWatchlist}>
                      🔔 Track
                    </button>
                  </div>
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
    </div>
  );
}
