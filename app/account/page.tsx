"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { useWishlist } from "@/context/WishlistContext";

type OrderSummary = {
  _id: string;
  status: string;
  totalItems: number;
  totalPrice: number;
  createdAt: string;
};

type OrdersResponse = {
  success: boolean;
  orders?: OrderSummary[];
  message?: string;
};

const statusBadgeClasses: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  processing: "bg-sky-50 text-sky-700 border-sky-200",
  shipped: "bg-violet-50 text-violet-700 border-violet-200",
  delivered: "bg-emerald-50 text-emerald-700 border-emerald-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

export default function AccountPage() {
  const router = useRouter();
  const { user, loading: authLoading, logout } = useAuth();
  const { totalItems, totalPrice } = useCart();
  const { wishlistCount } = useWishlist();

  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (!user) return;

    async function loadOrders() {
      try {
        const response = await fetch("/api/orders", { cache: "no-store" });
        const data: OrdersResponse = await response.json();
        if (!response.ok || !data.success) {
          throw new Error(data.message || "Unable to load orders.");
        }
        setOrders(data.orders || []);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load orders.");
      } finally {
        setLoading(false);
      }
    }

    loadOrders();
  }, [user]);

  if (authLoading || !user) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
        <p className="relative text-sm text-slate-500">Loading account...</p>
      </main>
    );
  }

  const recentOrders = orders.slice(0, 3);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="mx-auto w-full max-w-5xl">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
              <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">Welcome back, {user.name}</h1>
              <p className="mt-1 text-sm text-slate-500">{user.email}</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link href="/orders" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">
                My Orders
              </Link>
              <Link href="/profile" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">
                Edit Profile
              </Link>
              <button
                type="button"
                onClick={async () => {
                  await logout();
                  router.push("/");
                }}
                className="inline-flex items-center justify-center rounded-full border border-red-200 bg-white px-5 py-2.5 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:text-red-700"
              >
                Logout
              </button>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-3">
            <Link href="/cart" className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Cart</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{totalItems} {totalItems === 1 ? "item" : "items"}</p>
              <p className="mt-1 text-sm text-slate-500">Total: ₹{totalPrice.toLocaleString("en-IN")}</p>
            </Link>
            <Link href="/wishlist" className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Wishlist</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">{wishlistCount} {wishlistCount === 1 ? "item" : "items"}</p>
              <p className="mt-1 text-sm text-slate-500">Saved for later</p>
            </Link>
            <Link href="/" className="rounded-2xl border border-slate-200 p-5 transition hover:border-slate-300">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Shop</p>
              <p className="mt-2 text-2xl font-semibold text-slate-950">Continue Shopping</p>
              <p className="mt-1 text-sm text-slate-500">Browse new arrivals</p>
            </Link>
          </div>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Orders</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">My Orders</h2>
              <p className="mt-1 text-sm text-slate-500">Total Orders: {orders.length}</p>
            </div>
            <Link href="/orders" className="text-sm font-semibold text-slate-600 transition hover:text-slate-950">View all orders</Link>
          </div>

          {loading && (
            <p className="mt-8 text-sm text-slate-500">Loading orders...</p>
          )}

          {error && (
            <div className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {!loading && !error && orders.length === 0 && (
            <div className="mt-8 rounded-2xl border border-dashed border-slate-200 p-10 text-center">
              <p className="text-sm text-slate-500">No orders yet.</p>
              <Link href="/" className="mt-4 inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800">
                View Products
              </Link>
            </div>
          )}

          {!loading && !error && recentOrders.length > 0 && (
            <div className="mt-8 divide-y divide-slate-200">
              {recentOrders.map((order) => (
                <Link
                  key={order._id}
                  href={`/orders/${order._id}`}
                  className="flex flex-col gap-2 py-6 transition hover:text-slate-950 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-950">Order #{order._id}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </p>
                  </div>
                  <span className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold ${statusBadgeClasses[order.status] || "bg-slate-100 text-slate-700 border-slate-200"}`}>
                    {order.status}
                  </span>
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-950">₹{order.totalPrice.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-slate-500">{order.totalItems} {order.totalItems === 1 ? "item" : "items"}</p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
