"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Grid2X2, List, LayoutList, LoaderCircle, RefreshCw, Search, X } from "lucide-react";
import Image from "next/image";
import fetchApi from "../../../../services/fetchApi";
import OrderHistoryView from "../../../shares/OrderHistoryView";

const api = new fetchApi();
const pageSizes = [25, 50, 100, 200];

function money(value, paise = false) {
  const amount = Number(value || 0) / (paise ? 100 : 1);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function statusStyle(status) {
  const value = String(status || "pending").toLowerCase();
  if (value === "paid") return "bg-green-50 text-green-800";
  if (value === "failed") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-800";
}

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: 25, total: 0, totalPages: 0 });
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [summary, setSummary] = useState({ all: { count: 0, amount: 0 }, paid: { count: 0, amount: 0 }, failed: { count: 0, amount: 0 }, pending: { count: 0, amount: 0 } });
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [view, setView] = useState("card");

  const loadOrders = useCallback(async (page, limit, status) => {
    setLoading(true);
    setError("");
    try {
      const response = await api.GetAdminOrders(page, limit, status);
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not load order history.");
      setOrders(body.data || []);
      setPagination(body.pagination || { page, limit, total: 0, totalPages: 0 });
      setSummary(body.summary || { all: { count: 0, amount: 0 }, paid: { count: 0, amount: 0 }, failed: { count: 0, amount: 0 }, pending: { count: 0, amount: 0 } });
    } catch (loadError) {
      setError(loadError instanceof TypeError
        ? `${loadError.message} Check that the app and database are running.`
        : loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadOrders(pagination.page, pagination.limit, paymentFilter); }, [loadOrders, pagination.page, pagination.limit, paymentFilter]);

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return orders;
    return orders.filter((order) => [order.razorpayOrderId, order.razorpayPaymentId, order.customerName, order.customerPhone, order.paymentStatus]
      .some((value) => String(value || "").toLowerCase().includes(query)));
  }, [orders, search]);

  function changePageSize(event) {
    const limit = Number(event.target.value);
    setPagination((current) => ({ ...current, page: 1, limit }));
  }

  function changePaymentFilter(status) {
    setPagination((current) => ({ ...current, page: 1 }));
    setPaymentFilter(status);
  }

  const start = pagination.total ? (pagination.page - 1) * pagination.limit + 1 : 0;
  const end = Math.min(pagination.page * pagination.limit, pagination.total);

  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Store activity</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">Order history</h1>
            <p className="mt-2 text-sm text-gray-600">Review customer orders, payment status, and purchased products.</p>
          </div>
          <button type="button" onClick={() => loadOrders(pagination.page, pagination.limit, paymentFilter)} disabled={loading} className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 sm:self-auto">
            {loading ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
          </button>
        </header>

        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <button type="button" aria-pressed={paymentFilter === "all"} onClick={() => changePaymentFilter("all")} className={`rounded-xl border bg-white p-4 text-left transition hover:bg-gray-50 sm:p-5 ${paymentFilter === "all" ? "border-gray-500 ring-2 ring-gray-500/15" : "border-gray-200"}`}><p className="text-sm font-semibold text-gray-700">All orders</p><p className="mt-1 text-2xl font-bold text-gray-900">{money(summary.all.amount, true)}</p><p className="mt-1 text-sm text-gray-600">{summary.all.count} {summary.all.count === 1 ? "order" : "orders"} · Show all</p></button>
          <button type="button" aria-pressed={paymentFilter === "paid"} onClick={() => changePaymentFilter(paymentFilter === "paid" ? "all" : "paid")} className={`rounded-xl border bg-green-50/70 p-4 text-left transition hover:bg-green-50 sm:p-5 ${paymentFilter === "paid" ? "border-green-600 ring-2 ring-green-600/20" : "border-green-200"}`}><p className="text-sm font-semibold text-green-800">Paid orders</p><p className="mt-1 text-2xl font-bold text-gray-900">{money(summary.paid.amount, true)}</p><p className="mt-1 text-sm text-gray-600">{summary.paid.count} {summary.paid.count === 1 ? "order" : "orders"} · Click to filter</p></button>
          <button type="button" aria-pressed={paymentFilter === "pending"} onClick={() => changePaymentFilter(paymentFilter === "pending" ? "all" : "pending")} className={`rounded-xl border bg-amber-50/70 p-4 text-left transition hover:bg-amber-50 sm:p-5 ${paymentFilter === "pending" ? "border-amber-600 ring-2 ring-amber-600/20" : "border-amber-200"}`}><p className="text-sm font-semibold text-amber-800">Pending orders</p><p className="mt-1 text-2xl font-bold text-gray-900">{money(summary.pending.amount, true)}</p><p className="mt-1 text-sm text-gray-600">{summary.pending.count} {summary.pending.count === 1 ? "order" : "orders"} · Click to filter</p></button>
          <button type="button" aria-pressed={paymentFilter === "failed"} onClick={() => changePaymentFilter(paymentFilter === "failed" ? "all" : "failed")} className={`rounded-xl border bg-red-50/70 p-4 text-left transition hover:bg-red-50 sm:p-5 ${paymentFilter === "failed" ? "border-red-600 ring-2 ring-red-600/20" : "border-red-200"}`}><p className="text-sm font-semibold text-red-800">Failed orders</p><p className="mt-1 text-2xl font-bold text-gray-900">{money(summary.failed.amount, true)}</p><p className="mt-1 text-sm text-gray-600">{summary.failed.count} {summary.failed.count === 1 ? "order" : "orders"} · Click to filter</p></button>
        </div>

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div><h2 className="font-semibold text-gray-900">All orders</h2><p className="text-sm text-gray-500">{pagination.total} total {pagination.total === 1 ? "order" : "orders"}</p></div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-1" role="group" aria-label="Order display mode">
                <button type="button" onClick={() => setView("card")} aria-pressed={view === "card"} title="Card view" className={`rounded-md p-2 ${view === "card" ? "bg-white text-amber-800 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}><LayoutList size={17} /></button>
                <button type="button" onClick={() => setView("list")} aria-pressed={view === "list"} title="List view" className={`rounded-md p-2 ${view === "list" ? "bg-white text-amber-800 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}><List size={17} /></button>
                <button type="button" onClick={() => setView("grid")} aria-pressed={view === "grid"} title="Grid view" className={`rounded-md p-2 ${view === "grid" ? "bg-white text-amber-800 shadow-sm" : "text-gray-500 hover:text-gray-800"}`}><Grid2X2 size={17} /></button>
              </div>
              <label className="relative block">
                <span className="sr-only">Search current page orders</span>
                <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search this page…" className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100 sm:w-56" />
              </label>
              <label className="flex items-center gap-2 whitespace-nowrap text-sm text-gray-600">Show
                <select value={pagination.limit} onChange={changePageSize} className="rounded-lg border border-gray-300 bg-white px-2.5 py-2 text-sm font-medium text-gray-700 outline-none focus:border-amber-500">
                  {pageSizes.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
                per page
              </label>
            </div>
          </div>

          {loading && orders.length === 0 ? <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-gray-500"><LoaderCircle size={18} className="animate-spin" /> Loading orders…</div>
            : filteredOrders.length ? <OrderHistoryView orders={filteredOrders} view={view} onViewDetails={setSelectedOrder} /> : <p className="px-5 py-12 text-center text-sm text-gray-500">{search ? "No orders on this page match your search." : "No orders found."}</p>}

          <footer className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
            <p className="text-sm text-gray-500">Showing {start}–{end} of {pagination.total}</p>
            <div className="flex items-center gap-2 self-end sm:self-auto">
              <button type="button" onClick={() => setPagination((current) => ({ ...current, page: Math.max(1, current.page - 1) }))} disabled={loading || pagination.page <= 1} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"><ChevronLeft size={16} /> Previous</button>
              <span className="min-w-20 text-center text-sm text-gray-600">Page {pagination.page}{pagination.totalPages ? ` of ${pagination.totalPages}` : " of 1"}</span>
              <button type="button" onClick={() => setPagination((current) => ({ ...current, page: current.page + 1 }))} disabled={loading || pagination.page >= pagination.totalPages} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50">Next <ChevronRight size={16} /></button>
            </div>
          </footer>
        </section>
      </div>

      {selectedOrder && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelectedOrder(null); }}>
        <section role="dialog" aria-modal="true" aria-labelledby="cms-order-title" className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-gray-200 bg-white shadow-2xl">
          <header className="sticky top-0 flex items-start justify-between gap-4 border-b border-gray-100 bg-white px-5 py-4 sm:px-7">
            <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-amber-700">Order details</p><h2 id="cms-order-title" className="mt-1 text-xl font-bold text-gray-900">{selectedOrder.razorpayOrderId || `Order #${selectedOrder.id}`}</h2></div>
            <button type="button" onClick={() => setSelectedOrder(null)} aria-label="Close order details" className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-900"><X size={19} /></button>
          </header>
          <div className="space-y-6 p-5 sm:p-7">
            <div className="grid gap-4 rounded-xl bg-gray-50 p-4 sm:grid-cols-2">
              <div><p className="text-xs text-gray-500">Customer</p><p className="mt-1 font-semibold text-gray-900">{selectedOrder.customerName || "Customer"}</p><p className="text-sm text-gray-600">{selectedOrder.customerPhone || "—"}</p></div>
              <div><p className="text-xs text-gray-500">Payment</p><p className="mt-1"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(selectedOrder.paymentStatus)}`}>{selectedOrder.paymentStatus || "PENDING"}</span></p><p className="mt-2 text-sm text-gray-600">{selectedOrder.paymentMethod || "Payment method unavailable"}</p>{selectedOrder.razorpayPaymentId && <p className="mt-1 break-all text-xs text-gray-500">Payment ID: {selectedOrder.razorpayPaymentId}</p>}</div>
            </div>
            <div><h3 className="mb-3 font-semibold text-gray-900">Products</h3><div className="divide-y divide-gray-100 rounded-xl border border-gray-200">
              {(selectedOrder.items || []).length ? selectedOrder.items.map((item, index) => <div key={`${item.productSlug || item.productName}-${item.packingId || index}`} className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"><div className="flex items-center gap-3">{item.imageUrl ? <Image src={item.imageUrl} alt={item.productName || "Product"} width={56} height={56} unoptimized className="h-14 w-14 shrink-0 rounded-md border border-gray-200 object-cover" /> : <span className="grid h-14 w-14 shrink-0 place-items-center rounded-md bg-amber-50 text-amber-700" aria-hidden="true">✿</span>}<div><p className="font-semibold text-gray-900">{item.productName || "Product"}</p><p className="text-sm text-gray-500">{item.packingLabel || "Pack"} · Qty {item.quantity || 1}</p></div></div><div className="pl-[68px] text-left text-sm sm:pl-0 sm:text-right"><p className="font-semibold text-gray-800">{money(item.lineTotal)}</p><p className="text-xs text-gray-500">{money(item.unitPrice)} each</p></div></div>) : <p className="px-4 py-5 text-sm text-gray-500">No product details saved for this order.</p>}
            </div></div>
            <div className="grid gap-5 sm:grid-cols-2">
              <div><h3 className="mb-2 font-semibold text-gray-900">Delivery address</h3><div className="rounded-xl bg-gray-50 p-4 text-sm leading-6 text-gray-600"><p className="font-semibold text-gray-800">{selectedOrder.deliveryAddress?.recipientName || selectedOrder.customerName || "Recipient"}</p>{selectedOrder.deliveryAddress?.phone && <p>{selectedOrder.deliveryAddress.phone}</p>}<p>{selectedOrder.deliveryAddress?.formattedAddress || [selectedOrder.deliveryAddress?.addressLine1, selectedOrder.deliveryAddress?.addressLine2, selectedOrder.deliveryAddress?.locality, selectedOrder.deliveryAddress?.city, selectedOrder.deliveryAddress?.postalCode].filter(Boolean).join(", ") || "Address unavailable"}</p></div></div>
              <div><h3 className="mb-2 font-semibold text-gray-900">Price summary</h3><div className="space-y-2 rounded-xl bg-gray-50 p-4 text-sm"><p className="flex justify-between gap-3 text-gray-600"><span>Subtotal</span><span>{money(selectedOrder.subtotal ?? (Number(selectedOrder.amount || 0) / 100 - Number(selectedOrder.deliveryCharge || 0)))}</span></p><p className="flex justify-between gap-3 text-gray-600"><span>Delivery</span><span>{money(selectedOrder.deliveryCharge || 0)}</span></p><p className="flex justify-between gap-3 border-t border-gray-200 pt-2 font-bold text-gray-900"><span>Total</span><span>{money(selectedOrder.amount, true)}</span></p><p className="pt-1 text-xs text-gray-500">Ordered {dateLabel(selectedOrder.createdAt)}</p></div></div>
            </div>
          </div>
        </section>
      </div>}
    </main>
  );
}
