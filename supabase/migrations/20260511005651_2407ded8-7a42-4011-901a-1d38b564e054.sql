CREATE TABLE public.delivery_schedule_overrides (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  date DATE NOT NULL UNIQUE,
  morning_enabled BOOLEAN NOT NULL DEFAULT true,
  afternoon_enabled BOOLEAN NOT NULL DEFAULT true,
  special_enabled BOOLEAN NOT NULL DEFAULT false,
  note TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

ALTER TABLE public.delivery_schedule_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view delivery overrides"
ON public.delivery_schedule_overrides FOR SELECT
USING (true);

CREATE POLICY "Admins can insert delivery overrides"
ON public.delivery_schedule_overrides FOR INSERT
WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can update delivery overrides"
ON public.delivery_schedule_overrides FOR UPDATE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins can delete delivery overrides"
ON public.delivery_schedule_overrides FOR DELETE
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE TRIGGER update_delivery_schedule_overrides_updated_at
BEFORE UPDATE ON public.delivery_schedule_overrides
FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_delivery_schedule_overrides_date ON public.delivery_schedule_overrides(date);