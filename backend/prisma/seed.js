/**
 * SmartCart AI — Prisma Database Seed Script
 * Populates the database with realistic demonstration data matching the extension's sample-data.js
 * Run: node prisma/seed.js
 */

import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const DAY_MS = 24 * 60 * 60 * 1000;
const now = Date.now();

const sampleProducts = [
  {
    externalId: 'B09XS7JWHH',
    title: 'Sony WH-1000XM5 Wireless Noise Cancelling Headphones',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B09XS7JWHH',
    category: 'Electronics',
    brand: 'Sony',
    modelNumber: 'WH-1000XM5',
    imageUrl: 'https://m.media-amazon.com/images/I/61+ElTtcjEL._SL1500_.jpg',
    currencyCode: 'INR',
    observations: [
      { price: 29990, listPrice: 34990, daysAgo: 60, source: 'sample' },
      { price: 29990, listPrice: 34990, daysAgo: 50, source: 'sample' },
      { price: 28990, listPrice: 34990, daysAgo: 40, source: 'sample' },
      { price: 29990, listPrice: 34990, daysAgo: 30, source: 'sample' },
      { price: 27990, listPrice: 34990, daysAgo: 20, source: 'sample' },
      { price: 26990, listPrice: 34990, daysAgo: 10, source: 'sample' },
      { price: 25490, listPrice: 34990, daysAgo: 3,  source: 'sample' },
      { price: 24990, listPrice: 34990, daysAgo: 0,  source: 'sample' },
    ]
  },
  {
    externalId: 'B0CHX1W1XY',
    title: 'Apple iPhone 15 (128 GB) - Black',
    store: 'Flipkart',
    storeDomain: 'flipkart.com',
    url: 'https://www.flipkart.com/apple-iphone-15/p/B0CHX1W1XY',
    category: 'Smartphones',
    brand: 'Apple',
    modelNumber: 'iPhone 15',
    imageUrl: 'https://m.media-amazon.com/images/I/71657TiFeHL._SL1500_.jpg',
    currencyCode: 'INR',
    observations: [
      { price: 65499, listPrice: 79900, daysAgo: 60, source: 'sample' },
      { price: 64999, listPrice: 79900, daysAgo: 45, source: 'sample' },
      { price: 65000, listPrice: 79900, daysAgo: 30, source: 'sample' },
      { price: 65000, listPrice: 79900, daysAgo: 14, source: 'sample' },
      { price: 74900, listPrice: 79900, daysAgo: 7,  source: 'sample' }, // Pre-sale spike
      { price: 72990, listPrice: 79900, daysAgo: 3,  source: 'sample' },
      { price: 67990, listPrice: 79900, daysAgo: 0,  source: 'sample' },
    ]
  },
  {
    externalId: 'B0BY8JZ22K',
    title: 'OnePlus Nord CE 3 Lite 5G (Chromatic Gray, 8GB RAM, 128GB)',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B0BY8JZ22K',
    category: 'Smartphones',
    brand: 'OnePlus',
    modelNumber: 'Nord CE 3 Lite 5G',
    imageUrl: 'https://m.media-amazon.com/images/I/61QRgOgBx0L._SL1500_.jpg',
    currencyCode: 'INR',
    observations: [
      { price: 19999, listPrice: 20999, daysAgo: 60, source: 'sample' },
      { price: 19999, listPrice: 20999, daysAgo: 45, source: 'sample' },
      { price: 19499, listPrice: 20999, daysAgo: 30, source: 'sample' },
      { price: 19999, listPrice: 20999, daysAgo: 15, source: 'sample' },
      { price: 19999, listPrice: 20999, daysAgo: 5,  source: 'sample' },
      { price: 19999, listPrice: 20999, daysAgo: 0,  source: 'sample' },
    ]
  },
  {
    externalId: 'B08N3TCP2F',
    title: 'Kindle Paperwhite (16 GB) – 6.8" display with adjustable warm light',
    store: 'Amazon India',
    storeDomain: 'amazon.in',
    url: 'https://www.amazon.in/dp/B08N3TCP2F',
    category: 'E-Readers',
    brand: 'Amazon',
    modelNumber: 'Kindle Paperwhite 11th Gen',
    imageUrl: 'https://m.media-amazon.com/images/I/61WfQ8t3WpL._SL1000_.jpg',
    currencyCode: 'INR',
    observations: [
      { price: 11999, listPrice: 14999, daysAgo: 90, source: 'sample' },
      { price: 12499, listPrice: 14999, daysAgo: 75, source: 'sample' },
      { price: 14999, listPrice: 14999, daysAgo: 60, source: 'sample' },
      { price: 14999, listPrice: 14999, daysAgo: 45, source: 'sample' },
      { price: 13999, listPrice: 14999, daysAgo: 30, source: 'sample' },
      { price: 14999, listPrice: 14999, daysAgo: 15, source: 'sample' },
      { price: 14999, listPrice: 14999, daysAgo: 0,  source: 'sample' },
    ]
  }
];

async function main() {
  console.log('🌱 Seeding SmartCart AI database...\n');

  for (const prod of sampleProducts) {
    const { observations, ...productData } = prod;

    // Upsert product
    const product = await prisma.product.upsert({
      where: { externalId: productData.externalId },
      update: { title: productData.title, updatedAt: new Date() },
      create: productData
    });

    console.log(`✅ Product: ${product.title} (${product.id})`);

    // Delete old sample observations to avoid duplicates on re-seed
    await prisma.priceObservation.deleteMany({
      where: { productId: product.id, source: 'sample' }
    });

    // Insert fresh price observations
    const obsData = observations.map(obs => ({
      productId: product.id,
      price: obs.price,
      listPrice: obs.listPrice,
      source: obs.source,
      checkedAt: new Date(now - obs.daysAgo * DAY_MS)
    }));

    await prisma.priceObservation.createMany({ data: obsData });
    console.log(`   ↳ Seeded ${obsData.length} price observations\n`);
  }

  console.log('✅ Database seeded successfully!');
  console.log('   Run: npx prisma studio   — to view data in a browser UI');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
