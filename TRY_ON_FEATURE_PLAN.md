# Virtual try-on

## Flow

The try-on modal compresses the selected person photo in the browser and sends it with a product-specific prompt to the Supabase `try-on` Edge Function. The Edge Function calls the Cloudflare Worker and returns its generated image to the browser.

The Worker uses Cloudflare Workers AI's Stable Diffusion image-to-image model, with the person photo as its reference image. Product name, category, color, and description guide the prompt; the product catalog image is not sent to the model, so the generated garment may differ from the actual item.

## Configuration and privacy

In Cloudflare, bind Workers AI to this Worker with the variable name `AI`, and configure the Worker secret `API_KEY`.

Configure these Supabase Edge Function secrets:

- `CLOUDFLARE_WORKER_URL`: the deployed Cloudflare Worker URL.
- `CLOUDFLARE_WORKER_API_KEY`: the same secret value as the Worker `API_KEY` binding.

The Worker API key is only used server-side and is never included in browser code. A user's photo is uploaded only after they request generation and is forwarded to the image provider for processing.

Generated try-on images are AI visualizations, not guarantees of fit, color, or appearance.
