"use client";

import { useCallback, useEffect, useState } from "react";
import { ImagePlus, LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import fetchApi from "../../../../services/fetchApi";

const api = new fetchApi();
const emptyForm = {
  category: "sweets",
  title: "",
  subtitle: "",
  imageUrl: "",
  mobileImageUrl: "",
  link: "",
  buttonText: "",
  isActive: true,
  sortOrder: "0",
};
const inputClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

export default function BannersAdminPage() {
  const [banners, setBanners] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadBanners = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.GetBhavanaAdminBanners();
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not load banners.");
      setBanners(body.data || []);
    } catch (loadError) {
      setError(loadError instanceof TypeError
        ? `${loadError.message} Confirm the backend is running on port 4000.`
        : loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadBanners(); }, [loadBanners]);

  const visibleBanners = categoryFilter
    ? banners.filter((banner) => banner.category === categoryFilter)
    : banners;

  function resetForm() {
    setForm({ ...emptyForm, category: categoryFilter || "sweets" });
    setEditingId(null);
    setShowForm(false);
    setError("");
  }

  function editBanner(banner) {
    setForm({
      category: banner.category || "sweets",
      title: banner.title || "",
      subtitle: banner.subtitle || "",
      imageUrl: banner.imageUrl || "",
      mobileImageUrl: banner.mobileImageUrl || "",
      link: banner.link || "",
      buttonText: banner.buttonText || "",
      isActive: banner.isActive === true,
      sortOrder: String(banner.sortOrder ?? 0),
    });
    setEditingId(banner.id);
    setShowForm(true);
    setError("");
    setMessage("");
  }

  async function uploadImage(event, field) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError("");
    setMessage("");
    try {
      const data = new FormData();
      data.append("file", file);
      const response = await api.UploadBhavanaImage(data);
      const body = await response.json();
      if (!response.ok || !body.storedAs?.[0]) throw new Error(body.error || body.message || "Image upload failed.");
      setForm((current) => ({ ...current, [field]: body.storedAs[0] }));
      setMessage("Banner image uploaded.");
    } catch (uploadError) {
      setError(uploadError.message);
      event.target.value = "";
    } finally {
      setUploading(false);
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const payload = { ...form, sortOrder: Number(form.sortOrder) };
      const response = await api.SaveBhavanaBanner(payload, undefined, editingId || undefined);
      const body = await response.json();
      if (!response.ok) throw new Error(body.errors?.join(". ") || body.message || "Could not save banner.");
      setMessage(editingId ? "Banner updated." : "Banner added.");
      setShowForm(false);
      setEditingId(null);
      setForm({ ...emptyForm, category: categoryFilter || "sweets" });
      await loadBanners();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteBanner(banner) {
    if (!window.confirm(`Delete “${banner.title}”?`)) return;
    setError("");
    setMessage("");
    try {
      const response = await api.DeleteBhavanaBanner(banner.id);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not delete banner.");
      setBanners((current) => current.filter((item) => item.id !== banner.id));
      setMessage(`“${banner.title}” was deleted.`);
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Storefront content</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">{showForm ? (editingId ? "Edit banner" : "Add banner") : "Banners"}</h1>
            <p className="mt-2 text-sm text-gray-600">Manage the promotional banners shown for sweets and namkeen.</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {!showForm && <>
              <label className="text-sm font-medium text-gray-700">Filter category
                <select className={inputClass} value={categoryFilter} onChange={(event) => setCategoryFilter(event.target.value)}>
                  <option value="">All categories</option><option value="sweets">Sweets</option><option value="namkeen">Namkeen</option>
                </select>
              </label>
              <button type="button" onClick={() => { setForm({ ...emptyForm, category: categoryFilter || "sweets" }); setEditingId(null); setShowForm(true); setError(""); }} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"><Plus size={16} /> Add banner</button>
            </>}
            {showForm && <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Back to banners</button>}
          </div>
        </header>

        {message && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>}
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        {showForm ? <form onSubmit={submitForm} className="space-y-6 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="grid gap-5 sm:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">Category
              <select className={inputClass} value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}><option value="sweets">Sweets</option><option value="namkeen">Namkeen</option></select>
            </label>
            <label className="text-sm font-medium text-gray-700">Display order
              <input className={inputClass} type="number" min="0" step="1" value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: event.target.value })} />
            </label>
            <label className="text-sm font-medium text-gray-700 sm:col-span-2">Banner title
              <input className={inputClass} required maxLength={160} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="A little something special" />
            </label>
            <label className="text-sm font-medium text-gray-700 sm:col-span-2">Subtitle
              <textarea className={inputClass} rows="2" value={form.subtitle} onChange={(event) => setForm({ ...form, subtitle: event.target.value })} placeholder="Optional supporting text" />
            </label>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">Desktop banner image</label>
              <div className="mt-1 grid gap-3 sm:grid-cols-[1fr_auto]">
                <input className={inputClass.replace("mt-1 ", "")} value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} placeholder="Image URL (or upload a file)" required />
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"><ImagePlus size={16} />{uploading ? "Uploading…" : "Upload image"}<input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(event) => uploadImage(event, "imageUrl")} /></label>
              </div>
              {form.imageUrl && <Image src={form.imageUrl} alt="Banner preview" width={1200} height={420} unoptimized className="mt-3 max-h-56 w-full rounded-lg border border-gray-200 bg-gray-50 object-cover" />}
            </div>
            <div className="sm:col-span-2">
              <label className="text-sm font-medium text-gray-700">Mobile image URL <span className="font-normal text-gray-500">(optional)</span></label>
              <div className="mt-1 grid gap-3 sm:grid-cols-[1fr_auto]">
                <input className={inputClass.replace("mt-1 ", "")} value={form.mobileImageUrl} onChange={(event) => setForm({ ...form, mobileImageUrl: event.target.value })} placeholder="Use desktop image if blank" />
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"><ImagePlus size={16} />Upload mobile image<input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={(event) => uploadImage(event, "mobileImageUrl")} /></label>
              </div>
            </div>
            <label className="text-sm font-medium text-gray-700">Link destination <span className="font-normal text-gray-500">(optional)</span>
              <input className={inputClass} type="text" value={form.link} onChange={(event) => setForm({ ...form, link: event.target.value })} placeholder="/sweets or /namkeen" />
            </label>
            <label className="text-sm font-medium text-gray-700">Button label <span className="font-normal text-gray-500">(optional)</span>
              <input className={inputClass} value={form.buttonText} onChange={(event) => setForm({ ...form, buttonText: event.target.value })} placeholder="Explore now" />
            </label>
            <label className="flex items-center gap-3 text-sm font-medium text-gray-700 sm:col-span-2"><input type="checkbox" checked={form.isActive} onChange={(event) => setForm({ ...form, isActive: event.target.checked })} className="h-4 w-4 accent-amber-700" />Show this banner on the storefront</label>
          </div>
          <div className="flex flex-wrap gap-3 border-t border-gray-100 pt-5">
            <button type="submit" disabled={saving || uploading} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60">{saving && <LoaderCircle size={16} className="animate-spin" />}{saving ? "Saving…" : editingId ? "Save changes" : "Add banner"}</button>
            <button type="button" onClick={resetForm} className="rounded-lg border border-gray-300 bg-white px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Cancel</button>
          </div>
        </form> : <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading banners…</p> : visibleBanners.length ? <div className="grid gap-4 lg:grid-cols-2">
            {visibleBanners.map((banner) => <article key={banner.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
              {banner.imageUrl ? <Image src={banner.imageUrl} alt={banner.title} width={1200} height={480} unoptimized className="h-48 w-full bg-gray-100 object-cover" /> : <div className="flex h-48 items-center justify-center bg-gray-50 text-sm text-gray-500">No image</div>}
              <div className="space-y-3 p-4">
                <div className="flex items-start justify-between gap-3"><div><span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-amber-800">{banner.category}</span><h2 className="mt-2 text-lg font-semibold text-gray-900">{banner.title}</h2></div><div className="flex gap-1"><button type="button" onClick={() => editBanner(banner)} className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700" aria-label={`Edit ${banner.title}`}><Pencil size={16} /> Edit</button><button type="button" onClick={() => deleteBanner(banner)} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${banner.title}`}><Trash2 size={17} /></button></div></div>
                {banner.subtitle && <p className="text-sm text-gray-600">{banner.subtitle}</p>}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-gray-100 pt-3 text-xs text-gray-500"><span>Order: {banner.sortOrder ?? 0}</span><span className={banner.isActive ? "font-semibold text-green-700" : "font-semibold text-gray-500"}>{banner.isActive ? "Visible" : "Hidden"}</span>{banner.link && <span className="max-w-full truncate">Link: {banner.link}</span>}</div>
              </div>
            </article>)}
          </div> : <p className="rounded-lg bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No banners yet. Add a banner for sweets or namkeen.</p>}
        </section>}
      </div>
    </main>
  );
}
