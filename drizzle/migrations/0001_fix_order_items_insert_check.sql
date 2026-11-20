CREATE OR REPLACE FUNCTION public.can_add_order_item(p_order_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT EXISTS (SELECT 1 FROM public.orders o WHERE o.id = p_order_id AND o.status = 'preparing' AND (o.user_id IS NULL OR o.user_id = auth.uid())) $$;
GRANT EXECUTE ON FUNCTION public.can_add_order_item(uuid) TO anon, authenticated;
DROP POLICY IF EXISTS "Anyone can create order items" ON public.order_items;
CREATE POLICY "Anyone can create order items" ON public.order_items FOR INSERT WITH CHECK (public.can_add_order_item(order_id));