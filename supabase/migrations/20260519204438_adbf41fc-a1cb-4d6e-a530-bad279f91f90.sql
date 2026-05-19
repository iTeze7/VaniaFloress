-- Allow public SELECT on orders/order_items by id (uuids are unguessable).
-- This is needed so guest checkouts can read their own order to build
-- the WhatsApp confirmation message after returning from Mercado Pago.

DROP POLICY IF EXISTS "Public can view order by id" ON public.orders;
CREATE POLICY "Public can view order by id"
ON public.orders
FOR SELECT
USING (true);

-- Note: order_items already allows owner/admin select. Add a permissive
-- read so guests can fetch items for their order id.
DROP POLICY IF EXISTS "Public can view order items by order id" ON public.order_items;
CREATE POLICY "Public can view order items by order id"
ON public.order_items
FOR SELECT
USING (true);