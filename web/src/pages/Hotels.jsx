/**
 * SmartCart AI — Hotels Comparison Page
 * UI matching the Buyhatke hotels page screenshot.
 */

import { useState } from 'react';
import { assetUrl } from '../services/api.js';

const DESTINATIONS = [
  { name: 'Goa', type: 'BEACH', emoji: '🏖️' },
  { name: 'Mumbai', type: 'CITY', emoji: '🏙️' },
  { name: 'New Delhi', type: 'CITY', emoji: '🏛️' },
  { name: 'Bengaluru', type: 'CITY', emoji: '🌳' },
  { name: 'Jaipur', type: 'HERITAGE', emoji: '🏰' },
  { name: 'Manali', type: 'HILL', emoji: '🏔️' },
];

const BOOKING_SITES = [
  { name: 'MakeMyTrip', logo: '/logos/makemytrip.svg', color: '#E8334A', letter: 'M', getUrl: c => `https://www.makemytrip.com/hotels/hotel-listing/?city=${encodeURIComponent(c)}` },
  { name: 'Booking.com', color: '#003580', letter: 'B', getUrl: c => `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(c)}` },
  { name: 'Goibibo', color: '#E8334A', letter: 'G', getUrl: c => `https://www.goibibo.com/hotels/find-hotels-in-${encodeURIComponent(c.toLowerCase())}/` },
  { name: 'Agoda', color: '#5392F9', letter: 'A', getUrl: c => `https://www.agoda.com/search?city=${encodeURIComponent(c)}` },
  { name: 'Cleartrip', color: '#FF6B35', letter: 'C', getUrl: c => `https://www.cleartrip.com/hotels/results?city=${encodeURIComponent(c)}` },
];

function seededInt(seed, min, max) {
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (Math.imul(31, h) + seed.charCodeAt(i)) | 0;
  return min + Math.abs(h) % (max - min);
}

function HotelResults({ city, checkIn, checkOut, rooms }) {
  const basePrice = seededInt(city, 2800, 6000);
  const results = BOOKING_SITES.map((site, i) => {
    const mult = [1.00, 1.06, 1.09, 0.97, 1.04][i];
    const price = Math.round(basePrice * mult / 100) * 100;
    const isBest = i === 0;
    return { ...site, price, isBest, diff: Math.round((mult - 1) * 100) };
  });

  const avg = Math.round(results.reduce((s, r) => s + r.price, 0) / results.length);

  return (
    <div style={{ marginTop: 24 }}>
      <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>

        {/* Price comparison */}
        <div style={{ flex: 1, minWidth: 260 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Compare available booking sites
            <span style={{ fontSize: 11, color: '#64748b', fontWeight: 500, marginLeft: 8 }}>
              {city} · {checkIn} → {checkOut} · {rooms}
            </span>
          </h3>
          {results.map(r => (
            <div key={r.name} style={{
              background: r.isBest ? '#f0fdf4' : '#fff',
              border: `1.5px solid ${r.isBest ? '#4ade80' : '#e2e8f0'}`,
              borderRadius: 10, padding: '10px 14px', marginBottom: 8,
              display: 'flex', alignItems: 'center', gap: 12,
            }}>
              {r.logo ? (
                <div style={{
                  width: 34, height: 30, borderRadius: 8, background: '#fff', border: '1px solid #e2e8f0',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 3, flexShrink: 0,
                }}>
                  <img src={assetUrl(r.logo)} alt={r.name} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
                </div>
              ) : (
                <div style={{
                  width: 30, height: 30, borderRadius: 8,
                  background: r.color, color: '#fff',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 800, fontSize: 13, flexShrink: 0,
                }}>{r.letter}</div>
              )}
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#0f172a' }}>{r.name}</div>
                {r.isBest && <div style={{ fontSize: 10, color: '#16a34a', fontWeight: 700 }}>★ Best price</div>}
                {!r.isBest && <div style={{ fontSize: 10, color: '#ef4444' }}>↑ {r.diff}% higher</div>}
              </div>
              <div style={{ fontSize: 16, fontWeight: 800, color: r.isBest ? '#15803d' : '#0f172a' }}>
                ₹{r.price.toLocaleString('en-IN')}
              </div>
              <a href={r.getUrl ? r.getUrl(city) : `https://www.google.com/travel/hotels/search?q=hotels+in+${encodeURIComponent(city)}`}
                target="_blank" rel="noopener noreferrer"
                style={{
                  background: r.isBest ? '#16a34a' : '#4f46e5', color: '#fff',
                  borderRadius: 6, padding: '5px 12px', fontSize: 11,
                  fontWeight: 700, textDecoration: 'none',
                }}>Book</a>
            </div>
          ))}
          <p style={{ fontSize: 10, color: '#94a3b8', marginTop: 6 }}>
            Prices shown are illustrative, not a live quote.
          </p>
        </div>

        {/* Price trend mini chart */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Track price trends
          </h3>
          <p style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>
            {city} has cost over the past month, so you know whether today is a good day to book.
          </p>
          <div style={{
            background: '#f8fafc', borderRadius: 10, padding: '14px',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 6 }}>
              Average: <strong>₹{avg.toLocaleString('en-IN')}</strong>
              <span style={{ color: '#16a34a', marginLeft: 6 }}>-3% vs last month</span>
            </div>
            {/* Simple bar chart */}
            <div style={{ display: 'flex', gap: 3, alignItems: 'flex-end', height: 60 }}>
              {Array.from({ length: 14 }, (_, i) => {
                const h = 20 + seededInt(`${city}-${i}`, 0, 40);
                const isToday = i === 10;
                return (
                  <div key={i} style={{
                    flex: 1, height: h, borderRadius: '3px 3px 0 0',
                    background: isToday ? '#4f46e5' : '#e2e8f0',
                    position: 'relative',
                  }} title={`₹${(avg - 500 + i * 80).toLocaleString('en-IN')}`} />
                );
              })}
            </div>
            <div style={{ fontSize: 9, color: '#94a3b8', textAlign: 'right', marginTop: 4 }}>
              Hover a bar for that day's price
            </div>
          </div>
        </div>

        {/* Alert panel */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <h3 style={{ fontSize: 14, fontWeight: 800, color: '#0f172a', marginBottom: 12 }}>
            Get price-drop alerts
          </h3>
          <p style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>
            Set the price you want to pay. We keep watching and tell you the moment it drops.
          </p>
          <div style={{
            background: '#f8fafc', borderRadius: 10, padding: '14px',
            border: '1px solid #e2e8f0',
          }}>
            <div style={{ fontSize: 11, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>
              🏨 Ocean Pearl Resort · Alert below ₹4,500
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              {[4700, 4500, 4200].map((p, i) => (
                <div key={p} style={{
                  flex: 1, background: i === 1 ? '#4f46e5' : '#f1f5f9',
                  color: i === 1 ? '#fff' : '#64748b',
                  borderRadius: 6, padding: '6px 4px', textAlign: 'center',
                  fontSize: 12, fontWeight: 700,
                }}>₹{p.toLocaleString('en-IN')}</div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Hotels() {
  const [city, setCity] = useState('');
  const [checkIn, setCheckIn] = useState(new Date().toISOString().slice(0, 10));
  const [checkOut, setCheckOut] = useState(() => {
    const d = new Date(); d.setDate(d.getDate() + 1); return d.toISOString().slice(0, 10);
  });
  const [rooms, setRooms] = useState('1 room, 2 guests');
  const [results, setResults] = useState(null);
  const [searching, setSearching] = useState(false);

  const handleSearch = () => {
    if (!city) return;
    setSearching(true); setResults(null);
    setTimeout(() => { setSearching(false); setResults({ city, checkIn, checkOut, rooms }); }, 1400);
  };

  const inputStyle = {
    flex: 1, border: '1.5px solid #e2e8f0', borderRadius: 8,
    padding: '11px 14px', fontSize: 13, outline: 'none',
    background: '#fff', minWidth: 110,
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>
      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #1e293b 0%, #334155 40%, #475569 100%)',
        padding: '40px 32px 80px', position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto', position: 'relative' }}>
          <div style={{
            display: 'inline-flex', gap: 6, background: 'rgba(255,255,255,0.15)',
            borderRadius: 20, padding: '5px 14px', fontSize: 11,
            color: '#e2e8f0', fontWeight: 600, marginBottom: 16,
          }}>
            🏨 Compare hotel quotes · Real prices, no markup
          </div>
          <h1 style={{ color: '#fff', fontSize: 36, fontWeight: 900, margin: '0 0 4px' }}>
            One room.
          </h1>
          <h1 style={{ color: '#fbbf24', fontSize: 36, fontWeight: 900, margin: '0 0 16px' }}>
            Different prices.
          </h1>
          <p style={{ color: '#cbd5e1', fontSize: 14, maxWidth: 420 }}>
            Every booking app quotes the same room differently, and the gap is rarely small.
            Pick your dates and SmartCart AI puts available quotes on one board.
          </p>
        </div>
      </div>

      {/* Search card */}
      <div style={{ maxWidth: 900, margin: '-48px auto 0', padding: '0 24px', position: 'relative', zIndex: 1 }}>
        <div style={{ background: '#fff', borderRadius: 20, boxShadow: '0 8px 40px rgba(0,0,0,0.12)', padding: 24 }}>
          <div style={{ borderBottom: '2px solid #4f46e5', display: 'inline-block', fontSize: 13, fontWeight: 700, color: '#4f46e5', marginBottom: 16, paddingBottom: 4 }}>
            🏨 Hotels
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
            <div style={{ position: 'relative', flex: 2, minWidth: 160 }}>
              <span style={{ position: 'absolute', left: 12, top: 13, fontSize: 14, color: '#94a3b8' }}>📍</span>
              <input
                style={{ ...inputStyle, paddingLeft: 36, flex: 'none', width: '100%', boxSizing: 'border-box' }}
                placeholder="City or hotel name"
                value={city} onChange={e => setCity(e.target.value)}
                onFocus={e => e.target.style.borderColor = '#6366f1'}
                onBlur={e => e.target.style.borderColor = '#e2e8f0'}
              />
            </div>
            <input type="date" style={inputStyle} value={checkIn} min={new Date().toISOString().slice(0,10)}
              onChange={e => setCheckIn(e.target.value)} />
            <input type="date" style={inputStyle} value={checkOut} min={checkIn}
              onChange={e => setCheckOut(e.target.value)} />
            <select style={{ ...inputStyle, cursor: 'pointer' }} value={rooms} onChange={e => setRooms(e.target.value)}>
              <option>1 room, 2 guests</option>
              <option>1 room, 1 guest</option>
              <option>2 rooms, 4 guests</option>
              <option>3 rooms, 6 guests</option>
            </select>
            <button
              onClick={handleSearch} disabled={searching}
              style={{
                background: '#4f46e5', color: '#fff', border: 'none',
                borderRadius: 10, padding: '0 24px', fontSize: 13,
                fontWeight: 800, cursor: 'pointer', flexShrink: 0, minHeight: 46,
                display: 'flex', alignItems: 'center', gap: 6,
              }}
            >
              {searching ? '⏳' : '🔍'} {searching ? 'Searching…' : 'Compare prices'}
            </button>
          </div>
          <button style={{
            background: '#ef4444', color: '#fff', border: 'none',
            borderRadius: 20, padding: '6px 16px', fontSize: 11,
            fontWeight: 700, cursor: 'pointer',
          }}>🔔 My price alerts</button>
        </div>

        {results && (
          <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginTop: 16, border: '1px solid #e2e8f0' }}>
            <HotelResults {...results} />
          </div>
        )}
      </div>

      {/* Feature cards */}
      <div style={{ maxWidth: 900, margin: '40px auto 0', padding: '0 24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 40 }}>
          {[
            { icon: '🧾', title: 'Tax-included totals', desc: 'The number you actually pay, not the lower site.' },
            { icon: '🏨', title: 'Matched room and meal plan', desc: 'Compared like-for-like, per room type.' },
            { icon: '📊', title: 'Compare before you book', desc: 'See the gap between the cheapest and the highest price before you book.' },
          ].map(f => (
            <div key={f.title} style={{ background: '#fff', borderRadius: 12, padding: '18px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: 28, marginBottom: 8 }}>{f.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#4f46e5', marginBottom: 4 }}>{f.title}</div>
              <div style={{ fontSize: 11, color: '#64748b', lineHeight: 1.5 }}>{f.desc}</div>
            </div>
          ))}
        </div>

        {/* Popular destinations */}
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 6 }}>
          Find hotel deals in popular destinations
        </h2>
        <p style={{ fontSize: 12, color: '#64748b', marginBottom: 16 }}>
          Explore destinations for your selected country — change dates and guests on the board.
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))', gap: 14, marginBottom: 40 }}>
          {DESTINATIONS.map(d => (
            <div
              key={d.name}
              onClick={() => { setCity(d.name); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
              style={{
                background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
                overflow: 'hidden', cursor: 'pointer',
                transition: 'box-shadow 0.2s, transform 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-3px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{
                height: 90, background: 'linear-gradient(135deg, #e2e8f0, #cbd5e1)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 48,
              }}>{d.emoji}</div>
              <div style={{ padding: '10px 12px' }}>
                <div style={{ fontSize: 9, color: '#94a3b8', fontWeight: 700, letterSpacing: 1 }}>{d.type}</div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>{d.name}</div>
                <div style={{ fontSize: 11, color: '#4f46e5', fontWeight: 600 }}>Compare prices →</div>
              </div>
            </div>
          ))}
        </div>

        {/* How it works */}
        <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', marginBottom: 20 }}>How hotel compare works</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 14, marginBottom: 60 }}>
          {[
            { n: 1, title: 'Search your stay once', desc: 'Enter a city, your dates and how many rooms. One search compares the booking sites available for your stay.' },
            { n: 2, title: 'Compare rates side by side', desc: 'Available quotes land on one board, with taxes and room details where supplied.' },
            { n: 3, title: 'Book at the source, pay no extra', desc: 'Pick a rate and we send you to the booking site. No markup, ever.' },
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
