import React from "react";
import Image from "next/image";
import {
  ArrowRight,
  CheckCircle2,
  Package as PackageIcon,
  Sparkles,
  Sun,
  Zap,
  Battery,
  Wrench,
  ShieldCheck,
} from "lucide-react";

export interface PackageCardItem {
  id: string;
  quantity: number;
  product?: {
    name: string;
  } | null;
}

export interface PackageCardData {
  package_id: string;
  name: string;
  description: string | null;
  capacity_kw: number;
  featured_image_url: string | null;
  inventory_status: string;
  is_featured: boolean;
  component_total: number;
  installation_cost: number;
  additional_costs: number;
  final_selling_price: number;
}

export interface PackageCardPromo {
  offer_id: string | null;
  regular_selling_price: number;
  promotional_price: number;
  discount_amount: number;
}

function formatPrice(val: number) {
  return `PKR ${Number(val || 0).toLocaleString("en-PK")}`;
}

function simplifyPackageTitle(name: string, capacityKw: number): string {
  if (name && name.trim().length > 0) return name.trim();
  return `${capacityKw}kW Hybrid Solar System`;
}

function getApplianceLoadBullets(capacityKw: number): string[] {
  if (capacityKw <= 3.5) {
    return [
      "Runs 1x 1.5 Ton Inverter AC",
      "6x Ceiling Fans & 12x LED Lights",
      "1x Refrigerator & Wi-Fi Router",
      "Ideal for 5-Marla Homes",
    ];
  }
  if (capacityKw <= 6.5) {
    return [
      "Runs 2x 1.5 Ton Inverter ACs",
      "8x Ceiling Fans & 20x LED Lights",
      "1x Refrigerator, Water Pump & TV",
      "Net-Metering Ready (PESCO Approved)",
    ];
  }
  if (capacityKw <= 11) {
    return [
      "Runs 3–4x 1.5 Ton Inverter ACs",
      "Full Home / Office Backup",
      "Heavy Appliances & Water Motor",
      "3-Phase Net-Metering Included",
    ];
  }
  return [
    "Runs 5+ Inverter ACs / Commercial Load",
    "Industrial / Farmhouse / Plaza Backup",
    "High-Efficiency 3-Phase Hybrid/On-Grid",
    "Turnkey PESCO Net-Metering",
  ];
}

function simplifyBOMName(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("panel") || lower.includes("topcon") || lower.includes("mono")) {
    return name.replace(/\s*\(.*?\)\s*/g, "").trim();
  }
  if (lower.includes("inverter")) {
    return name.replace(/\s*\(.*?\)\s*/g, "").trim();
  }
  return name;
}

function getComponentIconInfo(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("panel") || lower.includes("module")) {
    return {
      Icon: Sun,
      colorClass: "bg-amber-50 text-amber-600 border-amber-200",
    };
  }
  if (lower.includes("inverter") || lower.includes("vfd")) {
    return {
      Icon: Zap,
      colorClass: "bg-blue-50 text-blue-600 border-blue-200",
    };
  }
  if (lower.includes("batter") || lower.includes("lithium") || lower.includes("tubular")) {
    return {
      Icon: Battery,
      colorClass: "bg-emerald-50 text-emerald-600 border-emerald-200",
    };
  }
  if (lower.includes("mount") || lower.includes("structure") || lower.includes("cable")) {
    return {
      Icon: Wrench,
      colorClass: "bg-slate-100 text-slate-600 border-slate-200",
    };
  }
  return {
    Icon: ShieldCheck,
    colorClass: "bg-indigo-50 text-indigo-600 border-indigo-200",
  };
}

interface PackageCardProps {
  pkg: PackageCardData;
  promo?: PackageCardPromo | null;
  items?: PackageCardItem[];
}

export default function PackageCard({ pkg, promo, items = [] }: PackageCardProps) {
  const hasDiscount =
    Boolean(promo?.offer_id) && Number(promo?.discount_amount || 0) > 0;

  const regularPrice = Number(
    promo?.regular_selling_price ?? pkg.final_selling_price
  );
  const effectivePrice = hasDiscount
    ? Number(promo?.promotional_price)
    : regularPrice;

  const displayTitle = pkg.name?.trim()
    ? pkg.name.trim()
    : simplifyPackageTitle(pkg.name, pkg.capacity_kw);

  const customBullets = pkg.description
    ? pkg.description
        .split("\n")
        .map((line) => line.trim())
        .filter((line) => line.length > 0)
    : [];
  const applianceBullets =
    customBullets.length > 0
      ? customBullets
      : getApplianceLoadBullets(pkg.capacity_kw);

  const waMessage = `Hello Nowshera Solar Solutions, I am interested in booking the ${displayTitle} (${pkg.capacity_kw}kW System) listed at PKR ${effectivePrice.toLocaleString()}. Please provide turnkey installation schedule and site survey details.`;
  const waUrl = `https://wa.me/923195092003?text=${encodeURIComponent(waMessage)}`;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between shadow-sm hover:border-blue-400 hover:shadow-md transition-all duration-200">
      <div>
        {/* Optional Package Image */}
        {pkg.featured_image_url && (
          <div className="relative h-48 w-full bg-slate-100 overflow-hidden border-b border-slate-200">
            <Image
              src={pkg.featured_image_url}
              alt={displayTitle}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
              className="object-cover object-center"
            />
          </div>
        )}

        {/* Header Badge & Title Row */}
        <div className="p-5 sm:p-6 pb-3 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-black px-2.5 py-1 bg-blue-600 text-white rounded-md shadow-xs">
                {pkg.capacity_kw} kW
              </span>
              {pkg.is_featured && (
                <span className="font-mono text-[10px] font-bold px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded-md flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-blue-600" />
                  FEATURED
                </span>
              )}
            </div>

            <span className="font-mono text-[10px] font-semibold px-2.5 py-0.5 rounded-full border border-slate-200 text-slate-700 bg-slate-50">
              {pkg.inventory_status === "in_stock"
                ? "IN STOCK"
                : pkg.inventory_status === "available_on_order"
                ? "ON ORDER"
                : "OUT OF STOCK"}
            </span>
          </div>

          {/* Package Title (Admin Editable Header) */}
          <h3 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight leading-snug">
            {displayTitle}
          </h3>

          {/* Tick Bullet Points for Appliance Loads (Admin Editable from Description) */}
          <ul className="space-y-1.5 pt-1 text-xs text-slate-700">
            {applianceBullets.map((bullet, bIdx) => (
              <li key={bIdx} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <span className="font-medium">{bullet}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Price & Cost Breakdown (Separate rows for Hardware and Installation) */}
        <div className="p-5 sm:p-6 py-4 bg-slate-50/80 border-y border-slate-200 space-y-2.5 font-mono">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-[11px] uppercase font-bold tracking-wider text-slate-500">
              Total System Price:
            </span>
            {hasDiscount ? (
              <div className="text-right">
                <span className="line-through text-slate-400 text-xs block">
                  {formatPrice(regularPrice)}
                </span>
                <span className="text-xl sm:text-2xl font-black text-blue-600 block">
                  {formatPrice(effectivePrice)}
                </span>
              </div>
            ) : (
              <span className="text-xl sm:text-2xl font-black text-slate-900">
                {formatPrice(effectivePrice)}
              </span>
            )}
          </div>

          {/* Individual rows for Hardware and Labor transparency */}
          <div className="pt-2 border-t border-slate-200 space-y-1 text-xs">
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-medium text-slate-500">
                Hardware Components:
              </span>
              <span className="font-bold text-slate-900">
                {formatPrice(Number(pkg.component_total))}
              </span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span className="text-[11px] font-medium text-slate-500">
                Installation &amp; Labor:
              </span>
              <span className="font-bold text-slate-900">
                {formatPrice(
                  Number(pkg.installation_cost) + Number(pkg.additional_costs)
                )}
              </span>
            </div>
          </div>
        </div>

        {/* Streamlined Bill of Materials (BOM) */}
        <div className="p-5 sm:p-6 space-y-3">
          <span className="text-[11px] font-mono font-bold uppercase text-slate-500 flex items-center gap-1.5">
            <PackageIcon className="w-3.5 h-3.5 text-blue-600" />
            Included Hardware:
          </span>

          {items.length === 0 ? (
            <p className="text-xs text-slate-500 italic">
              Standard Tier-1 panels, hybrid inverter, and mounting included.
            </p>
          ) : (
            <div className="space-y-1.5">
              {items.map((item) => {
                const originalName = item.product?.name ?? "Hardware";
                const cleanName = simplifyBOMName(originalName);
                const { Icon, colorClass } = getComponentIconInfo(originalName);

                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 p-2 rounded-md bg-slate-50 border border-slate-100 text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <div className={`p-1 rounded border shrink-0 ${colorClass}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-mono font-bold text-blue-600 shrink-0">
                        {item.quantity}×
                      </span>
                      <span className="font-semibold text-slate-900 truncate">
                        {cleanName}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: Clean "Book" Action Button (Single word, corporate blue #0284C7) */}
      <div className="p-5 sm:p-6 pt-0 flex items-center justify-between gap-3 border-t border-slate-100 mt-2">
        <span className="text-xs font-mono font-bold text-emerald-600">
          Turnkey Warranty Included
        </span>

        <a
          href={waUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs sm:text-sm transition-all shadow-xs hover:shadow-sm active:scale-95 shrink-0"
        >
          <span>Book</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
}
