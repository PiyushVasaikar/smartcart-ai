/**
 * SmartCart AI Backend — Products Repository
 * All database access for products and price observations lives here.
 */

import { PrismaClient } from '@prisma/client';
import { createError } from '../middleware/errorHandler.js';

const prisma = new PrismaClient();

export async function getAllProducts({ page = 1, limit = 20, store, category } = {}) {
  const skip = (Math.max(1, page) - 1) * limit;
  const where = {};
  if (store) where.store = { contains: store };
  if (category) where.category = { contains: category };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: limit,
      orderBy: { updatedAt: 'desc' },
      include: {
        priceHistory: {
          orderBy: { checkedAt: 'desc' },
          take: 1
        },
        _count: { select: { priceHistory: true } }
      }
    }),
    prisma.product.count({ where })
  ]);

  return {
    products: products.map(p => ({
      ...p,
      currentPrice: p.priceHistory[0]?.price ?? null,
      observationCount: p._count.priceHistory,
      lastChecked: p.priceHistory[0]?.checkedAt ?? null
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
}

export async function getProductById(id) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      priceHistory: { orderBy: { checkedAt: 'asc' } }
    }
  });
  if (!product) throw createError(`Product not found: ${id}`, 404);
  return product;
}

export async function getProductByExternalId(externalId) {
  return prisma.product.findUnique({
    where: { externalId },
    include: {
      priceHistory: { orderBy: { checkedAt: 'asc' } }
    }
  });
}

export async function createProduct(data) {
  return prisma.product.create({ data });
}

export async function upsertProduct(data) {
  const { externalId, ...rest } = data;
  return prisma.product.upsert({
    where: { externalId },
    update: { ...rest, updatedAt: new Date() },
    create: { externalId, ...rest }
  });
}

export async function addPriceObservation({ productId, price, listPrice, source = 'live' }) {
  // First verify product exists
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw createError(`Product not found: ${productId}`, 404);

  return prisma.priceObservation.create({
    data: { productId, price, listPrice, source, checkedAt: new Date() }
  });
}

export async function getPriceHistory({ productId, days = 90 }) {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  return prisma.priceObservation.findMany({
    where: { productId, checkedAt: { gte: since } },
    orderBy: { checkedAt: 'asc' }
  });
}

export async function deleteProduct(id) {
  const product = await prisma.product.findUnique({ where: { id } });
  if (!product) throw createError(`Product not found: ${id}`, 404);
  await prisma.product.delete({ where: { id } });
  return { deleted: true, id };
}
