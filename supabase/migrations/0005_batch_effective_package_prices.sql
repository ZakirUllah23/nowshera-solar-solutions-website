-- Batch version of get_effective_package_price to eliminate N+1 RPC calls
-- Preserves exact pricing, offer selection, visibility, and security semantics.

CREATE OR REPLACE FUNCTION public.get_effective_package_prices(
  p_package_ids UUID[],
  p_at_time TIMESTAMPTZ DEFAULT NOW()
)
RETURNS TABLE (
  package_id UUID,
  component_total NUMERIC(12,2),
  calculated_price NUMERIC(12,2),
  manual_price_override NUMERIC(12,2),
  regular_selling_price NUMERIC(12,2),
  promotional_price NUMERIC(12,2),
  discount_amount NUMERIC(12,2),
  is_overridden BOOLEAN,
  offer_id UUID,
  offer_title TEXT,
  discount_type discount_type,
  discount_value NUMERIC(12,2)
) AS $$
  SELECT
    v.package_id,
    v.component_total,
    v.calculated_price,
    v.manual_price_override,
    v.final_selling_price AS regular_selling_price,
    LEAST(
      v.final_selling_price,
      CASE
        WHEN o.id IS NULL THEN v.final_selling_price
        WHEN o.discount_type = 'percentage' THEN ROUND(v.final_selling_price * (1 - (o.discount_value / 100.0)), 2)
        WHEN o.discount_type = 'fixed_amount' THEN GREATEST(0::NUMERIC(12,2), v.final_selling_price - o.discount_value)
        WHEN o.discount_type = 'special_price' THEN o.discount_value
        ELSE v.final_selling_price
      END
    ) AS promotional_price,
    CASE
      WHEN o.id IS NULL THEN 0::NUMERIC(12,2)
      WHEN o.discount_type = 'percentage' THEN ROUND(v.final_selling_price * (o.discount_value / 100.0), 2)
      WHEN o.discount_type = 'fixed_amount' THEN LEAST(v.final_selling_price, o.discount_value)
      WHEN o.discount_type = 'special_price' THEN GREATEST(0::NUMERIC(12,2), v.final_selling_price - o.discount_value)
      ELSE 0::NUMERIC(12,2)
    END AS discount_amount,
    v.is_manually_overridden AS is_overridden,
    o.id AS offer_id,
    o.title AS offer_title,
    o.discount_type,
    o.discount_value
  FROM public.package_pricing_view v
  LEFT JOIN LATERAL (
    SELECT off.*
    FROM public.offer_packages op
    JOIN public.offers off ON off.id = op.offer_id
    WHERE op.package_id = v.package_id AND off.is_enabled = true AND p_at_time >= off.start_time AND p_at_time < off.end_time
    ORDER BY off.discount_value DESC, off.start_time ASC, off.id ASC
    LIMIT 1
  ) o ON true
  WHERE p_package_ids IS NOT NULL
    AND cardinality(p_package_ids) > 0
    AND v.package_id = ANY(p_package_ids)
    AND (public.is_active_staff() OR (v.publication_status = 'published' AND v.has_unpublished_components = false));
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public, pg_temp;

GRANT EXECUTE ON FUNCTION public.get_effective_package_prices(UUID[], TIMESTAMPTZ) TO anon, authenticated, service_role;
