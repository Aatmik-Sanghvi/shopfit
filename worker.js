export default {
    async fetch(request, env) {
        const url = new URL(request.url);

        if (request.method !== "POST" || url.pathname !== "/") {
            return json({ error: "Not allowed" }, 405);
        }

        if (!env.API_KEY) {
            return json({ error: "Worker API key is not configured" }, 500);
        }

        if (request.headers.get("Authorization") !== `Bearer ${env.API_KEY}`) {
            return json({ error: "Unauthorized" }, 401);
        }

        if (!env.AI) {
            return json({ error: "Cloudflare Workers AI binding 'AI' is not configured" }, 500);
        }

        try {
            const { prompt, image, productImage } = await request.json();
            if (typeof prompt !== "string" || !prompt.trim()) {
                return json({ error: "Prompt is required" }, 400);
            }
            if (!isValidByteArray(image)) {
                return json({ error: "A valid reference image is required" }, 400);
            }
            if (productImage !== undefined && !isValidByteArray(productImage)) {
                return json({ error: "Product image data is invalid" }, 400);
            }

            const form = new FormData();
            form.append("prompt", prompt.trim());
            form.append("steps", "20");
            form.append("width", "768");
            form.append("height", "1024");
            form.append("input_image_0", new Blob([new Uint8Array(image)], { type: "image/jpeg" }), "person.jpg");
            if (productImage) {
                form.append("input_image_1", new Blob([new Uint8Array(productImage)], { type: "image/jpeg" }), "product.jpg");
            }

            const formResponse = new Response(form);
            const result = await env.AI.run("@cf/black-forest-labs/flux-2-dev", {
                multipart: {
                    body: formResponse.body,
                    contentType: formResponse.headers.get("content-type"),
                },
            });

            const base64Image =
                typeof result?.image === "string"
                    ? result.image
                    : typeof result?.result?.image === "string"
                      ? result.result.image
                      : null;

            if (base64Image) {
                const binary = atob(base64Image);
                const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
                return new Response(bytes, {
                    headers: { "Content-Type": "image/jpeg" },
                });
            }

            return new Response(result, {
                headers: { "Content-Type": "image/jpeg" },
            });
        } catch (err) {
            return json(
                { error: "Failed to generate image", details: err instanceof Error ? err.message : "Unknown error" },
                500
            );
        }
    },
};

function isValidByteArray(value) {
    return (
        Array.isArray(value) &&
        value.length > 0 &&
        value.length <= 4_000_000 &&
        !value.some((byte) => !Number.isInteger(byte) || byte < 0 || byte > 255)
    );
}

function json(data, status = 200) {
    return new Response(JSON.stringify(data), {
        status,
        headers: { "Content-Type": "application/json" },
    });
}
