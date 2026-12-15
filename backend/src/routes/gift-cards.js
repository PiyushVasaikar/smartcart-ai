/**
 * SmartCart AI — Gift Cards Engine
 * Real-time Gift Card catalog with Server-Sent Events (SSE) and Admin CRUD.
 */

import { Router } from 'express';
const router = Router();

// Seed catalog with all 34 verified brands
const INITIAL_BRANDS = [
  // POPULAR
  {
    id: 'amazon-pay',
    name: 'Amazon Pay',
    shortName: 'AMAZON PAY',
    category: 'popular',
    bg: '#FF9900',
    cardGradient: 'linear-gradient(135deg, #FF9900 0%, #c66e00 100%)',
    textColor: '#fff',
    discount: '2.00% Off',
    discountLabel: 'FLAT 2.00% OFF',
    discountValue: 2.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹10,000 per month',
    denominations: [100, 250, 500, 1000, 2000, 5000, 10000],
    description: 'Amazon Pay Gift Cards can be redeemed across millions of products on Amazon.in. Ideal for birthdays, festive gifting, and self-use for instant shopping savings.',
    isActive: true,
  },
  {
    id: 'flipkart',
    name: 'Flipkart',
    shortName: 'FLIPKART',
    category: 'popular',
    bg: '#2874F0',
    cardGradient: 'linear-gradient(135deg, #2874F0 0%, #1742a0 100%)',
    textColor: '#fff',
    discount: '2.50% Off',
    discountLabel: 'FLAT 2.50% OFF',
    discountValue: 2.5,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹15,000 per month',
    denominations: [100, 250, 500, 1000, 2000, 5000],
    description: 'Flipkart Gift Cards offer flexibility to shop across 80+ million products in 80+ categories on Flipkart.',
    isActive: true,
  },
  {
    id: 'myntra',
    name: 'Myntra',
    shortName: 'MYNTRA',
    category: 'popular',
    bg: '#FF3F6C',
    cardGradient: 'linear-gradient(135deg, #FF3F6C 0%, #c2185b 100%)',
    textColor: '#fff',
    discount: '5.20% Off',
    discountLabel: 'FLAT 5.20% OFF',
    discountValue: 5.2,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹20,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'Myntra is India’s premier fashion destination. Gift card holders can shop the latest trends in clothing, footwear, and accessories.',
    isActive: true,
  },
  {
    id: 'swiggy',
    name: 'Swiggy',
    shortName: 'SWIGGY',
    category: 'popular',
    bg: '#FC8019',
    cardGradient: 'linear-gradient(135deg, #FC8019 0%, #d85c00 100%)',
    textColor: '#fff',
    discount: '4.10% Off',
    discountLabel: 'FLAT 4.10% OFF',
    discountValue: 4.1,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹10,000 per month',
    denominations: [100, 250, 500, 1000],
    description: 'Swiggy Money vouchers work seamlessly for Food delivery, Instamart groceries, Dineout dining, and Genie errands.',
    isActive: true,
  },
  {
    id: 'zomato',
    name: 'Zomato',
    shortName: 'ZOMATO',
    category: 'popular',
    bg: '#CB202D',
    cardGradient: 'linear-gradient(135deg, #CB202D 0%, #8e101b 100%)',
    textColor: '#fff',
    discount: '3.80% Off',
    discountLabel: 'FLAT 3.80% OFF',
    discountValue: 3.8,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹10,000 per month',
    denominations: [100, 250, 500, 1000],
    description: 'Zomato Gift Cards allow you to order food from top restaurants across India or pay your dining bills via Zomato Pay.',
    isActive: true,
  },
  {
    id: 'blinkit',
    name: 'Blinkit',
    shortName: 'BLINKIT',
    category: 'popular',
    bg: '#F8CB46',
    cardGradient: 'linear-gradient(135deg, #F8CB46 0%, #d49c00 100%)',
    textColor: '#1a1a1a',
    discount: '3.20% Off',
    discountLabel: 'FLAT 3.20% OFF',
    discountValue: 3.2,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹10,000 per month',
    denominations: [100, 250, 500, 1000],
    description: 'Blinkit delivers 10,000+ grocery and household items in 10 minutes. Use gift cards for daily staples and fresh produce.',
    isActive: true,
  },
  {
    id: 'zepto',
    name: 'Zepto',
    shortName: 'ZEPTO',
    category: 'popular',
    bg: '#5A189A',
    cardGradient: 'linear-gradient(135deg, #5A189A 0%, #370669 100%)',
    textColor: '#fff',
    discount: '3.50% Off',
    discountLabel: 'FLAT 3.50% OFF',
    discountValue: 3.5,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹10,000 per month',
    denominations: [100, 250, 500, 1000],
    description: 'Zepto 10-minute grocery delivery gift card. Instant cashback and savings on grocery essentials.',
    isActive: true,
  },
  {
    id: 'ajio',
    name: 'AJIO',
    shortName: 'AJIO',
    category: 'popular',
    bg: '#2C4152',
    cardGradient: 'linear-gradient(135deg, #2C4152 0%, #15222c 100%)',
    textColor: '#fff',
    discount: '6.50% Off',
    discountLabel: 'FLAT 6.50% OFF',
    discountValue: 6.5,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹20,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'AJIO is Reliance’s digital commerce fashion destination with trendiest international and indie labels.',
    isActive: true,
  },
  {
    id: 'bookmyshow',
    name: 'BookMyShow',
    shortName: 'BOOKMYSHOW',
    category: 'popular',
    bg: '#ED1B24',
    cardGradient: 'linear-gradient(135deg, #ED1B24 0%, #a00b12 100%)',
    textColor: '#fff',
    discount: '3.49% Off',
    discountLabel: 'FLAT 3.49% OFF',
    discountValue: 3.49,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹25,000 per month',
    denominations: [250, 500, 1000, 2000],
    description: 'BookMyShow gift cards for movies, plays, sports events, and musical concerts.',
    isActive: true,
  },
  {
    id: 'bigbasket',
    name: 'BigBasket',
    shortName: 'BIGBASKET',
    category: 'popular',
    bg: '#84C225',
    cardGradient: 'linear-gradient(135deg, #84C225 0%, #5a8a12 100%)',
    textColor: '#fff',
    discount: '2.61% Off',
    discountLabel: 'FLAT 2.61% OFF',
    discountValue: 2.61,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹20,000 per month',
    denominations: [250, 500, 1000, 2000],
    description: 'BigBasket offers 35,000+ products delivered to your doorstep at discounted prices.',
    isActive: true,
  },
  {
    id: 'nykaa',
    name: 'Nykaa',
    shortName: 'NYKAA',
    category: 'popular',
    bg: '#FC2779',
    cardGradient: 'linear-gradient(135deg, #FC2779 0%, #b5004e 100%)',
    textColor: '#fff',
    discount: '4.62% Off',
    discountLabel: 'FLAT 4.62% OFF',
    discountValue: 4.62,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹25,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'Nykaa gift card for beauty, wellness, cosmetics, and skincare products.',
    isActive: true,
  },
  {
    id: 'makemytrip',
    name: 'MakeMyTrip',
    shortName: 'MAKEMYTRIP',
    category: 'popular',
    bg: '#E8334A',
    cardGradient: 'linear-gradient(135deg, #E8334A 0%, #a51b2d 100%)',
    textColor: '#fff',
    discount: '4.89% Off',
    discountLabel: 'FLAT 4.89% OFF',
    discountValue: 4.89,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹1,00,000 per month',
    denominations: [1000, 2000, 5000, 10000],
    description: 'MakeMyTrip gift vouchers for domestic and international flights, luxury hotels, and holidays.',
    isActive: true,
  },

  // FOOD & DINING
  {
    id: 'dominos',
    name: 'Domino’s Pizza',
    shortName: 'DOMINOS',
    category: 'food',
    bg: '#005596',
    cardGradient: 'linear-gradient(135deg, #005596 0%, #003058 100%)',
    textColor: '#fff',
    discount: '6.00% Off',
    discountLabel: 'FLAT 6.00% OFF',
    discountValue: 6.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'Hot, fresh pizza delivered in 30 minutes or dine-in across 1500+ Domino’s restaurants.',
    isActive: true,
  },
  {
    id: 'kfc',
    name: 'KFC',
    shortName: 'KFC',
    category: 'food',
    bg: '#E4002B',
    cardGradient: 'linear-gradient(135deg, #E4002B 0%, #8b001a 100%)',
    textColor: '#fff',
    discount: '5.00% Off',
    discountLabel: 'FLAT 5.00% OFF',
    discountValue: 5.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'Finger lickin’ good fried chicken, burgers, and buckets at KFC outlets and online.',
    isActive: true,
  },
  {
    id: 'pizzahut',
    name: 'Pizza Hut',
    shortName: 'PIZZA HUT',
    category: 'food',
    bg: '#EE3124',
    cardGradient: 'linear-gradient(135deg, #EE3124 0%, #8f170f 100%)',
    textColor: '#fff',
    discount: '5.50% Off',
    discountLabel: 'FLAT 5.50% OFF',
    discountValue: 5.5,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'Delicious pan pizzas, pasta, and sides for dine-in and online ordering.',
    isActive: true,
  },
  {
    id: 'starbucks',
    name: 'Starbucks',
    shortName: 'STARBUCKS',
    category: 'food',
    bg: '#00704A',
    cardGradient: 'linear-gradient(135deg, #00704A 0%, #00452e 100%)',
    textColor: '#fff',
    discount: '3.00% Off',
    discountLabel: 'FLAT 3.00% OFF',
    discountValue: 3.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [500, 1000, 2000],
    description: 'Premium handcrafted coffees, frappes, and snacks across Starbucks India stores.',
    isActive: true,
  },
  {
    id: 'subway',
    name: 'Subway',
    shortName: 'SUBWAY',
    category: 'food',
    bg: '#008C15',
    cardGradient: 'linear-gradient(135deg, #008C15 0%, #00500c 100%)',
    textColor: '#fff',
    discount: '4.50% Off',
    discountLabel: 'FLAT 4.50% OFF',
    discountValue: 4.5,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'Fresh sub sandwiches, wraps, and salads customized to your choice.',
    isActive: true,
  },
  {
    id: 'mcdonalds',
    name: 'McDonald’s',
    shortName: 'MCDONALDS',
    category: 'food',
    bg: '#DA291C',
    cardGradient: 'linear-gradient(135deg, #DA291C 0%, #87140b 100%)',
    textColor: '#fff',
    discount: '4.00% Off',
    discountLabel: 'FLAT 4.00% OFF',
    discountValue: 4.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'Burgers, fries, McFlurry, and McCafe beverages across McDonald’s restaurants.',
    isActive: true,
  },

  // FASHION & APPAREL
  {
    id: 'firstcry',
    name: 'FirstCry',
    shortName: 'FIRSTCRY',
    category: 'fashion',
    bg: '#f43f5e',
    cardGradient: 'linear-gradient(135deg, #f43f5e 0%, #be123c 100%)',
    textColor: '#fff',
    discount: '4.00% Off',
    discountLabel: 'FLAT 4.00% OFF',
    discountValue: 4.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹15,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'Asia’s largest online shopping platform for baby and kids products, toys, and mom care.',
    isActive: true,
  },
  {
    id: 'tatacliq',
    name: 'Tata CLiQ',
    shortName: 'TATA CLIQ',
    category: 'fashion',
    bg: '#0F0F0F',
    cardGradient: 'linear-gradient(135deg, #0F0F0F 0%, #303030 100%)',
    textColor: '#fff',
    discount: '3.55% Off',
    discountLabel: 'FLAT 3.55% OFF',
    discountValue: 3.55,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹20,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'Curated luxury fashion, electronics, footwear, and beauty products from the house of Tata.',
    isActive: true,
  },
  {
    id: 'jockey',
    name: 'Jockey',
    shortName: 'JOCKEY',
    category: 'fashion',
    bg: '#111827',
    cardGradient: 'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
    textColor: '#fff',
    discount: '4.54% Off',
    discountLabel: 'FLAT 4.54% OFF',
    discountValue: 4.54,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹15,000 per month',
    denominations: [500, 1000, 2000, 3000],
    description: 'World’s iconic innerwear, activewear, loungewear, and thermals brand since 1876.',
    isActive: true,
  },

  // GROCERY & ESSENTIALS
  {
    id: 'jiomart',
    name: 'JioMart',
    shortName: 'JIOMART',
    category: 'grocery',
    bg: '#003399',
    cardGradient: 'linear-gradient(135deg, #003399 0%, #001f5c 100%)',
    textColor: '#fff',
    discount: '2.00% Off',
    discountLabel: 'FLAT 2.00% OFF',
    discountValue: 2.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹15,000 per month',
    denominations: [250, 500, 1000, 2000],
    description: 'Reliance JioMart grocery platform offering lowest prices on daily kitchen needs.',
    isActive: true,
  },
  {
    id: 'healthkart',
    name: 'HealthKart',
    shortName: 'HEALTHKART',
    category: 'grocery',
    bg: '#0f2e59',
    cardGradient: 'linear-gradient(135deg, #0f2e59 0%, #ff5722 100%)',
    textColor: '#fff',
    discount: '5.50% Off',
    discountLabel: 'FLAT 5.50% OFF',
    discountValue: 5.5,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹15,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'India’s top health & nutrition platform for whey protein, vitamins, and supplements.',
    isActive: true,
  },

  // HOME & LIVING
  {
    id: 'ikea',
    name: 'IKEA',
    shortName: 'IKEA',
    category: 'home',
    bg: '#0058A3',
    cardGradient: 'linear-gradient(135deg, #0058A3 0%, #003a6b 100%)',
    textColor: '#fff',
    discount: '2.50% Off',
    discountLabel: 'FLAT 2.50% OFF',
    discountValue: 2.5,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹50,000 per month',
    denominations: [500, 1000, 2000, 5000, 10000],
    description: 'World’s leader in modern Swedish furniture, home decor, cookware, and smart lighting.',
    isActive: true,
  },
  {
    id: 'urbanladder',
    name: 'Urban Ladder',
    shortName: 'URBAN LADDER',
    category: 'home',
    bg: '#E87722',
    cardGradient: 'linear-gradient(135deg, #E87722 0%, #a84e10 100%)',
    textColor: '#fff',
    discount: '4.00% Off',
    discountLabel: 'FLAT 4.00% OFF',
    discountValue: 4.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹50,000 per month',
    denominations: [1000, 2000, 5000, 10000],
    description: 'Premium curated solid wood furniture, sofas, beds, and stylish home decor pieces.',
    isActive: true,
  },

  // GAMING
  {
    id: 'steam',
    name: 'Steam',
    shortName: 'STEAM',
    category: 'gaming',
    bg: '#1B2838',
    cardGradient: 'linear-gradient(135deg, #1B2838 0%, #0d1318 100%)',
    textColor: '#fff',
    discount: '3.00% Off',
    discountLabel: 'FLAT 3.00% OFF',
    discountValue: 3.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: null,
    denominations: [250, 500, 1000, 2000],
    description: 'Instant Steam Wallet top-up for 50,000+ PC games and DLCs across Steam India.',
    isActive: true,
  },
  {
    id: 'playstation',
    name: 'PlayStation',
    shortName: 'PLAYSTATION',
    category: 'gaming',
    bg: '#003087',
    cardGradient: 'linear-gradient(135deg, #003087 0%, #001a50 100%)',
    textColor: '#fff',
    discount: '3.50% Off',
    discountLabel: 'FLAT 3.50% OFF',
    discountValue: 3.5,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: null,
    denominations: [250, 500, 1000, 2000],
    description: 'PlayStation Network PSN Wallet cards for PS4 and PS5 games, add-ons, and PS Plus.',
    isActive: true,
  },
  {
    id: 'bgmi',
    name: 'BGMI UC',
    shortName: 'BGMI UC',
    category: 'gaming',
    bg: '#F5A623',
    cardGradient: 'linear-gradient(135deg, #F5A623 0%, #b87100 100%)',
    textColor: '#fff',
    discount: '5.00% Off',
    discountLabel: 'FLAT 5.00% OFF',
    discountValue: 5.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: null,
    currencySymbol: 'UC',
    currencyLabel: 'UC',
    denominations: [60, 125, 325, 660, 1800],
    description: 'Battlegrounds Mobile India UC recharge code with instant delivery to account.',
    isActive: true,
  },
  {
    id: 'valorant',
    name: 'Valorant Points',
    shortName: 'VALORANT',
    category: 'gaming',
    bg: '#FF4655',
    cardGradient: 'linear-gradient(135deg, #FF4655 0%, #b81c29 100%)',
    textColor: '#fff',
    discount: '4.00% Off',
    discountLabel: 'FLAT 4.00% OFF',
    discountValue: 4.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: null,
    denominations: [475, 1000, 2050, 3650, 5350],
    description: 'Riot Games Valorant Points (VP) for weapon skins, battle passes, and radianite.',
    isActive: true,
  },
  {
    id: 'roblox',
    name: 'Roblox Robux',
    shortName: 'ROBLOX',
    category: 'gaming',
    bg: '#000000',
    cardGradient: 'linear-gradient(135deg, #000000 0%, #292929 100%)',
    textColor: '#fff',
    discount: '3.00% Off',
    discountLabel: 'FLAT 3.00% OFF',
    discountValue: 3.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: null,
    currencySymbol: 'Robux',
    currencyLabel: 'Robux',
    denominations: [400, 800, 2000],
    description: 'Roblox gift card for in-game currency Robux and avatar shop upgrades.',
    isActive: true,
  },

  // E-COMMERCE & ENTERTAINMENT
  {
    id: 'croma',
    name: 'Croma',
    shortName: 'CROMA',
    category: 'ecom',
    bg: '#009775',
    cardGradient: 'linear-gradient(135deg, #009775 0%, #005743 100%)',
    textColor: '#fff',
    discount: '3.00% Off',
    discountLabel: 'FLAT 3.00% OFF',
    discountValue: 3.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹25,000 per month',
    denominations: [500, 1000, 2000, 5000],
    description: 'Tata Croma multi-brand electronics retail stores and online shopping vouchers.',
    isActive: true,
  },
  {
    id: 'pvr',
    name: 'PVR Cinemas',
    shortName: 'PVR',
    category: 'ecom',
    bg: '#F37023',
    cardGradient: 'linear-gradient(135deg, #F37023 0%, #b84c0c 100%)',
    textColor: '#fff',
    discount: '5.00% Off',
    discountLabel: 'FLAT 5.00% OFF',
    discountValue: 5.0,
    discountType: 'off',
    usageType: 'both',
    purchaseLimit: '₹10,000 per month',
    denominations: [250, 500, 1000],
    description: 'India’s largest cinema chain for movie tickets, gourmet food, and recliners.',
    isActive: true,
  },
  {
    id: 'snapdeal',
    name: 'Snapdeal',
    shortName: 'SNAPDEAL',
    category: 'ecom',
    bg: '#E40046',
    cardGradient: 'linear-gradient(135deg, #E40046 0%, #8b002b 100%)',
    textColor: '#fff',
    discount: '4.00% Off',
    discountLabel: 'FLAT 4.00% OFF',
    discountValue: 4.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹15,000 per month',
    denominations: [250, 500, 1000, 2000],
    description: 'Value e-commerce shopping platform for fashion, home goods, and daily lifestyle.',
    isActive: true,
  },
  {
    id: 'meesho',
    name: 'Meesho',
    shortName: 'MEESHO',
    category: 'ecom',
    bg: '#54045b',
    cardGradient: 'linear-gradient(135deg, #54045b 0%, #9c27b0 100%)',
    textColor: '#fff',
    discount: '3.00% Off',
    discountLabel: 'FLAT 3.00% OFF',
    discountValue: 3.0,
    discountType: 'off',
    usageType: 'online',
    purchaseLimit: '₹15,000 per month',
    denominations: [250, 500, 1000],
    description: 'India’s fastest-growing marketplace for unbranded fashion and home essentials.',
    isActive: true,
  },
];

// In-memory catalog state
let BRANDS_STORE = [...INITIAL_BRANDS];

// ── SSE Client Registry ───────────────────────────────────────────────────────
const sseClients = new Set();

function broadcastSnapshot() {
  const payload = `data: ${JSON.stringify({
    type:   'snapshot',
    brands: BRANDS_STORE,
    count:  BRANDS_STORE.length,
    ts:     Date.now(),
  })}\n\n`;
  for (const client of sseClients) {
    try { client.write(payload); }
    catch { sseClients.delete(client); }
  }
}

// ── GET /api/gift-cards/stream  (SSE) ─────────────────────────────────────────
router.get('/stream', (req, res) => {
  res.setHeader('Content-Type',  'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection',    'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders();

  sseClients.add(res);

  // Send current catalog snapshot immediately
  res.write(`data: ${JSON.stringify({
    type:   'snapshot',
    brands: BRANDS_STORE,
    count:  BRANDS_STORE.length,
    ts:     Date.now(),
  })}\n\n`);

  const hb = setInterval(() => {
    try { res.write(': ka\n\n'); }
    catch { sseClients.delete(res); clearInterval(hb); }
  }, 20_000);

  req.on('close', () => {
    sseClients.delete(res);
    clearInterval(hb);
  });
});

// ── GET /api/gift-cards  (List all active brands) ─────────────────────────────
router.get('/', (req, res) => {
  const { category, search } = req.query;
  let results = [...BRANDS_STORE];

  if (category && category !== 'all') {
    results = results.filter(b => b.category === category);
  }
  if (search) {
    const q = search.toLowerCase();
    results = results.filter(b => b.name.toLowerCase().includes(q) || b.shortName.toLowerCase().includes(q));
  }

  res.json({
    success: true,
    count: results.length,
    total: BRANDS_STORE.length,
    data: results,
    ts: Date.now(),
  });
});

// ── GET /api/gift-cards/:id  (Single brand details) ───────────────────────────
router.get('/:id', (req, res) => {
  const brand = BRANDS_STORE.find(b => b.id === req.params.id);
  if (!brand) {
    return res.status(404).json({ success: false, error: 'Gift card brand not found.' });
  }
  res.json({ success: true, data: brand });
});

// ── POST /api/gift-cards  (Admin creates new brand) ───────────────────────────
router.post('/', (req, res) => {
  try {
    const { name, category, discountValue, discountType, denominations, bg, description } = req.body;
    if (!name || discountValue === undefined) {
      return res.status(400).json({ success: false, error: 'Brand name and discount value are required.' });
    }

    const id = req.body.id || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const existing = BRANDS_STORE.find(b => b.id === id);
    if (existing) {
      return res.status(400).json({ success: false, error: `Brand with ID "${id}" already exists.` });
    }

    const dVal = parseFloat(discountValue) || 0;
    const dType = discountType || 'off';
    const parsedDenoms = Array.isArray(denominations)
      ? denominations.map(Number)
      : typeof denominations === 'string'
      ? denominations.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n) && n > 0)
      : [250, 500, 1000, 2000];

    const brandBg = bg || '#4f46e5';

    const newBrand = {
      id,
      name,
      shortName: (req.body.shortName || name).toUpperCase(),
      category: (category || 'popular').toLowerCase(),
      bg: brandBg,
      cardGradient: req.body.cardGradient || `linear-gradient(135deg, ${brandBg} 0%, #1e1b4b 100%)`,
      textColor: req.body.textColor || '#fff',
      discount: `${dVal.toFixed(2)}% ${dType === 'off' ? 'Off' : 'Cashback'}`,
      discountLabel: `FLAT ${dVal.toFixed(2)}% ${dType === 'off' ? 'OFF' : 'CASHBACK'}`,
      discountValue: dVal,
      discountType: dType,
      usageType: req.body.usageType || 'online',
      purchaseLimit: req.body.purchaseLimit || '₹25,000 per month',
      denominations: parsedDenoms.length ? parsedDenoms : [250, 500, 1000, 2000],
      description: description || `${name} official digital gift card with instant delivery via email.`,
      isActive: req.body.isActive !== undefined ? Boolean(req.body.isActive) : true,
    };

    BRANDS_STORE.unshift(newBrand);

    // Broadcast instant update to all connected clients
    broadcastSnapshot();

    res.status(201).json({
      success: true,
      message: 'Gift Card brand added to catalog successfully.',
      brand: newBrand,
      totalBrands: BRANDS_STORE.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── PUT /api/gift-cards/:id  (Admin updates brand) ────────────────────────────
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const brand = BRANDS_STORE.find(b => b.id === id);
    if (!brand) {
      return res.status(404).json({ success: false, error: 'Brand not found.' });
    }

    const { name, category, discountValue, discountType, denominations, bg, description, isActive } = req.body;

    if (name !== undefined) brand.name = name;
    if (category !== undefined) brand.category = category.toLowerCase();
    if (bg !== undefined) {
      brand.bg = bg;
      brand.cardGradient = `linear-gradient(135deg, ${bg} 0%, #111827 100%)`;
    }
    if (description !== undefined) brand.description = description;
    if (isActive !== undefined) brand.isActive = Boolean(isActive);

    if (discountValue !== undefined) {
      const dVal = parseFloat(discountValue) || 0;
      const dType = discountType || brand.discountType;
      brand.discountValue = dVal;
      brand.discountType = dType;
      brand.discount = `${dVal.toFixed(2)}% ${dType === 'off' ? 'Off' : 'Cashback'}`;
      brand.discountLabel = `FLAT ${dVal.toFixed(2)}% ${dType === 'off' ? 'OFF' : 'CASHBACK'}`;
    }

    if (denominations !== undefined) {
      brand.denominations = Array.isArray(denominations)
        ? denominations.map(Number)
        : typeof denominations === 'string'
        ? denominations.split(',').map(s => Number(s.trim())).filter(n => !isNaN(n) && n > 0)
        : brand.denominations;
    }

    broadcastSnapshot();

    res.json({
      success: true,
      message: 'Gift Card brand updated in real time.',
      brand,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ── DELETE /api/gift-cards/:id  (Admin removes brand) ─────────────────────────
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const idx = BRANDS_STORE.findIndex(b => b.id === id);
    if (idx === -1) {
      return res.status(404).json({ success: false, error: 'Brand not found.' });
    }

    BRANDS_STORE.splice(idx, 1);
    broadcastSnapshot();

    res.json({
      success: true,
      message: 'Gift Card brand removed from catalog in real time.',
      totalBrands: BRANDS_STORE.length,
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

export default router;
