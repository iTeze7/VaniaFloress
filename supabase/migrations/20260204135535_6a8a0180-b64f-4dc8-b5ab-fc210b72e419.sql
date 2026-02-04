-- Fix 1: Orders SELECT policy - Add explicit NULL check for user_id
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT
  USING (
    (auth.uid() IS NOT NULL AND user_id IS NOT NULL AND auth.uid() = user_id)
    OR has_role(auth.uid(), 'admin'::app_role)
  );

-- Fix 2: Orders INSERT policy - Enforce user_id must match auth.uid() or be NULL
DROP POLICY IF EXISTS "Authenticated users can create orders" ON public.orders;

CREATE POLICY "Users can create their own orders"
  ON public.orders FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL
    AND (user_id = auth.uid() OR user_id IS NULL)
    AND status = 'pending'
  );