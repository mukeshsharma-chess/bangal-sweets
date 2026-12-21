"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import fetchApi from "../../../../services/fetchApi";

const emptyForm = {
  name: "",
  slug: "",
  categorySlug: "",
  tag: "",
  sku: "",
  description: "",
  shelfLife: "",
  imageUrl: "",
  bestSeller: false,
  customPackaging: false,
  packaging: [{ id: "1", label: "", price: "" }],
};
const inputClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

const api = new fetchApi();

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

function formatAddedAt(value) {
  if (!value) return "Added time unavailable";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Added time unavailable";
  return `Added ${new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date)}`;
}

export default function NamkeenAdminPage() {
  const [categories, setCategories] = useState([]);
  const [namkeen, setNamkeen] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingNamkeenId, setEditingNamkeenId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const activeCategory = useMemo(
    () => categories.find((category) => category.slug === form.categorySlug),
    [categories, form.categorySlug]
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [categoryResponse, namkeenResponse] = await Promise.all([
        api.GetBhavanaNamkeenCategories(),
        api.GetBhavanaNamkeen(),
      ]);
      const categoryBody = await categoryResponse.json();
      const namkeenBody = await namkeenResponse.json();
      if (!categoryResponse.ok) throw new Error(categoryBody.message || "Could not load namkeen categories.");
      if (!namkeenResponse.ok) throw new Error(namkeenBody.message || "Could not load namkeen.");
      setCategories(categoryBody.data || []);
      const loadedNamkeen = namkeenBody.data || [];
      setNamkeen(loadedNamkeen);
      setShowForm((current) => loadedNamkeen.length === 0 ? true : current);
      setForm((current) => {
        const categorySlug = current.categorySlug || categoryBody.data?.[0]?.slug || "";
        const category = categoryBody.data?.find((item) => item.slug === categorySlug);
        return { ...current, categorySlug, tag: current.tag || category?.name || "" };
      });
    } catch (loadError) {
      setError(`${loadError.message} Confirm the backend is running on port 4000.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const visibleNamkeen = useMemo(
    () => selectedCategory ? namkeen.filter((namkeen) => namkeen.categorySlug === selectedCategory) : namkeen,
    [namkeen, selectedCategory]
  );

  function updateField(event) {
    const { name, value } = event.target;
    const category = name === "categorySlug" ? categories.find((item) => item.slug === value) : null;
    setForm((current) => ({
      ...current,
      [name]: value,
      ...(name === "name" ? { slug: slugify(value) } : {}),
      ...(name === "categorySlug" ? { tag: category?.name || "" } : {}),
    }));
  }

  function updatePackaging(index, key, value) {
    setForm((current) => ({
      ...current,
      packaging: current.packaging.map((pack, packIndex) => packIndex === index ? { ...pack, [key]: value } : pack),
    }));
  }

  function addPackagingOption() {
    setForm((current) => {
      const nextId = current.packaging.length + 1;
      return { ...current, packaging: [...current.packaging, { id: String(nextId), label: "", price: "" }] };
    });
  }

  function removePackagingOption(index) {
    setForm((current) => ({
      ...current,
      packaging: current.packaging
        .filter((_, packIndex) => packIndex !== index)
        .map((pack, packIndex) => ({ ...pack, id: String(packIndex + 1) })),
    }));
  }

  function handleEdit(namkeen) {
    setEditingNamkeenId(namkeen.id);
    setForm({
      ...emptyForm,
      name: namkeen.name || "",
      slug: namkeen.slug || slugify(namkeen.name || ""),
      categorySlug: namkeen.categorySlug || "",
      tag: namkeen.tag || "",
      sku: namkeen.sku || "",
      description: namkeen.description || "",
      shelfLife: namkeen.shelfLife || "",
      imageUrl: namkeen.imageUrl || "",
      bestSeller: namkeen.bestSeller === true,
      customPackaging: namkeen.customPackaging === true,
      packaging: namkeen.packaging?.length
        ? namkeen.packaging.map((pack, index) => ({ ...pack, id: String(index + 1), label: String(pack.label ?? ""), price: String(pack.price ?? "") }))
        : [{ id: "1", label: "", price: "" }],
    });
    setError("");
    setMessage("");
    setShowForm(true);
  }

  function closeForm() {
    setShowForm(false);
    setEditingNamkeenId(null);
    setForm({ ...emptyForm, categorySlug: categories[0]?.slug || "", tag: categories[0]?.name || "" });
    setError("");
  }

  async function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    setMessage("");
    try {
      const upload = new FormData();
      upload.append("file", file);
      const response = await api.UploadBhavanaImage(upload);
      const body = await response.json();
      if (!response.ok || !body.storedAs?.[0]) throw new Error(body.error || "Image upload failed.");
      setForm((current) => ({ ...current, imageUrl: body.storedAs[0] }));
      setMessage("Image saved locally in public/uploads.");
    } catch (uploadError) {
      setError(`${uploadError.message} The image was not added to the namkeen.`);
      event.target.value = "";
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    const payload = {
      ...form,
      packaging: form.packaging
        .filter((pack) => pack.id.trim() && pack.label.trim() && pack.price !== "")
        .map((pack) => ({ ...pack, price: Number(pack.price) })),
    };
    try {
      const isEditing = editingNamkeenId !== null;
      const response = await api.SaveBhavanaNamkeen(payload, undefined, isEditing ? editingNamkeenId : undefined);
      const body = await response.json();
      if (!response.ok) throw new Error(body.errors?.join(". ") || body.message || "Could not add namkeen.");
      setMessage(isEditing ? `${body.data.name} was updated.` : `${body.data.name} was added to ${body.data.category}.`);
      setEditingNamkeenId(null);
      setSelectedCategory(form.categorySlug);
      setForm({ ...emptyForm, categorySlug: form.categorySlug });
      setShowForm(false);
      await loadData();
    } catch (saveError) {
      setError(`${saveError.message} Confirm the backend is running and reachable at ${API_URL}.`);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete ${item.name}?`)) return;
    setError("");
    setMessage("");
    try {
      const response = await api.DeleteBhavanaNamkeen(item.id);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not delete namkeen.");
      const remainingNamkeen = namkeen.filter((namkeenItem) => namkeenItem.id !== item.id);
      setNamkeen(remainingNamkeen);
      if (!remainingNamkeen.length) setShowForm(true);
      setMessage(`${item.name} was deleted.`);
    } catch (deleteError) {
      setError(`${deleteError.message} Confirm the backend is running and reachable at ${API_URL}.`);
    }
  }

  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Store catalog</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">{showForm ? "Add a Namkeen" : "Namkeen"}</h1>
            <p className="mt-2 text-sm text-gray-600">{showForm ? "Enter product details, pack sizes, and prices." : `${visibleNamkeen.length} ${visibleNamkeen.length === 1 ? "item" : "items"} in your catalog.`}</p>
          </div>
          <div className="flex flex-wrap items-end gap-3">
            {!showForm && <>
              <label className="text-sm font-medium text-gray-700">
                Filter category
                <select className="mt-1 block rounded-lg border border-gray-300 bg-white px-3 py-2" value={selectedCategory} onChange={(event) => setSelectedCategory(event.target.value)}>
                  <option value="">All categories</option>
                  {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                </select>
              </label>
              <button type="button" onClick={() => setShowForm(true)} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800">
                <Plus size={16} /> Add New Namkeen Item
              </button>
            </>}
            {showForm && <button type="button" onClick={closeForm} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Back to Catalog</button>}
          </div>
        </header>

        {message && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{message}</div>}
        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        {!showForm && <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading namkeen…</p> : visibleNamkeen.length ? (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visibleNamkeen.map((namkeen) => {
                const prices = (namkeen.packaging || []).map((pack) => Number(pack.price)).filter(Number.isFinite);
                const priceLabel = prices.length ? `₹${Math.min(...prices)} – ₹${Math.max(...prices)}` : "Price unavailable";
                return <article key={namkeen.id} className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
                  <button type="button" onClick={() => handleEdit(namkeen)} aria-label={`Edit ${namkeen.name}`} className="block h-48 w-full cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-left">
                    {namkeen.imageUrl ? <img src={namkeen.imageUrl} alt={namkeen.name} className="h-full w-full bg-gray-100 object-cover" /> : <span className="flex h-full items-center justify-center bg-gradient-to-br from-amber-50 to-orange-100 text-lg font-semibold text-amber-800">{namkeen.tag || "Namkeen"}</span>}
                  </button>
                  <div className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div><h3 className="font-semibold text-gray-900">{namkeen.name}</h3></div>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => handleEdit(namkeen)} className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700" aria-label={`Edit ${namkeen.name}`}><Pencil size={16} /> Edit</button>
                        <button type="button" onClick={() => handleDelete(namkeen)} className="rounded-md p-2 text-gray-500 hover:bg-red-50 hover:text-red-600" aria-label={`Delete ${namkeen.name}`}><Trash2 size={17} /></button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600"><span className="font-medium">Category:</span> {namkeen.category} <span className="mx-1">·</span> <span className="font-medium">Tag:</span> {namkeen.tag || "—"}</p>
                    <p className="text-sm text-gray-600"><span className="font-medium">Slug:</span> <code>{namkeen.slug}</code></p>
                    <div className="flex items-center justify-between gap-2 border-t border-gray-100 pt-3 text-sm">
                      <span className="font-semibold text-amber-800">{priceLabel}</span>
                      <span className="text-right text-xs text-gray-500">{formatAddedAt(namkeen.createdAt)}</span>
                    </div>
                    {namkeen.sku && <p className="text-xs text-gray-500">SKU: {namkeen.sku}</p>}
                  </div>
                </article>;
              })}
            </div>
          ) : <p className="rounded-lg bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No namkeen in this category yet. Select Add New Namkeen Item to create one.</p>}
        </section>}

        {showForm && <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-start justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{editingNamkeenId !== null ? "Edit namkeen product" : "Add a namkeen product"}</h2>
              <p className="mt-1 text-sm text-gray-500">Enter the product name, category, details, and available pack prices.</p>
            </div>
            {activeCategory && <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">{activeCategory.name}</span>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <label className="text-sm font-medium text-gray-700">
                Product name <span className="text-red-600">*</span>
                <input className={inputClass} name="name" value={form.name} onChange={updateField} placeholder="Enter product name" required />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Slug
                <input className={`${inputClass} bg-gray-50`} name="slug" value={form.slug} readOnly placeholder="Generated from product name" />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Catalog category
                <input className={`${inputClass} bg-gray-50`} value="Namkeen" readOnly />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Namkeen tag / group <span className="text-red-600">*</span>
                <select className={inputClass} name="categorySlug" value={form.categorySlug} onChange={updateField} required>
                  <option value="" disabled>Select category</option>
                  {categories.map((category) => <option key={category.slug} value={category.slug}>{category.name}</option>)}
                </select>
              </label>
              <label className="text-sm font-medium text-gray-700">
                SKU
                <input className={inputClass} name="sku" value={form.sku} onChange={updateField} placeholder="Optional product code" />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Shelf days
                <input className={inputClass} name="shelfLife" value={form.shelfLife} onChange={updateField} placeholder="e.g. 15 Days" />
              </label>
              <label className="text-sm font-medium text-gray-700">
                Tag
                <input className={inputClass} name="tag" value={form.tag} onChange={updateField} placeholder={activeCategory?.name || "e.g. Desi Ghee"} />
              </label>
            </div>

            <label className="flex w-fit items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-gray-800">
              <input className="mt-0.5 h-4 w-4 accent-amber-700" type="checkbox" checked={form.bestSeller} onChange={(event) => setForm((current) => ({ ...current, bestSeller: event.target.checked }))} />
              <span><strong className="block">Show in Best sellers</strong><span className="text-xs text-gray-600">Display this product in the storefront’s Best sellers section.</span></span>
            </label>

            <div className="max-w-xl">
              <label className="block text-sm font-medium text-gray-700" htmlFor="namkeen-image">Namkeen image</label>
              <input id="namkeen-image" className={inputClass} type="file" accept="image/*" onChange={handleImageChange} disabled={uploadingImage} />
              <p className="mt-1 text-xs text-gray-500">Uploaded to this project’s local <code>public/uploads</code> folder.</p>
              {uploadingImage && <p className="mt-2 text-sm text-amber-700">Uploading image…</p>}
              {form.imageUrl && <div className="mt-3 flex items-center gap-3">
                <img src={form.imageUrl} alt="Namkeen preview" className="h-20 w-20 rounded-lg border border-gray-200 object-cover" />
                <button type="button" onClick={() => setForm((current) => ({ ...current, imageUrl: "" }))} className="text-sm font-medium text-red-700 hover:underline">Remove image</button>
              </div>}
            </div>

            <div className="grid gap-4">
              <label className="text-sm font-medium text-gray-700">
                Description
                <textarea className={inputClass} name="description" value={form.description} onChange={updateField} rows={2} placeholder="Product details and ingredients" />
              </label>
            </div>

            <div className="rounded-xl border border-gray-200 p-4">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h3 className="font-semibold text-gray-900">Pack sizes and prices</h3>
                  <p className="text-xs text-gray-500">Pack IDs are assigned automatically in order. Enable custom quantity to enter labels like “1 piece”.</p>
                </div>
                <button type="button" onClick={addPackagingOption} className="inline-flex items-center gap-1 rounded-lg border border-amber-300 px-3 py-2 text-sm font-medium text-amber-800 hover:bg-amber-50">
                  <Plus size={16} /> Add pack
                </button>
              </div>
              <label className="mb-4 flex w-fit items-center gap-2 text-sm text-gray-700">
                <input className="h-4 w-4 accent-amber-700" type="checkbox" checked={form.customPackaging} onChange={(event) => setForm((current) => ({ ...current, customPackaging: event.target.checked }))} />
                Use a manual quantity text field
              </label>
              <div className="space-y-3">
                {form.packaging.map((pack, index) => (
                  <div key={index} className="grid gap-3 sm:grid-cols-[auto_1fr_1fr_auto] sm:items-center">
                    <span className="px-2 text-sm font-semibold text-gray-600">#{pack.id}</span>
                    {form.customPackaging ? <input className={inputClass} aria-label={`Quantity ${index + 1}`} type="text" value={pack.label} onChange={(event) => updatePackaging(index, "label", event.target.value)} placeholder="e.g. 1 piece, 250 g, 1 box" required /> : <select className={inputClass} aria-label={`Pack size ${index + 1}`} value={pack.label} onChange={(event) => updatePackaging(index, "label", event.target.value)} required>
                      <option value="" disabled>Select pack size</option>
                      <option value="250 g">250 g</option>
                      <option value="500 g">500 g</option>
                      <option value="1 kg">1 kg</option>
                    </select>}
                    <input className={inputClass} aria-label="Pack price" type="number" min="0" step="0.01" value={pack.price} onChange={(event) => updatePackaging(index, "price", event.target.value)} placeholder="Price (₹)" required />
                    <button type="button" aria-label="Remove pack" disabled={form.packaging.length === 1} onClick={() => removePackagingOption(index)} className="mt-1 self-start rounded-lg p-2 text-gray-500 hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-30">
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button type="submit" disabled={saving || uploadingImage || loading || !categories.length} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60">
                {saving ? <LoaderCircle size={17} className="animate-spin" /> : <Plus size={17} />}
                {saving ? (editingNamkeenId !== null ? "Updating…" : "Saving…") : (editingNamkeenId !== null ? "Update namkeen" : "Add namkeen")}
              </button>
            </div>
          </form>
        </section>}
      </div>
    </main>
  );
}
