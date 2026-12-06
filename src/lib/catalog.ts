import type { Category } from '@/types';

export const CATEGORY_LABEL: Record<Category, string> = {
  top: 'Tops',
  bottom: 'Bottoms',
  dress: 'Dresses',
  outerwear: 'Outerwear',
  footwear: 'Footwear',
  hat: 'Hats',
  bag: 'Bags',
  accessory: 'Accessories',
};

export const CATEGORY_ORDER: Category[] = ['top', 'bottom', 'dress', 'outerwear', 'footwear', 'hat', 'bag', 'accessory'];

const priceFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatPrice(cents: number): string {
  return priceFormatter.format(cents / 100);
}
