
-- Add denormalized user_id to order_items for direct RLS checks
ALTER TABLE public.order_items ADD COLUMN IF NOT EXISTS user_id uuid;

-- Backfill from orders
UPDATE public.order_items oi
SET user_id = o.user_id
FROM public.orders o
WHERE oi.order_id = o.id AND oi.user_id IS DISTINCT FROM o.user_id;

-- Trigger to keep user_id in sync from parent order on insert
CREATE OR REPLACE FUNCTION public.set_order_item_user_id()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.user_id IS NULL THEN
    SELECT user_id INTO NEW.user_id FROM public.orders WHERE id = NEW.order_id;
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_set_order_item_user_id ON public.order_items;
CREATE TRIGGER trg_set_order_item_user_id
BEFORE INSERT ON public.order_items
FOR EACH ROW EXECUTE FUNCTION public.set_order_item_user_id();

-- Add direct, defense-in-depth policy for authenticated users
DROP POLICY IF EXISTS "Users can view own order items direct" ON public.order_items;
CREATE POLICY "Users can view own order items direct"
ON public.order_items
FOR SELECT
TO authenticated
USING (user_id IS NOT NULL AND user_id = auth.uid());
