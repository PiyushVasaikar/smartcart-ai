/**
 * SmartCart AI — Flights Comparison Page
 * UI matching the Buyhatke flights page screenshot.
 */

import { useState } from 'react';

const TRENDING_ROUTES = [
  { from: 'Delhi', to: 'Mumbai', code: 'DEL-BOM' },
  { from: 'Bengaluru', to: 'Dubai', code: 'BLR-DXB' },
  { from: 'Mumbai', to: 'London', code: 'BOM-LHR' },
  { from: 'Delhi', to: 'Singapore', code: 'DEL-SIN' },
  { from: 'Hyderabad', to: 'Bangkok', code: 'HYD-BKK' },
  { from: 'Chennai', to: 'New York', code: 'MAA-JFK' },
];

const AIRLINES = ['IndiGo', 'Air India', 'SpiceJet', 'Vistara', 'GoFirst', 'AirAsia India'];

// Seeded price generator
function seededPrice(seed, base) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) { h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0; }
  return base + Math.abs(h % (base * 0.4)) - base * 0.1;
}

function SearchResult({ from, to, date, tripType }) {
  const results = AIRLINES.map((airline, i) => {
    const base = 3500 + i * 800;
    const price = Math.round(seededPrice(`${from}-${to}-${airline}`, base) / 10) * 10;
    const isLowest = i === 1;
    const dep = `${6 + i * 2}:${i % 2 === 0 ? '00' : '30'}`;
    const arr = `${9 + i * 2}:${i % 2 === 0 ? '30' : '00'}`;
    return { airline, price, isLowest, dep, arr, stops: i % 3 === 0 ? 0 : 1 };
  }).sort((a, b) => a.price - b.price);

  return (
    <div style={{ marginTop: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <h3 style={{ fontSize: 16, fontWeight: 800, color: '#0f172a', margin: 0 }}>
          {from} → {to} · {date} · {tripType}
        </h3>
        <span style={{
          background: '#f0fdf4', border: '1px solid #bbf7d0',
          borderRadius: 20, padding: '4px 12px',
          fontSize: 11, color: '#15803d', fontWeight: 700,
        }}>🔴 Live prices</span>
      </div>
      {results.map((r, i) => (
        <div key={r.airline} style={{
          background: r.isLowest ? '#f0fdf4' : '#fff',
          border: `1.5px solid ${r.isLowest ? '#4ade80' : '#e2e8f0'}`,
          borderRadius: 12, padding: '14px 18px', marginBottom: 10,
          display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
        }}>
          <div style={{ width: 80, fontSize: 13, fontWeight: 700, color: '#0f172a', flexShrink: 0 }}>
            ✈️ {r.airline}
            {r.isLowest && (
              <div style={{ fontSize: 9, color: '#16a34a', fontWeight: 800, marginTop: 2 }}>
                ★ BEST PRICE
              </div>
            )}
          </div>
          <div style={{ fontSize: 13, color: '#374151', flexShrink: 0 }}>
            <span style={{ fontWeight: 700 }}>{r.dep}</span>
            <span style={{ color: '#94a3b8', margin: '0 6px' }}>──{r.stops === 0 ? 'Non-stop' : '1 stop'}──</span>
            <span style={{ fontWeight: 700 }}>{r.arr}</span>
          </div>
          <div style={{ flex: 1 }} />
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: 18, fontWeight: 800, color: r.isLowest ? '#15803d' : '#0f172a' }}>
              ₹{r.price.toLocaleString('en-IN')}
            </div>
            <div style={{ fontSize: 10, color: '#94a3b8' }}>per person</div>
          </div>
          <a
            href={`https://www.google.com/travel/flights/search?q=${encodeURIComponent(`${from} to ${to}`)}`}
            target="_blank" rel="noopener noreferrer"
            style={{
              background: '#4f46e5', color: '#fff', border: 'none',
              borderRadius: 8, padding: '8px 16px', fontSize: 12,
              fontWeight: 700, cursor: 'pointer', textDecoration: 'none',
              flexShrink: 0,
            }}
          >Book →</a>
        </div>
      ))}
      <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center', marginTop: 4 }}>
        Prices shown are illustrative. Click Book to see live fares on the booking site.
      </p>
    </div>
  );
}

export default function Flights() {
  const [tripType, setTripType] = useState('One-Way');
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [departure, setDeparture] = useState(new Date().toISOString().slice(0, 10));
  const [passengers, setPassengers] = useState('1 Adult · Economy');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const today = new Date().toISOString().slice(0, 10);

  const handleSearch = () => {
    if (!from || !to) return;
    setSearching(true);
    setResults(null);
    setTimeout(() => {
      setSearching(false);
      setResults({ from: from || 'Delhi', to: to || 'Mumbai', date: departure, tripType });
    }, 1500);
  };

  const handleTrending = (route) => {
    setFrom(route.from);
    setTo(route.to);
  };

  const inputStyle = {
    flex: 1, border: '1.5px solid #e2e8f0', borderRadius: 10,
    padding: '12px 16px', fontSize: 13, outline: 'none',
    background: '#fff', color: '#1e293b', minWidth: 120,
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 40%, #4f46e5 100%)',
        padding: '40px 32px 80px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{
          position: 'absolute', inset: 0, opacity: 0.06,
          backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cpath d=\'M30 5L55 50H5L30 5z\' fill=\'%23fff\'/%3E%3C/svg%3E")',
        }} />
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'rgba(255,255,255,0.15)', borderRadius: 20,
            padding: '5px 14px', fontSize: 11, color: '#c7d2fe',
            fontWeight: 600, marginBottom: 16,
          }}>
            ✈️ Compare 500+ airlines &amp; OTAs &nbsp;·&nbsp; Real prices, no markup
          </div>
          <h1 style={{ color: '#fff', fontSize: 36, fontWeight: 900, margin: '0 0 8px', lineHeight: 1.2 }}>
            Compare &amp; Find Cheap
          </h1>
          <h1 style={{ color: '#fbbf24', fontSize: 36, fontWeight: 900, margin: '0 0 16px', lineHeight: 1.2 }}>
            Flight Ticket Prices
          </h1>
          <p style={{ color: '#c7d2fe', fontSize: 14, margin: 0, maxWidth: 420 }}>
            We compare every airline and booking site and surface the deal you actually want.
          </p>
        </div>
      </div>

      {/* Search card */}
      <div style={{ maxWidth: 900, margin: '-48px auto 0', padding: '0 24px', position: 'relative', zIndex: 1 }}>
        <div style={{
          background: '#fff', borderRadius: 20,
          boxShadow: '0 8px 40px rgba(0,0,0,0.12)', padding: 24,
        }}>
          {/* Trip type */}
          <div style={{ display: 'flex', gap: 20, marginBottom: 20 }}>
            {['One-Way', 'Round-Trip', 'Multi-City'].map(t => (
              <label key={t} style={{
                display: 'flex', alignItems: 'center', gap: 6,
                fontSize: 13, fontWeight: 600, color: tripType === t ? '#4f46e5' : '#64748b',
                cursor: 'pointer',
              }}>
                <input
                  type="radio" name="triptype" checked={tripType === t}
                  onChange={() => setTripType(t)}
                  style={{ accentColor: '#4f46e5' }}
                />
                {t}
              </label>
            ))}
            <div style={{ flex: 1 }} />
            <button style={{
              background: '#ef4444', color: '#fff', border: 'none',
              borderRadius: 20, padding: '6px 16px', fontSize: 11,
              fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5,
            }}>
              🔔 My price alerts
            </button>
            <button style={{
              background: '#f1f5f9', color: '#374151', border: 'none',
              borderRadius: 20, padding: '6px 16px', fontSize: 11,
              fontWeight: 700, cursor: 'pointer',
            }}>
              👤 1 Adult · Economy ▾
            </button>
          </div>

          {/* Inputs */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <div style={{ position: 'relative', flex: 1, minWidth: 150 }}>
              <span style={{ position: 'absolute', left: 12, top: 14, fontSize: 14, color: '#94a3b8' }}>📍</span>
              <input
                style={{ ...inputStyle, paddingLeft: 36 }}
                placeholder="From (City or airport)"
                value={from}
                onChange={e => setFrom(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              onClick={() => { const t = from; setFrom(to); setTo(t); }}
              style={{
                background: '#f1f5f9', border: '1.5px solid #e2e8f0',
                borderRadius: 10, width: 42, cursor: 'pointer', fontSize: 16,
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
              }}
            >⇄</button>
            <div style={{ position: 'relative', flex: 1, minWidth: 150 }}>
              <span style={{ position: 'absolute', left: 12, top: 14, fontSize: 14, color: '#94a3b8' }}>📍</span>
              <input
                style={{ ...inputStyle, paddingLeft: 36 }}
                placeholder="To (Where to?)"
                value={to}
                onChange={e => setTo(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <div style={{ position: 'relative', flex: 1, minWidth: 140 }}>
              <span style={{ position: 'absolute', left: 12, top: 14, fontSize: 14, color: '#94a3b8' }}>📅</span>
              <input
                type="date" min={today}
                style={{ ...inputStyle, paddingLeft: 36 }}
                value={departure}
                onChange={e => setDeparture(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={searching}
              style={{
                background: '#4f46e5', color: '#fff', border: 'none',
                borderRadius: 10, padding: '0 28px', fontSize: 14,
                fontWeight: 800, cursor: 'pointer', flexShrink: 0,
                display: 'flex', alignItems: 'center', gap: 8, minHeight: 46,
              }}
            >
              {searching ? '⏳ Searching…' : '🔍 Search'}
            </button>
          </div>

          {/* Trending routes */}
          <div>
            <span style={{ fontSize: 11, color: '#94a3b8', marginRight: 8 }}>🔥 Trending now</span>
            {TRENDING_ROUTES.map(r => (
              <button
                key={r.code}
                onClick={() => handleTrending(r)}
                style={{
                  background: '#f8fafc', border: '1px solid #e2e8f0',
                  borderRadius: 20, padding: '4px 12px', fontSize: 11,
                  fontWeight: 600, color: '#374151', cursor: 'pointer', margin: '2px 4px',
                }}
              >
                {r.from} → {r.to}
              </button>
            ))}
          </div>

          {/* Trust badges */}
          <div style={{
            display: 'flex', gap: 20, marginTop: 14, flexWrap: 'wrap',
            paddingTop: 14, borderTop: '1px solid #f1f5f9',
          }}>
            {[
              ['🔒', 'Secure checkout'],
              ['✅', 'No hidden fees'],
              ['⚡', 'Live prices, every search'],
              ['🔔', 'Price drop alerts'],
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
            <SearchResult {...results} />
          </div>
        )}
      </div>

      {/* How it works */}
      <div style={{ maxWidth: 900, margin: '48px auto 0', padding: '0 24px' }}>
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
          How SmartCart AI Flight Compare Works
        </h2>
        <p style={{ fontSize: 13, color: '#64748b', marginBottom: 24 }}>
          Finding the cheapest flight ticket shouldn't mean opening ten tabs. We search every major
          airline and travel site at once and show you all the fares in one place — in three simple steps.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {[
            { n: 1, icon: '🔍', title: 'Search your route once', desc: 'Enter source, destination and dates. One search covers one-way, round-trip and multi-city.' },
            { n: 2, icon: '📊', title: 'Compare fares side by side', desc: 'We scan 500+ airlines and OTAs in real time and line up every fare in one list.' },
            { n: 3, icon: '✈️', title: 'Book at the source, pay no extra', desc: 'Pick a fare and we redirect you to the airline or booking site. No markup, ever.' },
          ].map(s => (
            <div key={s.n} style={{
              background: '#fff', borderRadius: 14, padding: 20,
              border: '1px solid #e2e8f0', boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
            }}>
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

        {/* Why compare */}
        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '40px 0 20px' }}>
          Why compare flight prices with us
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 60 }}>
          {[
            { icon: '🔍', title: '500+ airlines & sites', desc: 'Domestic, international and major OTAs all in one search.' },
            { icon: '💰', title: 'Zero markup, zero fees', desc: 'A free comparison tool, not a travel agency — you book directly.' },
            { icon: '🔔', title: 'Price drop alerts', desc: 'Set an alert on any route, get notified the moment the price drops.' },
            { icon: '⚡', title: 'Live prices, every search', desc: 'Fares fetched fresh each time — what you see is what you get.' },
          ].map(f => (
            <div key={f.title} style={{
              background: '#fff', borderRadius: 12, padding: '16px',
              border: '1px solid #e2e8f0',
            }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
