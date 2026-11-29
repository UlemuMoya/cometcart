-- Adds the Speakers category (Tech). Run once in the Supabase SQL Editor.
-- The products table only accepts known categories; this widens that list.

alter table public.products drop constraint if exists products_category_check;
alter table public.products add constraint products_category_check check (category in (
  'Tops','Pants','Shoes','Bags','Furniture','Bedding','Lighting','Kitchen',
  'Makeup','Skincare','Fragrance','Headphones','Speakers','Laptops','TVs','Watches','Appliances'));
