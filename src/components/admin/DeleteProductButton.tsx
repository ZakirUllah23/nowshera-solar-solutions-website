"use client";

import React, { useState } from "react";
import { useFormStatus } from "react-dom";
import { Trash2, Loader2, AlertTriangle, X, History, Package, Tag } from "lucide-react";

interface DeleteProductButtonProps {
  productId: string;
  productName: string;
  priceHistoryCount: number;
  packages: { id: string; name: string }[];
  activeOffersCount: number;
  expiredOffersCount: number;
  deleteAction: (formData: FormData) => Promise<void>;
}

function ConfirmSubmitButton({ disabled }: { disabled: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending || disabled}
      className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
    >
      {pending ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Deleting...</span>
        </>
      ) : (
        <>
          <Trash2 className="w-3.5 h-3.5" />
          <span>Confirm Delete</span>
        </>
      )}
    </button>
  );
}

export default function DeleteProductButton({
  productId,
  productName,
  priceHistoryCount,
  packages,
  activeOffersCount,
  expiredOffersCount,
  deleteAction,
}: DeleteProductButtonProps) {
  const [open, setOpen] = useState(false);
  const [removeFromPackages, setRemoveFromPackages] = useState(false);

  const hasPackages = packages.length > 0;
  const isBlocked = hasPackages && !removeFromPackages;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setRemoveFromPackages(false);
          setOpen(true);
        }}
        title="Delete Product"
        aria-label={`Delete ${productName}`}
        className="p-2 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 shadow-2xs cursor-pointer transition"
      >
        <Trash2 className="w-4 h-4" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="delete-product-title"
        >
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 text-left">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-lg bg-rose-50 border border-rose-200 flex items-center justify-center text-rose-600 shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3
                    id="delete-product-title"
                    className="text-base font-bold text-slate-900"
                  >
                    Delete Product
                  </h3>
                  <p className="text-xs text-slate-500 font-mono truncate max-w-[260px]">
                    {productName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="p-1 rounded-md text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              {/* Historical References (Preserved) */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="font-mono font-bold text-slate-700 uppercase tracking-wider text-[10px]">
                  Historical Records (Preserved)
                </div>
                <div className="flex items-center gap-2 text-slate-600">
                  <History className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                  <span>
                    <strong>{priceHistoryCount}</strong> price history record
                    {priceHistoryCount === 1 ? "" : "s"} (will be kept with{" "}
                    <code className="font-mono text-[11px]">product_id = NULL</code>)
                  </span>
                </div>
                {expiredOffersCount > 0 && (
                  <div className="flex items-center gap-2 text-slate-600">
                    <Tag className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>
                      <strong>{expiredOffersCount}</strong> expired offer
                      {expiredOffersCount === 1 ? "" : "s"}
                    </span>
                  </div>
                )}
              </div>

              {/* Active Dependencies */}
              {(hasPackages || activeOffersCount > 0) && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 space-y-2">
                  <div className="font-mono font-bold text-amber-800 uppercase tracking-wider text-[10px]">
                    Active Dependencies
                  </div>
                  {hasPackages && (
                    <div className="space-y-1 text-amber-900">
                      <div className="flex items-center gap-2">
                        <Package className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                        <span>
                          Included in <strong>{packages.length}</strong> package
                          {packages.length === 1 ? "" : "s"}:{" "}
                          <span className="font-medium">
                            {packages.map((p) => p.name).join(", ")}
                          </span>
                        </span>
                      </div>
                      <label className="flex items-start gap-2 pt-1 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={removeFromPackages}
                          onChange={(e) => setRemoveFromPackages(e.target.checked)}
                          className="mt-0.5 rounded border-amber-400 text-rose-600 focus:ring-rose-500"
                        />
                        <span className="text-[11px] text-amber-900 font-medium">
                          Remove this product from the affected package(s) before deleting
                        </span>
                      </label>
                    </div>
                  )}
                  {activeOffersCount > 0 && (
                    <div className="flex items-center gap-2 text-amber-900">
                      <Tag className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                      <span>
                        Referenced by <strong>{activeOffersCount}</strong> active offer
                        {activeOffersCount === 1 ? "" : "s"} (product link will be removed)
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>

            <form action={deleteAction} className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <input type="hidden" name="id" value={productId} />
              <input
                type="hidden"
                name="removeFromPackages"
                value={removeFromPackages ? "true" : "false"}
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium border border-slate-200 cursor-pointer"
              >
                Cancel
              </button>
              <ConfirmSubmitButton disabled={isBlocked} />
            </form>
          </div>
        </div>
      )}
    </>
  );
}
