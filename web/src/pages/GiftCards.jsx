/**
 * SmartCart AI — Gift Cards Listing Page
 * Real brand logos with fallback chain, live discount ticker, real-time price fluctuations.
 */

import { useState, useMemo, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { GIFT_CARD_BRANDS, CATEGORIES, SECTION_LABELS } from '../services/giftCardData.js';
import { BRAND_SVG_LOGOS } from '../services/brandLogos.jsx';
import { BRAND_LOGO_CONFIG } from '../services/brandLogoUrls.js';
import { apiUrl, assetUrl } from '../services/api.js';

// ── Smart brand logo: SVG-first for bad Clearbit brands, img for the rest ────
function BrandLogoImage({ brand }) {
  const config  = BRAND_LOGO_CONFIG[brand.id] || { urls: [] };
  const SvgLogo = BRAND_SVG_LOGOS[brand.id];

  // If config says svg-first, skip image loading entirely
  if (config.mode === 'svg') {
    return SvgLogo
      ? <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 10px' }}><SvgLogo /></div>
      : <div style={{ fontSize: brand.name.length > 8 ? 13 : 20, fontWeight: 900, color: brand.bg, fontFamily: 'Arial Black,sans-serif', textAlign: 'center', padding: '0 8px' }}>{brand.name}</div>;
  }

  const urls = config.urls || [];
  return <ImgWithFallback brand={brand} urls={urls} SvgLogo={SvgLogo} />;
}

function ImgWithFallback({ brand, urls, SvgLogo }) {
  const [idx,    setIdx]    = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(urls.length === 0);

  const handleError = () => {
    if (idx + 1 < urls.length) { setIdx(i => i + 1); setLoaded(false); }
    else setFailed(true);
  };

  if (failed) {
    return SvgLogo
      ? <div style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 8px' }}><SvgLogo /></div>
      : <div style={{ fontSize: brand.name.length > 8 ? 13 : 20, fontWeight: 900, color: brand.bg, fontFamily: 'Arial Black,sans-serif', textAlign: 'center', padding: '0 8px' }}>{brand.name}</div>;
  }

  return (
    <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
      {/* shimmer placeholder */}
      {!loaded && (
        <div style={{
          position: 'absolute', width: 80, height: 60, borderRadius: 8,
          background: 'linear-gradient(90deg,#f0f0f0 25%,#e8e8e8 50%,#f0f0f0 75%)',
          backgroundSize: '200% 100%', animation: 'shimmer 1.2s infinite',
        }} />
      )}
      <img
        key={`${brand.id}-${idx}`}
        src={assetUrl(urls[idx])}
        alt={brand.name}
        onLoad={() => setLoaded(true)}
        onError={handleError}
        style={{
          maxWidth: '92%',
          maxHeight: 96,
          width: 'auto',
          height: 'auto',
          objectFit: 'contain',
          borderRadius: 8,
          opacity: loaded ? 1 : 0,
          transition: 'opacity 0.35s ease',
          display: 'block',
        }}
      />
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
    </div>
  );
}

// ── Live discount fluctuation ─────────────────────────────────────────────────
function useLiveDiscounts(brands) {
  const [discounts, setDiscounts] = useState(() => {
    const m = {}; brands.forEach(b => { m[b.id] = b.discountValue; }); return m;
  });
  const [changed, setChanged] = useState({});
  useEffect(() => {
    const tick = () => {
      const ch = {};
      setDiscounts(prev => {
        const next = { ...prev };
        brands.forEach(b => {
          if (Math.random() < 0.18) {
            const d = (Math.random() - 0.48) * 0.18;
            const nv = Math.max(0.1, +(prev[b.id] + d).toFixed(2));
            if (nv !== prev[b.id]) { next[b.id] = nv; ch[b.id] = d > 0 ? 'up' : 'down'; }
          }
        });
        return next;
      });
      setChanged(ch);
      setTimeout(() => setChanged({}), 1500);
    };
    const t1 = setTimeout(tick, 4000);
    const iv = setInterval(tick, 14000);
    return () => { clearTimeout(t1); clearInterval(iv); };
  }, [brands]);
  return { discounts, changed };
}

// ── Live Ticker ───────────────────────────────────────────────────────────────
function LiveTicker({ brands, discounts, changed }) {
  const movers = brands.filter(b => changed[b.id]);
  const list   = movers.length >= 3 ? movers : brands.slice(0, 10);
  return (
    <div style={{ background: '#1e1b4b', borderBottom: '2px solid #312e81', display: 'flex', alignItems: 'center', overflow: 'hidden', height: 34 }}>
      <div style={{ background: 'linear-gradient(90deg,#4f46e5,#7c3aed)', color: '#fff', padding: '0 14px', fontSize: 10, fontWeight: 800, whiteSpace: 'nowrap', flexShrink: 0, height: '100%', display: 'flex', alignItems: 'center', gap: 6 }}>
        <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#22c55e', display: 'inline-block', animation: 'blink 1.2s ease infinite' }} />
        LIVE RATES
      </div>
      <div style={{ overflow: 'hidden', flex: 1 }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', animation: 'scroll 36s linear infinite', whiteSpace: 'nowrap' }}>
          {[...list, ...list].map((b, i) => {
            const disc = discounts[b.id] ?? b.discountValue;
            const dir  = changed[b.id];
            return (
              <span key={i} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '0 18px', borderRight: '1px solid #312e81' }}>
                {dir && <span style={{ color: dir === 'up' ? '#4ade80' : '#f87171', fontSize: 9, fontWeight: 800 }}>{dir === 'up' ? '▲' : '▼'}</span>}
                <span style={{ fontSize: 11, color: '#94a3b8' }}>{b.name}</span>
                <span style={{ fontSize: 11, fontWeight: 800, color: dir === 'up' ? '#4ade80' : dir === 'down' ? '#fca5a5' : '#e2e8f0' }}>
                  {disc.toFixed(2)}% {b.discountType === 'cashback' ? 'CB' : 'OFF'}
                </span>
              </span>
            );
          })}
        </div>
      </div>
      <style>{`
        @keyframes scroll { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }
        @keyframes blink  { 0%,100%{opacity:1} 50%{opacity:.25} }
      `}</style>
    </div>
  );
}

// ── Brand Card ────────────────────────────────────────────────────────────────
function BrandCard({ brand, liveDiscount, flashDir }) {
  const [hovered, setHovered] = useState(false);
  const [flash,   setFlash]   = useState(null);
  const prevDir = useRef(null);

  useEffect(() => {
    if (flashDir && flashDir !== prevDir.current) {
      prevDir.current = flashDir;
      setFlash(flashDir);
      const t = setTimeout(() => { setFlash(null); prevDir.current = null; }, 1500);
      return () => clearTimeout(t);
    }
  }, [flashDir]);

  const isOff     = brand.discountType === 'off';
  const chipColor = isOff ? '#1d4ed8' : '#0f766e';
  const chipBg    = isOff ? '#dbeafe' : '#ccfbf1';

  return (
    <Link to={`/gift-cards/${brand.id}`} style={{ textDecoration: 'none', display: 'block' }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={{
        borderRadius: 14,
        border: `2px solid ${hovered ? brand.bg + '66' : '#e8ecf0'}`,
        background: '#fff',
        overflow: 'hidden',
        transition: 'all 0.2s ease',
        boxShadow: hovered ? `0 10px 32px ${brand.bg}30` : '0 1px 6px rgba(0,0,0,0.07)',
        transform: hovered ? 'translateY(-6px)' : 'none',
        cursor: 'pointer',
      }}>

        {/* ── Logo area: white bg, real brand image ── */}
        <div style={{
          background: flash === 'down' ? '#fff8f8' : flash === 'up' ? '#f8fff8' : '#fff',
          height: 130,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          transition: 'background 0.5s',
          borderBottom: `3px solid ${brand.bg}`,
          padding: '12px 10px',
          boxSizing: 'border-box',
        }}>
          <BrandLogoImage brand={brand} />

          {/* HOT badge */}
          {liveDiscount >= 10 && (
            <div style={{
              position: 'absolute', top: 7, right: 7,
              background: '#ef4444', color: '#fff',
              borderRadius: 5, padding: '2px 6px',
              fontSize: 9, fontWeight: 800,
              boxShadow: '0 2px 6px rgba(239,68,68,0.45)',
            }}>🔥 HOT</div>
          )}

          {/* Flash badge */}
          {flash && (
            <div style={{
              position: 'absolute', top: 7, left: 7,
              background: flash === 'up' ? '#16a34a' : '#dc2626',
              color: '#fff', borderRadius: 4, padding: '2px 5px',
              fontSize: 8, fontWeight: 800,
              animation: 'fadebadge 1.5s ease forwards',
            }}>
              {flash === 'up' ? '▲ UP' : '▼ DOWN'}
            </div>
          )}
        </div>

        {/* ── Info ── */}
        <div style={{ padding: '10px 12px 12px' }}>
          <div style={{
            fontSize: 12, fontWeight: 700, color: '#1e293b',
            marginBottom: 5, whiteSpace: 'nowrap',
            overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {brand.name}
          </div>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            fontSize: 10, fontWeight: 700,
            color: chipColor, background: chipBg,
            padding: '3px 8px', borderRadius: 5, marginBottom: 10,
          }}>
            {flash && <span style={{ fontSize: 8 }}>{flash === 'up' ? '▲' : '▼'}</span>}
            {liveDiscount.toFixed(2)}% {isOff ? 'Off' : 'Cashback'}
          </div>
          <div style={{
            width: '100%', boxSizing: 'border-box',
            background: hovered ? brand.bg : '#eef2ff',
            color: hovered ? '#fff' : '#4f46e5',
            border: 'none', borderRadius: 8,
            padding: '8px 0', fontSize: 11,
            fontWeight: 700, textAlign: 'center',
            transition: 'all 0.2s',
          }}>
            Buy Now →
          </div>
        </div>
      </div>
      <style>{`@keyframes fadebadge{0%{opacity:1}80%{opacity:.6}100%{opacity:0}}`}</style>
    </Link>
  );
}

// ── Brand Section ─────────────────────────────────────────────────────────────
function BrandSection({ categoryId, brands, search, discounts, changed }) {
  const [expanded, setExpanded] = useState(false);
  const filtered = useMemo(() =>
    brands.filter(b => !search || b.name.toLowerCase().includes(search.toLowerCase())),
    [brands, search]
  );
  if (!filtered.length) return null;
  const visible = expanded ? filtered : filtered.slice(0, 12);

  return (
    <section style={{ marginBottom: 48 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: 0 }}>{SECTION_LABELS[categoryId]}</h2>
        {filtered.length > 12 && (
          <button onClick={() => setExpanded(e => !e)} style={{ background: 'none', border: 'none', color: '#4f46e5', fontSize: 13, fontWeight: 700, cursor: 'pointer', padding: '4px 8px' }}>
            {expanded ? 'View Less ↑' : `View All (${filtered.length}) >`}
          </button>
        )}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14 }}>
        {visible.map(brand => (
          <BrandCard key={brand.id} brand={brand}
            liveDiscount={discounts[brand.id] ?? brand.discountValue}
            flashDir={changed[brand.id] ?? null}
          />
        ))}
      </div>
    </section>
  );
}

// ── Stats Bar ─────────────────────────────────────────────────────────────────
function StatsBar({ brands, discounts }) {
  const topDisc  = Math.max(...brands.map(b => discounts[b.id] ?? b.discountValue));
  const topBrand = brands.find(b => (discounts[b.id] ?? b.discountValue) === topDisc);
  const [, setTick] = useState(0);
  useEffect(() => { const iv = setInterval(() => setTick(t => t + 1), 1000); return () => clearInterval(iv); }, []);
  const now = new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12, marginBottom: 36 }}>
      {[
        { icon: '🎁', label: `${brands.length}+ Brands`,       sub: 'All categories' },
        { icon: '💰', label: `Up to ${topDisc.toFixed(1)}% Off`, sub: topBrand ? topBrand.name : 'Best offer' },
        { icon: '⚡', label: 'Instant Delivery',               sub: 'Code via email' },
        { icon: '🟢', label: 'Live Pricing',                   sub: `As of ${now}` },
      ].map(s => (
        <div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 10, background: '#fff', borderRadius: 12, padding: '14px 16px', border: '1px solid #e2e8f0' }}>
          <span style={{ fontSize: 22 }}>{s.icon}</span>
          <div>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a' }}>{s.label}</div>
            <div style={{ fontSize: 11, color: '#64748b' }}>{s.sub}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function GiftCards() {
  const [brands, setBrands] = useState(GIFT_CARD_BRANDS);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const { discounts, changed } = useLiveDiscounts(brands);

  // Real-time synchronization with Backend Gift Cards Engine
  useEffect(() => {
    let es;
    // Initial fetch from backend API
    fetch(apiUrl('/gift-cards'))
      .then(r => r.json())
      .then(d => {
        if (d.success && Array.isArray(d.data) && d.data.length > 0) {
          setBrands(d.data);
        }
      })
      .catch(() => {});

    // Real-time SSE listener
    try {
      es = new EventSource(apiUrl('/gift-cards/stream'));
      es.onmessage = (e) => {
        try {
          const msg = JSON.parse(e.data);
          if (msg.type === 'snapshot' && Array.isArray(msg.brands)) {
            setBrands(msg.brands);
          }
        } catch {}
      };
    } catch {}

    return () => {
      if (es) es.close();
    };
  }, []);

  const grouped = useMemo(() => {
    const allCategories = Array.from(new Set(['popular', 'food', 'fashion', 'grocery', 'home', 'gaming', 'ecom', ...brands.map(b => b.category)]));
    const ids = activeCategory === 'all'
      ? allCategories
      : [activeCategory];
    return ids.map(id => ({ id, brands: brands.filter(b => b.category === id) }))
              .filter(g => g.brands.length > 0);
  }, [activeCategory, brands]);

  const hasResults = grouped.some(g =>
    g.brands.some(b => !search || b.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight: '100vh', background: '#f4f6fa' }}>
      <LiveTicker brands={brands} discounts={discounts} changed={changed} />

      {/* Page header */}
      <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0', padding: '22px 32px 0' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 6 }}>
            <div style={{ background: 'linear-gradient(135deg,#0078ff,#7928ca)', borderRadius: 10, width: 38, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>🎁</div>
            <div>
              <div style={{ fontSize: 22, fontWeight: 800, letterSpacing: '-0.5px', background: 'linear-gradient(135deg,#0078ff,#7928ca)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Gift Cards</div>
              <div style={{ fontSize: 12, color: '#64748b', display: 'flex', alignItems: 'center', gap: 6 }}>
                Discounted vouchers — rates update live
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3, background: '#f0fdf4', color: '#16a34a', borderRadius: 4, padding: '1px 6px', fontSize: 9, fontWeight: 800 }}>
                  <span style={{ width: 5, height: 5, borderRadius: '50%', background: '#22c55e', display: 'inline-block' }} /> LIVE
                </span>
              </div>
            </div>
          </div>

          {/* Search */}
          <div style={{ display: 'flex', gap: 10, margin: '14px 0 10px', maxWidth: 560 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: 14 }}>🔍</span>
              <input type="text"
                placeholder="Search brand (Amazon, Steam, Domino's…)"
                value={search}
                onChange={e => setSearch(e.target.value)}
                style={{ width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10, padding: '10px 14px 10px 36px', fontSize: 13, outline: 'none', background: '#f8fafc', boxSizing: 'border-box' }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            {search && (
              <button onClick={() => setSearch('')} style={{ background: '#f1f5f9', border: 'none', borderRadius: 10, padding: '0 14px', cursor: 'pointer', color: '#64748b', fontSize: 13, fontWeight: 600 }}>✕</button>
            )}
          </div>

          {/* 👑 VIP & Elite Promo Banner */}
          <div style={{
            background: 'linear-gradient(90deg, #1e1b4b 0%, #312e81 60%, #4338ca 100%)',
            borderRadius: 12, padding: '10px 16px', margin: '0 0 14px',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: 12, color: '#fff', boxShadow: '0 4px 14px rgba(49, 46, 129, 0.2)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span style={{ fontSize: 20 }}>👑</span>
              <div>
                <span style={{ fontSize: 13, fontWeight: 800 }}>SmartCart VIP & Elite Club: </span>
                <span style={{ fontSize: 12, color: '#c7d2fe' }}>Get an extra +1.5% to +3.0% instant off on all gift cards!</span>
              </div>
            </div>
            <Link
              to="/dashboard?tab=plans"
              style={{
                background: 'linear-gradient(90deg, #facc15, #f59e0b)', color: '#78350f',
                padding: '6px 14px', borderRadius: 8, fontSize: 12, fontWeight: 800,
                textDecoration: 'none', whiteSpace: 'nowrap', boxShadow: '0 2px 6px rgba(0,0,0,0.15)'
              }}
            >
              View VIP Plans (+3% Off) →
            </Link>
          </div>

          {/* Category pills */}
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', paddingBottom: 1, scrollbarWidth: 'none' }}>
            {CATEGORIES.map(cat => (
              <button key={cat.id} onClick={() => setActiveCategory(cat.id)} style={{
                background: activeCategory === cat.id ? 'linear-gradient(135deg,#0078ff,#7928ca)' : '#f1f5f9',
                color: activeCategory === cat.id ? '#fff' : '#475569',
                border: 'none', borderRadius: 999, padding: '8px 18px', fontSize: 12,
                fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap',
                transition: 'all 0.15s', flexShrink: 0,
              }}>{cat.label}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Content */}
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '28px 24px' }}>
        <StatsBar brands={brands} discounts={discounts} />

        {search && !hasResults && (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>🔍</div>
            <div style={{ fontSize: 18, fontWeight: 700, color: '#64748b', marginBottom: 8 }}>No brands found for "{search}"</div>
            <button onClick={() => setSearch('')} style={{ background: '#4f46e5', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>Clear Search</button>
          </div>
        )}

        {grouped.map(({ id, brands }) => (
          <BrandSection key={id} categoryId={id} brands={brands} search={search} discounts={discounts} changed={changed} />
        ))}

        <div style={{ textAlign: 'center', padding: '20px', fontSize: 12, color: '#94a3b8', borderTop: '1px solid #e2e8f0' }}>
          <p>Rates update in real-time and are subject to change. Always confirm at checkout.</p>
          <p style={{ marginTop: 4 }}>SmartCart AI is not affiliated with any listed brand. All trademarks belong to their respective owners.</p>
        </div>
      </div>
    </div>
  );
}
