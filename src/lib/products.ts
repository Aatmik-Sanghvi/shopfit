import { getSupabase } from '@/lib/supabase';
import type { Category, Product, Tone } from '@/types';

interface ProductRow {
  id: string;
  name: string;
  description: string;
  category: Category;
  color_name: string;
  color_hex: string;
  price_cents: number;
  image_url: string;
  tags: string[];
  tone: Tone;
}

function isProductRow(value: unknown): value is ProductRow {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  return (
    typeof row.id === 'string' &&
    typeof row.name === 'string' &&
    typeof row.category === 'string' &&
    typeof row.color_hex === 'string' &&
    typeof row.price_cents === 'number' &&
    typeof row.image_url === 'string' &&
    Array.isArray(row.tags)
  );
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    category: row.category,
    colorName: row.color_name,
    colorHex: row.color_hex,
    priceCents: row.price_cents,
    imageUrl: row.image_url,
    tags: row.tags,
    tone: row.tone,
  };
}

export async function fetchProducts(): Promise<Product[]> {
  const { data, error } = await getSupabase()
    .from('products')
    .select('id, name, description, category, color_name, color_hex, price_cents, image_url, tags, tone')
    .order('price_cents', { ascending: true });

  if (error) throw new Error(error.message);
  if (!Array.isArray(data)) throw new Error('Unexpected catalog response');

  return data.filter(isProductRow).map(toProduct);
}
