import { cacheLife, cacheTag } from "next/cache";
import { createPublicClient } from "@/lib/supabase/server";

export async function getHomePageData() {
  "use cache";
  cacheLife({ revalidate: 60, stale: 30, expire: 300 });
  cacheTag("public-home", "public-products", "public-packages", "public-offers");

  const supabase = createPublicClient();
  const nowIso = new Date().toISOString();

  const [
    { data: featuredProducts },
    { data: featuredPackages },
    { data: featuredOffers },
  ] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, name, slug, sku, short_description, description, specifications, regular_price, inventory_status, is_featured, categories(name, slug), brands(name), product_images(image_url, is_primary, display_order)"
      )
      .eq("publication_status", "published")
      .eq("is_featured", true)
      .order("created_at", { ascending: false })
      .limit(6),
    supabase
      .from("packages")
      .select(
        "id, name, slug, description, capacity_kw, manual_price_override, installation_cost, additional_costs, featured_image_url, inventory_status, is_featured, package_items(id, quantity, products(name, regular_price))"
      )
      .eq("publication_status", "published")
      .eq("is_featured", true)
      .order("capacity_kw", { ascending: true })
      .limit(6),
    supabase
      .from("offers")
      .select(
        "id, title, description, discount_type, discount_value, start_time, end_time, banner_image_url, is_enabled, is_featured"
      )
      .eq("is_enabled", true)
      .eq("is_featured", true)
      .lte("start_time", nowIso)
      .gt("end_time", nowIso)
      .order("end_time", { ascending: true })
      .limit(4),
  ]);

  const productsList = featuredProducts ?? [];
  const packagesList = featuredPackages ?? [];
  const offersList = featuredOffers ?? [];

  const packageIds = packagesList.map((pkg) => pkg.id);
  const { data: packagePromoRows } =
    packageIds.length > 0
      ? await supabase.rpc("get_effective_package_prices", {
          p_package_ids: packageIds,
        })
      : { data: [] };

  const promoById = new Map(
    (packagePromoRows ?? []).map((row) => [row.package_id, row])
  );
  const packagePromoEntries = packagesList.map((pkg) => [
    pkg.id,
    promoById.get(pkg.id) ?? null,
  ] as const);

  return {
    productsList,
    packagesList,
    offersList,
    packagePromoEntries,
  };
}

export async function getProductsPageData() {
  "use cache";
  cacheLife({ revalidate: 60, stale: 30, expire: 300 });
  cacheTag("public-products", "public-categories", "public-brands", "public-offers");

  const supabase = createPublicClient();
  const now = new Date().toISOString();

  const [
    { data: categoriesData },
    { data: productsData },
    { data: activeOffersData },
    { data: offerProductsData },
  ] = await Promise.all([
    supabase
      .from("categories")
      .select("*")
      .eq("is_active", true)
      .order("display_order", { ascending: true }),
    supabase
      .from("products")
      .select(
        "id, name, slug, sku, short_description, description, regular_price, inventory_status, category_id, brand_id, is_featured, specifications, product_images(id, image_url, is_primary)"
      )
      .eq("publication_status", "published")
      .order("created_at", { ascending: true }),
    supabase
      .from("offers")
      .select(
        "id, title, description, discount_type, discount_value, start_time, end_time, banner_image_url, is_featured"
      )
      .eq("is_enabled", true)
      .lte("start_time", now)
      .gte("end_time", now),
    supabase.from("offer_products").select("offer_id, product_id"),
  ]);

  return {
    categories: categoriesData ?? [],
    products: productsData ?? [],
    activeOffers: activeOffersData ?? [],
    offerProducts: offerProductsData ?? [],
  };
}

export async function getPackagesPageData() {
  "use cache";
  cacheLife({ revalidate: 60, stale: 30, expire: 300 });
  cacheTag("public-packages", "public-products", "public-offers");

  const supabase = createPublicClient();

  const { data: packagesData } = await supabase
    .from("package_pricing_view")
    .select(
      "package_id, name, slug, capacity_kw, description, featured_image_url, final_selling_price, component_total, calculated_price, manual_price_override, is_manually_overridden, is_featured, inventory_status, installation_cost, additional_costs"
    )
    .eq("publication_status", "published")
    .order("capacity_kw", { ascending: true });

  const packages = packagesData ?? [];

  const [{ data: packageItemsData }, { data: productsData }] =
    await Promise.all([
      supabase
        .from("package_items")
        .select("id, package_id, product_id, quantity, notes"),
      supabase.from("products").select("id, name, sku, regular_price"),
    ]);

  const packageIds = packages.map((pkg) => pkg.package_id);
  const { data: promoRows } =
    packageIds.length > 0
      ? await supabase.rpc("get_effective_package_prices", {
          p_package_ids: packageIds,
        })
      : { data: [] };

  const promoById = new Map(
    (promoRows ?? []).map((row) => [row.package_id, row])
  );
  const promoEntries = packages.map((pkg) => [
    pkg.package_id,
    promoById.get(pkg.package_id) ?? null,
  ] as const);

  return {
    packages,
    packageItems: packageItemsData ?? [],
    products: productsData ?? [],
    promoEntries,
  };
}

export async function getOffersPageData() {
  "use cache";
  cacheLife({ revalidate: 60, stale: 30, expire: 300 });
  cacheTag("public-offers", "public-products", "public-packages");

  const supabase = createPublicClient();
  const now = new Date().toISOString();

  const { data: offersData } = await supabase
    .from("offers")
    .select(
      "id, title, description, discount_type, discount_value, start_time, end_time, banner_image_url, is_featured"
    )
    .eq("is_enabled", true)
    .lte("start_time", now)
    .gt("end_time", now)
    .order("end_time", { ascending: true });

  const activeOffers = offersData ?? [];

  const [
    { data: offerProductsData },
    { data: offerPackagesData },
    { data: productsData },
    { data: productImagesData },
    { data: packagePricingData },
    { data: packageItemsData },
  ] = await Promise.all([
    supabase.from("offer_products").select("offer_id, product_id"),
    supabase.from("offer_packages").select("offer_id, package_id"),
    supabase
      .from("products")
      .select("id, name, sku, regular_price, publication_status")
      .eq("publication_status", "published"),
    supabase
      .from("product_images")
      .select("product_id, image_url, is_primary, display_order")
      .order("is_primary", { ascending: false })
      .order("display_order", { ascending: true }),
    supabase
      .from("package_pricing_view")
      .select(
        "package_id, name, slug, capacity_kw, description, featured_image_url, final_selling_price, component_total, calculated_price, manual_price_override, is_manually_overridden, is_featured"
      )
      .eq("publication_status", "published"),
    supabase
      .from("package_items")
      .select("id, package_id, product_id, quantity, notes"),
  ]);

  return {
    activeOffers,
    offerProducts: offerProductsData ?? [],
    offerPackages: offerPackagesData ?? [],
    products: productsData ?? [],
    productImages: productImagesData ?? [],
    packagePricing: packagePricingData ?? [],
    packageItems: packageItemsData ?? [],
  };
}
