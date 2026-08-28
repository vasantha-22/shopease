"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";

type OrderSummary = {
  _id: string;
  customerName: string;
  status: string;
  paymentMethod?: string;
  paymentStatus?: string;
  totalItems: number;
  totalPrice: number;
  createdAt: string;
};

type OrdersResponse = {
  success: boolean;
  orders?: OrderSummary[];
  message?: string;
};

const statusLabels: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const statusBadgeClasses: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-sky-50 text-sky-700 border-sky-200",
  shipped: "bg-violet-50 text-violet-700 border-violet-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [orders, setOrders] = useState<OrderSummary[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    fetch("/api/orders", { cache: "no-store" })
      .then(async (response) => {
        const data: OrdersResponse = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Unable to load orders.");
        setOrders(data.orders || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load orders."))
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
        <p className="relative text-sm text-slate-500">Loading orders...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
      <section className="relative mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">My Orders</h1>
          </div>
          <p className="text-sm text-slate-500">Orders</p>
        </div>

        {loading && <p className="mt-8 text-sm text-slate-500">Loading orders...</p>}

        {error && <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}

        {orders !== null && orders.length === 0 && (
          <div className="mt-10 rounded-3xl border border-slate-200 bg-slate-50 p-8 text-center">
            <h2 className="text-xl font-semibold text-slate-950">No orders yet</h2>
            <p className="mt-2 text-sm text-slate-600">Start shopping and your orders will appear here.</p>
            <Link href="/" className="mt-6 inline-flex rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800">Start Shopping</Link>
          </div>
        )}

        {orders && orders.length > 0 && (
          <div className="mt-8 divide-y divide-slate-200">
            {orders.map((order) => (
              <article key={order._id} className="flex flex-col gap-4 py-6 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-slate-950">Order #{order._id}</p>
                  <p className="mt-1 text-sm text-slate-600">Customer: {order.customerName}</p>
                  <p className="mt-1 text-sm text-slate-500">Placed on {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  <div className="mt-2">
                    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClasses[order.status] || "bg-slate-50 text-slate-700 border-slate-200"}`}>
                      {statusLabels[order.status] || order.status}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">Payment: {order.paymentMethod || "Not recorded"} - {order.paymentStatus || "Not recorded"}</p>
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <div className="text-right">
                    <p className="text-sm text-slate-600">{order.totalItems} items</p>
                    <p className="mt-1 font-semibold text-slate-950">₹{order.totalPrice.toLocaleString("en-IN")}</p>
                  </div>
                  <Link href={`/orders/${order._id}`} className="rounded-full border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">View Order</Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <Link href="/" className="mt-8 inline-flex text-sm font-semibold text-amber-700 transition hover:text-amber-800">Continue Shopping</Link>
      </section>
    </main>
  );
}
