/**
 * SmartCart AI - Product Variant Matching Engine
 * Prevents comparing mismatched models, memory capacities, or incompatible product variants.
 */

export function parseSpecsFromTitle(title = '') {
  const normalized = title.toLowerCase();

  // Storage extraction (e.g., 64gb, 128 gb, 256 gb, 512gb, 1tb)
  const storageMatch = normalized.match(/(\d+)\s*(gb|tb)(?!\s*ram)/i);
  const storage = storageMatch ? `${storageMatch[1]} ${storageMatch[2].toUpperCase()}` : null;

  // RAM extraction (e.g., 6gb ram, 8 gb ram, 16gb unified memory)
  const ramMatch = normalized.match(/(\d+)\s*gb\s*(?:ram|unified memory)/i);
  const ram = ramMatch ? `${ramMatch[1]} GB RAM` : null;

  // Generation extraction (e.g., 10th gen, 11th generation, 5th gen)
  const genMatch = normalized.match(/(\d+)(?:st|nd|rd|th)?\s*(?:gen|generation)/i);
  const generation = genMatch ? `${genMatch[1]}th Gen` : null;

  // Screen size (e.g., 6.1-inch, 13.3", 15.6 inch)
  const screenMatch = normalized.match(/(\d+(?:\.\d+)?)\s*(?:-inch|"|inch)/i);
  const screenSize = screenMatch ? `${screenMatch[1]} inch` : null;

  return {
    storage,
    ram,
    generation,
    screenSize
  };
}

export function compareVariants(productA, productB) {
  if (!productA || !productB) {
    return { isMatch: false, confidence: 0, differences: ['Missing product data'] };
  }

  const specsA = { ...parseSpecsFromTitle(productA.title), ...(productA.specs || {}) };
  const specsB = { ...parseSpecsFromTitle(productB.title), ...(productB.specs || {}) };

  const differences = [];
  const matches = [];

  // Storage comparison
  if (specsA.storage && specsB.storage) {
    if (specsA.storage.toLowerCase().replace(/\s+/g, '') === specsB.storage.toLowerCase().replace(/\s+/g, '')) {
      matches.push(`Identical Storage: ${specsA.storage}`);
    } else {
      differences.push(`Storage Mismatch: ${specsA.storage} vs ${specsB.storage}`);
    }
  }

  // RAM comparison
  if (specsA.ram && specsB.ram) {
    if (specsA.ram.toLowerCase().replace(/\s+/g, '') === specsB.ram.toLowerCase().replace(/\s+/g, '')) {
      matches.push(`Identical RAM: ${specsA.ram}`);
    } else {
      differences.push(`RAM Mismatch: ${specsA.ram} vs ${specsB.ram}`);
    }
  }

  // Model / Generation
  if (specsA.generation && specsB.generation) {
    if (specsA.generation === specsB.generation) {
      matches.push(`Same Generation: ${specsA.generation}`);
    } else {
      differences.push(`Generation Mismatch: ${specsA.generation} vs ${specsB.generation}`);
    }
  }

  const isExactMatch = differences.length === 0;
  const confidence = isExactMatch ? 95 : 30;

  return {
    isMatch: isExactMatch,
    confidence,
    differences,
    matches,
    warning: differences.length > 0
      ? `Variant Mismatch Warning: ${differences.join(', ')}. Direct price comparison may be misleading.`
      : null
  };
}
