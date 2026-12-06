import { searchProducts, type SearchResult } from '@/lib/search/rank';
import { getSupabase } from '@/lib/supabase';
import type { Product } from '@/types';

interface AiSearchResponse {
  productIds?: string[];
  matched?: string[];
}

export interface AiSearchResult extends SearchResult {
  usedAi: boolean;
}

export async function searchProductsWithAi(query: string, catalog: Product[]): Promise<AiSearchResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { products: catalog, matched: [], usedAi: false };
  }

  try {
    const { data, error } = await getSupabase().functions.invoke<AiSearchResponse>('ai-search', {
      body: {
        query: trimmed,
        catalog: catalog.map((product) => ({
          id: product.id,
          name: product.name,
          description: product.description,
          category: product.category,
          colorName: product.colorName,
          priceCents: product.priceCents,
          tags: product.tags,
          tone: product.tone,
        })),
      },
    });

    if (error || !data || !Array.isArray(data.productIds)) {
      throw new Error(error?.message ?? 'AI search unavailable');
    }

    const byId = new Map(catalog.map((product) => [product.id, product]));
    const products = data.productIds
      .map((id) => byId.get(id))
      .filter((product): product is Product => product !== undefined);

    const matched = Array.isArray(data.matched) ? data.matched : [];
    return { products, matched, usedAi: true };
  } catch {
    const fallback = searchProducts(trimmed, catalog);
    return { ...fallback, usedAi: false };
  }
}
