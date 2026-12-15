/**
 * SmartCart AI Backend — Watchlist Repository
 */

import { PrismaClient } from '@prisma/client';
import { createError } from '../middleware/errorHandler.js';

const prisma = new PrismaClient();

export async function getWatchlist() {
  return prisma.watchlistItem.findMany({
    where: { isActive: true },
    include: {
      product: {
        include: {
          priceHistory: { orderBy: { checkedAt: 'desc' }, take: 1 }
        }
      },
      alerts: {
        where: { isRead: false },
        orderBy: { triggeredAt: 'desc' },
        take: 3
      }
    },
    orderBy: { addedAt: 'desc' }
  });
}

export async function addToWatchlist({ productId, targetPrice }) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product) throw createError(`Product not found: ${productId}`, 404);

  return prisma.watchlistItem.upsert({
    where: { productId },
    update: { targetPrice, isActive: true, updatedAt: new Date() },
    create: { productId, targetPrice, isActive: true }
  });
}

export async function updateTargetPrice({ watchlistItemId, targetPrice }) {
  const item = await prisma.watchlistItem.findUnique({ where: { id: watchlistItemId } });
  if (!item) throw createError(`Watchlist item not found: ${watchlistItemId}`, 404);

  return prisma.watchlistItem.update({
    where: { id: watchlistItemId },
    data: { targetPrice, updatedAt: new Date() }
  });
}

export async function removeFromWatchlist(watchlistItemId) {
  const item = await prisma.watchlistItem.findUnique({ where: { id: watchlistItemId } });
  if (!item) throw createError(`Watchlist item not found: ${watchlistItemId}`, 404);

  await prisma.watchlistItem.delete({ where: { id: watchlistItemId } });
  return { deleted: true, id: watchlistItemId };
}

export async function getAlerts({ limit = 20, unreadOnly = false } = {}) {
  return prisma.alert.findMany({
    where: unreadOnly ? { isRead: false } : {},
    include: {
      watchlistItem: {
        include: { product: { select: { id: true, title: true, store: true, imageUrl: true, url: true } } }
      }
    },
    orderBy: { triggeredAt: 'desc' },
    take: limit
  });
}

export async function markAlertRead(alertId) {
  const alert = await prisma.alert.findUnique({ where: { id: alertId } });
  if (!alert) throw createError(`Alert not found: ${alertId}`, 404);

  return prisma.alert.update({
    where: { id: alertId },
    data: { isRead: true }
  });
}

export async function markAllAlertsRead() {
  return prisma.alert.updateMany({
    where: { isRead: false },
    data: { isRead: true }
  });
}

export async function createAlert({ watchlistItemId, type, message, triggeredPrice, targetPrice }) {
  // Duplicate alert prevention: don't re-alert within 6 hours for same item+type
  const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
  const existing = await prisma.alert.findFirst({
    where: { watchlistItemId, type, triggeredAt: { gte: sixHoursAgo } }
  });
  if (existing) return null; // Suppressed duplicate

  return prisma.alert.create({
    data: { watchlistItemId, type, message, triggeredPrice, targetPrice }
  });
}
