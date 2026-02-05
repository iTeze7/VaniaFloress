
-- Remove a constraint antiga de categoria
ALTER TABLE products DROP CONSTRAINT IF EXISTS products_category_check;

-- Adiciona a nova constraint incluindo 'arranjos'
ALTER TABLE products ADD CONSTRAINT products_category_check 
  CHECK (category IN ('flores', 'cestas', 'arranjos', 'extras'));
