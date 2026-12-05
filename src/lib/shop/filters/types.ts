// ==========================================
// Shop Filter Scope
// ==========================================

export interface ShopFilterScope {
  categoryId?: number;
  brandId?: number;
}

// ==========================================
// Currency Information
// ==========================================

export interface ShopFilterCurrency {
  code: string;
  symbol: string;
  minorUnit: number;
  decimalSeparator: string;
  thousandSeparator: string;
  prefix: string;
  suffix: string;
}

// ==========================================
// Price Filter
// ==========================================

export interface ShopFilterPriceRange {
  minMinor: number;
  maxMinor: number;
  currency: ShopFilterCurrency;
}

// ==========================================
// Brand Filter Option
// ==========================================

export interface ShopFilterBrand {
  id: number;
  name: string;
  slug: string;
  count: number | null;
}

// ==========================================
// Stock Filter Option
// ==========================================

export type ShopStockStatus =
  | "instock"
  | "outofstock"
  | "onbackorder";

export interface ShopFilterStockOption {
  value: ShopStockStatus;

  label: string;
  count: number | null;
}

// ==========================================
// Shop Filter Data
// ==========================================

export interface ShopFilterData {
  status:
    | "ready"
    | "partial"
    | "unavailable";

  priceRange:
    ShopFilterPriceRange | null;

  brands: ShopFilterBrand[];
  stockOptions: ShopFilterStockOption[];
  brandCountsAvailable: boolean;
}

// ==========================================
// Selected Attribute
// ==========================================

export interface ShopSelectedAttribute {
  taxonomy: string;
  termId: number;
}

// ==========================================
// Active Shop Filters
// ==========================================

export interface ShopActiveFilters {
  minPrice?: number;
  maxPrice?: number;
  brandIds: number[];
  stockStatuses: ShopStockStatus[];
  onSale: boolean;
  attributes: ShopSelectedAttribute[];
}

// ==========================================
// Attribute Option
// ==========================================

export interface ShopAttributeOption {
  id: number;
  name: string;
  slug: string;
  count?: number | null;
}

// ==========================================
// Attribute Filter Group
// ==========================================

export interface ShopAttributeGroup {
  id: number;
  name: string;
  taxonomy: string;
  terms: ShopAttributeOption[];
}