-- Fix log_package_component_change() when a parent package is deleted:
-- During ON DELETE CASCADE from public.packages -> public.package_items,
-- the parent package row is already gone, so SELECT ... INTO v_pkg_name
-- yields NULL and violates price_history.item_name NOT NULL.
-- Skip logging component_change when the parent package no longer exists.

CREATE OR REPLACE FUNCTION public.log_package_component_change()
RETURNS TRIGGER AS $$
DECLARE
  v_pkg_id UUID := COALESCE(NEW.package_id, OLD.package_id);
  v_prod_id UUID := COALESCE(NEW.product_id, OLD.product_id);
  v_pkg_name TEXT;
  v_pkg_slug TEXT;
  v_prod_name TEXT;
  v_actor UUID := public.resolve_valid_profile_actor();
  v_sys TEXT := CASE WHEN auth.uid() IS NULL THEN 'service_role' ELSE 'authenticated' END;
  v_reason TEXT;
BEGIN
  SELECT name, slug INTO v_pkg_name, v_pkg_slug FROM public.packages WHERE id = v_pkg_id;

  -- Parent package was deleted (ON DELETE CASCADE); skip component_change history
  IF v_pkg_name IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT name INTO v_prod_name FROM public.products WHERE id = v_prod_id;

  IF TG_OP = 'INSERT' THEN
    v_reason := 'Component added: ' || COALESCE(v_prod_name, 'Unknown product') || ' (Qty: ' || NEW.quantity || ')';
  ELSIF TG_OP = 'UPDATE' AND OLD.quantity IS DISTINCT FROM NEW.quantity THEN
    v_reason := 'Component quantity adjusted for ' || COALESCE(v_prod_name, 'Unknown product') || ' from ' || OLD.quantity || ' to ' || NEW.quantity;
  ELSIF TG_OP = 'DELETE' THEN
    v_reason := 'Component removed: ' || COALESCE(v_prod_name, 'Unknown product') || ' (Qty was ' || OLD.quantity || ')';
  ELSE
    RETURN NULL;
  END IF;

  INSERT INTO public.price_history (target_type, package_id, item_name, item_sku, price_field, previous_price, new_price, reason, changed_by, changed_by_system)
  VALUES ('package', v_pkg_id, v_pkg_name, v_pkg_slug, 'component_change', NULL, NULL, v_reason, v_actor, v_sys);
  RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public, pg_temp;
