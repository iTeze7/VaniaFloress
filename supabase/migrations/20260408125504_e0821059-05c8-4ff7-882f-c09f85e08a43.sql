ALTER TABLE public.products 
ADD COLUMN is_promotional boolean NOT NULL DEFAULT false,
ADD COLUMN promotional_label text DEFAULT NULL;