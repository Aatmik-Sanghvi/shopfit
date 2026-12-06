export type Category = 'top' | 'bottom' | 'dress' | 'outerwear' | 'footwear' | 'hat' | 'bag' | 'accessory';
export type Tone = 'neutral' | 'earth' | 'bold';
export type View = 'home' | 'shop';
export type Occasion = 'beach' | 'wedding' | 'office' | 'date' | 'hiking' | 'festival' | 'travel' | 'city';
export type Weather = 'hot' | 'cold' | 'rain';
export type Vibe = 'minimal' | 'bold' | 'relaxed' | 'smart' | 'classic';

export interface Product {
  id: string;
  name: string;
  description: string;
  category: Category;
  colorName: string;
  colorHex: string;
  priceCents: number;
  imageUrl: string;
  tags: string[];
  tone: Tone;
}

export interface StyleIntent {
  occasion: Occasion;
  weather: Weather | null;
  vibe: Vibe | null;
  budgetCents: number | null;
}
