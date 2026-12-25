"use client";

import React, { useState, useMemo } from "react";
import {
  Calculator,
  Plus,
  Minus,
  Zap,
  Sun,
  Cpu,
  BatteryCharging,
  ArrowRight,
  Sparkles,
  Info,
  RotateCcw,
  Home,
  Building2,
  Tractor,
  Factory,
} from "lucide-react";

type CategoryKey = "residential" | "commercial" | "agricultural" | "industrial";

interface ApplianceConfig {
  id: string;
  name: string;
  category: CategoryKey;
  watts: number;
  hint: string;
}

const APPLIANCES_BY_CATEGORY: Record<CategoryKey, ApplianceConfig[]> = {
  residential: [
    {
      id: "res_led",
      name: "LED Lights / Bulbs",
      category: "residential",
      watts: 15,
      hint: "15W per energy-saver/LED bulb",
    },
    {
      id: "res_fan",
      name: "Ceiling Fans",
      category: "residential",
      watts: 80,
      hint: "80W per standard ceiling fan",
    },
    {
      id: "res_fridge",
      name: "Refrigerator / Fridge",
      category: "residential",
      watts: 350,
      hint: "300W – 400W running wattage",
    },
    {
      id: "res_freezer",
      name: "Deep Freezer",
      category: "residential",
      watts: 350,
      hint: "350W running wattage",
    },
    {
      id: "res_pump",
      name: "Water Pump (1 HP)",
      category: "residential",
      watts: 750,
      hint: "750W (1 Horsepower motor)",
    },
    {
      id: "res_ac10",
      name: "Inverter AC (1.0-Ton)",
      category: "residential",
      watts: 1000,
      hint: "900W – 1,100W running load",
    },
    {
      id: "res_ac15",
      name: "Inverter AC (1.5-Ton)",
      category: "residential",
      watts: 1400,
      hint: "1,200W – 1,500W running load",
    },
    {
      id: "res_washing",
      name: "Washing Machine / Iron",
      category: "residential",
      watts: 500,
      hint: "400W – 600W intermittent load",
    },
  ],
  commercial: [
    {
      id: "com_ac20",
      name: "Office Split AC (2.0-Ton)",
      category: "commercial",
      watts: 1800,
      hint: "1,800W continuous cooling load",
    },
    {
      id: "com_pc",
      name: "Desktop PC / Workstation",
      category: "commercial",
      watts: 150,
      hint: "150W including monitor",
    },
    {
      id: "com_light",
      name: "Commercial LED Ceiling Panels",
      category: "commercial",
      watts: 50,
      hint: "50W high-output office panel",
    },
    {
      id: "com_display_fridge",
      name: "Commercial Display Fridge",
      category: "commercial",
      watts: 600,
      hint: "600W continuous retail chiller",
    },
    {
      id: "com_server",
      name: "CCTV Security & Servers",
      category: "commercial",
      watts: 400,
      hint: "400W 24/7 security rack",
    },
    {
      id: "com_printer",
      name: "Heavy Photocopier / Printer",
      category: "commercial",
      watts: 600,
      hint: "600W running load",
    },
  ],
  agricultural: [
    {
      id: "agr_pump5hp",
      name: "Tubewell Motor (5 HP)",
      category: "agricultural",
      watts: 3750,
      hint: "3,750W continuous water lifting",
    },
    {
      id: "agr_pump10hp",
      name: "Tubewell Motor (10 HP)",
      category: "agricultural",
      watts: 7500,
      hint: "7,500W heavy irrigation pump",
    },
    {
      id: "agr_drip",
      name: "Drip Irrigation Booster Pump",
      category: "agricultural",
      watts: 1500,
      hint: "1,500W pressure booster",
    },
    {
      id: "agr_farmhouse",
      name: "Farmhouse General Electric Loads",
      category: "agricultural",
      watts: 1000,
      hint: "1,000W lighting & fans",
    },
  ],
  industrial: [
    {
      id: "ind_motor3p",
      name: "3-Phase Industrial Motor (5kW)",
      category: "industrial",
      watts: 5000,
      hint: "5,000W heavy workshop motor",
    },
    {
      id: "ind_compressor",
      name: "Industrial Air Compressor",
      category: "industrial",
      watts: 3000,
      hint: "3,000W pneumatic compressor",
    },
    {
      id: "ind_highbay",
      name: "High-Bay Facility Lighting",
      category: "industrial",
      watts: 1200,
      hint: "1,200W factory flood lighting",
    },
    {
      id: "ind_machinery",
      name: "Heavy Production Machinery",
      category: "industrial",
      watts: 7500,
      hint: "7,500W industrial processing unit",
    },
  ],
};

const CATEGORY_TABS: { key: CategoryKey; label: string; icon: typeof Home }[] = [
  { key: "residential", label: "Residential", icon: Home },
  { key: "commercial", label: "Commercial", icon: Building2 },
  { key: "agricultural", label: "Agricultural", icon: Tractor },
  { key: "industrial", label: "Industrial", icon: Factory },
];

export interface CalculatorPackagePromo {
  offer_id: string | null;
  regular_selling_price: number;
  promotional_price: number;
  discount_amount: number;
}

export interface CalculatorPackage {
  package_id: string;
  name: string;
  slug?: string | null;
  capacity_kw: number;
  description?: string | null;
  final_selling_price: number;
  inventory_status: string;
  is_featured: boolean;
  promo?: CalculatorPackagePromo | null;
  items?: {
    id: string;
    quantity: number;
    product_name?: string | null;
  }[];
}

function formatPkr(val: number) {
  return `PKR ${Number(val || 0).toLocaleString("en-PK")}`;
}

export default function SolarLoadCalculator({
  packages = [],
}: {
  packages?: CalculatorPackage[];
}) {
  const [activeTab, setActiveTab] = useState<CategoryKey>("residential");

  // 1. ISOLATED TAB STATES:
  // Residential starts with typical home appliances.
  // Commercial, Agricultural, and Industrial start at zero when switched to for the first time.
  // When switching back to a previously modified tab, its exact quantities and calculation restore.
  const [quantitiesByTab, setQuantitiesByTab] = useState<
    Record<CategoryKey, Record<string, number>>
  >({
    residential: {
      res_led: 8,
      res_fan: 4,
      res_fridge: 1,
      res_pump: 1,
      res_ac15: 1,
    },
    commercial: {},
    agricultural: {},
    industrial: {},
  });

  // Current tab appliances and active quantity map
  const currentAppliances = useMemo(() => {
    return APPLIANCES_BY_CATEGORY[activeTab];
  }, [activeTab]);

  const currentTabQuantities = useMemo(() => {
    return quantitiesByTab[activeTab] || {};
  }, [quantitiesByTab, activeTab]);

  // Update quantity strictly within the active tab
  const updateQty = (id: string, delta: number) => {
    setQuantitiesByTab((prev) => {
      const currentTabMap = { ...(prev[activeTab] || {}) };
      const currentVal = currentTabMap[id] || 0;
      const newVal = Math.max(0, currentVal + delta);
      currentTabMap[id] = newVal;
      return {
        ...prev,
        [activeTab]: currentTabMap,
      };
    });
  };

  // Reset active tab to zero
  const resetActiveTab = () => {
    setQuantitiesByTab((prev) => ({
      ...prev,
      [activeTab]: {},
    }));
  };

  // Calculate total wattage strictly for the active tab
  const activeTotalWatts = useMemo(() => {
    return currentAppliances.reduce((sum, app) => {
      const qty = currentTabQuantities[app.id] || 0;
      return sum + qty * app.watts;
    }, 0);
  }, [currentAppliances, currentTabQuantities]);

  const activeTotalKw = (activeTotalWatts / 1000).toFixed(2);

  // Active tab item count
  const activeTabTotalItems = useMemo(() => {
    return Object.values(currentTabQuantities).reduce((sum, q) => sum + q, 0);
  }, [currentTabQuantities]);

  // Tab badge counts
  const tabItemCounts = useMemo(() => {
    const counts: Record<CategoryKey, number> = {
      residential: 0,
      commercial: 0,
      agricultural: 0,
      industrial: 0,
    };
    CATEGORY_TABS.forEach((tab) => {
      const tabMap = quantitiesByTab[tab.key] || {};
      counts[tab.key] = Object.values(tabMap).reduce((sum, q) => sum + q, 0);
    });
    return counts;
  }, [quantitiesByTab]);

  // Pre-sort packages once by capacity_kw ascending so every click is an O(N) in-memory lookup
  const sortedPackages = useMemo(() => {
    return [...packages].sort(
      (a, b) => Number(a.capacity_kw) - Number(b.capacity_kw)
    );
  }, [packages]);

  // Dynamic system recommendation from actual published packages & promotional offers
  const recommendation = useMemo(() => {
    if (activeTotalWatts === 0) {
      return {
        isZero: true,
        noMatch: false,
        isPromo: false,
        badge: "START SIZING",
        capacity: "0 kW",
        name: "Add Appliances to Calculate System",
        priceLabel: null as string | null,
        regularPriceLabel: null as string | null,
        savingsLabel: null as string | null,
        description: "Select running appliances on the left to match a live package or promotional offer.",
        items: [] as { id: string; quantity: number; product_name?: string | null }[],
        generation: "0 Units / Month",
      };
    }

    const calculatedKw = activeTotalWatts / 1000;
    const eligible = sortedPackages.filter(
      (pkg) => Number(pkg.capacity_kw) >= calculatedKw
    );

    if (eligible.length === 0) {
      return {
        isZero: false,
        noMatch: true,
        isPromo: false,
        badge: "CUSTOM SIZING REQUIRED",
        capacity: `${activeTotalKw} kW`,
        name: "No Promotional Offer or Suggested Package",
        priceLabel: null as string | null,
        regularPriceLabel: null as string | null,
        savingsLabel: null as string | null,
        description: `There is no promotional offer or suggested package currently available for ${activeTotalKw} kW. Request a custom turnkey quotation on WhatsApp.`,
        items: [] as { id: string; quantity: number; product_name?: string | null }[],
        generation: `${Math.round(calculatedKw * 120)} – ${Math.round(calculatedKw * 140)} Units / Month`,
      };
    }

    // 1. Find the nearest (smallest) capacity tier that covers calculatedKw
    const nearestCapacity = Number(eligible[0].capacity_kw);
    const nearestTierPackages = eligible.filter(
      (pkg) => Number(pkg.capacity_kw) === nearestCapacity
    );

    // 2. Check if there is a promotional offer on that specific nearest capacity tier
    const promoOnNearest = nearestTierPackages.find(
      (pkg) =>
        pkg.promo &&
        pkg.promo.offer_id &&
        Number(pkg.promo.discount_amount) > 0
    );
    const matched = promoOnNearest ?? nearestTierPackages[0];
    const hasPromo = Boolean(
      matched.promo &&
        matched.promo.offer_id &&
        Number(matched.promo.discount_amount) > 0
    );

    const estMinUnits = Math.round(Number(matched.capacity_kw) * 120);
    const estMaxUnits = Math.round(Number(matched.capacity_kw) * 140);

    return {
      isZero: false,
      noMatch: false,
      isPromo: hasPromo,
      badge: hasPromo
        ? `PROMOTIONAL OFFER: ${matched.capacity_kw} kW`
        : `RECOMMENDED PACKAGE: ${matched.capacity_kw} kW`,
      capacity: `${matched.capacity_kw} kW`,
      name: matched.name,
      priceLabel: hasPromo
        ? formatPkr(matched.promo!.promotional_price)
        : formatPkr(matched.final_selling_price),
      regularPriceLabel: hasPromo
        ? formatPkr(matched.promo!.regular_selling_price)
        : null,
      savingsLabel: hasPromo
        ? formatPkr(matched.promo!.discount_amount)
        : null,
      description: matched.description || null,
      items: matched.items ?? [],
      generation: `${estMinUnits.toLocaleString("en-PK")} – ${estMaxUnits.toLocaleString("en-PK")} Units / Month`,
    };
  }, [activeTotalWatts, activeTotalKw, sortedPackages]);

  // Construct WhatsApp pre-filled consultation link
  const waUrl = useMemo(() => {
    const activeList = currentAppliances.filter(
      (a) => (currentTabQuantities[a.id] || 0) > 0
    );
    const breakdown = activeList
      .map(
        (a) =>
          `• ${currentTabQuantities[a.id]}× ${a.name} (${
            (currentTabQuantities[a.id] || 0) * a.watts
          }W)`
      )
      .join("\n");

    const categoryTitle =
      activeTab.charAt(0).toUpperCase() + activeTab.slice(1);

    const message = `Hello Nowshera Solar Solutions, I used your ${categoryTitle} Solar Load Calculator:

My Running ${categoryTitle} Appliances:
${breakdown || "• Basic Electrical Load"}

Total Running Load: ${activeTotalWatts} Watts (~${activeTotalKw} kW)
Suggested System Tier: ${recommendation.name} (${recommendation.capacity})
Expected Monthly Output: ${recommendation.generation}

Please share a custom turnkey quotation with today's hardware prices and survey schedule.`;

    return `https://wa.me/923195092003?text=${encodeURIComponent(message)}`;
  }, [
    currentAppliances,
    currentTabQuantities,
    activeTab,
    activeTotalWatts,
    activeTotalKw,
    recommendation,
  ]);

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
      {/* Compact Widget Header */}
      <div className="px-4 py-3 sm:px-5 sm:py-4 border-b border-slate-200 bg-slate-50/80">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600 shrink-0" />
            <h3 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight">
              Solar Load Calculator
            </h3>
          </div>

          {/* Real-Time Running Load Subtotal */}
          <div className="flex items-baseline gap-2">
            <span className="text-[10px] uppercase font-mono font-bold text-slate-500">
              Subtotal:
            </span>
            <span className="text-lg sm:text-xl font-mono font-black text-blue-600 tabular-nums">
              {activeTotalWatts.toLocaleString()}
              <span className="text-xs font-bold text-slate-600 ml-0.5">W</span>
            </span>
            <span className="text-xs font-mono font-semibold text-slate-600 tabular-nums">
              ({activeTotalKw} kW)
            </span>
          </div>
        </div>

        {/* Category Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2.5 no-scrollbar">
          {CATEGORY_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.key;
            const count = tabItemCounts[tab.key];

            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : "bg-white text-slate-700 hover:bg-slate-100 border border-slate-200 hover:text-blue-600"
                }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${
                    isActive ? "text-white" : "text-slate-500"
                  }`}
                />
                <span>{tab.label}</span>
                {count > 0 && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-black ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-blue-50 text-blue-700 border border-blue-200"
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Compact Side-by-Side Layout */}
      <div className="p-3 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-start">
        {/* Left Column: Compact Appliance List */}
        <div className="lg:col-span-7 space-y-2">
          <div className="flex items-center justify-between text-[11px] font-mono font-bold text-slate-500 uppercase pb-1 border-b border-slate-100">
            <span className="capitalize">{activeTab} Appliances</span>
            <div className="flex items-center gap-3">
              {activeTabTotalItems > 0 && (
                <button
                  type="button"
                  onClick={resetActiveTab}
                  className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-rose-600 transition cursor-pointer lowercase"
                  title="Clear this tab's appliances"
                >
                  <RotateCcw className="w-3 h-3" />
                  <span>clear</span>
                </button>
              )}
              <span>Qty</span>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {currentAppliances.map((app) => {
              const qty = currentTabQuantities[app.id] || 0;
              const runningWatts = qty * app.watts;

              return (
                <div
                  key={app.id}
                  className="py-1.5 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-xs sm:text-sm font-semibold text-slate-900 truncate">
                      {app.name}
                    </span>
                    <span className="font-mono text-[10px] text-slate-400 shrink-0">
                      {app.watts}W
                    </span>
                    {qty > 0 && (
                      <span className="font-mono text-[10px] font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded border border-blue-200 shrink-0">
                        {runningWatts}W
                      </span>
                    )}
                  </div>

                  {/* Compact Quantity Stepper */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateQty(app.id, -1)}
                      disabled={qty === 0}
                      className="w-7 h-7 rounded-md border border-slate-200 bg-slate-50 hover:bg-slate-100 disabled:opacity-30 disabled:pointer-events-none text-slate-700 flex items-center justify-center transition active:scale-95 cursor-pointer"
                      aria-label={`Decrease ${app.name}`}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>

                    <span className="w-6 text-center font-mono font-bold text-slate-900 text-sm tabular-nums">
                      {qty}
                    </span>

                    <button
                      type="button"
                      onClick={() => updateQty(app.id, 1)}
                      className="w-7 h-7 rounded-md border border-blue-200 bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center transition active:scale-95 cursor-pointer"
                      aria-label={`Increase ${app.name}`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Column: Compact Suggested Package / Offer */}
        <div className="lg:col-span-5 lg:sticky lg:top-20">
          <div
            className={`rounded-lg border p-3.5 sm:p-4 space-y-3 ${
              recommendation.isPromo
                ? "bg-amber-50/50 border-amber-300"
                : recommendation.noMatch
                  ? "bg-slate-50 border-slate-300"
                  : "bg-blue-50/40 border-blue-200"
            }`}
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-white text-[10px] font-bold tracking-wider uppercase font-mono ${
                    recommendation.isPromo
                      ? "bg-amber-600"
                      : recommendation.noMatch
                        ? "bg-slate-700"
                        : "bg-blue-600"
                  }`}
                >
                  <Sparkles className="w-3 h-3" />
                  {recommendation.badge}
                </span>
                <span className="text-[11px] text-slate-500 font-medium">
                  {recommendation.isZero
                    ? "Adjust quantities"
                    : recommendation.noMatch
                      ? "Custom sizing"
                      : recommendation.isPromo
                        ? "Promo Offer"
                        : "Best Match"}
                </span>
              </div>

              <div className="flex items-baseline justify-between gap-2">
                <h4 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-snug">
                  {recommendation.name}
                </h4>
                <span
                  className={`font-mono text-xl sm:text-2xl font-black shrink-0 ${
                    recommendation.isPromo
                      ? "text-amber-600"
                      : recommendation.noMatch
                        ? "text-slate-700"
                        : "text-blue-600"
                  }`}
                >
                  {recommendation.capacity}
                </span>
              </div>

              {recommendation.priceLabel && (
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-mono text-lg sm:text-xl font-black text-slate-900">
                    {recommendation.priceLabel}
                  </span>
                  {recommendation.regularPriceLabel && (
                    <span className="font-mono text-xs text-slate-400 line-through">
                      {recommendation.regularPriceLabel}
                    </span>
                  )}
                  {recommendation.savingsLabel && (
                    <span className="font-mono text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                      Save {recommendation.savingsLabel}
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Compact Hardware & Output */}
            <div className="space-y-2 pt-2 border-t border-slate-200 text-xs">
              {recommendation.items.length > 0 && (
                <ul className="space-y-1 text-slate-600">
                  {recommendation.items.slice(0, 4).map((item) => (
                    <li key={item.id} className="flex items-center gap-1.5 truncate">
                      <Cpu className="w-3 h-3 text-blue-600 shrink-0" />
                      <span className="truncate">
                        <span className="font-mono font-bold text-slate-800">
                          {item.quantity}×
                        </span>{" "}
                        {item.product_name || "Solar Component"}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex items-center justify-between gap-2 text-[11px] pt-0.5">
                <span className="flex items-center gap-1 font-bold text-slate-700">
                  <Zap className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                  Est. Output:
                </span>
                <span className="text-slate-700 font-mono font-semibold">
                  {recommendation.generation}
                </span>
              </div>
            </div>

            {/* Direct WhatsApp CTA Action */}
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-md bg-[#25D366] hover:bg-[#20ba59] text-white font-bold text-xs shadow-xs active:scale-[0.99] transition-all"
            >
              <svg
                className="w-3.5 h-3.5 fill-current shrink-0"
                viewBox="0 0 24 24"
              >
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z" />
              </svg>
              <span>Get Custom Quotation on WhatsApp</span>
              <ArrowRight className="w-3.5 h-3.5 ml-auto" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
