import { useState, useEffect, useCallback } from 'react';
import { api, assetUrl } from '../services/api.js';
import { formatMoney } from '../services/utils.js';
import { LoadingState, ErrorBanner, AuthMeter } from '../components/ui/Shared.jsx';
import PriceHistoryChart from '../components/charts/PriceHistoryChart.jsx';

export default function Compare() {
  const [products, setProducts] = useState([]);
  const [idA, setIdA] = useState('');
  const [idB, setIdB] = useState('');
  const [result, setResult] = useState(null);
  const [historyA, setHistoryA] = useState([]);
  const [historyB, setHistoryB] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const runCompare = useCallback(async (a, b) => {
    if (!a || !b || a === b) {
      setError('Please select two different products to compare.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const [compRes, histA, histB] = await Promise.all([
        api.compareProducts(a, b),
        api.getPriceHistory(a, 90),
        api.getPriceHistory(b, 90)
      ]);
      setResult(compRes);
      setHistoryA(histA?.history || []);
      setHistoryB(histB?.history || []);
    } catch (e) {
      setError(e.message || 'Failed to compare products.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    api.getProducts({ limit: 50 })
      .then((d) => {
        const prods = d.products || [];
        setProducts(prods);
        if (prods.length >= 2) {
          setIdA(prods[0].id);
          setIdB(prods[1].id);
          runCompare(prods[0].id, prods[1].id);
        }
      })
      .catch((e) => setError(e.message || 'Failed to load products.'));
  }, [runCompare]);

  const handleCompare = () => runCompare(idA, idB);

  return (
    <div>
      {/* Selection Controls */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title" style={{ marginBottom: 14 }}>⚖️ Compare Two Products</div>
        <div className="form-row" style={{ flexWrap: 'wrap' }}>
          <div style={{ flex: '1 1 240px', minWidth: 0 }}>
            <label className="form-label">Product A</label>
            <select className="form-control" value={idA} onChange={e => setIdA(e.target.value)} style={{ width: '100%' }}>
              <option value="">Select product A</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div style={{ flex: '1 1 240px', minWidth: 0 }}>
            <label className="form-label">Product B</label>
            <select className="form-control" value={idB} onChange={e => setIdB(e.target.value)} style={{ width: '100%' }}>
              <option value="">Select product B</option>
              {products.map(p => <option key={p.id} value={p.id}>{p.title}</option>)}
            </select>
          </div>
          <div style={{ alignSelf: 'flex-end' }}>
            <button className="btn btn-primary" onClick={handleCompare} disabled={loading}>
              {loading ? 'Comparing...' : 'Compare →'}
            </button>
          </div>
        </div>
        {error && <ErrorBanner message={error} />}
        {result?.warning && (
          <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '10px 14px', fontSize: 12, color: '#92400e', marginTop: 8 }}>
            ⚠️ {result.warning}
          </div>
        )}
      </div>

      {loading && <LoadingState message="Analysing both products..." />}

      {result && !loading && (
        <div>
          {/* Better Value Indicator */}
          <div style={{
            textAlign: 'center', marginBottom: 20, padding: '14px 20px',
            background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12,
            fontSize: 14, fontWeight: 600, color: '#065f46'
          }}>
            ✅ Better Value: {result.betterValueId === result.productA.id ? result.productA.title.slice(0, 40) : result.productB.title.slice(0, 40)}...
            (Deal Score: {Math.max(result.productA.authenticity.score, result.productB.authenticity.score)}/100)
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 20 }}>
            {[
              { side: result.productA, history: historyA, label: 'A' },
              { side: result.productB, history: historyB, label: 'B' }
            ].map(({ side, history, label }) => (
              <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="card" style={{ border: result.betterValueId === side.id ? '2px solid #10b981' : '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ background: '#e0e7ff', color: '#4f46e5', fontWeight: 700, padding: '2px 8px', borderRadius: 6, fontSize: 12 }}>
                        Product {label}
                      </span>
                      {result.betterValueId === side.id && (
                        <span className="badge badge-genuine">Better Value</span>
                      )}
                    </div>
                    {side.url && (
                      <a
                        href={side.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{ fontSize: 11.5, fontWeight: 700, color: '#4f46e5', textDecoration: 'none' }}
                      >
                        Open on {side.store || 'Store'} →
                      </a>
                    )}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                    {side.imageUrl && (
                      <img
                        src={assetUrl(side.imageUrl)}
                        alt={side.title}
                        style={{ width: 64, height: 64, objectFit: 'contain', borderRadius: 8, background: '#f8fafc', border: '1px solid #e2e8f0', padding: 4, flexShrink: 0 }}
                      />
                    )}
                    <div>
                      <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 4 }}>{side.title}</h3>
                      <div style={{ fontSize: 22, fontWeight: 800, color: '#0f172a' }}>
                        {formatMoney(side.currentPrice)}
                      </div>
                    </div>
                  </div>

                  <AuthMeter score={side.authenticity.score} label={side.authenticity.label} />

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginTop: 12, fontSize: 12 }}>
                    {[
                      ['Low', side.stats.minPrice],
                      ['Avg', side.stats.avgPrice],
                      ['Diff from Avg', `${side.stats.percentDiffFromAvg}%`],
                      ['Observations', side.stats.observationCount],
                    ].map(([k, v]) => (
                      <div key={k} style={{ background: '#f8fafc', borderRadius: 6, padding: '6px 8px' }}>
                        <div style={{ color: '#94a3b8', marginBottom: 1 }}>{k}</div>
                        <strong>{typeof v === 'number' ? formatMoney(v) : v}</strong>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="card">
                  <div className="card-title" style={{ marginBottom: 8, fontSize: 12 }}>Price History</div>
                  <PriceHistoryChart history={history} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
