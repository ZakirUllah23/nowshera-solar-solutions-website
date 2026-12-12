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

  const packagePromoResults = await Promise.all(
    packagesList.map((pkg) =>
      supabase.rpc("get_effective_package_price", {
        p_package_id: pkg.id,
      })
    )
  );

  const packagePromoEntries = packagesList.map((pkg, idx) => [
    pkg.id,
    packagePromoResults[idx].data?.[0] ?? null,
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
      .select("*, product_images(id, image_url, is_primary)")
      .eq("publication_status", "published")
      .order("created_at", { ascending: true }),
    supabase
      .from("offers")
      .select("*")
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
    .select("*")
    .eq("publication_status", "published")
    .order("capacity_kw", { ascending: true });

  const packages = packagesData ?? [];

  const [{ data: packageItemsData }, { data: productsData }] =
    await Promise.all([
      supabase.from("package_items").select("*"),
      supabase.from("products").select("id, name, sku, regular_price"),
    ]);

  const promoResults = await Promise.all(
    packages.map((pkg) =>
      supabase.rpc("get_effective_package_price", {
        p_package_id: pkg.package_id,
      })
    )
  );

  const promoEntries = packages.map((pkg, idx) => [
    pkg.package_id,
    promoResults[idx].data?.[0] ?? null,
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
    .select("*")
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
      .select("*")
      .eq("publication_status", "published"),
    supabase.from("package_items").select("*"),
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
