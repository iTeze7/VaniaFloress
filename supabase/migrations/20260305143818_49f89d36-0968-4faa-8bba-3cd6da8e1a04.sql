INSERT INTO public.products (id, name, description, price, category, stock, characteristics, is_active)
VALUES 
(70, 'Sacola com Pelúcia', 'Sacola decorada com visor, urso de pelúcia e caixa de bombom. Disponível nas cores vermelha, preta, rosa e dourada.', 125.00, 'cestas', 10, ARRAY['Sacola com visor', 'Urso de pelúcia', 'Caixa de Bombom'], true),
(71, 'Orquídea', 'Orquídea em cachepô com embalagem decorada. Disponível nas cores branca e roxa.', 142.00, 'arranjos', 10, ARRAY['Cachepô', 'Embalagem'], true)
ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, price = EXCLUDED.price, category = EXCLUDED.category, characteristics = EXCLUDED.characteristics, is_active = EXCLUDED.is_active;