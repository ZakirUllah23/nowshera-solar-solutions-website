import React from "react";
import Image from "next/image";
import OfferCountdown from "@/components/public/OfferCountdown";
import { SITE_IMAGES } from "@/config/siteImages";
import { formatPrice } from "@/lib/utils";
import { ArrowRight, CheckCircle2, Clock } from "lucide-react";

export interface OfferDisplayItem {
  id: string;
  type: "package" | "product" | "custom";
  name: string;
  imageUrl: string;
  regularPrice: number;
  discountedPrice: number;
  capacityLabel?: string;
  hardwareBullets: string[];
}

export interface OfferCardData {
  id: string;
  title: string;
  description: string | null;
  discount_type: string;
  discount_value: number;
  end_time: string;
  banner_image_url: string | null;
}

interface OfferCardProps {
  offer: OfferCardData;
  displayItems?: OfferDisplayItem[];
}

const FALLBACK_OFFER_BANNER = SITE_IMAGES.heroes.offers;

export default function OfferCard({ offer, displayItems = [] }: OfferCardProps) {
  const discountBadgeText =
    offer.discount_type === "percentage"
      ? `${offer.discount_value}% OFF`
      : offer.discount_type === "fixed_amount"
      ? `SAVE PKR ${Number(offer.discount_value).toLocaleString()}`
      : `SPECIAL PKR ${Number(offer.discount_value).toLocaleString()}`;

  const itemsSummaryList = displayItems.map(
    (item) =>
      `• ${item.name} (${
        item.regularPrice > 0
          ? `Was ${formatPrice(item.regularPrice)} -> Now ${formatPrice(
              item.discountedPrice
            )}`
          : discountBadgeText
      })`
  );

  const waMessage = `Hello Nowshera Solar Solutions,\n\nI want to claim the promotional deal: "${offer.title}" (${discountBadgeText}).\n\nIncluded Hardware Bundle:\n${itemsSummaryList.join(
    "\n"
  )}\n\nPlease confirm stock availability at Nowshera Warehouse and issue official quotation.`;

  const waLink = `https://wa.me/923195092003?text=${encodeURIComponent(
    waMessage
  )}`;

  return (
    <article className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm hover:border-blue-400 hover:shadow-md transition-all duration-200 flex flex-col justify-between group">
      <div>
        {/* 1. TOP BANNER IMAGE (High-Resolution Banner Across Top) */}
        <div className="relative h-44 sm:h-48 w-full bg-slate-900 overflow-hidden border-b border-slate-200">
          <Image
            src={offer.banner_image_url || FALLBACK_OFFER_BANNER}
            alt={offer.title}
            fill
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
            className="object-cover group-hover:scale-105 transition-transform duration-500 brightness-[0.88]"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

          {/* Top Left: Discount Pill Badge */}
          <span className="absolute top-3 left-3 px-2.5 py-1 bg-blue-600 text-white font-mono font-bold text-xs rounded-md shadow-xs">
            {discountBadgeText}
          </span>

          {/* Top Right: Clean Status Badge */}
          <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold border backdrop-blur-md bg-white/95 text-blue-700 border-blue-200">
            Active Deal
          </span>
        </div>

        {/* Campaign Content Container */}
        <div className="p-5 sm:p-6 space-y-4">
          {/* Campaign Title & Description */}
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight leading-snug group-hover:text-blue-600 transition-colors">
              {offer.title}
            </h3>

            {offer.description && !offer.description.includes("\n") && (
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed line-clamp-2">
                {offer.description}
              </p>
            )}
          </div>

          {/* Expiry Notification Box */}
          <div className="flex items-center justify-between flex-wrap gap-2 px-3.5 py-2.5 bg-blue-50/70 border border-blue-200/80 rounded-lg text-xs font-mono">
            <div className="flex items-center gap-1.5 text-slate-700">
              <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="font-bold text-slate-500 uppercase text-[10px]">
                Expires:
              </span>
              <span className="font-extrabold text-blue-900">
                {new Date(offer.end_time).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
            <OfferCountdown endTime={offer.end_time} variant="clean" />
          </div>

          {/* 2. NESTED PACKAGE / PRODUCT ITEM CARDS */}
          {displayItems.length > 0 && (
            <div className="space-y-3 pt-1">
              {displayItems.map((item) => (
                <div
                  key={item.id}
                  className="bg-slate-50/70 border border-slate-200 rounded-lg p-3.5 sm:p-4 space-y-3 shadow-2xs hover:border-slate-300 transition"
                >
                  {/* Top-Level Split Section (Left/Right) */}
                  <div className="flex items-center gap-3.5">
                    {/* Left Side: Thumbnail image of the package or product */}
                    <div className="relative w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-md overflow-hidden bg-slate-100 border border-slate-200">
                      <Image
                        src={item.imageUrl}
                        alt={item.name}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </div>

                    {/* Right Side: System Title + Regular Price Strikethrough + Discounted Price */}
                    <div className="flex-1 min-w-0 space-y-1">
                      {item.capacityLabel && (
                        <span className="inline-block font-mono text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-blue-800 rounded">
                          {item.capacityLabel}
                        </span>
                      )}
                      <h4 className="text-sm sm:text-base font-bold text-slate-900 leading-snug line-clamp-2">
                        {item.name}
                      </h4>

                      {item.regularPrice > 0 ? (
                        <div className="pt-0.5">
                          <span className="block line-through text-slate-400 font-mono text-xs">
                            {formatPrice(item.regularPrice)}
                          </span>
                          <span className="block text-base sm:text-lg font-black font-mono text-blue-600">
                            {formatPrice(item.discountedPrice)}
                          </span>
                        </div>
                      ) : (
                        <div className="pt-0.5">
                          <span className="inline-block text-xs font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded">
                            {discountBadgeText}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Bottom-Level Hardware Details */}
                  {item.hardwareBullets.length > 0 && (
                    <div className="pt-2.5 border-t border-slate-200/80">
                      <ul className="space-y-1">
                        {item.hardwareBullets.map((bullet, bIdx) => (
                          <li
                            key={bIdx}
                            className="flex items-start gap-2 text-xs text-slate-700"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                            <span className="font-medium leading-tight">
                              {bullet}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Card Footer */}
      <div className="p-5 sm:p-6 pt-0">
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-lg flex items-center justify-center gap-2 transition shadow-sm"
        >
          <span>Claim Promotional Offer</span>
          <ArrowRight className="w-4 h-4" />
        </a>
      </div>
    </article>
  );
}
