/**
 * SmartCart AI — Grocery Comparison Page
 * UI matching the Buyhatke grocery page screenshot.
 */

import { useState } from 'react';
import { assetUrl } from '../services/api.js';

const CATEGORIES = [
  { name: 'Fresh Vegetables', emoji: '🥦', count: 120 },
  { name: 'Fresh Fruits', emoji: '🍎', count: 80 },
  { name: 'Dairy, Bread & Eggs', emoji: '🥛', count: 95 },
  { name: 'Oils, Ghee & Masala', emoji: '🫙', count: 140 },
  { name: 'Chicken, Meat & Fish', emoji: '🍗', count: 55 },
  { name: 'Snacks & Sweets', emoji: '🍿', count: 200 },
  { name: 'Packaged Foods', emoji: '📦', count: 350 },
  { name: 'Chocolates & Ice Cream', emoji: '🍫', count: 110 },
  { name: 'Cake & Munchies', emoji: '🎂', count: 75 },
  { name: 'Bread & Jams', emoji: '🍞', count: 60 },
  { name: 'Cookers & Tea', emoji: '☕', count: 90 },
  { name: 'Body & Soap', emoji: '🧼', count: 130 },
  { name: 'Hair Care', emoji: '💆', count: 115 },
  { name: 'Skincare', emoji: '✨', count: 180 },
  { name: 'Household Cleaners', emoji: '🧹', count: 95 },
  { name: 'Noodles & Cereals', emoji: '🍜', count: 140 },
  { name: 'Coco & Cola', emoji: '🥤', count: 70 },
  { name: 'Nail Removal', emoji: '💅', count: 30 },
  { name: 'Feminine Hygiene', emoji: '🌸', count: 55 },
  { name: 'Senior Wellness', emoji: '💊', count: 85 },
  { name: 'Makeup & Beauty', emoji: '💄', count: 210 },
  { name: 'Nutritional Supplements', emoji: '💪', count: 125 },
  { name: 'Puja Essentials', emoji: '🪔', count: 65 },
  { name: 'Party Nuts', emoji: '🥜', count: 45 },
  { name: 'Gifting Ideas', emoji: '🎁', count: 90 },
  { name: 'Travel Essentials', emoji: '🧳', count: 70 },
  { name: 'Slippers', emoji: '🩴', count: 55 },
  { name: 'Kids Shoes', emoji: '👟', count: 80 },
  { name: 'Electronics', emoji: '🔌', count: 200 },
  { name: 'Stationery & Stores', emoji: '✏️', count: 110 },
];

const STORES = [
  { name: 'Blinkit', logo: '/logos/blinkit.svg', color: '#F7D000', text: '#1a1a1a', getUrl: q => `https://blinkit.com/s/?q=${encodeURIComponent(q)}` },
  { name: 'Zepto', logo: '/logos/zepto.svg', color: '#8B29C9', text: '#fff', getUrl: q => `https://www.zeptonow.com/search?query=${encodeURIComponent(q)}` },
  { name: 'BigBasket', logo: '/logos/bigbasket.svg', color: '#84C225', text: '#fff', getUrl: q => `https://www.bigbasket.com/ps/?q=${encodeURIComponent(q)}` },
  { name: 'Swiggy Instamart', logo: '/logos/swiggy.png', color: '#FC8019', text: '#fff', getUrl: q => `https://www.swiggy.com/instamart/search?query=${encodeURIComponent(q)}` },
  { name: 'JioMart', logo: '/logos/jiomart.png', color: '#0066FF', text: '#fff', getUrl: q => `https://www.jiomart.com/search/${encodeURIComponent(q)}` },
];

function SearchResults({ query }) {
  // Simulated grocery results
  const items = [
    { name: 'Amul Full Cream Milk 1L', prices: [68, 72, 65, 70, 66] },
    { name: 'Fortune Sunflower Oil 5L', prices: [720, 699, 730, 710, 715] },
    { name: `${query} — Popular Item`, prices: [150, 160, 145, 155, 148] },
  ];

  return (
    <div style={{ marginTop: 20 }}>
      <h3 style={{ fontSize: 15, fontWeight: 800, color: '#0f172a', marginBottom: 14 }}>
        Results for "{query}"
      </h3>
      {items.map((item, idx) => (
        <div key={idx} style={{
          background: '#fff', borderRadius: 12, border: '1px solid #e2e8f0',
          padding: '14px 18px', marginBottom: 10,
        }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>{item.name}</div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {STORES.map((store, i) => (
              <div key={store.name} style={{
                background: i === item.prices.indexOf(Math.min(...item.prices)) ? '#f0fdf4' : '#f8fafc',
                border: `1px solid ${i === item.prices.indexOf(Math.min(...item.prices)) ? '#4ade80' : '#e2e8f0'}`,
                borderRadius: 8, padding: '8px 10px', flex: 1, minWidth: 105,
                textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
              }}>
                <img src={assetUrl(store.logo)} alt={store.name} style={{ height: 20, width: 'auto', objectFit: 'contain' }} />
                <div style={{ fontSize: 11, fontWeight: 600, color: '#374151' }}>
                  {store.name}
                </div>
                <div style={{
                  fontSize: 15, fontWeight: 800,
                  color: i === item.prices.indexOf(Math.min(...item.prices)) ? '#15803d' : '#0f172a'
                }}>
                  ₹{item.prices[i]}
                </div>
                {i === item.prices.indexOf(Math.min(...item.prices)) && (
                  <div style={{ fontSize: 9, color: '#16a34a', fontWeight: 800 }}>
                    ✓ CHEAPEST
                  </div>
                )}
                <a
                  href={store.getUrl(query)}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ fontSize: 10, fontWeight: 700, color: '#4f46e5', textDecoration: 'none', marginTop: 2 }}
                >
                  Open Store →
                </a>
              </div>
            ))}
          </div>
        </div>
      ))}
      <p style={{ fontSize: 11, color: '#94a3b8', textAlign: 'center' }}>
        Prices are indicative. Actual prices may vary based on your location and availability.
      </p>
    </div>
  );
}

export default function Grocery() {
  const [location, setLocation] = useState('');
  const [query, setQuery] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [searching, setSearching] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const handleSearch = () => {
    if (!searchInput.trim()) return;
    setSearching(true);
    setTimeout(() => { setSearching(false); setQuery(searchInput); }, 1000);
  };

  return (
    <div style={{ background: '#f8fafc', minHeight: '100vh' }}>

      {/* Hero */}
      <div style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        padding: '32px 32px 28px',
        borderBottom: '1px solid #bbf7d0',
      }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h1 style={{ fontSize: 24, fontWeight: 900, color: '#0f172a', marginBottom: 4 }}>
            Compare &amp; Buy Grocery at the Cheapest Price
          </h1>
          <p style={{ fontSize: 13, color: '#64748b', marginBottom: 20 }}>
            Save money in under 60 seconds
          </p>

          {/* Location + search */}
          <div style={{
            background: '#fff', borderRadius: 14,
            boxShadow: '0 4px 16px rgba(0,0,0,0.08)', padding: '16px 20px',
          }}>
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              fontSize: 12, color: '#64748b', marginBottom: 14,
            }}>
              <span>📍 Delivers to:</span>
              <input
                placeholder="Enter city, pincode, or area"
                value={location}
                onChange={e => setLocation(e.target.value)}
                style={{
                  border: 'none', outline: 'none', borderBottom: '1px solid #e2e8f0',
                  fontSize: 12, fontWeight: 700, color: '#4f46e5', padding: '2px 6px',
                  background: 'transparent', width: 180,
                }}
              />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <span style={{ position: 'absolute', left: 12, top: 12, color: '#94a3b8', fontSize: 15 }}>🔍</span>
                <input
                  placeholder="Search for groceries, fruits, vegetables…"
                  value={searchInput}
                  onChange={e => setSearchInput(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleSearch()}
                  style={{
                    width: '100%', border: '1.5px solid #e2e8f0', borderRadius: 10,
                    padding: '11px 16px 11px 40px', fontSize: 13, outline: 'none',
                    boxSizing: 'border-box',
                  }}
                  onFocus={e => e.target.style.borderColor = '#16a34a'}
                  onBlur={e => e.target.style.borderColor = '#e2e8f0'}
                />
              </div>
              <button
                onClick={handleSearch}
                disabled={searching}
                style={{
                  background: '#16a34a', color: '#fff', border: 'none',
                  borderRadius: 10, padding: '0 24px', fontSize: 13,
                  fontWeight: 800, cursor: 'pointer', flexShrink: 0, minHeight: 46,
                }}
              >
                {searching ? '⏳' : '🔍'} {searching ? 'Searching…' : 'Compare'}
              </button>
            </div>
          </div>

          {/* Store chips */}
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap', alignItems: 'center' }}>
            <span style={{ fontSize: 11, color: '#64748b' }}>Compares across:</span>
            {STORES.map(s => (
              <a
                key={s.name}
                href={s.getUrl(query || searchInput || 'milk')}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  background: '#fff', color: '#0f172a', border: '1px solid #e2e8f0',
                  borderRadius: 20, padding: '4px 12px', textDecoration: 'none',
                  fontSize: 11, fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: 6,
                }}
              >
                <img src={assetUrl(s.logo)} alt={s.name} style={{ height: 14, width: 'auto', objectFit: 'contain' }} />
                <span>{s.name}</span>
              </a>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '0 auto', padding: '24px' }}>

        {/* Search results */}
        {query && <SearchResults query={query} />}

        {/* Categories */}
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '24px 0 16px' }}>
          Browse Categories
        </h2>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
          gap: 12,
        }}>
          {CATEGORIES.map(cat => (
            <div
              key={cat.name}
              onClick={() => { setSearchInput(cat.name); setSelectedCategory(cat.name); setQuery(cat.name); }}
              style={{
                background: '#fff', borderRadius: 12,
                border: `1.5px solid ${selectedCategory === cat.name ? '#16a34a' : '#e2e8f0'}`,
                padding: '14px 10px', textAlign: 'center', cursor: 'pointer',
                transition: 'all 0.15s',
              }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = 'none'; e.currentTarget.style.transform = 'none'; }}
            >
              <div style={{ fontSize: 32, marginBottom: 6 }}>{cat.emoji}</div>
              <div style={{ fontSize: 11, fontWeight: 600, color: '#374151', lineHeight: 1.3 }}>{cat.name}</div>
              <div style={{ fontSize: 9, color: '#94a3b8', marginTop: 3 }}>{cat.count}+ items</div>
            </div>
          ))}
        </div>

        {/* Why compare grocery prices */}
        <h2 style={{ fontSize: 18, fontWeight: 800, color: '#0f172a', margin: '40px 0 16px' }}>
          Why compare grocery prices?
        </h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 60 }}>
          {[
            { icon: '💰', title: 'Save up to 30%', desc: 'The same 1L milk can cost ₹65 on Blinkit and ₹72 on Zepto. We always show you the cheapest.' },
            { icon: '⚡', title: '10-min delivery', desc: 'Compare quick-commerce stores that deliver in 10 minutes across Blinkit, Zepto, and Instamart.' },
            { icon: '🔔', title: 'Price alerts', desc: 'Set a target price on your weekly essentials and get notified when it drops.' },
            { icon: '🛒', title: 'Cart comparison', desc: 'Paste your Swiggy or Zomato cart link and we price it across every platform.' },
          ].map(f => (
            <div key={f.title} style={{ background: '#fff', borderRadius: 12, padding: 16, border: '1px solid #e2e8f0' }}>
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
