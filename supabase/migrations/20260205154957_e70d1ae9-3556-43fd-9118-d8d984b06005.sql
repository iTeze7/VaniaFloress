-- Add CHECK constraints to products table for server-side validation
ALTER TABLE public.products
ADD CONSTRAINT products_name_length CHECK (length(name) <= 200),
ADD CONSTRAINT products_description_length CHECK (length(description) <= 2000),
ADD CONSTRAINT products_price_valid CHECK (price > 0 AND price <= 999999.99),
ADD CONSTRAINT products_stock_valid CHECK (stock >= 0 AND stock <= 99999),
ADD CONSTRAINT products_colors_length CHECK (colors IS NULL OR array_length(colors, 1) <= 20),
ADD CONSTRAINT products_care_length CHECK (care IS NULL OR array_length(care, 1) <= 50),
ADD CONSTRAINT products_category_length CHECK (length(category) <= 50),
ADD CONSTRAINT products_dimensions_height_length CHECK (dimensions_height IS NULL OR length(dimensions_height) <= 50),
ADD CONSTRAINT products_dimensions_width_length CHECK (dimensions_width IS NULL OR length(dimensions_width) <= 50),
ADD CONSTRAINT products_dimensions_packaging_length CHECK (dimensions_packaging IS NULL OR length(dimensions_packaging) <= 200),
ADD CONSTRAINT products_validity_length CHECK (validity IS NULL OR length(validity) <= 200);