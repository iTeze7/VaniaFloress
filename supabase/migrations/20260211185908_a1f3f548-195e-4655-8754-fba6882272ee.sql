-- Update the INSERT policy to accept 'preparing' status instead of 'pending'
DROP POLICY "Users can create their own orders" ON public.orders;
CREATE POLICY "Users can create their own orders"
ON public.orders
FOR INSERT
WITH CHECK (
  (auth.uid() IS NOT NULL)
  AND (status = 'preparing'::text)
  AND ((user_id IS NULL) OR (user_id = auth.uid()))
);