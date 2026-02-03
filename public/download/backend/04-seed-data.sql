-- =============================================
-- VÂNIA FLORES - DADOS INICIAIS
-- Execute este script por último para popular o banco
-- =============================================

-- =============================================
-- PRODUTOS INICIAIS
-- =============================================
INSERT INTO public.products (name, description, price, category, stock, image_url, colors, care, validity) VALUES
('Buquê de Rosas Brancas', 'Elegante buquê com rosas brancas frescas, perfeito para ocasiões especiais.', 89.90, 'buques', 50, NULL, ARRAY['branco'], ARRAY['Mantenha em água fresca', 'Evite luz solar direta', 'Troque a água a cada 2 dias'], '7 a 10 dias'),

('Buquê Colorido Primavera', 'Mix vibrante de flores coloridas que trazem alegria a qualquer ambiente.', 129.90, 'buques', 30, NULL, ARRAY['rosa', 'amarelo', 'laranja', 'roxo'], ARRAY['Mantenha em água fresca', 'Corte as hastes em diagonal', 'Evite correntes de ar'], '5 a 7 dias'),

('Buquê de Rosas Pink', 'Buquê romântico com rosas pink, ideal para declarações de amor.', 119.90, 'buques', 40, NULL, ARRAY['pink', 'rosa'], ARRAY['Mantenha em água fresca', 'Adicione conservante floral', 'Evite frutas próximas'], '7 a 10 dias'),

('Buquê Rosas com Urso', 'Combinação perfeita de rosas vermelhas com um adorável urso de pelúcia.', 159.90, 'buques', 25, NULL, ARRAY['vermelho'], ARRAY['Mantenha em água fresca', 'Guarde o urso em local seco'], '7 a 10 dias'),

('Cesta com Urso de Pelúcia', 'Cesta decorada com flores, chocolates e um fofo urso de pelúcia.', 189.90, 'cestas', 20, NULL, ARRAY['variado'], ARRAY['Consuma os chocolates em até 30 dias', 'Mantenha as flores em água'], '5 a 7 dias'),

('Ferrero Rocher com Flores', 'Luxuosa combinação de flores frescas com caixa de Ferrero Rocher.', 249.90, 'cestas', 15, NULL, ARRAY['dourado', 'rosa'], ARRAY['Mantenha chocolates em local fresco', 'Flores em água fresca'], '7 dias'),

('Cesta Café da Manhã Luxo', 'Cesta completa com pães, frios, sucos, café e flores decorativas.', 299.90, 'cestas', 10, NULL, ARRAY['variado'], ARRAY['Consuma alimentos no mesmo dia', 'Refrigere itens perecíveis'], '1 dia'),

('Orquídea Phalaenopsis Branca', 'Elegante orquídea branca em vaso decorativo, símbolo de sofisticação.', 179.90, 'arranjos', 15, NULL, ARRAY['branco'], ARRAY['Regue 1x por semana', 'Luz indireta', 'Evite excesso de água'], '30 a 60 dias'),

('Arranjo de Girassóis', 'Arranjo alegre com girassóis frescos que iluminam qualquer ambiente.', 99.90, 'arranjos', 25, NULL, ARRAY['amarelo', 'verde'], ARRAY['Mantenha em água fresca', 'Luz solar parcial', 'Troque água diariamente'], '5 a 7 dias'),

('Buquê Romântico 50 Rosas', 'Impressionante buquê com 50 rosas vermelhas para momentos inesquecíveis.', 349.90, 'buques', 10, NULL, ARRAY['vermelho'], ARRAY['Mantenha em vaso grande com água', 'Corte hastes em diagonal', 'Adicione conservante'], '7 a 14 dias'),

('Cesta Gourmet Premium', 'Cesta sofisticada com vinhos, queijos, chocolates importados e flores.', 399.90, 'cestas', 8, NULL, ARRAY['variado'], ARRAY['Refrigere queijos', 'Sirva vinho em temperatura ambiente'], '7 dias'),

('Arranjo Mix Tropical', 'Arranjo exótico com flores tropicais coloridas e folhagens.', 139.90, 'arranjos', 20, NULL, ARRAY['laranja', 'vermelho', 'amarelo', 'verde'], ARRAY['Mantenha em água fresca', 'Ambiente fresco', 'Borrife água nas folhas'], '7 a 10 dias');
