/**
 * SmartCart AI - Demonstration Dataset
 * Realistic sample products and timestamped price histories for Indian e-commerce testing.
 * All entries are transparently labeled as SAMPLE_DEMO.
 */

import { DATA_SOURCES } from './constants.js';

// Helper to generate timestamps relative to current time
const now = Date.now();
const DAY_MS = 24 * 60 * 60 * 1000;

export const SAMPLE_PRODUCTS = [
  {
    id: 'demo-sony-wh1000xm5',
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    asin: 'B09XS7JWHH',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B09XS7JWHH',
    currency: 'INR',
    currencySymbol: '₹',
    currentPrice: 24990,
    listPrice: 34990,
    rating: 4.6,
    reviewCount: 4210,
    imageUrl: 'https://m.media-amazon.com/images/I/61+ElTtcjEL._SL1500_.jpg',
    category: 'Electronics',
    specs: {
      brand: 'Sony',
      model: 'WH-1000XM5',
      color: 'Black',
      connectivity: 'Bluetooth 5.2 / LDAC',
      batteryLife: '30 hours',
      warranty: '1 Year Manufacturer'
    },
    charges: {
      couponDiscount: 1500, // ₹1500 clip coupon available
      bankDiscount: 1250,   // HDFC/ICICI card discount
      shippingFee: 0,
      deliverySpeed: 'Prime Next Day',
      applicableTaxesIncluded: true
    },
    dataSource: DATA_SOURCES.SAMPLE_DEMO,
    lastChecked: now - 15 * 60 * 1000, // 15 mins ago
    // Price history across last 60 days showing genuine price drop
    priceHistory: [
      { timestamp: now - 60 * DAY_MS, price: 29990, store: 'Amazon India' },
      { timestamp: now - 50 * DAY_MS, price: 29990, store: 'Amazon India' },
      { timestamp: now - 40 * DAY_MS, price: 28990, store: 'Amazon India' },
      { timestamp: now - 30 * DAY_MS, price: 29990, store: 'Amazon India' },
      { timestamp: now - 20 * DAY_MS, price: 27990, store: 'Amazon India' },
      { timestamp: now - 10 * DAY_MS, price: 26990, store: 'Amazon India' },
      { timestamp: now - 3 * DAY_MS,  price: 25490, store: 'Amazon India' },
      { timestamp: now - 0 * DAY_MS,  price: 24990, store: 'Amazon India' }
    ]
  },

  {
    id: 'demo-iphone-15-128gb',
    title: 'Apple iPhone 15 (128 GB) - Black',
    asin: 'B0CHX1W1XY',
    store: 'Flipkart',
    storeDomain: 'flipkart.com',
    url: 'https://www.flipkart.com/apple-iphone-15-black-128-gb/p/itm6ac6485515ae4',
    currency: 'INR',
    currencySymbol: '₹',
    currentPrice: 67990,
    listPrice: 79900,
    rating: 4.7,
    reviewCount: 18450,
    imageUrl: 'https://m.media-amazon.com/images/I/71657TiFeHL._SL1500_.jpg',
    category: 'Smartphones',
    specs: {
      brand: 'Apple',
      model: 'iPhone 15',
      storage: '128 GB',
      ram: '6 GB',
      color: 'Black',
      display: '6.1 inch Super Retina XDR',
      warranty: '1 Year Apple Care'
    },
    charges: {
      couponDiscount: 0,
      bankDiscount: 2000,
      shippingFee: 99, // Packaging / handling charge
      deliverySpeed: '2 Days',
      applicableTaxesIncluded: true
    },
    dataSource: DATA_SOURCES.SAMPLE_DEMO,
    lastChecked: now - 45 * 60 * 1000,
    // Price history demonstrating artificial price spike before sale
    // Price was 65,000, then spiked to 74,990 right before "Great Festival" to claim huge discount to 67,990!
    priceHistory: [
      { timestamp: now - 60 * DAY_MS, price: 65499, store: 'Flipkart' },
      { timestamp: now - 45 * DAY_MS, price: 64999, store: 'Flipkart' },
      { timestamp: now - 30 * DAY_MS, price: 65000, store: 'Flipkart' },
      { timestamp: now - 14 * DAY_MS, price: 65000, store: 'Flipkart' },
      { timestamp: now - 7 * DAY_MS,  price: 74900, store: 'Flipkart' }, // Pre-sale artificial spike!
      { timestamp: now - 3 * DAY_MS,  price: 72990, store: 'Flipkart' },
      { timestamp: now - 0 * DAY_MS,  price: 67990, store: 'Flipkart' }  // Advertised as "mega deal"
    ]
  },

  {
    id: 'demo-oneplus-nord-ce3',
    title: 'OnePlus Nord CE 3 Lite 5G (Chromatic Gray, 8GB RAM, 128GB)',
    asin: 'B0BY8JZ22K',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B0BY8JZ22K',
    currency: 'INR',
    currencySymbol: '₹',
    currentPrice: 19999,
    listPrice: 20999,
    rating: 4.2,
    reviewCount: 31200,
    imageUrl: 'https://m.media-amazon.com/images/I/61QRgOgBx0L._SL1500_.jpg',
    category: 'Smartphones',
    specs: {
      brand: 'OnePlus',
      model: 'Nord CE 3 Lite 5G',
      storage: '128 GB',
      ram: '8 GB',
      color: 'Chromatic Gray',
      batteryLife: '5000 mAh / 67W SuperVOOC',
      warranty: '1 Year Manufacturer'
    },
    charges: {
      couponDiscount: 500,
      bankDiscount: 1000,
      shippingFee: 0,
      deliverySpeed: 'Standard 3 Days',
      applicableTaxesIncluded: true
    },
    dataSource: DATA_SOURCES.SAMPLE_DEMO,
    lastChecked: now - 120 * 60 * 1000,
    // Steady, stable price
    priceHistory: [
      { timestamp: now - 60 * DAY_MS, price: 19999, store: 'Amazon India' },
      { timestamp: now - 45 * DAY_MS, price: 19999, store: 'Amazon India' },
      { timestamp: now - 30 * DAY_MS, price: 19499, store: 'Amazon India' },
      { timestamp: now - 15 * DAY_MS, price: 19999, store: 'Amazon India' },
      { timestamp: now - 5 * DAY_MS,  price: 19999, store: 'Amazon India' },
      { timestamp: now - 0 * DAY_MS,  price: 19999, store: 'Amazon India' }
    ]
  },

  {
    id: 'demo-kindle-paperwhite',
    title: 'Kindle Paperwhite (16 GB) – 6.8" display with adjustable warm light',
    asin: 'B08N3TCP2F',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B08N3TCP2F',
    currency: 'INR',
    currencySymbol: '₹',
    currentPrice: 14999,
    listPrice: 14999,
    rating: 4.5,
    reviewCount: 8900,
    imageUrl: 'https://m.media-amazon.com/images/I/61WfQ8t3WpL._SL1000_.jpg',
    category: 'E-Readers',
    specs: {
      brand: 'Amazon',
      model: 'Kindle Paperwhite 11th Gen',
      storage: '16 GB',
      screen: '6.8 inch 300 ppi glare-free',
      batteryLife: 'Up to 10 weeks',
      waterproof: 'IPX8 rated'
    },
    charges: {
      couponDiscount: 0,
      bankDiscount: 0,
      shippingFee: 0,
      deliverySpeed: 'Prime Two Day',
      applicableTaxesIncluded: true
    },
    dataSource: DATA_SOURCES.SAMPLE_DEMO,
    lastChecked: now - 300 * 60 * 1000,
    // Currently at top of its historical range, festive drop expected
    priceHistory: [
      { timestamp: now - 90 * DAY_MS, price: 11999, store: 'Amazon India' },
      { timestamp: now - 75 * DAY_MS, price: 12499, store: 'Amazon India' },
      { timestamp: now - 60 * DAY_MS, price: 14999, store: 'Amazon India' },
      { timestamp: now - 45 * DAY_MS, price: 14999, store: 'Amazon India' },
      { timestamp: now - 30 * DAY_MS, price: 13999, store: 'Amazon India' },
      { timestamp: now - 15 * DAY_MS, price: 14999, store: 'Amazon India' },
      { timestamp: now - 0 * DAY_MS,  price: 14999, store: 'Amazon India' }
    ]
  }
];

export function getSampleProductById(id) {
  return SAMPLE_PRODUCTS.find(p => p.id === id) || SAMPLE_PRODUCTS[0];
}

export function getDefaultSampleProduct() {
  return SAMPLE_PRODUCTS[0];
}
