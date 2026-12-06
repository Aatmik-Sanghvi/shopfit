import type { Occasion, StyleIntent, Vibe, Weather } from '@/types';

export const OCCASION_LABEL: Record<Occasion, string> = {
  beach: 'beach day',
  wedding: 'wedding guest',
  office: 'workday',
  date: 'evening out',
  hiking: 'trail day',
  festival: 'festival',
  travel: 'travel day',
  city: 'city day',
};

export const WEATHER_LABEL: Record<Weather, string> = {
  hot: 'warm weather',
  cold: 'cold weather',
  rain: 'rain',
};

export const VIBE_LABEL: Record<Vibe, string> = {
  minimal: 'minimal',
  bold: 'bold',
  relaxed: 'relaxed',
  smart: 'polished',
  classic: 'classic',
};

const OCCASION_RULES: [Occasion, RegExp][] = [
  ['wedding', /\b(wedding|gala|reception|black[- ]tie|ceremony)\b/i],
  ['beach', /\b(beach|pool|seaside|coast|resort|tropical|island|vacation|holiday)\b/i],
  ['office', /\b(office|work|meeting|interview|business|conference|presentation)\b/i],
  ['date', /\b(date|dinner|night out|drinks|cocktails?|romantic)\b/i],
  ['hiking', /\b(hike|hiking|trail|camping|outdoors?|mountains?|trek)\b/i],
  ['festival', /\b(festival|concert|gig|music|rave)\b/i],
  ['travel', /\b(travel|trip|flight|airport|city break|tour)\b/i],
  ['city', /\b(city|brunch|coffee|errands?|everyday|weekend|shopping)\b/i],
];

const WEATHER_RULES: Record<Weather, RegExp> = {
  hot: /\b(hot|heat|heatwave|sunny|summer|warm|humid)\b/i,
  cold: /\b(cold|winter|snow|snowy|chilly|freezing|frosty)\b/i,
  rain: /\b(rain|rainy|wet|drizzle|storm|stormy|umbrella)\b/i,
};

const VIBE_RULES: [Vibe, RegExp][] = [
  ['minimal', /\b(minimal|minimalist|simple|clean|understated|neutral)\b/i],
  ['bold', /\b(bold|bolder|statement|loud|colou?rful|standout|vibrant)\b/i],
  ['relaxed', /\b(relaxed|comfy|comfortable|easy|laid[- ]back|effortless)\b/i],
  ['smart', /\b(smart|polished|elegant|sharp|dressy|formal|classy|sophisticated)\b/i],
  ['classic', /\b(classic|timeless|traditional)\b/i],
];

const BUDGET_PATTERNS: RegExp[] = [
  /\b(?:under|below|less than|max(?:imum)?|up to|no more than|budget(?: of| is)?)\s*\$?\s*(\d+(?:\.\d+)?)/i,
  /\$\s*(\d+(?:\.\d+)?)\s*(?:max|budget|or less|limit)/i,
];

const CHEAP_PATTERN = /\b(cheap|affordable|inexpensive|budget)\b/i;
const DEFAULT_CHEAP_BUDGET_CENTS = 35000;

export interface ParsedQuery {
  intent: StyleIntent;
  occasionMatched: boolean;
}

function parseBudget(text: string): number | null {
  for (const pattern of BUDGET_PATTERNS) {
    const match = text.match(pattern);
    if (match) return Math.round(parseFloat(match[1]) * 100);
  }
  if (CHEAP_PATTERN.test(text)) return DEFAULT_CHEAP_BUDGET_CENTS;
  return null;
}

export function parseQuery(text: string): ParsedQuery {
  const occasion = OCCASION_RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
  const weather = (Object.keys(WEATHER_RULES) as Weather[]).find((key) => WEATHER_RULES[key].test(text)) ?? null;
  const vibe = VIBE_RULES.find(([, pattern]) => pattern.test(text))?.[0] ?? null;
  const budgetCents = parseBudget(text);

  const intent: StyleIntent = {
    occasion: occasion ?? 'city',
    weather,
    vibe,
    budgetCents,
  };

  return { intent, occasionMatched: occasion !== null };
}
