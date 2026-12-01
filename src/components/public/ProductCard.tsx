import React from "react";
import Image from "next/image";
import { ArrowRight, Layers } from "lucide-react";

export interface ProductCardSpecs {
  variants?: string[];
  tag?: string;
  [key: string]: unknown;
}

export interface ProductCardOffer {
  id: string;
  title: string;
  discount_type: string;
  discount_value: number;
}

export interface ProductCardData {
  id: string;
  name: string;
  slug: string;
  sku: string;
  short_description: string | null;
  description: string | null;
  regular_price: number;
  inventory_status: string;
  specifications: unknown;
  product_images?: {
    image_url: string;
    is_primary: boolean;
    display_order?: number;
  }[];
  categories?: {
    name: string;
    slug: string;
  } | null;
}

export function getCategoryFallbackImage(slug: string, name: string): string {
  const key = `${slug} ${name}`.toLowerCase();
  if (key.includes("panel") || key.includes("module")) {
    return "/images/products/cat-solar-panels.png";
  }
  if (key.includes("inverter")) {
    return "/images/products/cat-inverters.png";
  }
  if (key.includes("batter") || key.includes("lithium")) {
    return "/images/products/cat-batteries.png";
  }
  if (key.includes("vfd") || key.includes("pump") || key.includes("drive")) {
    return "/images/products/cat-vfd.png";
  }
  if (key.includes("cable") || key.includes("wire") || key.includes("dc")) {
    return "/images/products/cat-dc-cables.png";
  }
  if (key.includes("mount") || key.includes("structure") || key.includes("rail")) {
    return "/images/products/cat-mounting.png";
  }
  if (key.includes("protection") || key.includes("spd") || key.includes("breaker")) {
    return "/images/products/cat-protection.png";
  }
  return "/images/products/cat-solar-panels.png";
}

export function getInventoryBadge(status: string) {
  switch (status) {
    case "in_stock":
      return {
        label: "In Stock",
        className: "bg-emerald-50 text-emerald-700 border-emerald-200",
      };
    case "low_stock":
      return {
        label: "Limited Stock",
        className: "bg-amber-50 text-amber-700 border-amber-200",
      };
    case "available_on_order":
      return {
        label: "Available on Order",
        className: "bg-blue-50 text-blue-700 border-blue-200",
      };
    default:
      return {
        label: "Out of Stock",
        className: "bg-rose-50 text-rose-700 border-rose-200",
      };
  }
}

export function simplifyProductName(name: string, categoryName: string): string {
  const lower = `${name} ${categoryName}`.toLowerCase();
  if (lower.includes("solar panel") || lower.includes("topcon") || lower.includes("mono perc") || lower.includes("bifacial")) {
    if (lower.includes("longi")) return "Longi Solar Panels";
    if (lower.includes("jinko")) return "Jinko Solar Panels";
    if (lower.includes("canadian")) return "Canadian Solar Panels";
    if (lower.includes("ja solar")) return "JA Solar Panels";
    return "Solar Panels";
  }
  if (lower.includes("hybrid inverter")) {
    if (lower.includes("inverex")) return "Inverex Hybrid Inverters";
    if (lower.includes("crown")) return "Crown Hybrid Inverters";
    if (lower.includes("nitrox")) return "Nitrox Hybrid Inverters";
    if (lower.includes("solis")) return "Solis Hybrid Inverters";
    if (lower.includes("goodwe")) return "GoodWe Hybrid Inverters";
    return "Hybrid Solar Inverters";
  }
  if (lower.includes("on-grid") || lower.includes("ongrid")) return "On-Grid Solar Inverters";
  if (lower.includes("inverter")) return "Solar Inverters";
  if (lower.includes("lithium") || lower.includes("lifepo4")) return "Lithium Solar Batteries";
  if (lower.includes("tubular") || lower.includes("battery")) return "Tubular Solar Batteries";
  if (lower.includes("vfd") || lower.includes("pump")) return "Solar Pump VFD";
  if (lower.includes("cable") || lower.includes("wire")) return "DC Solar Cables";
  if (lower.includes("mounting") || lower.includes("structure")) return "Mounting Structures";
  if (lower.includes("breaker") || lower.includes("spd") || lower.includes("protection")) return "DC Protection Gear";
  return name.split(" ").slice(0, 4).join(" ");
}

interface ProductCardProps {
  product: ProductCardData;
  categoryName?: string;
  categorySlug?: string;
  activeOffer?: ProductCardOffer | null;
}

export default function ProductCard({
  product: prod,
  categoryName,
  categorySlug,
  activeOffer,
}: ProductCardProps) {
  const resolvedCategoryName = categoryName || prod.categories?.name || "Solar Hardware";
  const resolvedCategorySlug = categorySlug || prod.categories?.slug || "solar-panels";

  const primaryImage =
    prod.product_images?.find((img) => img.is_primary) || prod.product_images?.[0];
  const imageUrl =
    primaryImage?.image_url ||
    getCategoryFallbackImage(resolvedCategorySlug, resolvedCategoryName);

  const specs = (prod.specifications as ProductCardSpecs) || {};
  const variants = specs.variants || [];
  const tag = (specs.tag as string) || null;
  const stockBadge = getInventoryBadge(prod.inventory_status);

  const shortTitle = simplifyProductName(prod.name, resolvedCategoryName);

  const regularPrice = Number(prod.regular_price || 0);
  let discountedPrice = regularPrice;
  if (activeOffer) {
    if (activeOffer.discount_type === "percentage") {
      discountedPrice = Math.round(
        regularPrice * (1 - activeOffer.discount_value / 100)
      );
    } else if (activeOffer.discount_type === "fixed_amount") {
      discountedPrice = Math.max(0, regularPrice - activeOffer.discount_value);
    } else if (activeOffer.discount_type === "special_price") {
      discountedPrice = activeOffer.discount_value;
    }
  }
  const hasDiscount = Boolean(activeOffer) && discountedPrice < regularPrice;

  const priceLabel = hasDiscount
    ? `PKR ${discountedPrice.toLocaleString()} (Promotional Offer: ${activeOffer?.title})`
    : `PKR ${regularPrice.toLocaleString()}`;
  const waMessage = `Hello Nowshera Solar Solutions, I would like to inquire about ${shortTitle} (${prod.name}, SKU: ${prod.sku}) listed at ${priceLabel}. Please confirm wholesale availability and today's dispatch rates.`;
  const waUrl = `https://wa.me/923195092003?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="bg-white border border-slate-200 rounded-lg overflow-hidden flex flex-col justify-between hover:border-blue-400 hover:shadow-md transition-all duration-200 group">
      <div>
        {/* Image Banner */}
        <div className="relative h-48 w-full bg-slate-100 overflow-hidden">
          <Image
            src={imageUrl}
            alt={prod.name}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
            className="object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />

          {/* Top Left: Custom Tag Badge */}
          {tag && (
            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-slate-900/85 backdrop-blur-md text-[11px] font-bold text-white border border-slate-700">
              {tag}
            </span>
          )}

          {/* Top Right: Stock Status */}
          <span
            className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md ${stockBadge.className}`}
          >
            {stockBadge.label}
          </span>

          {/* Bottom Left: SKU Tag */}
          <span className="absolute bottom-3 left-3 text-[11px] font-mono font-bold text-slate-700 bg-white/95 px-2 py-0.5 rounded border border-slate-200 shadow-xs">
            {prod.sku}
          </span>
        </div>

        {/* Card Content Body */}
        <div className="p-5 space-y-3">
          <div>
            <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">
              {shortTitle}
            </h3>
            {prod.short_description && (
              <p className="text-xs text-slate-500 mt-0.5 font-medium">
                {prod.short_description}
              </p>
            )}
          </div>

          {/* Wattage / Capacity / Spec Variants Pills */}
          {variants.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1">
                <Layers className="w-3 h-3 text-blue-600" />
                Available Models:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {variants.map((v) => (
                  <span
                    key={v}
                    className="font-mono text-xs px-2.5 py-0.5 rounded-md bg-blue-50 border border-blue-200 text-blue-700 font-bold"
                  >
                    {v}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Context Description (Short 1-paragraph overview) */}
          {prod.description && (
            <p className="text-xs text-slate-600 leading-relaxed pt-1 line-clamp-3">
              {prod.description}
            </p>
          )}
        </div>
      </div>

      {/* Card Action Footer: Wholesale Price on Left, Normal Action Button with Text on Right */}
      <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between gap-3 bg-slate-50/60">
        <div className="space-y-0.5 min-w-0">
          <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500 block">
            Wholesale Rate:
          </span>
          {hasDiscount ? (
            <div>
              <div className="flex items-center gap-1.5">
                <span className="line-through text-slate-400 font-mono text-[11px]">
                  PKR {regularPrice.toLocaleString()}
                </span>
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 truncate">
                  {activeOffer?.title}
                </span>
              </div>
              <div className="text-base sm:text-lg font-black font-mono text-blue-600">
                PKR {discountedPrice.toLocaleString()}
              </div>
            </div>
          ) : (
            <div className="text-base sm:text-lg font-black font-mono text-slate-900">
              PKR {regularPrice.toLocaleString()}
            </div>
          )}
        </div>

        {/* Normal Action Button with Text */}
        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Inquire about ${shortTitle}`}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs hover:shadow-sm active:scale-95 shrink-0"
        >
          <span>Inquire Now</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
