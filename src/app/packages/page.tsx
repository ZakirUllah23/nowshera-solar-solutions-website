import React from "react";
import Image from "next/image";
import PublicShell from "@/components/public/PublicShell";
import PackageCard from "@/components/public/PackageCard";
import SolarLoadCalculator from "@/components/public/SolarLoadCalculator";
import { getPackagesPageData } from "@/lib/public-data";
import { SITE_IMAGES } from "@/config/siteImages";
import {
  CheckCircle2,
  Package as PackageIcon,
  ArrowRight,
  Zap,
} from "lucide-react";

// Next.js 16 dynamic server rendering control
export const instant = false;

// Expanded 6-Tier vertical system load comparison data (3kW, 5kW, 6kW, 10kW, 15kW, 20kW)
const VERTICAL_COMPARISON_CARDS = [
  {
    capacity: "3.2 kW",
    role: "Residential Off-Grid Starter",
    generation: "380 – 440 Units / Month",
    bestFor: "Small Home / Upper Portion",
    loads: [
      "1× 1.5-Ton Inverter AC",
      "1× Refrigerator & LED Lights",
      "5× Ceiling Fans & Wi-Fi Router",
      "0.5 HP – 1.0 HP Water Pump",
    ],
  },
  {
    capacity: "5.0 kW",
    role: "Medium Home Hybrid System",
    generation: "600 – 700 Units / Month",
    bestFor: "5 Marla Double-Story Home",
    loads: [
      "1× to 2× 1.5-Ton Inverter ACs",
      "1× Refrigerator & Deep Freezer",
      "6× Ceiling Fans & LED Lighting",
      "1.0 HP Water Pump",
    ],
  },
  {
    capacity: "6.0 kW",
    role: "Complete Residential Solar System",
    generation: "720 – 850 Units / Month",
    bestFor: "Standard 7 to 10 Marla Home",
    loads: [
      "2× 1.5-Ton Inverter ACs",
      "1× Refrigerator + 1× Deep Freezer",
      "Full House Fans & Complete LED Lighting",
      "1.0 HP – 1.5 HP Water Pump",
    ],
  },
  {
    capacity: "10.0 kW",
    role: "Commercial & Executive Hybrid",
    generation: "1,250 – 1,450 Units / Month",
    bestFor: "1 Kanal Luxury Home / Commercial Plaza",
    loads: [
      "3× to 4× 1.5-Ton Inverter ACs",
      "Dual Refrigerators & Washing Machine",
      "Kitchen Microwave & Computer Racks",
      "2.0 HP Submersible Water Pump",
    ],
  },
  {
    capacity: "15.0 kW",
    role: "Heavy Commercial & Farmhouse",
    generation: "1,900 – 2,200 Units / Month",
    bestFor: "Farmhouses, Showrooms & Offices",
    loads: [
      "5× to 6× Inverter ACs + Server Rooms",
      "3.0 HP Agricultural Pump / Motor",
      "Multiple Commercial Chillers & Freezers",
      "Complete Facility & Perimeter Lighting",
    ],
  },
  {
    capacity: "20.0 kW",
    role: "Industrial & Tubewell Heavy-Duty",
    generation: "2,500 – 2,900 Units / Month",
    bestFor: "Tubewells, Cold Storage & Factories",
    loads: [
      "7.5 HP – 10 HP Tubewell Motor",
      "8× to 10× Inverter ACs + Heavy Workshop",
      "Continuous 3-Phase Industrial Machinery",
      "High-Bay Lighting & Air Compressors",
    ],
  },
];

export default async function PublicPackagesPage() {
  const {
    packages,
    packageItems: packageItemsData,
    products: productsData,
    promoEntries,
  } = await getPackagesPageData();

  const productMap = new Map(productsData.map((p) => [p.id, p]));
  const promoMap = new Map(promoEntries);

  const calculatorPackages = packages.map((pkg) => ({
    package_id: pkg.package_id,
    name: pkg.name,
    slug: pkg.slug,
    capacity_kw: Number(pkg.capacity_kw),
    description: pkg.description,
    final_selling_price: Number(pkg.final_selling_price),
    inventory_status: pkg.inventory_status,
    is_featured: pkg.is_featured,
    promo: promoMap.get(pkg.package_id) ?? null,
    items: (packageItemsData ?? [])
      .filter((item) => item.package_id === pkg.package_id)
      .map((item) => ({
        id: item.id,
        quantity: item.quantity,
        product_name: productMap.get(item.product_id)?.name ?? null,
      })),
  }));

  return (
    <PublicShell>
      {/* -------------------------------------------------------------------
          1. HERO SECTION (High-Res Solar Array Image, Clean Title & Subtext, No Badges)
      ------------------------------------------------------------------- */}
      <section className="relative w-full min-h-[360px] sm:aspect-[16/9] sm:max-h-[650px] flex items-center justify-center overflow-hidden bg-slate-900">
        <Image
          src={SITE_IMAGES.heroes.packages}
          alt="Photovoltaic solar panels and clean commercial rooftop arrays"
          fill
          priority
          sizes="100vw"
          className="object-cover object-center brightness-[0.88] contrast-[1.05]"
        />
        {/* Bright Daylight Slate Overlay */}
        <div className="absolute inset-0 bg-slate-950/45 z-10" />

        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-3 sm:space-y-4">
          <h1 className="text-2xl sm:text-4xl md:text-5xl font-black text-white tracking-tight leading-tight">
            Engineered Solar System Packages
          </h1>

          <p className="max-w-2xl mx-auto text-xs sm:text-sm md:text-base text-slate-200 font-normal leading-relaxed">
            Complete Tier-1 solar systems engineered for residential homes,
            commercial plazas, and tube-wells. Includes high-efficiency
            monocrystalline panels, hybrid inverters, lithium battery banks, and
            turnkey installation.
          </p>
        </div>
      </section>

      {/* -------------------------------------------------------------------
          2. LIVE DATABASE-DRIVEN PACKAGES GRID (3 Cols Desktop, 2 Tablet, 1 Mobile)
      ------------------------------------------------------------------- */}
      <section className="bg-slate-50 py-12 sm:py-16 md:py-20 text-slate-900 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-12">
          {/* Section Heading (Clean title with NO numbers or counts) */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-200 pb-5">
            <div className="space-y-1">
              <span className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600 block">
                01 // Turnkey Solar Solutions
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                Configured System Packages
              </h2>
            </div>
            <span className="font-mono text-xs text-slate-500">
              Live BOM Hardware Pricing
            </span>
          </div>

          {packages.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-xl border border-slate-200 shadow-sm space-y-2">
              <PackageIcon className="w-10 h-10 text-slate-400 mx-auto" />
              <p className="text-sm text-slate-700 font-semibold">
                No turnkey packages published at the moment.
              </p>
              <p className="text-xs text-slate-500">
                Contact our engineering desk on WhatsApp for a custom sizing quote.
              </p>
            </div>
          ) : (
            /* Strict 3-col Desktop, 2-col Tablet, 1-col Mobile Responsive Grid */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
              {packages.map((pkg) => {
                const promo = promoMap.get(pkg.package_id);
                const items = (packageItemsData ?? [])
                  .filter((item) => item.package_id === pkg.package_id)
                  .map((item) => ({
                    id: item.id,
                    quantity: item.quantity,
                    product: productMap.get(item.product_id),
                  }));

                return (
                  <PackageCard
                    key={pkg.package_id}
                    pkg={pkg}
                    promo={promo}
                    items={items}
                  />
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* -------------------------------------------------------------------
          3. INTERACTIVE SOLAR LOAD CALCULATOR (Dedicated Separated Section)
      ------------------------------------------------------------------- */}
      <section className="bg-white py-6 sm:py-8 md:py-10 text-slate-900 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SolarLoadCalculator packages={calculatorPackages} />
        </div>
      </section>

      {/* -------------------------------------------------------------------
          4. SIMPLIFIED VERTICAL SYSTEM LOAD COMPARISON SECTION (6 Cards, 3 Cols Desktop)
      ------------------------------------------------------------------- */}
      <section className="bg-slate-50 py-12 sm:py-16 md:py-20 text-slate-900 border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
          <div className="max-w-3xl space-y-2">
            <span className="font-mono text-xs font-bold uppercase tracking-wider text-blue-600 block">
              02 // System Yield &amp; Sizing Matrix
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Solar Capacity &amp; Appliance Yield Breakdown
            </h2>
            <p className="text-xs sm:text-sm md:text-base text-slate-600">
              Clear technical comparison across 6 system tiers for Pakistani homes and businesses to understand expected monthly units and electrical appliance coverage.
            </p>
          </div>

          {/* Clean Vertical Stacked Cards: 3 cards desktop (lg:grid-cols-3), 2 tablet (md:grid-cols-2), 1 mobile (grid-cols-1) */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            {VERTICAL_COMPARISON_CARDS.map((card) => {
              const cardKw = parseFloat(card.capacity);
              const matchingPkg = calculatorPackages.find(
                (p) => Math.abs(p.capacity_kw - cardKw) < 0.35
              );
              const hasPromo = Boolean(
                matchingPkg?.promo?.offer_id &&
                  Number(matchingPkg.promo.discount_amount) > 0
              );
              const displayPrice = matchingPkg
                ? hasPromo
                  ? matchingPkg.promo!.promotional_price
                  : matchingPkg.final_selling_price
                : null;

              const waCardMsg = `Hello Nowshera Solar Solutions, I would like to inquire about your ${card.capacity} (${card.role}) package generating ${card.generation}. Please share current hardware prices and survey availability.`;
              const waCardUrl = `https://wa.me/923195092003?text=${encodeURIComponent(
                waCardMsg
              )}`;

              return (
                <div
                  key={card.capacity}
                  className="bg-white/80 backdrop-blur-md border border-slate-200/80 rounded-xl p-6 flex flex-col justify-between shadow-sm hover:border-blue-400 hover:shadow-md transition-all duration-200 space-y-5"
                >
                  <div className="space-y-4">
                    {/* Capacity & Role */}
                    <div className="space-y-1 border-b border-slate-100 pb-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-2xl sm:text-3xl font-black text-blue-600 block">
                          {card.capacity}
                        </span>
                        {hasPromo && (
                          <span className="font-mono text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-200">
                            Promo Active
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-slate-900">
                        {card.role}
                      </h4>
                      <p className="text-[11px] text-slate-500 font-medium">
                        Best For: {card.bestFor}
                      </p>
                      {displayPrice !== null && (
                        <div className="pt-1 flex items-baseline gap-2">
                          <span className="font-mono text-sm font-black text-slate-900">
                            PKR {Number(displayPrice).toLocaleString("en-PK")}
                          </span>
                          {hasPromo && matchingPkg?.promo && (
                            <span className="font-mono text-[11px] text-slate-400 line-through">
                              PKR{" "}
                              {Number(
                                matchingPkg.promo.regular_selling_price
                              ).toLocaleString("en-PK")}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Monthly Yield Highlight */}
                    <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200/80 flex items-center gap-2">
                      <Zap className="w-4 h-4 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-[10px] font-bold uppercase text-emerald-800 block">
                          Monthly Output Yield:
                        </span>
                        <span className="font-mono text-xs font-black text-emerald-700">
                          {card.generation}
                        </span>
                      </div>
                    </div>

                    {/* Supported Appliance Loads List with Checkmarks */}
                    <div className="space-y-2">
                      <span className="text-[11px] font-mono font-bold uppercase text-slate-500 block">
                        Supported Loads:
                      </span>
                      <ul className="space-y-1.5 text-xs text-slate-700">
                        {card.loads.map((load, lIdx) => (
                          <li key={lIdx} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="font-medium">{load}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Card Action Link */}
                  <div className="pt-3 border-t border-slate-100">
                    <a
                      href={waCardUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 w-full py-2.5 rounded-lg border border-blue-200 bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold text-xs transition-colors"
                    >
                      <span>Inquire About {card.capacity}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
