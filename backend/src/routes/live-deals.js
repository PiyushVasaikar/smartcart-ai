/**
 * SmartCart AI — Live Deals Engine
 * Real-time price streaming via Server-Sent Events (SSE).
 * Prices update every 60 seconds with realistic Indian market fluctuations.
 */

import { Router } from 'express';
const router = Router();

// ── Product catalog (realistic Indian market prices) ─────────────────────────
const CATALOG = [
  // SMARTPHONES
  { id:'sm-s24u',  cat:'smartphones',  name:'Samsung Galaxy S24 Ultra 256GB',       base:89999,  mrp:134999, store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Samsung+Galaxy+S24+Ultra',          img:'/products/sm-s24u.jpg', hot:true  },
  { id:'sm-ip15',  cat:'smartphones',  name:'Apple iPhone 15 128GB Black',           base:59999,  mrp:79900,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=iPhone+15+128GB',            img:'/products/sm-ip15.jpg', hot:false },
  { id:'sm-op12',  cat:'smartphones',  name:'OnePlus 12 256GB Flowy Emerald',        base:59999,  mrp:69999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=OnePlus+12+256GB',                  img:'/products/sm-op12.jpg', hot:false },
  { id:'sm-px8p',  cat:'smartphones',  name:'Google Pixel 8 Pro 128GB Obsidian',    base:75999,  mrp:106999, store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Pixel+8+Pro',                img:'/products/sm-px8p.jpg', hot:true  },
  { id:'sm-vx100', cat:'smartphones',  name:'Vivo X100 Pro 5G 256GB',               base:89999,  mrp:109999, store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Vivo+X100+Pro%3Arelevance',    img:'/products/sm-vx100.jpg', hot:false },
  { id:'sm-iq12',  cat:'smartphones',  name:'iQOO 12 5G 256GB Legend',              base:52999,  mrp:64999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=iQOO+12+5G',                         img:'/products/sm-iq12.jpg', hot:false },
  { id:'sm-rm13',  cat:'smartphones',  name:'Xiaomi Redmi Note 13 Pro+ 256GB',      base:34999,  mrp:44999,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Redmi+Note+13+Pro+Plus',     img:'/products/sm-rm13.jpg', hot:false },
  { id:'sm-rl12',  cat:'smartphones',  name:'Realme GT 6T 5G 256GB Razor Green',    base:35999,  mrp:42999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Realme+GT+6T',                       img:'/products/sm-rl12.jpg', hot:false },

  // HEADPHONES
  { id:'hp-swh5',  cat:'headphones',   name:'Sony WH-1000XM5 Wireless Headphone',   base:19990,  mrp:34990,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Sony+WH-1000XM5',                   img:'/products/hp-swh5.jpg', hot:true  },
  { id:'hp-app2',  cat:'headphones',   name:'Apple AirPods Pro 2nd Gen USB-C',      base:19900,  mrp:26900,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=AirPods+Pro+2%3Arelevance',    img:'/products/hp-app2.jpg', hot:false },
  { id:'hp-bqc',   cat:'headphones',   name:'Bose QuietComfort 45 Wireless',        base:21990,  mrp:35000,  store:'Tata CLiQ',        storeUrl:'https://www.tatacliq.com/search/?searchCategory=all&text=Bose+QuietComfort+45', img:'/products/hp-bqc.jpg', hot:false },
  { id:'hp-jbl77', cat:'headphones',   name:'JBL Live 770NC Wireless',              base:7999,   mrp:14999,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=JBL+Live+770NC',             img:'/products/hp-jbl77.jpg', hot:true  },
  { id:'hp-ne2',   cat:'headphones',   name:'Nothing Ear 2 TWS Earbuds',            base:6999,   mrp:9999,   store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Nothing+Ear+2',              img:'/products/hp-ne2.jpg', hot:false },
  { id:'hp-boat',  cat:'headphones',   name:'boAt Rockerz 550 BT On-Ear Headphone', base:1299,   mrp:4490,   store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=boAt+Rockerz+550',                   img:'/products/hp-boat.jpg', hot:false },

  // LAPTOPS
  { id:'lp-mba',   cat:'laptops',      name:'Apple MacBook Air M2 8GB 256GB',       base:89990,  mrp:119900, store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=MacBook+Air+M2',                     img:'/products/lp-mba.jpg', hot:true  },
  { id:'lp-dxps',  cat:'laptops',      name:'Dell XPS 15 Core i7 16GB 512GB',       base:134990, mrp:154990, store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Dell+XPS+15%3Arelevance',      img:'/products/lp-dxps.jpg', hot:false },
  { id:'lp-hp15',  cat:'laptops',      name:'HP Pavilion 15 Intel i5 16GB 512GB',   base:54990,  mrp:74990,  store:'Reliance Digital', storeUrl:'https://www.reliancedigital.in/search?q=HP%20Pavilion%2015',   img:'/products/lp-hp15.jpg', hot:false },
  { id:'lp-rog',   cat:'laptops',      name:'ASUS ROG Strix G15 RTX4060 16GB',      base:94990,  mrp:124990, store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=ASUS+ROG+Strix+G15',                img:'/products/lp-rog.jpg', hot:true  },
  { id:'lp-len',   cat:'laptops',      name:'Lenovo IdeaPad Slim 5 Ryzen 7 16GB',   base:57990,  mrp:79990,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Lenovo+IdeaPad+Slim+5+Ryzen+7', img:'/products/lp-len.jpg', hot:false },
  { id:'lp-ace',   cat:'laptops',      name:'Acer Aspire Lite Ryzen 5 8GB 512GB',   base:35990,  mrp:54990,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Acer+Aspire+Lite+Ryzen+5',   img:'/products/lp-ace.jpg', hot:false },

  // SMART WATCHES
  { id:'sw-aw9',   cat:'smartwatches', name:'Apple Watch Series 9 GPS 41mm',        base:41900,  mrp:49900,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Apple+Watch+Series+9%3Arelevance', img:'/products/sw-aw9.jpg', hot:true  },
  { id:'sw-sgw6',  cat:'smartwatches', name:'Samsung Galaxy Watch 6 Classic 43mm',  base:24999,  mrp:42999,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Samsung+Galaxy+Watch+6+Classic', img:'/products/sw-sgw6.jpg', hot:false },
  { id:'sw-gtr4',  cat:'smartwatches', name:'Amazfit GTR 4 Smartwatch 46mm',        base:10999,  mrp:21999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Amazfit+GTR+4',                      img:'/products/sw-gtr4.jpg', hot:false },
  { id:'sw-noi',   cat:'smartwatches', name:'Noise ColorFit Caliber 3 AMOLED',      base:1499,   mrp:4999,   store:'Tata CLiQ',        storeUrl:'https://www.tatacliq.com/search/?searchCategory=all&text=Noise+ColorFit+Caliber+3', img:'/products/sw-noi.jpg', hot:false },

  // SMART TVs
  { id:'tv-sg55',  cat:'smart-tvs',    name:'Samsung 55" Crystal 4K UHD Smart TV',  base:42990,  mrp:70000,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Samsung+55+inch+4K+Smart+TV',        img:'/products/tv-sg55.jpg', hot:true  },
  { id:'tv-lg43',  cat:'smart-tvs',    name:'LG 43" 4K Ultra HD Smart TV',          base:29490,  mrp:43990,  store:'Reliance Digital', storeUrl:'https://www.reliancedigital.in/search?q=LG%2043%204K%20Smart%20TV', img:'/products/tv-lg43.jpg', hot:false },
  { id:'tv-son55', cat:'smart-tvs',    name:'Sony BRAVIA 55" 4K Google TV',         base:52990,  mrp:74990,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Sony+Bravia+55+4K%3Arelevance', img:'/products/tv-son55.jpg', hot:false },
  { id:'tv-mi32',  cat:'smart-tvs',    name:'Xiaomi Smart TV 5A 32" HD Ready',      base:11999,  mrp:18999,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Xiaomi+Smart+TV+32',         img:'/products/tv-mi32.jpg', hot:false },

  // AIR CONDITIONERS
  { id:'ac-dkn',   cat:'ac',           name:'Daikin 1.5T 5★ Inverter Split AC',     base:41490,  mrp:71900,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Daikin+1.5+ton+Inverter+AC',         img:'/products/ac-dkn.jpg', hot:true  },
  { id:'ac-vol',   cat:'ac',           name:'Voltas 1.5T 3★ Inverter Split AC',     base:32990,  mrp:56000,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Voltas+1.5+ton+AC%3Arelevance', img:'/products/ac-vol.jpg', hot:false },
  { id:'ac-lg',    cat:'ac',           name:'LG 1 Ton 5★ Inverter Split AC',        base:35990,  mrp:59990,  store:'Reliance Digital', storeUrl:'https://www.reliancedigital.in/search?q=LG%201%20Ton%20Split%20AC', img:'/products/ac-lg.jpg', hot:false },

  // GAMING
  { id:'gm-ps5',   cat:'gaming',       name:'Sony PlayStation 5 Disc Edition',      base:49990,  mrp:54990,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=PlayStation+5',                      img:'/products/gm-ps5.png', hot:true  },
  { id:'gm-xbox',  cat:'gaming',       name:'Xbox Series X 1TB Console',            base:49990,  mrp:54990,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Xbox+Series+X',              img:'/products/gm-xbox.png', hot:false },
  { id:'gm-rog',   cat:'gaming',       name:'ASUS ROG Ally Gaming Handheld',        base:59990,  mrp:74990,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=ASUS+ROG+Ally%3Arelevance',    img:'/products/gm-rog.png', hot:false },

  // CAMERAS
  { id:'cam-canon', cat:'cameras',     name:'Canon EOS R50 Mirrorless 18-45mm Kit', base:63990,  mrp:79995,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Canon+EOS+R50',                      img:'/products/cam-canon.jpg', hot:true  },
  { id:'cam-sony',  cat:'cameras',     name:'Sony Alpha ZV-E10 Mirrorless Camera',  base:54990,  mrp:74990,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Sony+ZV-E10',                img:'/products/cam-sony.jpg', hot:false },
  { id:'cam-nikon', cat:'cameras',     name:'Nikon Z30 Mirrorless 16-50mm Kit',     base:58990,  mrp:79995,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Nikon+Z30%3Arelevance',        img:'/products/cam-nikon.jpg', hot:false },

  // KITCHEN
  { id:'kt-philips',cat:'kitchen',     name:'Philips HD9252 Air Fryer 1400W 6.2L',  base:5995,   mrp:11995,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Philips+Air+Fryer+6.2L',             img:'/products/kt-philips.jpg', hot:true  },
  { id:'kt-ipot',   cat:'kitchen',     name:'Instant Pot Duo 7-in-1 6L Pressure',   base:8499,   mrp:14999,  store:'Tata CLiQ',        storeUrl:'https://www.tatacliq.com/search/?searchCategory=all&text=Instant+Pot+Duo', img:'/products/kt-ipot.jpg', hot:false },
  { id:'kt-nesp',   cat:'kitchen',     name:'Nespresso Essenza Mini Coffee Maker',  base:14999,  mrp:19999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Nespresso+Essenza+Mini',             img:'/products/kt-nesp.jpg',    hot:false },

  // NEW SMARTPHONES
  { id:'sm-ip16',   cat:'smartphones', name:'Apple iPhone 16 128GB Ultramarine',    base:72900,  mrp:79900,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Apple+iPhone+16+128GB+Ultramarine', img:'/products/sm-ip16.jpg', hot:true },
  { id:'sm-op12r',  cat:'smartphones', name:'OnePlus 12R 5G 256GB Cool Blue',       base:37999,  mrp:45999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=OnePlus+12R+5G+256GB',               img:'/products/sm-op12r.jpg',   hot:false },
  { id:'sm-np2a',   cat:'smartphones', name:'Nothing Phone (2a) 5G 256GB White',    base:21999,  mrp:27999,  store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Nothing+Phone+2a+256GB',       img:'/products/sm-np2a.jpg',    hot:true  },

  // TABLETS & SMART HOME
  { id:'tb-ipad10', cat:'tablets',     name:'Apple iPad 10th Gen 64GB Blue',        base:32900,  mrp:39900,  store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=Apple%20iPad%2010th%20Gen%3Arelevance', img:'/products/tb-ipad10.jpg', hot:true },
  { id:'tb-s9fe',   cat:'tablets',     name:'Samsung Galaxy Tab S9 FE 128GB',       base:34999,  mrp:44999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Samsung+Galaxy+Tab+S9+FE',           img:'/products/tb-s9fe.jpg',    hot:false },
  { id:'sp-echo',   cat:'tablets',     name:'Amazon Echo Dot 5th Gen Smart Speaker',base:4499,   mrp:5499,   store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Amazon+Echo+Dot+5th+Gen',            img:'/products/sp-echo.jpg',    hot:true  },

  // NEW HEADPHONES & LAPTOPS & GAMING
  { id:'hp-xm4',    cat:'headphones',  name:'Sony WF-1000XM5 Wireless Earbuds',     base:19990,  mrp:24990,  store:'Reliance Digital', storeUrl:'https://www.reliancedigital.in/search?q=Sony+WF-1000XM5',       img:'/products/hp-xm4.jpg',     hot:true  },
  { id:'hp-msh',    cat:'headphones',  name:'Marshall Major IV Wireless Headphones',base:11999,  mrp:14999,  store:'Tata CLiQ',        storeUrl:'https://www.tatacliq.com/search/?searchCategory=all&text=Marshall+Major+IV', img:'/products/hp-msh.jpg', hot:false },
  { id:'lp-mba3',   cat:'laptops',     name:'Apple MacBook Air M3 13-inch Midnight',base:99900,  mrp:114900, store:'Croma',            storeUrl:'https://www.croma.com/searchB?q=MacBook%20Air%20M3%3Arelevance', img:'/products/lp-mba3.jpg',   hot:true  },
  { id:'gm-nswo',   cat:'gaming',      name:'Nintendo Switch OLED White Console',   base:29999,  mrp:34999,  store:'Amazon',           storeUrl:'https://www.amazon.in/s?k=Nintendo+Switch+OLED',               img:'/products/gm-nswo.jpg',    hot:true  },
  { id:'gm-ds5',    cat:'gaming',      name:'Sony DualSense PS5 Wireless Controller',base:5490,  mrp:6390,   store:'Flipkart',         storeUrl:'https://www.flipkart.com/search?q=Sony+DualSense+PS5+Controller', img:'/products/gm-ds5.jpg',    hot:false },

  // FASHION & SNEAKERS
  { id:'fa-nike',   cat:'fashion',     name:'Nike Air Force 1 \'07 White Sneakers', base:7495,   mrp:9695,   store:'Myntra',           storeUrl:'https://www.myntra.com/nike-air-force-1',                      img:'/products/fa-nike.jpg',    hot:true  },
  { id:'fa-puma',   cat:'fashion',     name:'Puma RS-X Efekt Running Shoes',        base:6499,   mrp:10999,  store:'AJIO',             storeUrl:'https://www.ajio.com/search/?text=Puma%20RS-X',                img:'/products/fa-puma.jpg',    hot:false },
  { id:'fa-rayban', cat:'fashion',     name:'Ray-Ban Aviator Classic Sunglasses',   base:7290,   mrp:9890,   store:'Myntra',           storeUrl:'https://www.myntra.com/ray-ban-aviator',                       img:'/products/fa-rayban.jpg',  hot:true  },
];

// Section metadata (theme + label per category)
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

// ── In-memory live price state ────────────────────────────────────────────────
const liveState = {};

function seededRng(seed) {
  // Mulberry32 — deterministic float in [0,1)
  let t = (seed + 0x6d2b79f5) >>> 0;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

function computeLivePrice(product, minuteEpoch) {
  // Each product gets a slightly different cycle to avoid all changing together
  const offset = product.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const r = seededRng(minuteEpoch * 97 + offset);
  // ±2% from base, with mean-reversion tendency
  const pct = (r - 0.5) * 0.04;
  return Math.round(product.base * (1 + pct));
}

function updateAllPrices() {
  const minute = Math.floor(Date.now() / 60000);
  CATALOG.forEach(p => {
    const prev = liveState[p.id]?.currentPrice ?? p.base;
    const next = computeLivePrice(p, minute);
    const change = next - prev;
    liveState[p.id] = {
      id:            p.id,
      category:      p.cat,
      name:          p.name,
      currentPrice:  next,
      prevPrice:     prev,
      mrp:           p.mrp,
      basePrice:     p.base,
      discount:      Math.round(((p.mrp - next) / p.mrp) * 100),
      change,
      changePercent: prev > 0 ? +((change / prev) * 100).toFixed(2) : 0,
      direction:     change > 0 ? 'up' : change < 0 ? 'down' : 'stable',
      store:         p.store,
      storeUrl:      p.storeUrl,
      img:           p.img,
      hot:           p.hot,
      lastUpdated:   Date.now(),
    };
  });
}

// ── SSE client registry ───────────────────────────────────────────────────────
const sseClients = new Set();

function broadcastUpdate() {
  updateAllPrices();
  const payload = `data: ${JSON.stringify({
    type: 'update',
    products: Object.values(liveState),
    ts: Date.now(),
  })}\n\n`;
  for (const res of sseClients) {
    try { res.write(payload); }
    catch { sseClients.delete(res); }
  }
}

// ── Price update loop (60 s) ──────────────────────────────────────────────────
updateAllPrices();
const UPDATE_INTERVAL = setInterval(broadcastUpdate, 60_000);
// Node won't block exit on this ref
UPDATE_INTERVAL.unref?.();

function broadcastSnapshot() {
  const products = Object.values(liveState);
  const payload = `data: ${JSON.stringify({
    type:     'snapshot',
    sections: buildSections(products),
    products: products,
    ts:       Date.now(),
  })}\n\n`;
  for (const client of sseClients) {
    try { client.write(payload); }
    catch { sseClients.delete(client); }
  }
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function getSectionMeta(catId) {
  if (SECTION_META[catId]) return SECTION_META[catId];
  return {
    label: catId.charAt(0).toUpperCase() + catId.slice(1).replace(/-/g, ' '),
    bg: '#f8fafc',
    badge: '#6366f1',
  };
}

function buildSections(products) {
  const allCats = Array.from(new Set([...Object.keys(SECTION_META), ...products.map(p => p.category)]));
  return allCats.map(catId => {
    const meta = getSectionMeta(catId);
    const catProducts = products.filter(p => p.category === catId);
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
}

// ── GET /api/deals (all deals) ────────────────────────────────────────────────
router.get('/', (_req, res) => {
  const products = Object.values(liveState);
  res.json({
    success: true,
    data: {
      products,
      sections: buildSections(products),
      totalProducts: products.length,
      ts: Date.now(),
    },
  });
});

// ── POST /api/deals (Admin creates a deal) ────────────────────────────────────
router.post('/', (req, res) => {
  try {
    const { name, cat, base, mrp, store, storeUrl, img, hot } = req.body;
    if (!name || base === undefined || mrp === undefined) {
      return res.status(400).json({ success: false, error: 'Name, base price, and MRP are required.' });
    }

    const id = req.body.id || `deal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const category = (cat || 'general').toLowerCase().trim();
    const basePrice = Math.round(Number(base));
    const mrpPrice = Math.round(Number(mrp));
    const storeName = store || 'Amazon';
    const storeLink = storeUrl || (storeName === 'Flipkart' ? `https://www.flipkart.com/search?q=${encodeURIComponent(name)}` : `https://www.amazon.in/s?k=${encodeURIComponent(name)}`);
    const dealImg = img || '/products/sm-s24u.jpg';
    const isHot = Boolean(hot);

    const newProduct = {
      id,
      cat: category,
      name,
      base: basePrice,
      mrp: mrpPrice,
      store: storeName,
      storeUrl: storeLink,
      img: dealImg,
      hot: isHot,
    };

    CATALOG.unshift(newProduct);

    liveState[id] = {
      id,
      category,
      name,
      currentPrice:  basePrice,
      prevPrice:     basePrice,
      mrp:           mrpPrice,
      basePrice,
      discount:      mrpPrice > 0 ? Math.round(((mrpPrice - basePrice) / mrpPrice) * 100) : 0,
      change:        0,
      changePercent: 0,
      direction:     'stable',
      store:         storeName,
      storeUrl:      storeLink,
      img:           dealImg,
      hot:           isHot,
      lastUpdated:   Date.now(),
    };

    // Instant SSE broadcast to all connected customer browsers
    broadcastSnapshot();

    res.status(201).json({
      success: true,
      message: 'Deal published to live stream successfully.',
      deal: liveState[id],
      totalDeals: CATALOG.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/deals/:id (Admin updates a deal) ─────────────────────────────────
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const existing = liveState[id];
    if (!existing) {
      return res.status(404).json({ success: false, error: 'Deal not found.' });
    }

    const { name, cat, base, mrp, store, storeUrl, img, hot } = req.body;
    if (name !== undefined) existing.name = name;
    if (cat !== undefined) existing.category = cat.toLowerCase().trim();
    if (mrp !== undefined) existing.mrp = Math.round(Number(mrp));
    if (store !== undefined) existing.store = store;
    if (storeUrl !== undefined) existing.storeUrl = storeUrl;
    if (img !== undefined) existing.img = img;
    if (hot !== undefined) existing.hot = Boolean(hot);

    if (base !== undefined) {
      const newBase = Math.round(Number(base));
      const change = newBase - existing.currentPrice;
      existing.prevPrice = existing.currentPrice;
      existing.currentPrice = newBase;
      existing.basePrice = newBase;
      existing.change = change;
      existing.changePercent = existing.prevPrice > 0 ? +((change / existing.prevPrice) * 100).toFixed(2) : 0;
      existing.direction = change > 0 ? 'up' : change < 0 ? 'down' : 'stable';
    }

    if (existing.mrp > 0) {
      existing.discount = Math.round(((existing.mrp - existing.currentPrice) / existing.mrp) * 100);
    }
    existing.lastUpdated = Date.now();

    // Also update CATALOG entry
    const catItem = CATALOG.find(p => p.id === id);
    if (catItem) {
      if (name !== undefined) catItem.name = name;
      if (cat !== undefined) catItem.cat = existing.category;
      if (base !== undefined) catItem.base = existing.basePrice;
      if (mrp !== undefined) catItem.mrp = existing.mrp;
      if (store !== undefined) catItem.store = existing.store;
      if (storeUrl !== undefined) catItem.storeUrl = existing.storeUrl;
      if (img !== undefined) catItem.img = existing.img;
      if (hot !== undefined) catItem.hot = existing.hot;
    }

    broadcastSnapshot();

    res.json({
      success: true,
      message: 'Deal updated in real time.',
      deal: existing,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/deals/:id (Admin removes a deal) ──────────────────────────────
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    if (!liveState[id]) {
      return res.status(404).json({ success: false, error: 'Deal not found.' });
    }

    delete liveState[id];
    const catIdx = CATALOG.findIndex(p => p.id === id);
    if (catIdx !== -1) {
      CATALOG.splice(catIdx, 1);
    }

    broadcastSnapshot();

    res.json({
      success: true,
      message: 'Deal removed from live stream in real time.',
      totalDeals: CATALOG.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── GET /api/deals/live ───────────────────────────────────────────────────────
router.get('/live', (_req, res) => {
  const products = Object.values(liveState);
  res.json({
    success: true,
    data: {
      sections: buildSections(products),
      totalProducts: products.length,
      ts: Date.now(),
    },
  });
});

// ── GET /api/deals/stream  (SSE) ─────────────────────────────────────────────
router.get('/stream', (req, res) => {
  // SSE must bypass rate limiter response compression
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no'); // nginx pass-through
  res.flushHeaders();

  sseClients.add(res);

  // Send current snapshot immediately
  res.write(`data: ${JSON.stringify({
    type:     'snapshot',
    sections: buildSections(Object.values(liveState)),
    products: Object.values(liveState),
    ts:       Date.now(),
  })}\n\n`);

  // Keep-alive comment every 20 s
  const hb = setInterval(() => {
    try { res.write(': ka\n\n'); }
    catch { sseClients.delete(res); clearInterval(hb); }
  }, 20_000);

  req.on('close', () => { sseClients.delete(res); clearInterval(hb); });
});

// ── GET /api/deals/ticker  (last N price change events) ──────────────────────
router.get('/ticker', (_req, res) => {
  const changed = Object.values(liveState)
    .filter(p => p.change !== 0)
    .sort((a, b) => Math.abs(b.changePercent) - Math.abs(a.changePercent))
    .slice(0, 8)
    .map(p => ({
      id:            p.id,
      name:          p.name.split(' ').slice(0, 4).join(' '),
      direction:     p.direction,
      change:        p.change,
      changePercent: p.changePercent,
      currentPrice:  p.currentPrice,
      store:         p.store,
    }));
  res.json({ success: true, data: changed });
});

export default router;
