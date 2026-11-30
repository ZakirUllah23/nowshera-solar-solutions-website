-- Add homepage visibility flag to promotional offers
ALTER TABLE public.offers
  ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT false;

CREATE INDEX IF NOT EXISTS idx_offers_featured ON public.offers(is_featured);
