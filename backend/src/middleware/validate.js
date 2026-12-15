/**
 * SmartCart AI Backend — Request Validation Middleware
 */

import { createError } from './errorHandler.js';

export function validateProductId(req, res, next) {
  const { id } = req.params;
  if (!id || typeof id !== 'string' || id.trim().length === 0) {
    return next(createError('Product ID is required and must be a non-empty string.', 400));
  }
  req.params.id = id.trim();
  next();
}

export function validatePriceObservation(req, res, next) {
  const { price, source } = req.body;
  const parsedPrice = Number(price);

  if (!price || isNaN(parsedPrice) || parsedPrice <= 0) {
    return next(createError('price must be a positive number.', 400));
  }

  const allowedSources = ['live', 'cached', 'manual', 'sample'];
  if (source && !allowedSources.includes(source)) {
    return next(createError(`source must be one of: ${allowedSources.join(', ')}.`, 400));
  }

  req.body.price = parsedPrice;
  if (req.body.listPrice) req.body.listPrice = Number(req.body.listPrice);
  next();
}

export function validateWatchlistItem(req, res, next) {
  const { targetPrice } = req.body;
  if (targetPrice !== undefined && targetPrice !== null) {
    const parsed = Number(targetPrice);
    if (isNaN(parsed) || parsed <= 0) {
      return next(createError('targetPrice must be a positive number if provided.', 400));
    }
    req.body.targetPrice = parsed;
  }
  next();
}

export function validateCreateProduct(req, res, next) {
  const { externalId, title, store, storeDomain, url } = req.body;
  const missing = [];
  if (!externalId) missing.push('externalId');
  if (!title) missing.push('title');
  if (!store) missing.push('store');
  if (!storeDomain) missing.push('storeDomain');
  if (!url) missing.push('url');

  if (missing.length > 0) {
    return next(createError(`Missing required fields: ${missing.join(', ')}.`, 400));
  }
  next();
}
