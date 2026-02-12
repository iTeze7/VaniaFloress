-- Update category constraint to include pelucias and chocolates
ALTER TABLE public.products DROP CONSTRAINT products_category_check;
ALTER TABLE public.products ADD CONSTRAINT products_category_check 
  CHECK (category = ANY (ARRAY['flores'::text, 'cestas'::text, 'arranjos'::text, 'extras'::text, 'pelucias'::text, 'chocolates'::text]));