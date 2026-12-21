"use client";

import { useCallback, useEffect, useState } from "react";
import { LoaderCircle, Pencil, Plus, Trash2 } from "lucide-react";
import fetchApi from "../../../../services/fetchApi";

const EMPTY_FORM = { name: "", designation: "", product: "", message: "", rating: "", image: "", isPublished: true };
const inputClass = "mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-amber-500 focus:ring-2 focus:ring-amber-100";

const api = new fetchApi();

export default function TestimonialsPage() {
  const [reviews, setReviews] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const loadReviews = useCallback(async () => {
    setLoading(true);
    try {
      const response = await api.GetBhavanaAdminTestimonials();
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not load reviews.");
      setReviews(Array.isArray(body.data) ? body.data : []);
      setError("");
    } catch (loadError) {
      setError(loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReviews(); }, [loadReviews]);

  function editReview(review) {
    setEditingId(review.id);
    setForm({
      name: review.name || "",
      designation: review.designation || "",
      product: review.product || "",
      message: review.message || "",
      rating: review.rating == null ? "" : String(review.rating),
      image: review.image || "",
      isPublished: review.isPublished === true,
    });
    setShowForm(true);
    setError("");
    setNotice("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY_FORM);
    setError("");
  }

  async function uploadCustomerImage(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    setError("");
    try {
      const upload = new FormData();
      upload.append("file", file);
      const response = await api.UploadBhavanaImage(upload);
      const body = await response.json();
      if (!response.ok || !body.storedAs?.[0]) throw new Error(body.error || "Image upload failed.");
      setForm((current) => ({ ...current, image: body.storedAs[0] }));
      setNotice("Customer image uploaded.");
    } catch (uploadError) {
      setError(uploadError.message);
      event.target.value = "";
    } finally {
      setUploadingImage(false);
    }
  }

  async function saveReview(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    setNotice("");
    const payload = { ...form, rating: form.rating === "" ? null : Number(form.rating) };
    try {
      const response = await api.SaveBhavanaAdminTestimonial(payload, editingId || undefined);
      const body = await response.json();
      if (!response.ok) throw new Error(body.errors?.join(" ") || body.message || "Could not save review.");
      setNotice(editingId === null ? "Review added." : "Review updated.");
      closeForm();
      await loadReviews();
    } catch (saveError) {
      setError(saveError.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteReview(review) {
    if (!window.confirm(`Delete the review from ${review.name}?`)) return;
    setError("");
    setNotice("");
    try {
      const response = await api.DeleteBhavanaAdminTestimonial(review.id);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not delete review.");
      setNotice("Review deleted.");
      await loadReviews();
    } catch (deleteError) {
      setError(deleteError.message);
    }
  }

  return <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div><p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Storefront content</p><h1 className="mt-1 text-3xl font-bold text-gray-900">Customer reviews</h1><p className="mt-2 text-sm text-gray-600">Manage the reviews shown in “Happiness goes around”.</p></div>
        {!showForm && <button type="button" onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowForm(true); setError(""); }} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"><Plus size={16} /> Add review</button>}
        {showForm && <button type="button" onClick={closeForm} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50">Back to reviews</button>}
      </header>

      {notice && <div role="status" className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</div>}
      {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

      {showForm ? <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        <h2 className="mb-5 text-xl font-semibold text-gray-900">{editingId === null ? "Add customer review" : "Edit customer review"}</h2>
        <form onSubmit={saveReview} className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">Customer name<input className={inputClass} value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} required /></label>
            <label className="text-sm font-medium text-gray-700">Location or description<input className={inputClass} value={form.designation} onChange={(event) => setForm((current) => ({ ...current, designation: event.target.value }))} placeholder="Optional" /></label>
            <label className="text-sm font-medium text-gray-700">Product mentioned<input className={inputClass} value={form.product} onChange={(event) => setForm((current) => ({ ...current, product: event.target.value }))} placeholder="Optional" /></label>
            <label className="text-sm font-medium text-gray-700">Rating<select className={inputClass} value={form.rating} onChange={(event) => setForm((current) => ({ ...current, rating: event.target.value }))}><option value="">No rating</option><option value="5">5 stars</option><option value="4">4 stars</option><option value="3">3 stars</option><option value="2">2 stars</option><option value="1">1 star</option></select></label>
          </div>
          <label className="block text-sm font-medium text-gray-700">Review<textarea className={inputClass} rows={4} value={form.message} onChange={(event) => setForm((current) => ({ ...current, message: event.target.value }))} required /></label>
          <div>
            <label className="block text-sm font-medium text-gray-700" htmlFor="customer-image">Customer image</label>
            <input id="customer-image" className={inputClass} type="file" accept="image/*" onChange={uploadCustomerImage} disabled={uploadingImage} />
            <p className="mt-1 text-xs text-gray-500">Image files are uploaded to the project’s <code>public/uploads</code> folder.</p>
            {uploadingImage && <p className="mt-2 text-sm text-amber-700">Uploading image…</p>}
            {form.image && <div className="mt-3 flex items-center gap-3"><img src={form.image} alt="Customer review preview" className="h-16 w-16 rounded-full border border-gray-200 object-cover" /><button type="button" onClick={() => setForm((current) => ({ ...current, image: "" }))} className="text-sm font-medium text-red-700 hover:underline">Remove image</button></div>}
          </div>
          <label className="flex items-center gap-2 text-sm font-medium text-gray-700"><input className="h-4 w-4 accent-amber-700" type="checkbox" checked={form.isPublished} onChange={(event) => setForm((current) => ({ ...current, isPublished: event.target.checked }))} /> Show this review on the storefront</label>
          <div className="flex justify-end"><button type="submit" disabled={saving || uploadingImage} className="inline-flex items-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:opacity-60">{saving && <LoaderCircle size={16} className="animate-spin" />}{saving ? "Saving…" : editingId === null ? "Add review" : "Save changes"}</button></div>
        </form>
      </section> : <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-7">
        {loading ? <p className="py-8 text-center text-sm text-gray-500">Loading reviews…</p> : reviews.length ? <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {reviews.map((review) => <article key={review.id} className="rounded-xl border border-gray-200 bg-white p-4">
            <div className="flex items-start justify-between gap-3"><div><h3 className="font-semibold text-gray-900">{review.name}</h3><p className="text-xs text-gray-500">{review.designation || review.product || "Customer review"}</p></div><span className={`rounded-full px-2 py-1 text-xs font-semibold ${review.isPublished ? "bg-green-50 text-green-800" : "bg-amber-50 text-amber-800"}`}>{review.isPublished ? "Published" : "Hidden"}</span></div>
            {review.rating != null && <p className="mt-3 text-sm tracking-widest text-amber-700" aria-label={`${review.rating} out of 5 stars`}>{"★".repeat(Math.max(0, Math.min(5, Number(review.rating))))}{"☆".repeat(5 - Math.max(0, Math.min(5, Number(review.rating))))}</p>}
            <p className="mt-3 line-clamp-4 text-sm leading-relaxed text-gray-700">“{review.message}”</p>
            {review.product && <p className="mt-3 text-xs text-gray-500">Product: {review.product}</p>}
            <div className="mt-4 flex justify-end gap-2 border-t border-gray-100 pt-3"><button type="button" onClick={() => editReview(review)} className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-gray-600 hover:bg-amber-50 hover:text-amber-700"><Pencil size={15} /> Edit</button><button type="button" onClick={() => deleteReview(review)} className="inline-flex items-center gap-1 rounded-md px-2 py-2 text-sm font-medium text-gray-600 hover:bg-red-50 hover:text-red-700"><Trash2 size={15} /> Delete</button></div>
          </article>)}
        </div> : <p className="rounded-lg bg-gray-50 px-4 py-8 text-center text-sm text-gray-500">No reviews yet. Add a real customer review to show it on the storefront.</p>}
      </section>}
    </div>
  </main>;
}
