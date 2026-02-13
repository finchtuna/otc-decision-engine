/**
 * Product Lookup
 *
 * Maps ingredient names to real-world brand products and store-brand equivalents.
 * Display-only — never influences clinical decisions.
 *
 * Returns undefined when catalog is missing or no match found,
 * so the engine works identically with or without it.
 */

import type { ProductCatalog, Product } from "../types/product.js";
import type { ProductMatch } from "../types/recommendation.js";

/**
 * Load product catalog from JSON. Returns undefined on failure.
 */
export function loadProductCatalog(): ProductCatalog | undefined {
  try {
    const { createRequire } = require("node:module");
    const req = createRequire(import.meta.url);
    const catalogJson = req("../db/product_catalog.json");
    const catalog = catalogJson as ProductCatalog;

    if (!catalog.products || catalog.products.length === 0) {
      return undefined;
    }

    return catalog;
  } catch {
    return undefined;
  }
}

/**
 * Normalize an ingredient name using the catalog's normalization map.
 * Falls back to stripping parentheticals (e.g., "Acetaminophen (oral)" → "Acetaminophen").
 */
export function normalizeIngredientName(
  rawName: string,
  catalog?: ProductCatalog
): string {
  if (!rawName) return rawName;

  // Check normalization map first
  if (catalog?.ingredient_normalization) {
    const normalized = catalog.ingredient_normalization[rawName];
    if (normalized) return normalized;

    // Try case-insensitive lookup
    const lowerRaw = rawName.toLowerCase();
    for (const [key, value] of Object.entries(
      catalog.ingredient_normalization
    )) {
      if (key.toLowerCase() === lowerRaw) return value;
    }
  }

  // Fallback: strip parentheticals
  return rawName.replace(/\s*\(.*?\)\s*$/, "").trim();
}

/**
 * Look up products matching an ingredient name.
 * Returns ProductMatch[] if found, undefined if no catalog or no match.
 */
export function lookupProducts(
  ingredientName: string,
  catalog?: ProductCatalog
): ProductMatch[] | undefined {
  if (!catalog) return undefined;

  const normalized = normalizeIngredientName(ingredientName, catalog);
  const normalizedLower = normalized.toLowerCase();

  const matchingProducts = catalog.products.filter((product) =>
    product.activeIngredients.some(
      (ai) => ai.toLowerCase() === normalizedLower
    )
  );

  if (matchingProducts.length === 0) return undefined;

  return matchingProducts.map(productToMatch);
}

function productToMatch(product: Product): ProductMatch {
  const match: ProductMatch = {
    brandName: product.brandName,
    activeIngredients: product.activeIngredients,
  };

  if (product.storeBrandEquivalents.length > 0) {
    const best = product.storeBrandEquivalents[0];
    match.storeBrandEquivalent = `${best.retailer}: ${best.name}`;
    match.estimatedSavings = best.savingsPercent;
  }

  return match;
}
