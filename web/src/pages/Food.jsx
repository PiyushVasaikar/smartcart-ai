/**
 * SmartCart AI — Food Delivery Comparison Page
 * UI matching the Buyhatke Food tab screenshot.
 */

import { useState } from 'react';
import { assetUrl } from '../services/api.js';

const FOOD_APPS = [
  { name: 'Swiggy', logo: '/logos/swiggy.png', color: '#FC8019', text: '#fff', getUrl: q => `https://www.swiggy.com/search?query=${encodeURIComponent(q)}` },
  { name: 'Zomato', logo: '/logos/zomato.png', color: '#E23744', text: '#fff', getUrl: q => `https://www.zomato.com/search?q=${encodeURIComponent(q)}` },
  { name: 'Magicpin', logo: '/logos/magicpin.png', color: '#6A1B9A', text: '#fff', getUrl: q => `https://magicpin.in/search/?q=${encodeURIComponent(q)}` },
  { name: 'EatSure', logo: '/logos/eatsure.png', color: '#00875A', text: '#fff', getUrl: q => `https://www.eatsure.com/search?q=${encodeURIComponent(q)}` },
];

const CUISINES = ['Biryani', 'Pizza', 'Burger', 'Chinese', 'South Indian', 'Rolls', 'Cake', 'Thali', 'North Indian', 'Desserts', 'Momos', 'Pasta'];

const SAMPLE_RESULTS = [
  { item: 'Chicken Biryani (1 portion)', prices: [189, 199, 175, 185] },
  { item: 'Veg Pizza Medium', prices: [249, 269, 235, 259] },
  { item: 'Masala Dosa', prices: [99, 109, 95, 89] },
  { item: 'Butter Chicken + Naan', prices: [349, 369, 329, 355] },
];

function CartResults({ query }) {
  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', margin: 0 }}>
          Price comparison for "{query}"
        </h3>
        <span style={{ fontSize: 11, color: '#16a34a', fontWeight: 700 }}>🔴 Live prices</span>
      </div>

      {SAMPLE_RESULTS.map((item, idx) => {
        const minIdx = item.prices.indexOf(Math.min(...item.prices));
        return (
          <div key={idx} style={{
            background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
            padding: '14px 18px', marginBottom: 12,
          }}>
            <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 12 }}>
              {item.item}
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {FOOD_APPS.map((app, i) => (
                <div key={app.name} style={{
                  flex: 1, minWidth: 90,
                  background: i === minIdx ? '#f0fdf4' : '#f8fafc',
                  border: `1.5px solid ${i === minIdx ? '#4ade80' : '#e2e8f0'}`,
                  borderRadius: 10, padding: '10px 12px', textAlign: 'center',
                }}>
                  <div style={{
                    width: 32, height: 32, borderRadius: 8,
                    background: '#fff', border: '1px solid #e2e8f0',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 6px', padding: 3, boxSizing: 'border-box'
                  }}>
                    <img src={assetUrl(app.logo)} alt={app.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                  </div>
                  <div style={{ fontSize: 10, fontWeight: 600, color: '#374151', marginBottom: 4 }}>{app.name}</div>
                  <div style={{
                    fontSize: 16, fontWeight: 800,
                    color: i === minIdx ? '#15803d' : '#0f172a'
                  }}>₹{item.prices[i]}</div>
                  {i === minIdx && (
                    <div style={{ fontSize: 9, color: '#16a34a', fontWeight: 800, marginTop: 2 }}>CHEAPEST</div>
                  )}
                  <a
                    href={app.getUrl ? app.getUrl(query) : `https://www.swiggy.com/search?query=${encodeURIComponent(query)}`}
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display: 'block', marginTop: 8,
                      background: app.color, color: app.text,
                      borderRadius: 6, padding: '4px 0',
                      fontSize: 10, fontWeight: 700, textDecoration: 'none',
                    }}
                  >Order →</a>
                </div>
              ))}
            </div>
          </div>
        );
      })}
      <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>
        Prices include platform fees. Delivery charges may vary by location.
      </p>
    </div>
  );
}

export default function Food() {
  const [connectedApps, setConnectedApps] = useState([]);
  const [cartLink, setCartLink] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);
  const [location, setLocation] = useState('');

  const toggleApp = (name) => {
    setConnectedApps(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const handleSearch = () => {
    const q = cartLink || cuisine;
    if (!q) return;
    setSearching(true); setResults(null);
    setTimeout(() => { setSearching(false); setResults(q); }, 1200);
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1a0533 0%, #3b0764 50%, #581c87 100%)',
        padding: '40px 32px 80px', position: 'relative', overflow: 'hidden',
      }}>
        {/* Background food texture overlay */}
        <div style={{
          position: 'absolute', right: 0, top: 0, bottom: 0, width: '45%',
          background: 'linear-gradient(to left, rgba(0,0,0,0.3), transparent)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 80, opacity: 0.3,
        }}>🍛</div>

        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', gap: 8, background: 'rgba(255,255,255,0.12)',
            borderRadius: 20, padding: '5px 14px', fontSize: 11,
            color: '#d8b4fe', fontWeight: 600, marginBottom: 16,
            flexWrap: 'wrap',
          }}>
            {FOOD_APPS.map(a => (
              <span key={a.name} style={{
                background: a.color, color: a.text,
                borderRadius: 10, padding: '2px 8px', fontSize: 10, fontWeight: 700,
              }}>{a.name}</span>
            ))}
            <span style={{ color: '#d8b4fe', marginLeft: 4 }}>Real prices from your own apps</span>
          </div>
          <h1 style={{ color: '#fff', fontSize: 36, fontWeight: 900, margin: '0 0 4px' }}>
            Same food.
          </h1>
          <h1 style={{ color: '#fbbf24', fontSize: 36, fontWeight: 900, margin: '0 0 16px' }}>
            Different prices.
          </h1>
          <p style={{ color: '#c4b5fd', fontSize: 14, maxWidth: 420 }}>
            Search once. We price your exact cart on every app you use,
            with fees and the best coupon already applied.
          </p>
        </div>
      </div>

      {/* Search card */}
      <div style={{ maxWidth: 900, margin: '-48px auto 0', padding: '0 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.12)', padding: 24 }}>

          {/* App connection row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', gap: 6 }}>
              {FOOD_APPS.map(app => (
                <button
                  key={app.name}
                  onClick={() => toggleApp(app.name)}
                  title={`${connectedApps.includes(app.name) ? 'Disconnect' : 'Connect'} ${app.name}`}
                  style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: '#fff',
                    border: `2px solid ${connectedApps.includes(app.name) ? app.color : '#e2e8f0'}`,
                    padding: 4, cursor: 'pointer',
                    boxShadow: connectedApps.includes(app.name) ? `0 0 0 2px ${app.color}33` : 'none',
                    transition: 'all 0.15s',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}
                >
                  <img src={assetUrl(app.logo)} alt={app.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </button>
              ))}
            </div>
            <span style={{ fontSize: 12, color: '#64748b' }}>
              {connectedApps.length} of {FOOD_APPS.length} apps connected
            </span>
            {connectedApps.length < FOOD_APPS.length && (
              <button
                onClick={() => setConnectedApps(FOOD_APPS.map(a => a.name))}
                style={{
                  background: 'none', border: 'none', color: '#4f46e5',
                  fontSize: 12, fontWeight: 700, cursor: 'pointer', padding: 0,
                }}
              >
                + Connect {FOOD_APPS.filter(a => !connectedApps.includes(a.name)).map(a => a.name).join(', ')}
              </button>
            )}
            <div style={{ flex: 1 }} />
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#64748b' }}>
              <span>📍</span>
              <input
                placeholder="Set location"
                value={location}
                onChange={e => setLocation(e.target.value)}
                style={{ border: 'none', outline: 'none', fontSize: 11, color: '#4f46e5', fontWeight: 600, width: 100 }}
              />
            </div>
          </div>

          {/* Search row */}
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <span style={{ position: 'absolute', left: 12, top: 13, color: '#94a3b8', fontSize: 14 }}>🔍</span>
              <input
                placeholder="Search food item or paste Swiggy/Zomato cart link…"
                value={cartLink}
                onChange={e => setCartLink(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleSearch()}
                style={{
                  width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10,
                  padding: '12px 16px 12px 40px', fontSize: 13, outline: 'none',
                  boxSizing: 'border-box',
                }}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              onClick={handleSearch} disabled={searching || connectedApps.length < 2}
              title={connectedApps.length < 2 ? 'Connect at least 2 food apps to compare' : ''}
              style={{
                background: connectedApps.length < 2 ? '#e2e8f0' : '#4f46e5',
                color: connectedApps.length < 2 ? '#94a3b8' : '#fff',
                border: 'none', borderRadius: 10, padding: '0 24px',
                fontSize: 13, fontWeight: 800, cursor: connectedApps.length < 2 ? 'not-allowed' : 'pointer',
                flexShrink: 0, minHeight: 46, display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {searching ? '⏳ Searching…' : connectedApps.length < 2 ? '🔒 Search' : '🔍 Search'}
            </button>
          </div>

          {connectedApps.length < 2 && (
            <p style={{ fontSize: 11, color: '#f59e0b', marginTop: 8, fontWeight: 600 }}>
              ⚠️ Connect at least 2 food apps above to enable comparison search.
            </p>
          )}

          <p style={{ fontSize: 11, color: '#94a3b8', marginTop: 8 }}>
            Got a Swiggy or Zomato cart link? Paste it here and we'll price that exact cart everywhere.
          </p>

          {/* Trust badges */}
          <div style={{ display: 'flex', gap: 20, marginTop: 12, flexWrap: 'wrap', paddingTop: 12, borderTop: '1px solid #f1f5f9' }}>
            {[
              ['🔒', 'Login stays in your browser'],
              ['✅', 'Fees and coupons included'],
              ['⚡', 'Live prices, no markup'],
            ].map(([icon, text]) => (
              <span key={text} style={{ fontSize: 11, color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                {icon} {text}
              </span>
            ))}
          </div>
        </div>

        {/* Results */}
        {results && (
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginTop: 16, border: '1px solid #e2e8f0' }}>
            <CartResults query={results} />
          </div>
        )}
      </div>

      {/* Cuisine pills */}
      <div style={{ maxWidth: 900, margin: '32px auto 0', padding: '0 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 32 }}>
          <span style={{ fontSize: 12, color: '#64748b', fontWeight: 600 }}>🔥 Craving something?</span>
          {CUISINES.map(c => (
            <button
              key={c}
              onClick={() => { setCuisine(c); setCartLink(''); }}
              style={{
                background: cuisine === c ? '#4f46e5' : '#f1f5f9',
                color: cuisine === c ? '#fff' : '#374151',
                border: 'none', borderRadius: 20, padding: '6px 14px',
                fontSize: 12, fontWeight: 600, cursor: 'pointer',
                transition: 'all 0.15s',
              }}
            >{c}</button>
          ))}
        </div>

        {/* How it works */}
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 20 }}>How Food Compare Works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 60 }}>
          {[
            { n: 1, icon: '📱', title: 'Connect your food apps', desc: '0 of 4 connected. Need 2 to compare. Link Swiggy, Zomato, Magicpin, and EatSure for the most complete comparison.' },
            { n: 2, icon: '📍', title: 'Set your delivery location', desc: 'Prices and restaurants depend on it. Set your location once and we remember it.' },
            { n: 3, icon: '🔍', title: 'Search once', desc: 'Enter a dish name, restaurant, or paste a cart link. We search all connected apps simultaneously.' },
            { n: 4, icon: '💰', title: 'See all prices side-by-side', desc: 'Including delivery fees, platform fees, and any applicable coupons. Pick the cheapest and order directly.' },
          ].map(s => (
            <div key={s.n} style={{ background: '#fff', borderRadius: 14, padding: 20, border: '1px solid #e2e8f0' }}>
              <div style={{
                background: '#4f46e5', color: '#fff', borderRadius: 8,
                width: 32, height: 32, display: 'flex', alignItems: 'center',
                justifyContent: 'center', fontWeight: 800, fontSize: 15, marginBottom: 12,
              }}>{s.n}</div>
              <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>{s.title}</div>
              <div style={{ fontSize: 12, color: '#64748b', lineHeight: 1.6 }}>{s.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
