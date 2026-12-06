const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
}

function decodeBase64Image(value: string): Uint8Array | null {
  try {
    const binary = atob(value);
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0));
    if (bytes.length === 0 || bytes.length > 4_000_000) return null;
    return bytes;
  } catch {
    return null;
  }
}

function isValidBase64String(value: unknown): value is string {
  return typeof value === 'string' && /^[A-Za-z0-9+/]+={0,2}$/.test(value) && value.length <= 5_600_000;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (request.method !== 'POST') return jsonResponse({ error: 'Use POST to request a try-on.' }, 405);

  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return jsonResponse({ error: 'Request body must be valid JSON.' }, 400);
  }

  if (typeof payload !== 'object' || payload === null) {
    return jsonResponse({ error: 'Request body must include a prompt and reference image.' }, 400);
  }
  const body = payload as Record<string, unknown>;
  if (
    typeof body.prompt !== 'string' ||
    !body.prompt.trim() ||
    body.prompt.length > 2000 ||
    !isValidBase64String(body.image)
  ) {
    return jsonResponse({ error: 'A valid prompt and reference image are required.' }, 400);
  }

  if (body.productImage !== undefined && !isValidBase64String(body.productImage)) {
    return jsonResponse({ error: 'Product image data is invalid.' }, 400);
  }

  const workerUrl = Deno.env.get('CLOUDFLARE_WORKER_URL');
  const workerApiKey = Deno.env.get('CLOUDFLARE_WORKER_API_KEY');
  if (!workerUrl || !workerApiKey) {
    return jsonResponse({ error: 'Try-on generation is not configured on the server.' }, 500);
  }

  const imageBytes = decodeBase64Image(body.image);
  if (!imageBytes) {
    return jsonResponse({ error: 'Reference image must be valid and smaller than 4 MB.' }, 400);
  }

  let productImageBytes: Uint8Array | null = null;
  if (typeof body.productImage === 'string') {
    productImageBytes = decodeBase64Image(body.productImage);
    if (!productImageBytes) {
      return jsonResponse({ error: 'Product image must be valid and smaller than 4 MB.' }, 400);
    }
  }

  let workerResponse: Response;
  try {
    workerResponse = await fetch(workerUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${workerApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        prompt: body.prompt.trim(),
        image: Array.from(imageBytes),
        ...(productImageBytes ? { productImage: Array.from(productImageBytes) } : {}),
      }),
    });
  } catch (error) {
    console.error('Could not reach the Cloudflare Worker:', error);
    return jsonResponse({ error: 'Could not reach the image-generation service.' }, 502);
  }

  if (!workerResponse.ok) {
    let message = 'Image generation failed.';
    let details = '';
    try {
      const errorBody: unknown = await workerResponse.json();
      if (
        typeof errorBody === 'object' &&
        errorBody !== null &&
        'error' in errorBody &&
        typeof errorBody.error === 'string'
      ) {
        message = errorBody.error;
      }
      if (
        typeof errorBody === 'object' &&
        errorBody !== null &&
        'details' in errorBody &&
        typeof errorBody.details === 'string'
      ) {
        details = errorBody.details;
      }
    } catch {
      // Keep the generic message when the upstream response is not JSON.
    }
    console.error(`Cloudflare Worker returned ${workerResponse.status}: ${message}${details ? ` (${details})` : ''}`);
    return jsonResponse({ error: message, ...(details ? { details } : {}) }, 502);
  }

  const generatedImage = new Uint8Array(await workerResponse.arrayBuffer());
  if (generatedImage.length === 0) {
    return jsonResponse({ error: 'Image generation returned an empty result.' }, 502);
  }

  return jsonResponse({ image: bytesToBase64(generatedImage) });
});
