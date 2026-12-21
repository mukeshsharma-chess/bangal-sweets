"use client";

import { useCallback, useEffect, useState } from "react";
import { CalendarDays, ChartColumnIncreasing, LoaderCircle, RefreshCw } from "lucide-react";
import fetchApi from "../../../../services/fetchApi";

const api = new fetchApi();
const periods = [
  { key: "day", title: "Today", description: "Since midnight" },
  { key: "week", title: "Last 7 days", description: "Rolling one week" },
  { key: "month", title: "Last 1 month", description: "Rolling month" },
  { key: "quarter", title: "Last 3 months", description: "Quarterly period" },
  { key: "halfYear", title: "Last 6 months", description: "Half-year period" },
  { key: "year", title: "Last 1 year", description: "Yearly period" },
];

function money(amountPaise) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 2 }).format(Number(amountPaise || 0) / 100);
}

function dateLabel(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function AdminProfitReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.GetAdminRevenueReport();
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not load the sales report.");
      setReport(body);
    } catch (loadError) {
      setError(loadError instanceof TypeError
        ? `${loadError.message} Check that the app and database are running.`
        : loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadReport(); }, [loadReport]);

  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Business overview</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">Sales &amp; Profit</h1>
            <p className="mt-2 text-sm text-gray-600">Paid sales revenue across daily, weekly, monthly, quarterly, half-year, and yearly periods.</p>
          </div>
          <button type="button" onClick={loadReport} disabled={loading} className="inline-flex items-center justify-center gap-2 self-start rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60 sm:self-auto">
            {loading ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh report
          </button>
        </header>

        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-3 text-sm text-amber-900">
          <ChartColumnIncreasing size={18} className="mt-0.5 shrink-0" />
          <p>These figures include paid orders only and show sales revenue. Product costs can be added later to calculate profit.</p>
        </div>

        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        <section aria-label="Sales revenue by period" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {periods.map((period) => {
            const result = report?.data?.[period.key];
            return <article key={period.key} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div><h2 className="font-semibold text-gray-900">{period.title}</h2><p className="mt-1 text-xs text-gray-500">{period.description}</p></div>
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-50 text-amber-800"><CalendarDays size={19} /></span>
              </div>
              <p className="mt-6 text-3xl font-bold tracking-tight text-gray-900">{loading && !report ? <span className="inline-block h-8 w-36 animate-pulse rounded bg-gray-100" /> : money(result?.amountPaise)}</p>
              <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                <span className="text-gray-500">Paid orders</span>
                <span className="font-semibold text-gray-800">{loading && !report ? "—" : result?.orders || 0}</span>
              </div>
              <p className="mt-2 text-xs text-gray-500">{result ? `${dateLabel(result.from)} – ${dateLabel(result.to)}` : "Revenue in INR"}</p>
            </article>;
          })}
        </section>

        {report?.measuredAt && <p className="text-right text-xs text-gray-500">Updated {dateLabel(report.measuredAt)}</p>}
      </div>
    </main>
  );
}
