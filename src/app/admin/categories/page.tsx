import React from "react";
import { requireStaffAuth, requireAdminOrOwner } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { FolderTree, Plus, CheckCircle2, XCircle, AlertCircle } from "lucide-react";
import DeleteButton from "@/components/admin/DeleteButton";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams?: Promise<{ error?: string; success?: string }>;
}) {
  const params = searchParams ? await searchParams : {};
  const profile = await requireStaffAuth();
  const canEdit = profile.role === "owner" || profile.role === "admin";
  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("display_order", { ascending: true });

  async function createCategory(formData: FormData) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const name = String(formData.get("name") || "").trim();
    const slug = String(formData.get("slug") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const description = String(formData.get("description") || "").trim() || null;
    const display_order = Number(formData.get("display_order") || 0);

    if (!name || !slug) return;

    await supabaseServer.from("categories").insert({
      name,
      slug,
      description,
      display_order,
      is_active: true,
    });

    updateTag("public-categories");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
    revalidatePath("/products");
  }

  async function updateCategory(formData: FormData) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const id = String(formData.get("category_id") || "");
    const name = String(formData.get("name") || "").trim();
    const slug = String(formData.get("slug") || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const description = String(formData.get("description") || "").trim() || null;
    const display_order = Number(formData.get("display_order") || 0);

    if (!id || !name || !slug) {
      redirect(
        `/admin/categories?error=${encodeURIComponent("Category name and slug are required.")}`
      );
    }

    const { error } = await supabaseServer
      .from("categories")
      .update({ name, slug, description, display_order })
      .eq("id", id);

    if (error) {
      const msg =
        error.code === "23505"
          ? "Another category already uses this slug."
          : error.message;
      redirect(`/admin/categories?error=${encodeURIComponent(msg)}`);
    }

    updateTag("public-categories");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
    revalidatePath("/products");
    redirect(`/admin/categories?success=${encodeURIComponent(`Category "${name}" updated.`)}`);
  }

  async function toggleCategoryStatus(id: string, currentStatus: boolean) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    await supabaseServer
      .from("categories")
      .update({ is_active: !currentStatus })
      .eq("id", id);

    updateTag("public-categories");
    revalidatePath("/admin/categories");
    revalidatePath("/products");
  }

  async function deleteCategory(id: string) {
    "use server";
    await requireAdminOrOwner();
    const supabaseServer = await createClient();

    const { data, error } = await supabaseServer
      .from("categories")
      .delete()
      .eq("id", id)
      .select("id");
    if (error) {
      const msg =
        error.code === "23503"
          ? "Cannot delete this category because one or more products still reference it."
          : error.message;
      redirect(`/admin/categories?error=${encodeURIComponent(msg)}`);
    }
    if (!data || data.length === 0) {
      redirect(
        `/admin/categories?error=${encodeURIComponent(
          "Could not delete category: blocked by database RLS policy or item not found."
        )}`
      );
    }

    updateTag("public-categories");
    revalidatePath("/admin/categories");
    revalidatePath("/admin");
    revalidatePath("/products");
    redirect(`/admin/categories?success=${encodeURIComponent("Category deleted successfully.")}`);
  }

  const inputClass =
    "w-full px-3 py-2 bg-white border border-slate-200 rounded-md text-sm text-slate-900 focus:outline-none focus:border-blue-600";

  return (
    <div className="max-w-6xl mx-auto space-y-8 text-slate-900">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600">
            <FolderTree className="w-5 h-5" />
          </div>
          Product Categories
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          Organize solar panels, inverters, lithium batteries, mounting frames, and accessories.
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
          action={createCategory}
          className="bg-white border border-slate-200 rounded-lg p-5 space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Plus className="w-4 h-4 text-blue-600" />
            Add New Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category Name *</label>
              <input name="name" required placeholder="e.g. Solar Cables" className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">URL Slug *</label>
              <input name="slug" required placeholder="e.g. solar-cables" className={`${inputClass} font-mono`} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Display Order</label>
              <input name="display_order" type="number" defaultValue={10} className={inputClass} />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
              <input name="description" placeholder="Short category summary..." className={inputClass} />
            </div>
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm rounded-md transition"
          >
            Create Category
          </button>
        </form>
      )}

      <div className="space-y-3">
        {categories?.map((cat) => (
          <div
            key={cat.id}
            className="bg-white border border-slate-200 rounded-lg p-4 flex flex-col gap-3"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0 space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs text-slate-400">#{cat.display_order}</span>
                  <span className="font-bold text-slate-900">{cat.name}</span>
                  {cat.is_active ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-500 border border-slate-200">
                      <XCircle className="w-3.5 h-3.5" /> Hidden
                    </span>
                  )}
                </div>
                <div className="font-mono text-xs text-blue-600 font-semibold break-all">{cat.slug}</div>
                <p className="text-xs text-slate-600">{cat.description || "No description"}</p>
              </div>

              {canEdit && (
                <div className="flex flex-wrap items-center gap-2">
                  <form action={toggleCategoryStatus.bind(null, cat.id, cat.is_active)}>
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded-md bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 border border-slate-200 transition"
                    >
                      {cat.is_active ? "Disable" : "Enable"}
                    </button>
                  </form>
                  <form action={deleteCategory.bind(null, cat.id)}>
                    <DeleteButton
                      title="Delete Category"
                      confirmMessage={`Delete category "${cat.name}"? This cannot be undone.`}
                    />
                  </form>
                </div>
              )}
            </div>

            {canEdit && (
              <details className="border-t border-slate-200 pt-3">
                <summary className="cursor-pointer text-xs font-semibold text-blue-700 select-none">
                  Edit category
                </summary>
                <form action={updateCategory} className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input type="hidden" name="category_id" value={cat.id} />
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Category Name</label>
                    <input name="name" defaultValue={cat.name} required className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">URL Slug</label>
                    <input name="slug" defaultValue={cat.slug} required className={`${inputClass} font-mono`} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Display Order</label>
                    <input name="display_order" type="number" defaultValue={cat.display_order} className={inputClass} />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1 font-medium">Description</label>
                    <input name="description" defaultValue={cat.description ?? ""} className={inputClass} />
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
        {(!categories || categories.length === 0) && (
          <p className="text-sm text-slate-500 text-center py-8">No categories yet.</p>
        )}
      </div>
    </div>
  );
}
