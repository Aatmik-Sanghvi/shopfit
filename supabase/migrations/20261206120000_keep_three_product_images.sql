/*
# Keep only 3 product-only items in the catalog

1. Changes
- Removes all other catalog items so only 3 products remain (`linen-shirt`, `wide-trousers`, `slip-midi-dress`).
- Updates their `image_url` to local product-only studio images (`/products/<id>.jpg`) without human faces.
*/

DELETE FROM products
WHERE id NOT IN ('linen-shirt', 'wide-trousers', 'slip-midi-dress');

UPDATE products
SET image_url = CASE id
  WHEN 'linen-shirt' THEN '/products/linen-shirt.jpg'
  WHEN 'wide-trousers' THEN '/products/wide-trousers.jpg'
  WHEN 'slip-midi-dress' THEN '/products/slip-midi-dress.jpg'
END
WHERE id IN ('linen-shirt', 'wide-trousers', 'slip-midi-dress');
