"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { apiRequest } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

function AdminUsersContent() {
  const { user: me } = useAuth();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState("");

  const load = async (q = "") => {
    setLoading(true);
    setError("");
    try {
      const res = await apiRequest(`/users/admin${q ? `?search=${encodeURIComponent(q)}` : ""}`);
      setUsers(res.data || []);
    } catch (err) {
      setError(err.message || "Could not load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await apiRequest("/users/admin");
        if (!cancelled) setUsers(res.data || []);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load users");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const toggleBlock = async (target) => {
    const nextBlocked = !target.isBlocked;
    const label = nextBlocked ? "block" : "unblock";
    if (!window.confirm(`Are you sure you want to ${label} ${target.name || target.email}?`)) return;
    setBusyId(target._id);
    try {
      const res = await apiRequest(`/users/admin/${target._id}/block`, {
        method: "PATCH",
        body: JSON.stringify({ blocked: nextBlocked }),
      });
      setUsers((prev) => prev.map((u) => (u._id === target._id ? { ...u, ...res.data } : u)));
      toast.success(nextBlocked ? "User blocked." : "User unblocked.");
    } catch (err) {
      toast.error(err.message || "Could not update user");
    } finally {
      setBusyId("");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-stone-900">User management</h1>
          <p className="mt-1 text-sm text-stone-600">View users and block or unblock accounts when needed.</p>
        </div>
        <form onSubmit={(e) => { e.preventDefault(); load(search.trim()); }} className="flex gap-2">
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or email" className="w-full rounded-md border border-stone-300 px-3 py-2 text-sm sm:w-64" />
          <button type="submit" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Search</button>
        </form>
      </div>

      <div className="mt-8">
        {loading ? <StateBox type="loading" title="Loading users..." /> : error ? <StateBox type="error" title="Could not load users" message={error} /> : users.length === 0 ? <StateBox type="empty" title="No users found" /> : (
          <div className="overflow-x-auto rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-3 py-3">Name</th>
                  <th className="px-3 py-3">Email</th>
                  <th className="px-3 py-3">Role</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3">Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => {
                  const isSelf = String(u._id) === String(me?.id);
                  return (
                    <tr key={u._id} className="border-t border-stone-100">
                      <td className="px-3 py-3 text-stone-900">{u.name || "-"}</td>
                      <td className="px-3 py-3 text-stone-700">{u.email || "-"}</td>
                      <td className="px-3 py-3 capitalize text-stone-700">{u.role}</td>
                      <td className="px-3 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${u.isBlocked ? "bg-red-100 text-red-800" : "bg-emerald-100 text-emerald-800"}`}>
                          {u.isBlocked ? "Blocked" : "Active"}
                        </span>
                      </td>
                      <td className="px-3 py-3">
                        <button
                          type="button"
                          disabled={busyId === u._id || isSelf || u.role === "admin"}
                          onClick={() => toggleBlock(u)}
                          className="rounded-md border border-stone-300 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {busyId === u._id ? "Saving..." : u.isBlocked ? "Unblock" : "Block"}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["admin"]}>
      <AdminUsersContent />
    </ProtectedRoute>
  );
}
