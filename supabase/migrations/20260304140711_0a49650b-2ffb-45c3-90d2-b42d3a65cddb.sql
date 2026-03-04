
-- Drop the overly permissive insert policy
DROP POLICY "Service role can insert notifications" ON public.admin_notifications;

-- The trigger uses SECURITY DEFINER so it bypasses RLS. No INSERT policy needed for regular users.
