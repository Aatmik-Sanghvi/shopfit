/*
# Seed 5 categories with 3 product-only items each (15 products total)

1. Categories
- `top`: Relaxed Linen Shirt, Merino Knit Polo, Heavyweight Cotton Tee
- `bottom`: Wide-Leg Linen Trousers, Tapered Stretch Chinos, Classic Straight Denim
- `footwear`: Leather Court Sneakers, Suede Loafers, Chelsea Boots
- `hat`: Woven Straw Hat, Cotton Bucket Hat, Ribbed Merino Beanie
- `accessory`: Acetate Sunglasses, Leather Belt, Minimal Steel Watch

2. Notes
- Every product uses a product-only image (no human models or faces).
*/

DELETE FROM products;

INSERT INTO products (id, name, description, category, color_name, color_hex, price_cents, image_url, tags, tone) VALUES
('linen-shirt', 'Relaxed Linen Shirt', 'Breathable European linen with an unstructured, easy drape.', 'top', 'Oat', '#E7DCC8', 6800, '/products/linen-shirt.jpg', ARRAY['relaxed','resort','beach','summer','travel','city'], 'neutral'),
('knit-polo', 'Merino Knit Polo', 'Fine-gauge merino with a soft collar that dresses up or down.', 'top', 'Navy', '#1F2A44', 8900, '/products/knit-polo.jpg', ARRAY['smart','casual','office','travel','classic','winter'], 'neutral'),
('cotton-tee', 'Heavyweight Cotton Tee', 'Dense, boxy-cut cotton jersey that holds its shape.', 'top', 'Chalk White', '#F5F5F0', 3400, '/products/cotton-tee.jpg', ARRAY['casual','city','summer','minimal','relaxed','beach'], 'neutral'),

('wide-trousers', 'Wide-Leg Linen Trousers', 'High-rise linen trousers with a fluid leg and a relaxed waist.', 'bottom', 'Sand', '#D9C7A7', 9600, '/products/wide-trousers.jpg', ARRAY['relaxed','resort','beach','summer','travel','city','minimal'], 'neutral'),
('tapered-chinos', 'Tapered Stretch Chinos', 'Cotton twill with a little stretch and a clean, tapered leg.', 'bottom', 'Stone', '#B8B2A7', 7200, '/products/tapered-chinos.jpg', ARRAY['smart','casual','office','travel','classic','date'], 'neutral'),
('straight-denim', 'Classic Straight Denim', 'Mid-weight Japanese denim with a straight, forgiving fit.', 'bottom', 'Indigo', '#3B4A6B', 8400, 'https://images.pexels.com/photos/4109759/pexels-photo-4109759.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['casual','city','date','travel','classic','streetwear'], 'neutral'),

('leather-court-sneakers', 'Leather Court Sneakers', 'Full-grain leather court sneakers with a cushioned insole.', 'footwear', 'White', '#FAFAFA', 13000, '/products/leather-court-sneakers.jpg', ARRAY['casual','city','summer','travel','minimal','smart','relaxed'], 'neutral'),
('suede-loafers', 'Suede Loafers', 'Soft suede loafers with a low, sculpted heel and leather sole.', 'footwear', 'Cocoa', '#8B6B4A', 14500, '/products/suede-loafers.jpg', ARRAY['smart','office','date','wedding','classic','evening','travel'], 'earth'),
('chelsea-boots', 'Chelsea Boots', 'Goodyear-welted suede Chelsea boots built for everyday wear.', 'footwear', 'Sandstone', '#C7B299', 21000, 'https://images.pexels.com/photos/40140191/pexels-photo-40140191.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['winter','rain','city','smart','classic','outdoor','date'], 'earth'),

('woven-straw-hat', 'Woven Straw Hat', 'Lightweight toyo straw with a teardrop crown and a grosgrain band.', 'hat', 'Natural', '#D8C49A', 5800, '/products/woven-straw-hat.jpg', ARRAY['beach','summer','resort','festival','travel','relaxed','hot'], 'earth'),
('cotton-bucket-hat', 'Cotton Bucket Hat', 'Structured cotton canvas bucket hat with a packable brim.', 'hat', 'Black', '#161616', 4200, '/products/cotton-bucket-hat.jpg', ARRAY['city','casual','streetwear','festival','bold','outdoor','hiking'], 'neutral'),
('merino-beanie', 'Ribbed Merino Beanie', 'Soft ribbed merino wool beanie with a fold-over cuff.', 'hat', 'Oatmeal', '#D6CFC2', 4600, 'https://images.pexels.com/photos/37484033/pexels-photo-37484033.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['winter','outdoor','casual','travel','minimal','hiking'], 'neutral'),

('acetate-sunglasses', 'Acetate Sunglasses', 'Hand-polished tortoiseshell acetate with UV400 lenses.', 'accessory', 'Tortoise', '#7A4E2D', 8900, '/products/acetate-sunglasses.jpg', ARRAY['beach','summer','resort','travel','city','festival','outdoor','hot'], 'earth'),
('leather-belt', 'Leather Belt', 'Full-grain leather belt with a brushed metal buckle.', 'accessory', 'Cognac', '#9C5B2E', 5400, 'https://images.pexels.com/photos/31959216/pexels-photo-31959216.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','office','classic','casual','date'], 'earth'),
('minimal-steel-watch', 'Minimal Steel Watch', 'Brushed steel case with a sapphire crystal and a quiet dial.', 'accessory', 'Silver', '#C0C5CE', 19000, 'https://images.pexels.com/photos/11732775/pexels-photo-11732775.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','office','wedding','evening','date','travel','classic','minimal'], 'neutral');
