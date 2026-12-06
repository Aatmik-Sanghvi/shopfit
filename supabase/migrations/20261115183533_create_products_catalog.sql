/*
# Create products catalog

1. New Tables
- `products`: the store catalog used by the storefront and the AI stylist.
  - `id` (text, primary key): stable slug such as `linen-shirt`.
  - `name`, `description`: shown on product cards and detail views.
  - `category`: one of top, bottom, dress, outerwear, footwear, hat, bag, accessory.
  - `color_name`, `color_hex`: colour swatch details, also used by the try-on preview.
  - `price_cents`: price in cents to avoid rounding issues.
  - `image_url`: product photo.
  - `tags`: occasion, weather and style keywords the stylist scores against.
  - `tone`: neutral, earth or bold palette family, used for colour harmony.
  - `created_at`: timestamp.

2. Security
- Row level security enabled on `products`.
- The catalog is intentionally public (no sign-in), so `anon` and `authenticated` can read it.
- No write access is granted to the browser; catalog changes are made by the team.

3. Notes
- Seed rows use explicit ids so the migration can be replayed safely on a new database.
*/

CREATE TABLE IF NOT EXISTS products (
  id text PRIMARY KEY,
  name text NOT NULL,
  description text NOT NULL DEFAULT '',
  category text NOT NULL CHECK (category IN ('top', 'bottom', 'dress', 'outerwear', 'footwear', 'hat', 'bag', 'accessory')),
  color_name text NOT NULL,
  color_hex text NOT NULL,
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  image_url text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  tone text NOT NULL DEFAULT 'neutral' CHECK (tone IN ('neutral', 'earth', 'bold')),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS products_category_idx ON products (category);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON products TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_products" ON products;
CREATE POLICY "anon_select_products" ON products FOR SELECT
  TO anon, authenticated USING (true);

INSERT INTO products (id, name, description, category, color_name, color_hex, price_cents, image_url, tags, tone) VALUES
('linen-shirt', 'Relaxed Linen Shirt', 'Breathable European linen with an unstructured, easy drape.', 'top', 'Oat', '#E7DCC8', 6800, 'https://images.pexels.com/photos/22441297/pexels-photo-22441297.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['relaxed','resort','beach','summer','travel','city'], 'neutral'),
('knit-polo', 'Merino Knit Polo', 'Fine-gauge merino with a soft collar that dresses up or down.', 'top', 'Navy', '#1F2A44', 8900, 'https://images.pexels.com/photos/8068701/pexels-photo-8068701.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','casual','office','travel','classic','winter'], 'neutral'),
('cotton-tee', 'Heavyweight Cotton Tee', 'Dense, boxy-cut cotton jersey that holds its shape.', 'top', 'Chalk White', '#F5F5F0', 3400, 'https://images.pexels.com/photos/37704838/pexels-photo-37704838.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['casual','city','summer','minimal','relaxed','beach'], 'neutral'),
('wide-trousers', 'Wide-Leg Linen Trousers', 'High-rise linen trousers with a fluid leg and a relaxed waist.', 'bottom', 'Sand', '#D9C7A7', 9600, 'https://images.pexels.com/photos/31444321/pexels-photo-31444321.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['relaxed','resort','beach','summer','travel','city','minimal'], 'neutral'),
('tapered-chinos', 'Tapered Stretch Chinos', 'Cotton twill with a little stretch and a clean, tapered leg.', 'bottom', 'Stone', '#B8B2A7', 7200, 'https://images.pexels.com/photos/36243449/pexels-photo-36243449.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','casual','office','travel','classic','date'], 'neutral'),
('straight-denim', 'Classic Straight Denim', 'Mid-weight Japanese denim with a straight, forgiving fit.', 'bottom', 'Indigo', '#3B4A6B', 8400, 'https://images.pexels.com/photos/10133274/pexels-photo-10133274.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['casual','city','date','travel','classic','streetwear'], 'neutral'),
('slip-midi-dress', 'Slip Midi Dress', 'Bias-cut satin midi with thin straps and a soft, fluid drape.', 'dress', 'Olive', '#6B7150', 11800, 'https://images.pexels.com/photos/18953353/pexels-photo-18953353.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['evening','date','wedding','summer','festival','formal','bold'], 'earth'),
('ribbed-sundress', 'Ribbed Sundress', 'Stretch rib-knit with a square neck and a breezy, tiered hem.', 'dress', 'Ivory', '#F3EEE3', 7900, 'https://images.pexels.com/photos/26665135/pexels-photo-26665135.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['beach','summer','resort','festival','wedding','relaxed'], 'neutral'),
('water-resistant-trench', 'Water-Resistant Trench', 'Cotton-blend trench with a storm flap and a removable liner.', 'outerwear', 'Khaki', '#A8956F', 22000, 'https://images.pexels.com/photos/36946580/pexels-photo-36946580.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['rain','travel','city','smart','classic','winter','autumn'], 'earth'),
('wool-overshirt', 'Wool Overshirt', 'Brushed wool overshirt that works as a light layer over tees.', 'outerwear', 'Charcoal', '#3A3D40', 16500, 'https://images.pexels.com/photos/18864127/pexels-photo-18864127.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['outdoor','hiking','winter','casual','city','rain','relaxed'], 'neutral'),
('recycled-bomber', 'Recycled Nylon Bomber', 'Water-repellent recycled nylon with a ribbed collar and cuffs.', 'outerwear', 'Black', '#111111', 14000, 'https://images.pexels.com/photos/19969948/pexels-photo-19969948.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['city','casual','festival','winter','streetwear','bold','rain'], 'neutral'),
('leather-court-sneakers', 'Leather Court Sneakers', 'Full-grain leather court sneakers with a cushioned insole.', 'footwear', 'White', '#FAFAFA', 13000, 'https://images.pexels.com/photos/13536939/pexels-photo-13536939.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['casual','city','summer','travel','minimal','smart','relaxed'], 'neutral'),
('suede-loafers', 'Suede Loafers', 'Soft suede loafers with a low, sculpted heel and leather sole.', 'footwear', 'Cocoa', '#8B6B4A', 14500, 'https://images.pexels.com/photos/32776950/pexels-photo-32776950.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','office','date','wedding','classic','evening','travel'], 'earth'),
('woven-leather-sandals', 'Woven Leather Sandals', 'Hand-woven leather straps on a cork-lined footbed.', 'footwear', 'Cognac', '#9C5B2E', 9800, 'https://images.pexels.com/photos/31129841/pexels-photo-31129841.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['beach','resort','summer','relaxed','travel','festival'], 'earth'),
('chelsea-boots', 'Chelsea Boots', 'Goodyear-welted leather Chelsea boots built for wet pavements.', 'footwear', 'Espresso', '#4A2E1F', 21000, 'https://images.pexels.com/photos/38277608/pexels-photo-38277608.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['winter','rain','city','smart','classic','outdoor','date'], 'earth'),
('woven-straw-hat', 'Woven Straw Hat', 'Lightweight toyo straw with a teardrop crown and a grosgrain band.', 'hat', 'Natural', '#D8C49A', 5800, 'https://images.pexels.com/photos/16824522/pexels-photo-16824522.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['beach','summer','resort','festival','travel','relaxed','hot'], 'earth'),
('cotton-bucket-hat', 'Cotton Bucket Hat', 'Structured cotton canvas bucket hat with a packable brim.', 'hat', 'Black', '#161616', 4200, 'https://images.pexels.com/photos/12402695/pexels-photo-12402695.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['city','casual','streetwear','festival','bold','outdoor','hiking'], 'neutral'),
('canvas-weekend-tote', 'Canvas Weekend Tote', 'Heavy cotton canvas tote with leather handles and an inner pocket.', 'bag', 'Ecru', '#E9E4D4', 7400, 'https://images.pexels.com/photos/19245662/pexels-photo-19245662.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['beach','travel','casual','summer','city','relaxed','office'], 'neutral'),
('leather-crossbody', 'Leather Crossbody', 'Compact pebbled-leather crossbody with an adjustable strap.', 'bag', 'Black', '#1A1A1A', 11200, 'https://images.pexels.com/photos/27292673/pexels-photo-27292673.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['city','date','evening','travel','smart','classic','wedding'], 'neutral'),
('acetate-sunglasses', 'Acetate Sunglasses', 'Hand-polished tortoiseshell acetate with UV400 lenses.', 'accessory', 'Tortoise', '#7A4E2D', 8900, 'https://images.pexels.com/photos/29332844/pexels-photo-29332844.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['beach','summer','resort','travel','city','festival','outdoor','hot'], 'earth'),
('leather-belt', 'Leather Belt', 'Full-grain leather belt with a brushed brass buckle.', 'accessory', 'Cognac', '#9C5B2E', 5400, 'https://images.pexels.com/photos/31959216/pexels-photo-31959216.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','office','classic','casual','date'], 'earth'),
('minimal-steel-watch', 'Minimal Steel Watch', 'Brushed steel case with a sapphire crystal and a quiet dial.', 'accessory', 'Silver', '#C0C5CE', 19000, 'https://images.pexels.com/photos/11732775/pexels-photo-11732775.jpeg?auto=compress&cs=tinysrgb&h=650&w=940', ARRAY['smart','office','wedding','evening','date','travel','classic','minimal'], 'neutral')
ON CONFLICT (id) DO NOTHING;
