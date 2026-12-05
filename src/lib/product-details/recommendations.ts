import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";

import { CACHE_TAGS } from "@/lib/cache/tags";
import { wooCommerceGet } from "@/lib/woocommerce/client";
import { getProducts } from "@/lib/woocommerce/products";
import type { WooProduct } from "@/types/woocommerce";
import { buildProductPath } from "./paths";

const SECTION_LIMIT = 6;
const RELATION_LIMIT = 24;

const relationshipSchema = z.object({
  id: z.number().int().positive(),
  related_ids: z.array(z.number().int().positive()).optional(),
  upsell_ids: z.array(z.number().int().positive()).optional(),
  cross_sell_ids: z.array(z.number().int().positive()).optional(),
});

type Relationships = z.infer<typeof relationshipSchema>;

interface ProductRecommendations {
  upsells: WooProduct[];
  crossSells: WooProduct[];
  related: WooProduct[];
}

async function getRelationships(id: number): Promise<Relationships> {
  "use cache";

  cacheLife({ stale: 60, revalidate: 300, expire: 600 });
  cacheTag(CACHE_TAGS.PRODUCTS);

  const response = await wooCommerceGet<unknown>(`products/${id}`, {
    namespace: "rest",
    params: { _fields: "id,related_ids,upsell_ids,cross_sell_ids" },
  });

  const result = relationshipSchema.safeParse(response.data);

  if (!result.success || result.data.id !== id) {
    throw new Error("Invalid product relationship response");
  }

  return result.data;
}

function validIds(ids: number[], currentId: number): number[] {
  return [...new Set(ids.filter((id) =>
    Number.isSafeInteger(id) && id > 0 && id !== currentId,
  ))].slice(0, RELATION_LIMIT);
}

export async function getProductRecommendations(
  product: WooProduct,
): Promise<ProductRecommendations> {
  const result: ProductRecommendations = {
    upsells: [], crossSells: [], related: [],
  };

  if (!Number.isSafeInteger(product.id) || product.id <= 0 ||
      product.is_password_protected === true) {
    return result;
  }

  let relationships: Relationships = { id: product.id };

  try {
    relationships = await getRelationships(product.id);
  } catch {
    // Recommendations are optional; keep the product page available.
  }

  const upsellIds = validIds(relationships.upsell_ids ?? [], product.id);
  const crossSellIds = validIds(relationships.cross_sell_ids ?? [], product.id);
  const relatedIds = validIds(relationships.related_ids ?? [], product.id);
  const ids = [...new Set([...upsellIds, ...crossSellIds, ...relatedIds])];
  const seen = new Set<number>([product.id]);
  const byId = new Map<number, WooProduct>();

  if (ids.length > 0) {
    try {
      const response = await getProducts({
        include: ids,
        perPage: ids.length,
        catalogVisibility: "visible",
        orderBy: "include",
        order: "asc",
      });
      for (const item of response.items) {
        if (ids.includes(item.id)) byId.set(item.id, item);
      }
    } catch {
      // Category-based recommendations can still be attempted.
    }
  }

  function append(target: WooProduct[], items: WooProduct[]) {
    for (const item of items) {
      if (target.length >= SECTION_LIMIT) break;
      if (!Number.isSafeInteger(item.id) || item.id <= 0 ||
          seen.has(item.id) || item.type === "variation" ||
          item.is_password_protected === true || !buildProductPath(item.slug)) {
        continue;
      }
      seen.add(item.id);
      target.push(item);
    }
  }

  function resolve(ids: number[]): WooProduct[] {
    return ids.flatMap((id) => {
      const item = byId.get(id);
      return item ? [item] : [];
    });
  }

  // Explicit administrator selections take priority over automatic matches.
  append(result.upsells, resolve(upsellIds));
  append(result.crossSells, resolve(crossSellIds));
  append(result.related, resolve(relatedIds));

  const categoryIds = validIds(product.categories.map((category) => category.id), 0)
    .slice(0, 3);

  for (const category of categoryIds) {
    if (result.related.length >= SECTION_LIMIT) break;
    try {
      const response = await getProducts({
        category,
        perPage: SECTION_LIMIT * 3 + 1,
        catalogVisibility: "visible",
        orderBy: "date",
        order: "desc",
      });
      append(result.related, response.items);
    } catch {
      // Try the next category without affecting the main product page.
    }
  }

  return result;
}
