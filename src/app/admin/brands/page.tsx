import React from "react";
import { requireStaffAuth, requireAdminOrOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Award, Plus, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function AdminBrandsPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; success?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const profile = await requireStaffAuth();
  const canEdit = profile.role === "owner" || profile.role === "admin";
  const supabase = await createClient();

  const { data: brands } = await supabase
    .from("brands")
    .select("*")
    .order("name", { ascending: true });

  async function createBrand(formData: FormData) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const name = String(formData.get("name") || "").trim();
    const slug = String(formData.get("slug") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const tier_rating = String(formData.get("tier_rating") || "").trim() || "Tier 1";
    const description = String(formData.get("description") || "").trim() || null;

    if (!name || !slug) return;

    await supabaseServer.from("brands").insert({
      name,
      slug,
      tier_rating,
      description,
      is_active: true,
    });

    updateTag("public-brands");
    revalidatePath("/admin/brands");
    revalidatePath("/admin");
    revalidatePath("/products");
  }

  async function updateBrand(formData: FormData) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const id = String(formData.get("brand_id") || "");
    const name = String(formData.get("name") || "").trim();
    const slug = String(formData.get("slug") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const tier_rating = String(formData.get("tier_rating") || "").trim() || null;
    const description = String(formData.get("description") || "").trim() || null;

    if (!id || !name || !slug) {
      redirect(
        `/admin/brands?error=${encodeURIComponent("Brand name and slug are required.")}`
      );
    }

    const { error } = await supabaseServer
      .from("brands")
      .update({ name, slug, tier_rating, description })
      .eq("id", id);

    if (error) {
      const msg =
        error.code === "23505"
          ? "Another brand already uses this slug."
          : error.message;
      redirect(`/admin/brands?error=${encodeURIComponent(msg)}`);
    }

    updateTag("public-brands");
    revalidatePath("/admin/brands");
    revalidatePath("/admin");
    revalidatePath("/products");
    redirect(`/admin/brands?success=${encodeURIComponent(`Brand "${name}" updated.`)}`);
  }

  async function toggleBrandStatus(id: string, currentStatus: boolean) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    await supabaseServer
      .from("brands")
      .update({ is_active: !currentStatus })
      .eq("id", id);

    updateTag("public-brands");
    revalidatePath("/admin/brands");
    revalidatePath("/products");
  }

  async function deleteBrand(id: string) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const { data, error } = await supabaseServer
      .from("brands")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) {
      const msg =
        error.code === "23503"
          ? "Cannot delete this brand because one or more products still reference it."
          : error.message;
      redirect(`/admin/brands?error=${encodeURIComponent(msg)}`);
    }
    if (!data || data.length === 0) {
      redirect(
        `/admin/brands?error=${encodeURIComponent(
          "Could not delete brand: blocked by database RLS policy or item not found."
        )}`
      );
    }

    updateTag("public-brands");
    revalidatePath("/admin/brands");
    revalidatePath("/admin");
    revalidatePath("/products");
    redirect(`/admin/brands?success=${encodeURIComponent("Brand deleted successfully.")}`);
  }

  const inputClass =
    "w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:border-blue-600";

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-slate-900">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <Award className="w-5 h-5" />
          </div>
          Solar Manufacturers &amp; Brands
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Manage Tier-1 solar panel, inverter, and lithium battery brands.
        </p>
      </div>

      {params.error && (
        <div className="bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
          <span>{params.error}</span>
        </div>
      )}
      {params.success && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
          <span>{params.success}</span>
        </div>
      )}

      {canEdit && (
        <form
          action={createBrand}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            Add Manufacturer Brand
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Brand Name *</label>
              <input name="name" required placeholder="e.g. Canadian Solar" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">URL Slug *</label>
              <input name="slug" required placeholder="e.g. canadian-solar" className={`${inputClass} font-mono`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Tier Rating</label>
              <input name="tier_rating" defaultValue="Tier 1" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <input name="description" placeholder="Manufacturer overview..." className={inputClass} />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-md transition"
          >
            Add Brand
          </button>
        </form>
      )}

      <div className="space-y-3">
        {brands?.map((b) => (
          <div
            key={b.id}
            className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-900">{b.name}</span>
                  <span className="px-2 py-0.5 text-xs font-mono font-semibold rounded bg-blue-50 text-blue-700 border border-blue-200">
                    {b.tier_rating || "Standard"}
                  </span>
                  {b.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                      <XCircle className="w-3.5 h-3.5" /> Hidden
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-blue-600 font-semibold break-all">{b.slug}</div>
                <p className="text-xs text-slate-600">{b.description || "No description"}</p>
              </div>

              {canEdit && (
                <div className="flex flex-wrap items-center gap-2">
                  <form action={toggleBrandStatus.bind(null, b.id, b.is_active)}>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 border border-slate-200 transition"
                    >
                      {b.is_active ? "Disable" : "Enable"}
                    </button>
                  </form>
                  <form action={deleteBrand.bind(null, b.id)}>
                    <DeleteButton
                      title="Delete Brand"
                      confirmMessage={`Delete brand "${b.name}"? This cannot be undone.`}
                    />
                  </form>
                </div>
              )}
            </div>

            {canEdit && (
              <details className="border-t border-slate-200 pt-3">
                <summary className="cursor-pointer text-xs font-semibold text-blue-700 select-none">
                  Edit brand
                </summary>
                <form action={updateBrand} className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="hidden" name="brand_id" value={b.id} />
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Brand Name</label>
                    <input name="name" defaultValue={b.name} required className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">URL Slug</label>
                    <input name="slug" defaultValue={b.slug} required className={`${inputClass} font-mono`} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Tier Rating</label>
                    <input name="tier_rating" defaultValue={b.tier_rating ?? ""} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Description</label>
                    <input name="description" defaultValue={b.description ?? ""} className={inputClass} />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-md transition"
                    >
                      Save Changes
                    </button>
                  </div>
                </form>
              </details>
            )}
          </div>
        ))}
        {(!brands || brands.length === 0) && (
          <p className="text-sm text-slate-500 text-center py-8">No brands yet.</p>
        )}
      </div>
    </div>
  );
}
