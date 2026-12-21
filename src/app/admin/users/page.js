"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Eye, EyeOff, LoaderCircle, Plus, RefreshCw, Search, ShieldCheck, X } from "lucide-react";
import fetchApi from "../../../../services/fetchApi";

const api = new fetchApi();

function formatDate(value) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" }).format(date);
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [newUser, setNewUser] = useState({ name: "", email: "", phone: "", password: "", role: "admin" });
  const [error, setError] = useState("");

  const loadUsers = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.GetAdminUsers();
      const body = await response.json();
      if (!response.ok) throw new Error(body.message || "Could not load CMS user records.");
      setUsers(body.data || []);
    } catch (loadError) {
      setError(loadError instanceof TypeError
        ? `${loadError.message} Check that the app and database are running.`
        : loadError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadUsers(); }, [loadUsers]);

  async function createUser(event) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      const result = await api.Registration(newUser);
      if (result.status !== 200) throw new Error(result.message || "Could not add CMS user.");
      setNewUser({ name: "", email: "", phone: "", password: "", role: "admin" });
      setShowAddForm(false);
      await loadUsers();
    } catch (createError) {
      setError(createError instanceof TypeError
        ? `${createError.message} Check that the app and database are running.`
        : createError.message);
    } finally {
      setSaving(false);
    }
  }

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return users;
    return users.filter((user) => [user.name, user.email, user.phone, ...(user.roles || [])]
      .some((value) => String(value || "").toLowerCase().includes(query)));
  }, [users, search]);

  return (
    <main className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-700">Access management</p>
            <h1 className="mt-1 text-3xl font-bold text-gray-900">CMS users</h1>
            <p className="mt-2 text-sm text-gray-600">Administrator accounts with access to the Bhavana CMS.</p>
          </div>
          <div className="flex flex-wrap gap-2 self-start sm:self-auto">
            <button type="button" onClick={loadUsers} disabled={loading} className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60">
              {loading ? <LoaderCircle size={16} className="animate-spin" /> : <RefreshCw size={16} />} Refresh
            </button>
            <button type="button" onClick={() => { setShowAddForm((shown) => !shown); setError(""); }} className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-amber-800">
              {showAddForm ? <X size={16} /> : <Plus size={16} />} {showAddForm ? "Cancel" : "Add admin user"}
            </button>
          </div>
        </header>

        {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</div>}

        {showAddForm && <form onSubmit={createUser} className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-6">
          <h2 className="mb-4 text-lg font-semibold text-gray-900">Add a CMS user</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-gray-700">Full name
              <input required value={newUser.name} onChange={(event) => setNewUser({ ...newUser, name: event.target.value })} autoComplete="name" className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
            </label>
            <label className="text-sm font-medium text-gray-700">Email
              <input required type="email" value={newUser.email} onChange={(event) => setNewUser({ ...newUser, email: event.target.value })} autoComplete="email" className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
            </label>
            <label className="text-sm font-medium text-gray-700">Phone number
              <input required type="tel" value={newUser.phone} onChange={(event) => setNewUser({ ...newUser, phone: event.target.value })} autoComplete="tel" className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
            </label>
            <label className="text-sm font-medium text-gray-700">Temporary password
              <span className="relative mt-1 block">
                <input required type={showNewPassword ? "text" : "password"} minLength={8} value={newUser.password} onChange={(event) => setNewUser({ ...newUser, password: event.target.value })} autoComplete="new-password" className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 pr-11 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
                <button type="button" onClick={() => setShowNewPassword((visible) => !visible)} aria-label={showNewPassword ? "Hide password" : "Show password"} aria-pressed={showNewPassword} className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-lg text-gray-500 hover:text-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-700">
                  {showNewPassword ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
                </button>
              </span>
            </label>
            <label className="text-sm font-medium text-gray-700">Role
              <select value={newUser.role} onChange={(event) => setNewUser({ ...newUser, role: event.target.value })} className="mt-1 w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100">
                <option value="admin">Admin</option><option value="superadmin">Superadmin</option>
              </select>
            </label>
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <button type="submit" disabled={saving} className="inline-flex min-w-36 items-center justify-center gap-2 rounded-lg bg-amber-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-800 disabled:cursor-not-allowed disabled:opacity-60">{saving && <LoaderCircle size={16} className="animate-spin" />}{saving ? "Adding…" : "Add user"}</button>
            <span className="text-xs text-gray-500">The account will be able to sign in with this email and password.</span>
          </div>
        </form>}

        <section className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-gray-100 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-amber-50 text-amber-800"><ShieldCheck size={19} /></span>
              <div><h2 className="font-semibold text-gray-900">Registered administrators</h2><p className="text-sm text-gray-500">{users.length} {users.length === 1 ? "account" : "accounts"}</p></div>
            </div>
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Search CMS users</span>
              <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
              <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, role…" className="w-full rounded-lg border border-gray-300 bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-amber-500 focus:ring-2 focus:ring-amber-100" />
            </label>
          </div>

          {loading && users.length === 0 ? <div className="flex items-center justify-center gap-2 px-5 py-14 text-sm text-gray-500"><LoaderCircle size={18} className="animate-spin" /> Loading CMS users…</div>
            : visibleUsers.length ? <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                <thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500">
                  <tr><th className="px-5 py-3 font-semibold">User</th><th className="px-5 py-3 font-semibold">Phone</th><th className="px-5 py-3 font-semibold">Role</th><th className="px-5 py-3 font-semibold">Registered</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {visibleUsers.map((user) => <tr key={user.id} className="hover:bg-gray-50/70">
                    <td className="px-5 py-4"><p className="font-semibold text-gray-900">{user.name || "Unnamed user"}</p><p className="mt-0.5 text-gray-500">{user.email || "No email"}</p></td>
                    <td className="px-5 py-4 text-gray-600">{user.phone || "—"}</td>
                    <td className="px-5 py-4"><div className="flex flex-wrap gap-1.5">{(user.roles || []).map((role) => <span key={role} className={`rounded-full px-2.5 py-1 text-xs font-semibold ${role === "superadmin" ? "bg-amber-100 text-amber-900" : "bg-green-50 text-green-800"}`}>{role}</span>)}</div></td>
                    <td className="px-5 py-4 whitespace-nowrap text-gray-500">{formatDate(user.createdAt)}</td>
                  </tr>)}
                </tbody>
              </table>
            </div> : <p className="px-5 py-12 text-center text-sm text-gray-500">{search ? "No CMS users match your search." : "No administrator accounts found."}</p>}
        </section>
      </div>
    </main>
  );
}
