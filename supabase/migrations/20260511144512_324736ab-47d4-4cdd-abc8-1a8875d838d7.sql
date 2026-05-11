-- Allow guest checkout: orders can be created without authentication
DROP POLICY IF EXISTS "Users can create their own orders" ON public.orders;

CREATE POLICY "Anyone can create orders"
  ON public.orders FOR INSERT
  WITH CHECK (
    status = 'preparing'
    AND (user_id IS NULL OR user_id = auth.uid())
  );

-- Allow order_items insert for guest orders too
DROP POLICY IF EXISTS "Users can create order items" ON public.order_items;

CREATE POLICY "Anyone can create order items"
  ON public.order_items FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.orders
      WHERE orders.id = order_items.order_id
        AND orders.status = 'preparing'
        AND (orders.user_id IS NULL OR orders.user_id = auth.uid())
    )
  );