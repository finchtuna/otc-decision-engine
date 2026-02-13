/**
 * Product Catalog Types
 *
 * Display-only product data — never influences clinical decisions.
 * Maps recommended ingredients to real-world brand products and store-brand equivalents.
 */

export interface ProductCatalog {
  _metadata: {
    catalog_name: string;
    version: string;
    last_updated: string;
    note?: string;
  };
  ingredient_normalization?: Record<string, string>;
  products: Product[];
}

export interface Product {
  productId: string;
  brandName: string;
  manufacturer: string;
  activeIngredients: string[];
  formulation: string;
  strength: string;
  packageSizes: PackageSize[];
  storeBrandEquivalents: StoreBrand[];
}

export interface PackageSize {
  count: number;
  priceTier: PriceTier;
}

export type PriceTier = "$" | "$$" | "$$$" | "$$$$";

export interface StoreBrand {
  retailer: string;
  name: string;
  savingsPercent: string;
  priceTier: PriceTier;
}
