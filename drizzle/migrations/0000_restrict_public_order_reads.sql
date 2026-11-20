DROP POLICY IF EXISTS "Public can view order by id" ON public.orders;
DROP POLICY IF EXISTS "Public can view order items by order id" ON public.order_items;

CREATE OR REPLACE FUNCTION public.get_order_public(p_order_id uuid)
RETURNS SETOF public.orders
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT * FROM public.orders WHERE id = p_order_id LIMIT 1 $$;

CREATE OR REPLACE FUNCTION public.get_order_items_public(p_order_id uuid)
RETURNS SETOF public.order_items
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT * FROM public.order_items WHERE order_id = p_order_id $$;

GRANT EXECUTE ON FUNCTION public.get_order_public(uuid) TO anon, authenticated;
GRANT EXECUTE ON FUNCTION public.get_order_items_public(uuid) TO anon, authenticated;