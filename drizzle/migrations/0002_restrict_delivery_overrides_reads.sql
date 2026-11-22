DROP POLICY IF EXISTS "Anyone can view delivery overrides" ON public.delivery_schedule_overrides;
CREATE POLICY "Anyone can view upcoming delivery overrides" ON public.delivery_schedule_overrides
  FOR SELECT USING (date >= (now() AT TIME ZONE 'America/Sao_Paulo')::date - 1);
CREATE POLICY "Admins can view all delivery overrides" ON public.delivery_schedule_overrides
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'::app_role));