export interface SearchProduct {
  id: number;

  name: string;

  slug: string;

  sku: string;

  image: string | null;

  imageAlt: string;

  price: string;

  regularPrice: string;

  onSale: boolean;

  inStock: boolean;
}

export interface SearchCategory {
  id: number;

  name: string;

  slug: string;

  url: string;

  count: number;
}

export interface SearchSuggestionsResponse {
  query: string;

  products: SearchProduct[];

  categories: SearchCategory[];

  total: number | null;

  mode: "text" | "sku";

  partial: boolean;
}