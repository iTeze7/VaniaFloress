-- =====================================================
-- FIX 1: Protect guest orders from unauthorized access
-- =====================================================
-- Remove ability for any authenticated user to see guest orders
DROP POLICY IF EXISTS "Users can view their own orders" ON public.orders;

CREATE POLICY "Users can view their own orders"
  ON public.orders FOR SELECT
  USING (
    -- Users can only see their own orders (not guest orders)
    (auth.uid() IS NOT NULL AND user_id = auth.uid())
    OR 
    -- Admins can see all orders
    has_role(auth.uid(), 'admin')
  );

-- =====================================================
-- FIX 2: Add explicit admin SELECT policy for profiles
-- =====================================================
DROP POLICY IF EXISTS "Users can view their own profile" ON public.profiles;

-- Users can only view their own profile
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

-- Admins can view all profiles (for customer management)
CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (has_role(auth.uid(), 'admin'));

-- =====================================================
-- FIX 3: Protect guest order items from unauthorized access
-- =====================================================
DROP POLICY IF EXISTS "Users can view their own order items" ON public.order_items;

CREATE POLICY "Users can view their own order items"
  ON public.order_items FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM orders
      WHERE orders.id = order_items.order_id
      AND (
        -- User owns the order
        (orders.user_id IS NOT NULL AND orders.user_id = auth.uid())
        OR 
        -- Or user is admin
        has_role(auth.uid(), 'admin')
      )
    )
  );

-- =====================================================
-- FIX 4: Enforce user_id at database level via trigger
-- =====================================================
-- Create a trigger to automatically set user_id on order creation
CREATE OR REPLACE FUNCTION public.enforce_order_user_id()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- For authenticated users, always set user_id to their auth.uid()
  -- This prevents users from setting user_id to another user's ID
  IF auth.uid() IS NOT NULL THEN
    NEW.user_id := auth.uid();
  END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_order_user_id_trigger ON public.orders;

CREATE TRIGGER enforce_order_user_id_trigger
  BEFORE INSERT ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_user_id();

-- Update the INSERT policy to be simpler now that trigger handles enforcement
DROP POLICY IF EXISTS "Users can create their own orders" ON public.orders;

CREATE POLICY "Users can create their own orders"
  ON public.orders FOR INSERT
  WITH CHECK (
    auth.uid() IS NOT NULL 
    AND status = 'pending'
  );

-- =====================================================
-- FIX 5: Add admin-only policies for user_roles management
-- =====================================================
-- Only admins can insert new roles (except for the trigger that assigns initial roles)
CREATE POLICY "Admins can insert user roles"
  ON public.user_roles FOR INSERT
  WITH CHECK (has_role(auth.uid(), 'admin'));

-- Only admins can update roles
CREATE POLICY "Admins can update user roles"
  ON public.user_roles FOR UPDATE
  USING (has_role(auth.uid(), 'admin'));

-- Only admins can delete roles
CREATE POLICY "Admins can delete user roles"
  ON public.user_roles FOR DELETE
  USING (has_role(auth.uid(), 'admin'));