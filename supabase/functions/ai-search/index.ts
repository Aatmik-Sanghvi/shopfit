const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface CatalogItem {
  id: string;
  name: string;
  description: string;
  category: string;
  colorName: string;
  priceCents: number;
  tags: string[];
  tone: string;
}

interface GeminiResponse {
  candidates?: Array<{
    content?: {
      parts?: Array<{ text?: string }>;
    };
  }>;
  error?: { message?: string };
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function isCatalogItem(value: unknown): value is CatalogItem {
  if (typeof value !== 'object' || value === null) return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.name === 'string' &&
    typeof item.category === 'string' &&
    typeof item.priceCents === 'number'
  );
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Use POST to search.' }, 405);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }

  if (typeof payload !== 'object' || payload === null) {
    return jsonResponse({ error: 'Request body must include a query and catalog.' }, 400);
  }

  const body = payload as Record<string, unknown>;
  const query = typeof body.query === 'string' ? body.query.trim() : '';
  const catalog = Array.isArray(body.catalog) ? body.catalog.filter(isCatalogItem) : [];

  if (!query || query.length > 500) {
    return jsonResponse({ error: 'A valid search query is required.' }, 400);
  }
  if (catalog.length === 0) {
    return jsonResponse({ productIds: [], matched: [] });
  }

  const apiKey = Deno.env.get('GEMINI_API_KEY');
  if (!apiKey) {
    return jsonResponse({ error: 'GEMINI_API_KEY is not configured on the server.' }, 500);
  }

  const compactCatalog = catalog.map((item) => ({
    id: item.id,
    name: item.name,
    category: item.category,
    color: item.colorName,
    priceUsd: Math.round(item.priceCents / 100),
    description: item.description,
    tags: item.tags,
    tone: item.tone,
  }));

  const prompt = [
    'You are an AI shopping search engine for a curated fashion store.',
    'Given a user search query and the product catalog below, select and rank ONLY the products that genuinely match the query (considering item type, occasion, weather, style/vibe, color, material, and any price/budget constraint).',
    'If the query specifies a budget (e.g., "under $100"), strictly exclude products whose priceUsd exceeds that budget.',
    'If nothing in the catalog matches well, return an empty productIds array.',
    'Respond strictly as JSON with this exact schema:',
    '{"productIds": ["id1", "id2"], "matched": ["short interpreted criteria 1", "short interpreted criteria 2"]}',
    `User query: ${JSON.stringify(query)}`,
    `Catalog: ${JSON.stringify(compactCatalog)}`,
  ].join('\n');

  let geminiResponse: Response;
  try {
    geminiResponse = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.1,
          },
        }),
      },
    );
  } catch (error) {
    console.error('Could not reach Gemini API:', error);
    return jsonResponse({ error: 'Could not reach the AI search service.' }, 502);
  }

  const geminiData = (await geminiResponse.json().catch(() => null)) as GeminiResponse | null;
  if (!geminiResponse.ok || !geminiData) {
    const message = geminiData?.error?.message ?? 'AI search request failed.';
    console.error(`Gemini API returned ${geminiResponse.status}: ${message}`);
    return jsonResponse({ error: message }, 502);
  }

  const rawText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
  let parsed: { productIds?: unknown; matched?: unknown } = {};
  try {
    parsed = JSON.parse(rawText);
  } catch {
    console.error('Gemini returned non-JSON output:', rawText);
    return jsonResponse({ error: 'AI search returned an unexpected response.' }, 502);
  }

  const validIds = new Set(catalog.map((item) => item.id));
  const seen = new Set<string>();
  const productIds: string[] = [];
  if (Array.isArray(parsed.productIds)) {
    for (const id of parsed.productIds) {
      if (typeof id === 'string' && validIds.has(id) && !seen.has(id)) {
        seen.add(id);
        productIds.push(id);
      }
    }
  }

  const matched = Array.isArray(parsed.matched)
    ? parsed.matched.filter((item): item is string => typeof item === 'string' && item.trim() !== '').slice(0, 5)
    : [];

  return jsonResponse({ productIds, matched });
});
