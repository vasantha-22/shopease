"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type OrderSummary = {
  totalItems: number;
  totalPrice: number;
  status: string;
  createdAt: string;
  customer: { name: string };
  shippingAddress?: { city: string; state: string };
  paymentMethod?: string;
  paymentStatus?: string;
};

export default function OrderSuccessPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [order, setOrder] = useState<OrderSummary | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOrderTotal() {
      try {
        const response = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });
        if (response.ok) {
          const data: { order?: OrderSummary } = await response.json();
          setOrder(data.order ?? null);
        } else {
          setError("Unable to load order details.");
        }
      } catch {
        setError("Unable to load order details.");
      }
    }

    loadOrderTotal();
  }, [orderId]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
      <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
        <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
        <h1 className="mt-8 text-4xl font-semibold tracking-tight text-slate-950">Order Placed Successfully</h1>
        <p className="mt-4 text-base leading-7 text-slate-600">Thank you for your order. We have received your request.</p>
        {error && <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        <div className="mt-8 space-y-3 text-sm text-slate-600">
          <p>Order ID: <span className="font-semibold text-slate-950">{orderId}</span></p>
          {order && <>
            <p>Customer: <span className="font-semibold text-slate-950">{order.customer.name}</span></p>
            <p>Total items: <span className="font-semibold text-slate-950">{order.totalItems}</span></p>
            <p>Total order amount: <span className="font-semibold text-slate-950">₹{order.totalPrice.toLocaleString("en-IN")}</span></p>
            <p>Order date: <span className="font-semibold text-slate-950">{new Date(order.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span></p>
            <p>Status: <span className="font-semibold text-amber-700">{order.status}</span></p>
            <p>Payment Method: <span className="font-semibold text-slate-950">{order.paymentMethod || "Not recorded"}</span></p>
            <p>Payment Status: <span className="font-semibold text-slate-950">{order.paymentStatus || "Not recorded"}</span></p>
            {order.shippingAddress && <p>Shipping to: <span className="font-semibold text-slate-950">{order.shippingAddress.city}, {order.shippingAddress.state}</span></p>}
          </>}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <Link href="/" className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800">Continue Shopping</Link>
          <Link href="/orders" className="inline-flex items-center justify-center rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950">View Orders</Link>
        </div>
      </section>
    </main>
  );
}
