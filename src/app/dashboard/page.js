"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ProtectedRoute from "@/components/ProtectedRoute";
import StateBox from "@/components/StateBox";
import { useAuth } from "@/context/AuthContext";
import UserAvatar from "@/components/UserAvatar";
import { apiRequest } from "@/lib/api";
import { formatPrice } from "@/components/ListingCard";

const formatMoney = (amount, currency = "bdt") => {
  const cur = String(currency || "bdt").toLowerCase();
  const n = Number(amount || 0);
  if (cur === "bdt") return `\u09F3${n.toLocaleString("en-BD")}`;
  return `${n.toFixed(2)} ${cur.toUpperCase()}`;
};

function StatCard({ label, value }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
      <p className="text-xs font-medium uppercase tracking-wide text-stone-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-stone-900">{value}</p>
    </div>
  );
}

function Bars({ data, valueKey = "revenue", labelKey = "month" }) {
  if (!data?.length) return <p className="text-sm text-stone-500">No chart data yet.</p>;
  const max = Math.max(...data.map((d) => Number(d[valueKey]) || 0), 1);
  return (
    <div className="space-y-3">
      {data.map((d) => (
        <div key={d[labelKey]}>
          <div className="mb-1 flex justify-between text-xs text-stone-600">
            <span>{d[labelKey]}</span>
            <span>{typeof d[valueKey] === "number" ? formatMoney(d[valueKey]) : d[valueKey]}</span>
          </div>
          <div className="h-2 rounded-full bg-stone-100">
            <div className="h-2 rounded-full bg-amber-500" style={{ width: `${Math.max(4, (Number(d[valueKey]) / max) * 100)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function MiniTable({ columns, rows, empty }) {
  if (!rows?.length) return <p className="text-sm text-stone-500">{empty}</p>;
  return (
    <div className="overflow-x-auto">
      <table className="min-w-full text-left text-sm">
        <thead><tr className="border-b border-stone-200 text-xs uppercase tracking-wide text-stone-500">{columns.map((c) => <th key={c.key} className="px-2 py-2">{c.label}</th>)}</tr></thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row._id || i} className="border-b border-stone-100 align-top">
              {columns.map((c) => <td key={c.key} className="px-2 py-2 text-stone-700">{c.render ? c.render(row) : String(row[c.key] ?? "-")}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function DashboardContent() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("overview");

  useEffect(() => {
    if (!user?.role) return;
    let cancelled = false;
    const load = async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/dashboard/${user.role}`);
        if (!cancelled) setData(res.data);
      } catch (err) {
        if (!cancelled) setError(err.message || "Could not load dashboard");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    load();
    return () => { cancelled = true; };
  }, [user?.role]);

  const tabsByRole = {
    admin: ["overview", "users", "sellers", "listings", "orders"],
    seller: ["overview", "listings", "orders"],
    buyer: ["overview", "orders", "reviews"],
  };
  const tabs = tabsByRole[user?.role] || ["overview"];

  const nav = (
    <nav className="flex gap-2 overflow-x-auto lg:flex-col">
      {tabs.map((t) => (
        <button key={t} type="button" onClick={() => setTab(t)} className={`rounded-md px-3 py-2 text-left text-sm font-medium capitalize ${tab === t ? "bg-amber-100 text-amber-900" : "text-stone-700 hover:bg-stone-100"}`}>
          {t}
        </button>
      ))}
      <div className="hidden border-t border-stone-200 pt-3 lg:block">
        <Link href="/" className="block rounded-md px-3 py-2 text-sm text-stone-700 hover:bg-stone-100">Marketplace</Link>
        <Link href="/assistant" className="block rounded-md px-3 py-2 text-sm text-stone-700 hover:bg-stone-100">AI Assistant</Link>
      </div>
    </nav>
  );

  if (loading) return <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6"><StateBox type="loading" title="Loading dashboard..." /></div>;
  if (error) {
    const isSellerProfileIssue = /seller profile|seller application/i.test(error);
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <StateBox
          type="error"
          title="Could not load dashboard"
          message={error}
          action={isSellerProfileIssue ? <Link href="/seller/apply" className="rounded-md bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700">Go to seller application</Link> : undefined}
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-start gap-4">
        <UserAvatar user={user} size={52} className="shrink-0 ring-2 ring-amber-100" />
        <div>
          <p className="text-sm font-medium text-amber-700 capitalize">{user?.role} dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-stone-900">Hello, {user?.name}</h1>
          <p className="mt-1 text-sm text-stone-600">Real-time data from your account and marketplace activity.</p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <aside className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm">{nav}</aside>

        <div className="space-y-6">
          {user?.role === "admin" && data && (
            <>
              {tab === "overview" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Users" value={data.summary.totalUsers} />
                    <StatCard label="Sellers" value={data.summary.totalSellers} />
                    <StatCard label="Listings" value={data.summary.totalListings} />
                    <StatCard label="Revenue" value={formatMoney(data.summary.totalRevenue)} />
                    <StatCard label="Pending sellers" value={data.summary.pendingSellerApplications} />
                    <StatCard label="Pending listings" value={data.summary.pendingListingApprovals} />
                    <StatCard label="Orders" value={data.summary.totalOrders} />
                    <StatCard label="Paid orders" value={data.summary.paidOrders} />
                  </div>
                  <div className="grid gap-6 xl:grid-cols-2">
                    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-medium text-stone-900">Revenue (paid orders)</h2><Bars data={data.revenueByMonth} /></div>
                    <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-medium text-stone-900">Order/payment status</h2>
                      <div className="space-y-2 text-sm text-stone-700">
                        {Object.entries(data.ordersByStatus || {}).map(([k,v]) => <div key={k} className="flex justify-between"><span className="capitalize">{k.replace("_"," ")}</span><span>{v}</span></div>)}
                        {Object.keys(data.ordersByStatus || {}).length === 0 && <p className="text-stone-500">No orders yet.</p>}
                      </div>
                    </div>
                  </div>

                  <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
                    <h2 className="mb-4 font-medium text-stone-900">Quick actions</h2>
                    <div className="flex flex-wrap gap-2">
                      <Link href="/admin/orders" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Manage Orders</Link>
                      <Link href="/admin/users" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Manage Users</Link>
                      <Link href="/admin/reviews" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">Manage Reviews</Link>
                      <Link href="/admin/moderation" className="rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">Open Moderation</Link>
                    </div>
                  </div>
                </>
              )}
              {tab === "users" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-medium text-stone-900">Recent users</h2><MiniTable empty="No users." columns={[{key:"name",label:"Name"},{key:"email",label:"Email"},{key:"role",label:"Role",render:(r)=><span className="capitalize">{r.role}</span>},{key:"createdAt",label:"Joined",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentUsers} /></div>}
              {tab === "sellers" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-stone-900">Seller applications</h2><Link href="/admin/moderation" className="text-sm font-medium text-amber-700">Open moderation</Link></div><MiniTable empty="No seller applications." columns={[{key:"shopName",label:"Shop"},{key:"status",label:"Status",render:(r)=><span className="capitalize">{r.status}</span>},{key:"createdAt",label:"Applied",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentSellerApplications} /></div>}
              {tab === "listings" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-stone-900">Recent listings</h2><Link href="/admin/moderation" className="text-sm font-medium text-amber-700">Open moderation</Link></div><MiniTable empty="No listings." columns={[{key:"title",label:"Title"},{key:"price",label:"Price",render:(r)=>formatPrice(r.price)},{key:"status",label:"Status",render:(r)=><span className="capitalize">{r.status}</span>},{key:"createdAt",label:"Created",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentListings} /></div>}
              {tab === "orders" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-medium text-stone-900">Recent orders</h2><Link href="/admin/orders" className="text-sm font-medium text-amber-700">Manage all orders</Link></div><MiniTable empty="No orders." columns={[{key:"title",label:"Item",render:(r)=>r.listingSnapshot?.title||"-"},{key:"buyerName",label:"Buyer",render:(r)=>r.buyerName||r.buyerEmail||"-"},{key:"sellerName",label:"Seller",render:(r)=>r.sellerName||"-"},{key:"amount",label:"Amount",render:(r)=>formatMoney(r.amount, r.currency)},{key:"status",label:"Status",render:(r)=>r.status.replace("_"," ")},{key:"paymentStatus",label:"Payment",render:(r)=>r.paymentStatus},{key:"ref",label:"Txn ref",render:(r)=>{const ref=r.stripePaymentIntentId||r.stripeSessionId; return ref ? <span className="block max-w-[140px] truncate" title={ref}>{ref}</span> : "-";}},{key:"createdAt",label:"Date",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentOrders} /></div>}
            </>
          )}

          {user?.role === "seller" && data && (
            <>
              {tab === "overview" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Listings" value={data.summary.totalListings} />
                    <StatCard label="Approved" value={data.summary.approvedListings} />
                    <StatCard label="Pending" value={data.summary.pendingListings} />
                    <StatCard label="Revenue" value={formatMoney(data.summary.totalRevenue)} />
                    <StatCard label="Orders" value={data.summary.totalOrders} />
                    <StatCard label="Paid orders" value={data.summary.paidOrders} />
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-medium text-stone-900">Revenue (paid orders)</h2><Bars data={data.revenueByMonth} /></div>
                  <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-2 font-medium text-stone-900">Seller profile</h2><p className="text-sm text-stone-700"><span className="font-medium">{data.seller?.shopName}</span> · <span className="capitalize">{data.seller?.status}</span></p><p className="mt-1 text-sm text-stone-600">{data.seller?.description}</p><Link href="/seller/apply" className="mt-3 inline-block text-sm font-medium text-amber-700">Manage profile</Link></div>
                </>
              )}
              {tab === "listings" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-stone-900">Your listings</h2><Link href="/seller/listings" className="text-sm font-medium text-amber-700">Manage listings</Link></div><MiniTable empty="No listings yet." columns={[{key:"title",label:"Title"},{key:"price",label:"Price",render:(r)=>formatPrice(r.price)},{key:"status",label:"Status",render:(r)=><span className="capitalize">{r.status}</span>},{key:"availability",label:"Available",render:(r)=>r.availability?"Yes":"No"}]} rows={data.recentListings} /></div>}
              {tab === "orders" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-stone-900">Related orders</h2><Link href="/seller/orders" className="text-sm font-medium text-amber-700">View all</Link></div><MiniTable empty="No orders yet." columns={[{key:"title",label:"Item",render:(r)=>r.listingSnapshot?.title||"-"},{key:"amount",label:"Amount",render:(r)=>formatMoney(r.amount, r.currency)},{key:"status",label:"Status",render:(r)=>r.status.replace("_"," ")},{key:"paymentStatus",label:"Payment",render:(r)=>r.paymentStatus}]} rows={data.recentOrders} /></div>}
            </>
          )}

          {user?.role === "buyer" && data && (
            <>
              {tab === "overview" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard label="Orders" value={data.summary.totalOrders} />
                    <StatCard label="Paid orders" value={data.summary.paidOrders} />
                    <StatCard label="Pending" value={data.summary.pendingOrders} />
                    <StatCard label="Total spent" value={formatMoney(data.summary.totalSpent)} />
                  </div>
                  <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-2 font-medium text-stone-900">Profile</h2><p className="text-sm text-stone-700">{data.profile?.name} · {data.profile?.email}</p><p className="mt-1 text-sm text-stone-600 capitalize">Role: {data.profile?.role}</p><div className="mt-4 flex flex-wrap gap-2"><Link href="/orders" className="rounded-md border border-stone-300 px-3 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50">View order history</Link><Link href="/wishlist" className="rounded-md bg-amber-600 px-3 py-2 text-sm font-medium text-white hover:bg-amber-700">My Wishlist</Link></div></div>
                </>
              )}
              {tab === "orders" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><div className="mb-4 flex items-center justify-between"><h2 className="font-medium text-stone-900">Order history</h2><Link href="/orders" className="text-sm font-medium text-amber-700">Open orders</Link></div><MiniTable empty="No orders yet." columns={[{key:"title",label:"Item",render:(r)=>r.listingSnapshot?.title||"-"},{key:"amount",label:"Amount",render:(r)=>formatMoney(r.amount, r.currency)},{key:"status",label:"Status",render:(r)=>r.status.replace("_"," ")},{key:"paymentStatus",label:"Payment",render:(r)=>r.paymentStatus},{key:"createdAt",label:"Date",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentOrders} /></div>}
              {tab === "reviews" && <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-medium text-stone-900">Your reviews</h2><MiniTable empty="No reviews yet." columns={[{key:"rating",label:"Rating",render:(r)=>`${r.rating}/5`},{key:"comment",label:"Comment"},{key:"createdAt",label:"Date",render:(r)=>new Date(r.createdAt).toLocaleDateString()}]} rows={data.recentReviews} /></div>}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <DashboardContent />
    </ProtectedRoute>
  );
}
