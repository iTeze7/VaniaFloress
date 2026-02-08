-- Strengthen orders INSERT policy to explicitly validate user_id
-- This ensures orders can only be created with user_id = auth.uid()

DROP POLICY IF EXISTS "Users can create their own orders" ON public.orders;

CREATE POLICY "Users can create their own orders"
  ON public.orders FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND status = 'pending'::text
    AND (user_id IS NULL OR user_id = auth.uid())
  );

-- Add comment explaining the security model
COMMENT ON POLICY "Users can create their own orders" ON public.orders IS 
'Authenticated users can create orders with pending status. user_id must be NULL (trigger will set it) or match auth.uid(). The enforce_order_user_id_trigger automatically sets user_id to auth.uid() for authenticated users, providing double protection.';