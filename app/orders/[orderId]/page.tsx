"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type OrderItem = {
  productId: string;
  name: string;
  price: number;
  image: string;
  quantity: number;
};

type Order = {
  _id: string;
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  shippingAddress: {
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  items: OrderItem[];
  totalItems: number;
  totalPrice: number;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  createdAt: string;
};

type OrdersResponse = {
  success: boolean;
  order?: Order;
  message?: string;
};

const orderStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;
const statusLabels: Record<string, string> = {
  pending: "Pending",
  processing: "Processing",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function OrderDetailsPage() {
  const params = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrder() {
      try {
        const response = await fetch(`/api/orders/${params.orderId}`, { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to fetch order");
        }

        const data: OrdersResponse = await response.json();

        if (!data.success || !data.order) {
          throw new Error(data.message || "Order not found");
        }

        setOrder(data.order);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Unable to load order.");
      } finally {
        setLoading(false);
      }
    }

    loadOrder();
  }, [params.orderId]);

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900">
        <p className="text-sm text-slate-500">Loading order...</p>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
          <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
          <h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-950">Order Not Found</h1>
          <p className="mt-4 text-base leading-7 text-slate-600">{error || "This order could not be found."}</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/orders" className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800">Back to Orders</Link>
            <Link href="/" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">Continue Shopping</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <section className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Order #{order._id}</h1>
          </div>
          <Link href="/orders" className="text-sm font-semibold text-slate-600 transition hover:text-slate-950">Back to Orders</Link>
        </div>

        {order.status === "cancelled" ? (
          <div className="mt-8 rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-700">Order Status</p>
            <p className="mt-2 text-2xl font-semibold text-red-900">Order Cancelled</p>
            <p className="mt-2 text-sm text-red-700">This order has been cancelled and is no longer being processed.</p>
          </div>
        ) : (
          <div className="mt-8">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Order Tracking</p>
            <div className="mt-4">
              <div className="flex items-center justify-between">
                {orderStatuses.filter((status) => status !== "cancelled").map((status, index) => {
                  const currentIndex = orderStatuses.indexOf(order.status as typeof orderStatuses[number]);
                  const isActive = currentIndex >= index;
                  const isCurrent = currentIndex === index;
                  return (
                    <div key={status} className="flex flex-1 flex-col items-center">
                      <div className={`flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-semibold ${isActive ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 bg-white text-slate-400"}`}>
                        {isCurrent ? <span className="h-2 w-2 rounded-full bg-white" aria-hidden="true" /> : <span aria-hidden="true">✓</span>}
                      </div>
                      <p className={`mt-2 text-xs font-semibold sm:text-sm ${isActive ? "text-slate-950" : "text-slate-400"}`}>{statusLabels[status]}</p>
                      {index < orderStatuses.filter((s) => s !== "cancelled").length - 1 && (
                        <div className={`hidden h-0.5 flex-1 sm:block ${isActive ? "bg-slate-950" : "bg-slate-200"}`} aria-hidden="true" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Customer Information</p>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p><span className="font-medium text-slate-700">Name:</span> {order.customer.name}</p>
                <p><span className="font-medium text-slate-700">Email:</span> {order.customer.email}</p>
                <p><span className="font-medium text-slate-700">Phone:</span> {order.customer.phone}</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Shipping Address</p>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p>{order.shippingAddress.address}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.postalCode}</p>
                <p>{order.shippingAddress.country}</p>
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Order Details</p>
              <div className="mt-4 space-y-2 text-sm text-slate-600">
                <p><span className="font-medium text-slate-700">Order Date:</span> {new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                <p><span className="font-medium text-slate-700">Status:</span> <span className="font-semibold text-amber-700">{order.status}</span></p>
                <p><span className="font-medium text-slate-700">Payment Method:</span> {order.paymentMethod}</p>
                <p><span className="font-medium text-slate-700">Payment Status:</span> {order.paymentStatus}</p>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Products</p>
              <div className="mt-4 divide-y divide-slate-200">
                {order.items.map((item) => (
                  <div key={item.productId} className="flex gap-4 py-4">
                    <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                      {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" /> : null}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-slate-950">{item.name}</p>
                      <p className="mt-1 text-sm text-slate-500">₹{item.price.toLocaleString("en-IN")} x {item.quantity}</p>
                    </div>
                    <p className="text-sm font-semibold text-slate-950">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-3 border-t border-slate-200 pt-6 text-sm">
              <div className="flex justify-between text-slate-600"><span>Total Items</span><span>{order.totalItems}</span></div>
              <div className="flex justify-between text-lg font-semibold text-slate-950"><span>Total Price</span><span>₹{order.totalPrice.toLocaleString("en-IN")}</span></div>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <Link href="/" className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">Continue Shopping</Link>
        </div>
      </section>
    </main>
  );
}
