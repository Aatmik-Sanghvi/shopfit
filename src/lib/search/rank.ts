import { formatPrice } from '@/lib/catalog';
import { OCCASION_LABEL, VIBE_LABEL, WEATHER_LABEL, parseQuery } from '@/lib/search/intent';
import type { Occasion, Product, Vibe, Weather } from '@/types';

const OCCASION_TAGS: Record<Occasion, string[]> = {
  beach: ['beach', 'resort', 'summer'],
  wedding: ['wedding', 'evening', 'formal'],
  office: ['office', 'smart'],
  date: ['date', 'evening'],
  hiking: ['hiking', 'outdoor'],
  festival: ['festival', 'streetwear'],
  travel: ['travel'],
  city: ['city', 'casual'],
};

const WEATHER_TAGS: Record<Weather, string[]> = {
  hot: ['summer', 'hot'],
  cold: ['winter'],
  rain: ['rain'],
};

const VIBE_TAGS: Record<Vibe, string[]> = {
  minimal: ['minimal', 'classic'],
  bold: ['bold', 'streetwear'],
  relaxed: ['relaxed', 'casual'],
  smart: ['smart', 'classic'],
  classic: ['classic', 'smart'],
};

const FILLER_WORDS = new Set([
  'the', 'and', 'for', 'with', 'something', 'need', 'want', 'look', 'outfit', 'under', 'below', 'less',
  'than', 'more', 'max', 'maximum', 'budget', 'cheap', 'cheaper', 'affordable', 'inexpensive', 'dollars',
  'show', 'find', 'give', 'some', 'that', 'this', 'from', 'your', 'have', 'what', 'where', 'piece', 'pieces',
]);

export interface SearchResult {
  products: Product[];
  matched: string[];
}

function countMatches(tags: string[], wanted: string[]): number {
  return wanted.filter((tag) => tags.includes(tag)).length;
}

function keywordsFrom(text: string): string[] {
  const words = text.toLowerCase().match(/[a-z]+/g) ?? [];
  return words.filter((word) => word.length >= 3 && !FILLER_WORDS.has(word));
}

function haystackOf(product: Product): string {
  return [product.name, product.colorName, product.description, product.category, ...product.tags]
    .join(' ')
    .toLowerCase();
}

export function searchProducts(query: string, catalog: Product[]): SearchResult {
  const trimmed = query.trim();
  if (!trimmed) return { products: catalog, matched: [] };

  const { intent, occasionMatched } = parseQuery(trimmed);
  const keywords = keywordsFrom(trimmed);
  const hasTextSignal = keywords.length > 0 || occasionMatched || intent.weather !== null || intent.vibe !== null;
  const hasBudget = intent.budgetCents !== null;

  if (!hasTextSignal && !hasBudget) return { products: [], matched: [] };

  const scores = new Map<string, number>();
  for (const product of catalog) {
    if (intent.budgetCents !== null && product.priceCents > intent.budgetCents) continue;
    const haystack = haystackOf(product);
    let score = keywords.filter((word) => haystack.includes(word)).length * 2;
    if (occasionMatched) score += countMatches(product.tags, OCCASION_TAGS[intent.occasion]) * 3;
    if (intent.weather) score += countMatches(product.tags, WEATHER_TAGS[intent.weather]) * 2;
    if (intent.vibe) score += countMatches(product.tags, VIBE_TAGS[intent.vibe]) * 2;
    scores.set(product.id, score);
  }

  const products = catalog
    .filter((product) => scores.has(product.id) && (!hasTextSignal || (scores.get(product.id) ?? 0) > 0))
    .sort((a, b) => {
      const diff = (scores.get(b.id) ?? 0) - (scores.get(a.id) ?? 0);
      return diff !== 0 ? diff : a.priceCents - b.priceCents;
    });

  const matched = [
    ...(occasionMatched ? [OCCASION_LABEL[intent.occasion]] : []),
    ...(intent.weather ? [WEATHER_LABEL[intent.weather]] : []),
    ...(intent.vibe ? [VIBE_LABEL[intent.vibe]] : []),
    ...(intent.budgetCents !== null ? [`under ${formatPrice(intent.budgetCents)}`] : []),
  ];

  return { products, matched };
}
