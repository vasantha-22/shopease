"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type AdminOrder = { _id: string; customerName: string; customerEmail: string; totalItems: number; totalPrice: number; status: string; paymentMethod?: string; paymentStatus?: string; createdAt: string };
const statuses = ["pending", "processing", "shipped", "delivered", "cancelled"];
const labels: Record<string, string> = { pending: "Pending", processing: "Processing", shipped: "Shipped", delivered: "Delivered", cancelled: "Cancelled" };

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const data: { success: boolean; orders?: AdminOrder[]; message?: string } = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Unable to load orders");
        setOrders(data.orders || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load orders"))
      .finally(() => setLoading(false));
  }, []);

  async function updateStatus(id: string, status: string) {
    const response = await fetch(`/api/orders/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ status }) });
    const data: { success: boolean; message?: string } = await response.json();
    if (!response.ok || !data.success) {
      setError(data.message || "Unable to update order");
      return;
    }
    setOrders((current) => current.map((order) => order._id === id ? { ...order, status } : order));
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <section className="mx-auto w-full max-w-6xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg font-semibold text-slate-950">ShopEase Admin</p>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Operations</p>
              <h1 className="mt-2 text-4xl font-semibold text-slate-950">Orders</h1>
            </div>
          </div>
          <Link href="/admin" className="text-sm font-semibold text-slate-600 transition hover:text-slate-950">
            Dashboard
          </Link>
        </div>

        {error && <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading ? (
          <p className="mt-8 text-sm text-slate-500">Loading orders...</p>
        ) : (
          <div className="mt-8 divide-y divide-slate-200">
            {orders.length === 0 && <p className="py-8 text-sm text-slate-500">No orders found.</p>}
            {orders.map((order) => (
              <article key={order._id} className="flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-950">Order #{order._id}</p>
                  <p className="mt-1 text-sm text-slate-600">{order.customerName} · {order.customerEmail}</p>
                  <p className="mt-1 text-sm text-slate-600">
                    {order.totalItems} items · ₹{order.totalPrice.toLocaleString("en-IN")} · {new Date(order.createdAt).toLocaleDateString("en-US")}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    Payment: {order.paymentMethod || "Not recorded"} - {order.paymentStatus || "Not recorded"}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <select
                    value={order.status}
                    onChange={(event) => updateStatus(order._id, event.target.value)}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 outline-none transition focus:border-slate-400"
                  >
                    {statuses.map((status) => (
                      <option key={status} value={status}>{labels[status]}</option>
                    ))}
                  </select>
                  <Link
                    href={`/orders/${order._id}`}
                    className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
                  >
                    View
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
