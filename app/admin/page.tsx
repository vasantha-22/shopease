"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AdminStats = {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  orderStatusCounts: Record<string, number>;
  recentOrders: Array<{
    _id: string;
    customerName: string;
    customerEmail: string;
    totalItems: number;
    totalPrice: number;
    status: string;
    paymentMethod?: string;
    paymentStatus?: string;
    createdAt: string;
  }>;
  topProducts: Array<{
    productId: string;
    name: string;
    totalSold: number;
    totalRevenue: number;
  }>;
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusBadgeClasses: Record<string, string> = {
  pending: "bg-amber-500/10 text-amber-300 border-amber-500/20",
  processing: "bg-sky-500/10 text-sky-300 border-sky-500/20",
  shipped: "bg-violet-500/10 text-violet-300 border-violet-500/20",
  delivered: "bg-emerald-500/10 text-emerald-300 border-emerald-500/20",
  cancelled: "bg-red-500/10 text-red-300 border-red-500/20",
};

export default function AdminPage() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/stats", { cache: "no-store" })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok || !data.success || !data.stats) throw new Error(data.message || "Unable to load statistics");
        setStats(data.stats);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load statistics"));
  }, []);

  const statCards = stats
    ? [
        { label: "Total Products", value: stats.totalProducts.toString() },
        { label: "Total Orders", value: stats.totalOrders.toString() },
        { label: "Total Users", value: stats.totalUsers.toString() },
        { label: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString("en-IN")}` },
      ]
    : [];

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
      <section className="relative mx-auto w-full max-w-7xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg font-semibold text-white">ShopEase</p>
            <div className="mt-2">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Admin</p>
              <h1 className="text-4xl font-semibold tracking-tight text-white">Dashboard</h1>
            </div>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/products" className="rounded-full bg-amber-500 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400">Products</Link>
            <Link href="/admin/orders" className="rounded-full border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-500 hover:text-amber-400">Orders</Link>
            <Link href="/admin/customers" className="rounded-full border border-slate-700 bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:border-amber-500 hover:text-amber-400">Customers</Link>
          </div>
        </div>

        {error && <p className="mt-8 rounded-2xl bg-red-500/10 px-4 py-3 text-sm text-red-400">{error}</p>}

        {!stats && !error && (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[1, 2, 3, 4].map((item) => (
              <div key={item} className="h-32 animate-pulse rounded-3xl border border-slate-800 bg-slate-950" />
            ))}
          </div>
        )}

        {stats && (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {statCards.map((card) => (
                <div key={card.label} className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
                  <p className="text-sm text-slate-400">{card.label}</p>
                  <p className="mt-3 text-3xl font-semibold text-white">{card.value}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Order Status</p>
                <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {Object.entries(statusLabels).map(([key, label]) => {
                    const count = stats.orderStatusCounts[key] || 0;
                    return (
                      <div key={key} className="rounded-2xl border border-slate-800 bg-slate-950 p-4">
                        <p className="text-sm text-slate-400">{label}</p>
                        <p className="mt-2 text-2xl font-semibold text-white">{count}</p>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
                <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Top Products</p>
                {stats.topProducts.length === 0 ? (
                  <p className="mt-6 text-sm text-slate-500">No sales data yet.</p>
                ) : (
                  <div className="mt-6 divide-y divide-slate-800">
                    {stats.topProducts.map((product) => (
                      <div key={product.productId} className="flex items-center justify-between py-3">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-white">{product.name}</p>
                          <p className="mt-1 text-xs text-slate-400">{product.totalSold} sold</p>
                        </div>
                        <p className="text-sm font-semibold text-white">₹{product.totalRevenue.toLocaleString("en-IN")}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Recent Orders</p>
              {stats.recentOrders.length === 0 ? (
                <p className="mt-6 text-sm text-slate-500">No orders yet.</p>
              ) : (
                <div className="mt-6 divide-y divide-slate-800">
                  {stats.recentOrders.map((order) => (
                    <div key={order._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-white">Order #{order._id}</p>
                        <p className="mt-1 text-xs text-slate-400">
                          {order.customerName} · {order.customerEmail}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                        </p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="text-right">
                          <p className="text-sm font-semibold text-white">₹{order.totalPrice.toLocaleString("en-IN")}</p>
                          <p className="text-xs text-slate-400">{order.totalItems} items</p>
                        </div>
                        <span className={`rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClasses[order.status] || "bg-slate-800 text-slate-300 border-slate-700"}`}>
                          {statusLabels[order.status] || order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        <Link href="/" className="inline-flex text-sm font-semibold text-amber-400 transition hover:text-amber-300">
          Back to Store
        </Link>
      </section>
    </main>
  );
}
