"use client";

import { Eye } from "lucide-react";
import Image from "next/image";

function money(value, paise = false) {
  const amount = Number(value || 0) / (paise ? 100 : 1);
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(amount);
}

function statusStyle(status) {
  const value = String(status || "pending").toLowerCase();
  if (value === "paid") return "bg-green-50 text-green-800";
  if (value === "failed") return "bg-red-50 text-red-700";
  return "bg-amber-50 text-amber-800";
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

function ProductLines({ items = [], compact = false }) {
  return items.length ? <div className={compact ? "mt-2 space-y-1" : "mt-3 divide-y divide-gray-100 border-t border-gray-100"}>
    {items.map((item, index) => <div key={`${item.productSlug || item.productName}-${item.packingId || index}`} className={compact ? "flex items-center gap-2 py-1 text-xs text-gray-600" : "flex items-center justify-between gap-3 py-2 text-sm"}>
      <div className="flex min-w-0 items-center gap-2.5">
        {item.imageUrl ? <Image src={item.imageUrl} alt={item.productName || "Product"} width={compact ? 36 : 48} height={compact ? 36 : 48} unoptimized className={`${compact ? "h-9 w-9" : "h-12 w-12"} shrink-0 rounded-md border border-gray-200 bg-gray-50 object-cover`} /> : <span className={`${compact ? "h-9 w-9" : "h-12 w-12"} grid shrink-0 place-items-center rounded-md bg-amber-50 text-amber-700`} aria-hidden="true">✿</span>}
        <span className="min-w-0">
          <span className="block truncate font-semibold text-gray-800">{item.productName || "Product"}</span>
          <span className="block truncate text-gray-500">{item.packingLabel || "Pack"} · Qty {item.quantity || 1}</span>
        </span>
      </div>
      {!compact && <span className="shrink-0 font-medium text-gray-700">{money(item.lineTotal)}</span>}
    </div>)}
  </div> : <p className="mt-3 text-xs text-gray-500">No product details saved.</p>;
}

function OrderCard({ order, onViewDetails, compact = false }) {
  const items = order.items || [];
  return <article className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-5">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0"><p className="break-all text-sm font-bold text-gray-900">{order.razorpayOrderId || `Order #${order.id}`}</p><p className="mt-1 text-xs text-gray-500">{order.customerName || "Customer"} · {order.customerPhone || "No phone"}</p><p className="mt-1 text-xs text-gray-500">{dateLabel(order.paidAt || order.createdAt)}</p></div>
      <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(order.paymentStatus)}`}>{order.paymentStatus || "PENDING"}</span>
    </div>
    <ProductLines items={items} compact={compact} />
    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-3">
      <div><p className="text-xs text-gray-500">Order total</p><p className="font-bold text-amber-800">{money(order.amount, true)}</p></div>
      <button type="button" onClick={() => onViewDetails(order)} className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50"><Eye size={16} /> View details</button>
    </div>
  </article>;
}

export default function OrderHistoryView({ orders, view, onViewDetails }) {
  if (view === "list") return <div className="divide-y divide-gray-100">
    {orders.map((order) => <article key={order.id} className="grid gap-3 px-4 py-4 hover:bg-gray-50/70 sm:grid-cols-[minmax(170px,1.2fr)_minmax(180px,1.5fr)_minmax(150px,1fr)_auto] sm:items-center sm:px-5">
      <div className="min-w-0"><p className="break-all text-sm font-bold text-gray-900">{order.razorpayOrderId || `Order #${order.id}`}</p><p className="mt-1 text-xs text-gray-500">{order.customerName || "Customer"} · {order.customerPhone || "—"}</p><p className="mt-1 text-xs text-gray-500">{dateLabel(order.paidAt || order.createdAt)}</p></div>
      <div className="min-w-0"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Items ({(order.items || []).length})</p><ProductLines items={order.items || []} compact /></div>
      <div className="flex items-center justify-between gap-3 sm:block"><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyle(order.paymentStatus)}`}>{order.paymentStatus || "PENDING"}</span><span className="font-bold text-amber-800">{money(order.amount, true)}</span></div>
      <button type="button" onClick={() => onViewDetails(order)} className="inline-flex items-center gap-1.5 justify-self-start rounded-md px-2.5 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-50 sm:justify-self-end"><Eye size={16} /> Details</button>
    </article>)}
  </div>;

  const layoutClass = view === "grid"
    ? "grid gap-4 p-4 sm:grid-cols-2 sm:p-5"
    : "grid gap-4 p-4 md:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 sm:p-5";
  return <div className={layoutClass}>
    {orders.map((order) => <OrderCard key={order.id} order={order} compact={view === "grid"} onViewDetails={onViewDetails} />)}
  </div>;
}
