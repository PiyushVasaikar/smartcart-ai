/**
 * SmartCart AI — Real-Time Deals Page
 * Streams live price updates via SSE from /api/deals/stream.
 * Prices update every 60 s with animated ↑↓ flash indicators.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiUrl, assetUrl } from '../services/api.js';

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n) {
  return '₹' + Math.round(n).toLocaleString('en-IN');
}
function pct(p, m) {
  return Math.round(((m - p) / m) * 100);
}

const STORE_COLOR = {
  Amazon:             '#FF9900',
  Flipkart:           '#2874f0',
  Croma:              '#009640',
  'Reliance Digital': '#E41E26',
  'Tata CLiQ':        '#0f172a',
  Myntra:             '#FF3F6C',
  AJIO:               '#2c4152',
};

const STORE_FILTERS = ['All Stores', 'Amazon', 'Flipkart', 'Croma', 'Reliance Digital', 'Tata CLiQ', 'Myntra', 'AJIO'];

const CATEGORIES = [
  'All', 'Smartphones', 'Headphones', 'Laptops', 'Tablets',
  'Watches', 'Smart TVs', 'AC', 'Gaming', 'Cameras', 'Fashion', 'Kitchen',
];
const CAT_FILTER_MAP = {
  'Smartphones': 'smartphones',
  'Headphones':  'headphones',
  'Laptops':     'laptops',
  'Tablets':     'tablets',
  'Watches':     'smartwatches',
  'Smart TVs':   'smart-tvs',
  'AC':          'ac',
  'Gaming':      'gaming',
  'Cameras':     'cameras',
  'Fashion':     'fashion',
  'Kitchen':     'kitchen',
};

const CAT_EMOJIS = {
  smartphones:  '📱',
  headphones:   '🎧',
  laptops:      '💻',
  tablets:      '📱',
  smartwatches: '⌚',
  'smart-tvs':  '📺',
  ac:           '❄️',
  gaming:       '🎮',
  cameras:      '📷',
  fashion:      '👟',
  kitchen:      '🍳',
};

// ── Price-change flash animation (CSS injected once) ─────────────────────────
const FLASH_CSS = `
@keyframes flash-up   { 0%,100%{background:transparent} 30%{background:#bbf7d0} }
@keyframes flash-down { 0%,100%{background:transparent} 30%{background:#fecaca} }
.sc-flash-up   { animation: flash-up   1.2s ease; }
.sc-flash-down { animation: flash-down 1.2s ease; }
`;

// ── Live Ticker strip at top ──────────────────────────────────────────────────
function LiveTicker({ products }) {
  const changed = products
    .filter(p => p.change !== 0)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 10);

  if (!changed.length) return null;

  const item = (p, i) => (
    <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 16px', borderRight: '1px solid #e8e4f8', whiteSpace: 'nowrap' }}>
      <span style={{ color: p.direction === 'up' ? '#dc2626' : '#16a34a', fontWeight: 700, fontSize: 11 }}>
        {p.direction === 'up' ? '▲' : '▼'} {Math.abs(p.changePercent).toFixed(1)}%
      </span>
      <span style={{ fontSize: 11, color: '#374151' }}>{p.name.split(' ').slice(0, 3).join(' ')}</span>
      <span style={{ fontSize: 11, fontWeight: 700, color: '#0f172a' }}>{fmt(p.currentPrice)}</span>
    </span>
  );

  return (
    <div style={{
      background: '#1e1b4b', overflow: 'hidden',
      borderBottom: '1px solid #312e81',
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{
        background: '#4f46e5', color: '#fff',
        padding: '6px 14px', fontSize: 10, fontWeight: 800,
        whiteSpace: 'nowrap', flexShrink: 0,
        display: 'flex', alignItems: 'center', gap: 5,
      }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#ef4444', display: 'inline-block', boxShadow: '0 0 6px #ef4444' }} />
        LIVE PRICES
      </div>
      <div style={{ overflow: 'hidden', flex: 1 }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center',
          animation: 'sc-ticker 30s linear infinite',
          color: '#e2e8f0',
        }}>
          {[...changed, ...changed].map(item)}
        </div>
      </div>
      <style>{`
        @keyframes sc-ticker {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  );
}

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product, flashKey, onSelect }) {
  const [imgErr, setImgErr] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [flashClass, setFlashClass] = useState('');
  const prevFlash = useRef(null);

  // Reset imgErr if product.img changes
  useEffect(() => {
    setImgErr(false);
  }, [product.img]);

  // Trigger flash animation when price changes
  useEffect(() => {
    if (flashKey === prevFlash.current) return;
    prevFlash.current = flashKey;
    if (product.direction === 'up') {
      setFlashClass('sc-flash-up');
    } else if (product.direction === 'down') {
      setFlashClass('sc-flash-down');
    }
    const t = setTimeout(() => setFlashClass(''), 1300);
    return () => clearTimeout(t);
  }, [flashKey, product.direction]);

  const disc = pct(product.currentPrice, product.mrp);
  const isDark = product.category === 'gaming';

  return (
    <div
      className={flashClass}
      onClick={() => onSelect && onSelect(product)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: isDark ? '#1e293b' : '#fff',
        borderRadius: 12, width: 155, flexShrink: 0,
        border: isDark ? '1px solid #334155' : '1px solid #e8e4f8',
        cursor: 'pointer', transition: 'all 0.2s ease',
        boxShadow: hovered ? '0 8px 28px rgba(0,0,0,0.14)' : '0 1px 4px rgba(0,0,0,0.06)',
        transform: hovered ? 'translateY(-5px)' : 'none',
        overflow: 'hidden', position: 'relative',
      }}
    >
      {/* Discount badge */}
      <div style={{
        position: 'absolute', top: 7, right: 7, zIndex: 2,
        background: '#ef4444', color: '#fff',
        fontSize: 10, fontWeight: 800, padding: '2px 5px', borderRadius: 4,
      }}>
        {disc}% OFF
      </div>

      {/* HOT badge */}
      {product.hot && (
        <div style={{
          position: 'absolute', top: 7, left: 7, zIndex: 2,
          background: '#f59e0b', color: '#fff',
          fontSize: 9, fontWeight: 800, padding: '2px 5px', borderRadius: 4,
        }}>🔥 HOT</div>
      )}

      {/* Price direction flash arrow */}
      {product.direction !== 'stable' && (
        <div style={{
          position: 'absolute', top: 30, left: 7, zIndex: 2,
          fontSize: 11, fontWeight: 800,
          color: product.direction === 'up' ? '#ef4444' : '#16a34a',
        }}>
          {product.direction === 'up' ? '▲' : '▼'} {Math.abs(product.changePercent).toFixed(1)}%
        </div>
      )}

      {/* Image */}
      <div style={{
        height: 140, background: isDark ? '#0f172a' : '#f8fafc',
        display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
        position: 'relative', padding: 8, boxSizing: 'border-box',
      }}>
        {!imgErr ? (
          <img
            src={assetUrl(product.img)}
            alt={product.name}
            loading="eager"
            onError={() => setImgErr(true)}
            style={{
              maxWidth: '100%', maxHeight: '100%',
              width: 'auto', height: 'auto',
              objectFit: 'contain',
              transform: hovered ? 'scale(1.08)' : 'scale(1)',
              transition: 'transform 0.35s ease',
              display: 'block',
            }}
          />
        ) : (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '100%', width: '100%',
            background: isDark
              ? 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)'
              : 'linear-gradient(135deg, #f8fafc 0%, #ede9fe 100%)',
            padding: 10, boxSizing: 'border-box', textAlign: 'center',
          }}>
            <span style={{ fontSize: 38, marginBottom: 6, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.1))' }}>
              {CAT_EMOJIS[product.category] || '✨'}
            </span>
            <span style={{
              fontSize: 10, fontWeight: 800,
              color: isDark ? '#38bdf8' : '#4f46e5',
              background: isDark ? 'rgba(56,189,248,0.1)' : 'rgba(79,70,229,0.08)',
              padding: '2px 8px', borderRadius: 6,
              maxWidth: '90%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            }}>
              {product.name.split(' ').slice(0, 2).join(' ')}
            </span>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '9px 10px 11px' }}>
        <div style={{
          fontSize: 11.5, color: isDark ? '#cbd5e1' : '#1e293b',
          fontWeight: 500, lineHeight: 1.35,
          display: '-webkit-box', WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical', overflow: 'hidden',
          marginBottom: 6, minHeight: 32,
        }}>
          {product.name}
        </div>

        <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, flexWrap: 'wrap', marginBottom: 4 }}>
          <span style={{ fontSize: 14, fontWeight: 800, color: isDark ? '#f1f5f9' : '#0f172a' }}>
            {fmt(product.currentPrice)}
          </span>
          <span style={{ fontSize: 10, color: isDark ? '#475569' : '#94a3b8', textDecoration: 'line-through' }}>
            {fmt(product.mrp)}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{
            background: STORE_COLOR[product.store] || '#4f46e5',
            color: '#fff', fontSize: 9, fontWeight: 700,
            padding: '2px 6px', borderRadius: 3,
          }}>
            {product.store}
          </span>
          <a
            href={product.storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={e => e.stopPropagation()}
            style={{
              fontSize: 9.5, fontWeight: 700, color: '#4f46e5',
              textDecoration: 'none', background: '#eef2ff',
              padding: '2px 7px', borderRadius: 4,
            }}
          >
            Buy →
          </a>
        </div>
      </div>
    </div>
  );
}

// ── Section ───────────────────────────────────────────────────────────────────
function Section({ section, flashKeys, onSelectProduct, onViewCategory, isSingleCategory }) {
  const isDark = section.bg === '#020617';
  return (
    <div style={{
      background: section.bg, borderRadius: 14,
      padding: '14px 18px 18px',
      border: isDark ? '1px solid #1e293b' : '1px solid rgba(0,0,0,0.04)',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14 }}>
        <div style={{
          background: section.badge, color: isDark ? '#020617' : '#fff',
          padding: '4px 12px', borderRadius: 6,
          fontSize: 11, fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0,
        }}>
          UP TO {section.maxOff}% OFF
        </div>
        <span style={{ fontSize: 15, fontWeight: 800, color: isDark ? '#e2e8f0' : '#1e293b' }}>
          {section.label}
        </span>
        <div style={{ flex: 1, height: 1, background: isDark ? '#1e293b' : '#e8e4f8' }} />
        <button
          type="button"
          onClick={() => onViewCategory(section.id)}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            fontSize: 12, color: section.badge, fontWeight: 700, flexShrink: 0,
          }}
        >
          {isSingleCategory ? '← All Categories' : 'View All →'}
        </button>
      </div>

      {/* Products horizontal scroll or grid when expanded */}
      <div style={isSingleCategory
        ? { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12 }
        : { display: 'flex', gap: 12, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'thin' }}
      >
        {section.products.map(p => (
          <ProductCard
            key={p.id}
            product={p}
            flashKey={flashKeys[p.id] || 0}
            onSelect={onSelectProduct}
          />
        ))}
      </div>
    </div>
  );
}

// ── Main Component ────────────────────────────────────────────────────────────
export default function Deals() {
  const [sections,    setSections]    = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [flashKeys,   setFlashKeys]   = useState({});
  const [status,      setStatus]      = useState('connecting'); // connecting | live | error
  const [lastUpdate,  setLastUpdate]  = useState(null);
  const [activeCategory, setActiveCategory] = useState('All');
  const [activeStore, setActiveStore] = useState('All Stores');
  const [updateCount, setUpdateCount] = useState(0);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const esRef = useRef(null);
  const navigate = useNavigate();

  // Merge new product data and compute flash keys for changed items
  const applyUpdate = useCallback((products) => {
    setAllProducts(prev => {
      const newFlash = {};
      products.forEach(p => {
        const old = prev.find(o => o.id === p.id);
        if (old && old.currentPrice !== p.currentPrice) {
          newFlash[p.id] = (flashKeys[p.id] || 0) + 1;
        }
      });
      if (Object.keys(newFlash).length > 0) {
        setFlashKeys(f => ({ ...f, ...newFlash }));
        setUpdateCount(c => c + Object.keys(newFlash).length);
      }
      return products;
    });
  }, [flashKeys]);

  // Build visible sections based on category filter
  useEffect(() => {
    if (!allProducts.length) return;
    const SECTION_META = {
      smartphones:  { label:'Smartphones',           bg:'#eef2ff', badge:'#4f46e5' },
      headphones:   { label:'Headphones & Audio',    bg:'#e0f2fe', badge:'#0369a1' },
      laptops:      { label:'Laptops & Computers',   bg:'#f3e8ff', badge:'#7e22ce' },
      tablets:      { label:'Tablets & Smart Home',  bg:'#f0fdfa', badge:'#0f766e' },
      smartwatches: { label:'Smart Watches',         bg:'#fdf4ff', badge:'#a21caf' },
      'smart-tvs':  { label:'Smart TVs',             bg:'#ecfdf5', badge:'#065f46' },
      ac:           { label:'Air Conditioners',      bg:'#eff6ff', badge:'#1d4ed8' },
      gaming:       { label:'Gaming',                bg:'#020617', badge:'#22d3ee' },
      cameras:      { label:'Cameras',               bg:'#fff7ed', badge:'#c2410c' },
      fashion:      { label:'Fashion & Sneakers',    bg:'#fff1f2', badge:'#e11d48' },
      kitchen:      { label:'Kitchen Appliances',    bg:'#fdf2f8', badge:'#be185d' },
    };
    const filterCat = activeCategory === 'All' ? null : CAT_FILTER_MAP[activeCategory];
    const built = Object.entries(SECTION_META).map(([catId, meta]) => {
      if (filterCat && catId !== filterCat) return null;
      const catProducts = allProducts.filter(p =>
        p.category === catId && (activeStore === 'All Stores' || p.store === activeStore)
      );
      if (!catProducts.length) return null;
      return {
        id:       catId,
        label:    meta.label,
        bg:       meta.bg,
        badge:    meta.badge,
        maxOff:   Math.max(...catProducts.map(p => p.discount)),
        products: catProducts,
      };
    }).filter(Boolean);
    setSections(built);
  }, [allProducts, activeCategory, activeStore]);

  // SSE connection
  useEffect(() => {
    let es;
    function connect() {
      setStatus('connecting');
      es = new EventSource(apiUrl('/deals/stream'));
      esRef.current = es;

      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'snapshot' || msg.type === 'update') {
            applyUpdate(msg.products);
            setLastUpdate(new Date());
            setStatus('live');
          }
        } catch {/* ignore parse errors */}
      };

      es.onerror = () => {
        setStatus('error');
        es.close();
        // Retry after 5 s
        setTimeout(connect, 5000);
      };
    }

    connect();

    // Immediate initial fetch so deals render instantly without waiting
    fetch(apiUrl('/deals/live'))
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.sections) {
          const products = d.data.sections.flatMap(s => s.products);
          applyUpdate(products);
          setLastUpdate(new Date());
          setStatus('live');
        }
      })
      .catch(() => {});

    // Also poll /api/deals/live as fallback every 60 s
    const poll = setInterval(() => {
      fetch(apiUrl('/deals/live'))
        .then(r => r.json())
        .then(d => {
          if (d.success && d.data?.sections) {
            const products = d.data.sections.flatMap(s => s.products);
            applyUpdate(products);
            setLastUpdate(new Date());
            setStatus('live');
          }
        })
        .catch(() => {});
    }, 60_000);

    return () => {
      es?.close();
      clearInterval(poll);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Initial fetch (immediate)
  useEffect(() => {
    fetch(apiUrl('/deals/live'))
      .then(r => r.json())
      .then(d => {
        if (d.success && d.data?.sections) {
          const products = d.data.sections.flatMap(s => s.products);
          setAllProducts(products);
          setLastUpdate(new Date());
          setStatus('live');
        }
      })
      .catch(() => setStatus('error'));
  }, []);

  const statusColor = { connecting: '#f59e0b', live: '#22c55e', error: '#ef4444' }[status];
  const statusLabel = { connecting: 'Connecting…', live: '🟢 LIVE', error: '⚠️ Reconnecting…' }[status];

  return (
    <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 0 48px' }}>
      <style>{FLASH_CSS}</style>

      {/* Live ticker */}
      <LiveTicker products={allProducts} />

      <div style={{ padding: '14px 20px 0' }}>

        {/* Status bar */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: status === 'live' ? '#dcfce7' : '#fef3c7',
              color: statusColor,
              padding: '5px 14px', borderRadius: 20, fontSize: 12, fontWeight: 700,
            }}>
              <span style={{
                width: 7, height: 7, borderRadius: '50%',
                background: statusColor, display: 'inline-block',
                boxShadow: status === 'live' ? `0 0 6px ${statusColor}` : 'none',
              }} />
              {statusLabel}
            </div>
            {lastUpdate && (
              <span style={{ fontSize: 11.5, color: '#64748b' }}>
                Updated {lastUpdate.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            {updateCount > 0 && (
              <span style={{
                background: '#fef3c7', color: '#92400e',
                fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 10,
              }}>
                {updateCount} price change{updateCount > 1 ? 's' : ''} since open
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            {allProducts.length} products across {sections.length} categories
          </div>
        </div>

        {/* Category filter pills */}
        <div style={{
          display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 10,
          paddingBottom: 4, scrollbarWidth: 'none',
        }}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              style={{
                padding: '7px 18px', borderRadius: 20, border: 'none',
                cursor: 'pointer', fontWeight: 600, fontSize: 13,
                whiteSpace: 'nowrap', flexShrink: 0, transition: 'all 0.15s',
                background: activeCategory === cat
                  ? 'linear-gradient(135deg, #4f46e5, #7928ca)'
                  : '#fff',
                color: activeCategory === cat ? '#fff' : '#374151',
                boxShadow: activeCategory === cat
                  ? '0 4px 12px rgba(79,70,229,0.35)'
                  : '0 1px 3px rgba(0,0,0,0.08)',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Store filter pills */}
        <div style={{
          display: 'flex', gap: 8, overflowX: 'auto', marginBottom: 18,
          paddingBottom: 4, scrollbarWidth: 'none', alignItems: 'center',
        }}>
          <span style={{ fontSize: 11.5, fontWeight: 700, color: '#64748b', flexShrink: 0 }}>Store:</span>
          {STORE_FILTERS.map(store => (
            <button
              key={store}
              onClick={() => setActiveStore(store)}
              style={{
                padding: '5px 13px', borderRadius: 16, border: activeStore === store ? 'none' : '1px solid #e2e8f0',
                cursor: 'pointer', fontWeight: 700, fontSize: 11.5,
                whiteSpace: 'nowrap', flexShrink: 0, transition: 'all 0.15s',
                background: activeStore === store ? (STORE_COLOR[store] || '#0f172a') : '#fff',
                color: activeStore === store ? '#fff' : '#475569',
              }}
            >
              {store}
            </button>
          ))}
        </div>

        {/* Loading skeleton */}
        {status === 'connecting' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {[1,2,3].map(i => (
              <div key={i} style={{
                background: '#f1f5f9', borderRadius: 14, height: 220,
                animation: 'sc-pulse-sk 1.4s ease infinite',
              }} />
            ))}
            <style>{`@keyframes sc-pulse-sk{0%,100%{opacity:.6}50%{opacity:1}}`}</style>
          </div>
        )}

        {/* Error banner */}
        {status === 'error' && !allProducts.length && (
          <div style={{
            background: '#fef2f2', border: '1px solid #fecaca',
            borderRadius: 12, padding: '20px 24px', textAlign: 'center', color: '#b91c1c',
          }}>
            <div style={{ fontSize: 28, marginBottom: 8 }}>⚠️</div>
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Backend not running</div>
            <div style={{ fontSize: 12 }}>
              Start the backend: <code style={{ background: '#fee2e2', padding: '2px 6px', borderRadius: 4 }}>
                cd D:\smartcart-ai\backend && node src/server.js
              </code>
            </div>
          </div>
        )}

        {/* Deal sections */}
        {sections.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {sections.map(s => (
              <Section
                key={s.id}
                section={s}
                flashKeys={flashKeys}
                isSingleCategory={activeCategory !== 'All'}
                onSelectProduct={setSelectedProduct}
                onViewCategory={(catId) => {
                  const found = Object.entries(CAT_FILTER_MAP).find(([, v]) => v === catId)?.[0] || 'All';
                  setActiveCategory(prev => prev === found ? 'All' : found);
                }}
              />
            ))}
          </div>
        )}

        {/* Quick-View Product Modal */}
        {selectedProduct && (
          <div
            onClick={() => setSelectedProduct(null)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 3000, padding: 16,
            }}
          >
            <div
              onClick={(e) => e.stopPropagation()}
              style={{
                background: '#fff', borderRadius: 16, maxWidth: 440, width: '100%',
                padding: 22, boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12, marginBottom: 12 }}>
                <span style={{
                  background: STORE_COLOR[selectedProduct.store] || '#4f46e5',
                  color: '#fff', fontSize: 11, fontWeight: 700, padding: '3px 9px', borderRadius: 6,
                }}>
                  {selectedProduct.store}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  style={{ background: 'none', border: 'none', fontSize: 20, cursor: 'pointer', color: '#64748b' }}
                >
                  ×
                </button>
              </div>
              <div style={{ height: 180, background: '#f8fafc', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 12, marginBottom: 14 }}>
                <img
                  src={assetUrl(selectedProduct.img)}
                  alt={selectedProduct.name}
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
                />
              </div>
              <h3 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
                {selectedProduct.name}
              </h3>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
                <span style={{ fontSize: 24, fontWeight: 800, color: '#0f172a' }}>
                  {fmt(selectedProduct.currentPrice)}
                </span>
                <span style={{ fontSize: 14, color: '#94a3b8', textDecoration: 'line-through' }}>
                  {fmt(selectedProduct.mrp)}
                </span>
                <span style={{ background: '#dcfce7', color: '#15803d', fontSize: 12, fontWeight: 800, padding: '2px 8px', borderRadius: 6 }}>
                  {pct(selectedProduct.currentPrice, selectedProduct.mrp)}% OFF
                </span>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <a
                  href={selectedProduct.storeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-primary"
                  style={{ flex: 1, justifyContent: 'center' }}
                >
                  Open on {selectedProduct.store} →
                </a>
                <button
                  type="button"
                  onClick={() => {
                    const q = selectedProduct.name.split(' ').slice(0, 3).join(' ');
                    setSelectedProduct(null);
                    navigate(`/products?q=${encodeURIComponent(q)}`);
                  }}
                  className="btn btn-secondary"
                >
                  Track &amp; Analyze
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        {sections.length > 0 && (
          <div style={{ textAlign: 'center', marginTop: 28, fontSize: 11.5, color: '#94a3b8' }}>
            💡 Prices update every 60 seconds. "Buy →" opens the actual store page. Always verify before purchase.
          </div>
        )}
      </div>
    </div>
  );
}
