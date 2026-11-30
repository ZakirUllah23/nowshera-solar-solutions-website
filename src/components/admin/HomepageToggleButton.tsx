"use client";

import React from "react";
import { useFormStatus } from "react-dom";
import { Eye, EyeOff, Loader2 } from "lucide-react";

interface HomepageToggleButtonProps {
  isFeatured: boolean;
  labelEnabled?: string;
  labelDisabled?: string;
}

/**
 * Reusable submit button for toggling homepage visibility ("Show on Homepage" / "Hidden from Homepage").
 * Uses useFormStatus to prevent duplicate requests and display a loading state.
 */
export default function HomepageToggleButton({
  isFeatured,
  labelEnabled = "Show on Homepage",
  labelDisabled = "Hidden from Homepage",
}: HomepageToggleButtonProps) {
  const { pending } = useFormStatus();

  return (
    <button
      type="submit"
      disabled={pending}
      title={
        isFeatured
          ? "Currently shown on homepage — click to hide"
          : "Currently hidden from homepage — click to show"
      }
      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
        isFeatured
          ? "bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border-emerald-200"
          : "bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200"
      }`}
    >
      {pending ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
      ) : isFeatured ? (
        <Eye className="w-3.5 h-3.5 shrink-0" />
      ) : (
        <EyeOff className="w-3.5 h-3.5 shrink-0" />
      )}
      <span>{isFeatured ? labelEnabled : labelDisabled}</span>
    </button>
  );
}
