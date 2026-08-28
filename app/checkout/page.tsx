"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { isValidEmail } from "@/lib/validation";

type Customer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

const initialCustomer: Customer = {
  name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  postalCode: "",
  country: "",
};

const fields: Array<{ key: keyof Customer; label: string; type?: string }> = [
  { key: "name", label: "Full Name" },
  { key: "email", label: "Email", type: "email" },
  { key: "phone", label: "Phone", type: "tel" },
  { key: "address", label: "Address" },
  { key: "city", label: "City" },
  { key: "state", label: "State" },
  { key: "postalCode", label: "Postal Code" },
  { key: "country", label: "Country" },
];

export default function CheckoutPage() {
  const { items, totalPrice, clearCart } = useCart();
  const [customer, setCustomer] = useState(initialCustomer);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [orderId, setOrderId] = useState("");

  const shipping = totalPrice >= 1000 ? 0 : 50;
  const finalTotal = totalPrice + shipping;

  function updateCustomer(field: keyof Customer, value: string) {
    setCustomer((currentCustomer) => ({
      ...currentCustomer,
      [field]: value,
    }));
  }

  async function placeOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (Object.values(customer).some((value) => !value.trim())) {
      setError("Please complete all customer information.");
      return;
    }

    if (!isValidEmail(customer.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer,
          items,
          totalItems: items.reduce((total, item) => total + item.quantity, 0),
          totalPrice,
          paymentMethod: "COD",
        }),
      });

      const data: { success: boolean; orderId?: string; message?: string } =
        await response.json();

      if (!response.ok || !data.success || !data.orderId) {
        throw new Error(data.message || "Unable to place order.");
      }

      clearCart();
      setOrderId(data.orderId);
      setOrderPlaced(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to place order.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (items.length === 0 && !orderPlaced) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.08),_transparent_35%)]" />
        <section className="relative w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-800 text-2xl font-bold text-white">
            S
          </div>
          <h1 className="mt-8 text-4xl font-semibold tracking-tight text-white">Checkout</h1>
          <p className="mt-4 text-base leading-7 text-slate-400">Your cart is empty</p>
          <Link href="/" className="mt-8 inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400">Continue Shopping</Link>
        </section>
      </main>
    );
  }

  if (orderPlaced) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.08),_transparent_35%)]" />
        <section className="relative w-full max-w-xl rounded-3xl border border-slate-800 bg-slate-900 p-8 text-center shadow-2xl sm:p-12">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-500 text-2xl font-bold text-white">✓</div>
          <h1 className="mt-8 text-4xl font-semibold tracking-tight text-white">Order placed successfully!</h1>
          <p className="mt-4 text-base leading-7 text-slate-400">Order #{orderId}</p>
          <p className="mt-2 text-base leading-7 text-slate-400">Total: ₹{finalTotal.toLocaleString("en-IN")}</p>
          <p className="mt-2 text-base leading-7 text-slate-400">Status: Pending</p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href="/" className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400">Continue Shopping</Link>
            <Link href={`/orders/${orderId}`} className="inline-flex items-center justify-center rounded-full border border-slate-700 bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-slate-600">View Order</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-950 px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.06),_transparent_35%)]" />
      <div className="relative mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[1fr_0.8fr]">
        <form onSubmit={placeOrder} className="rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-lg font-semibold tracking-tight text-white">ShopEase</p>
              <h1 className="mt-2 text-4xl font-semibold tracking-tight text-white">Checkout</h1>
            </div>
            <Link href="/cart" className="text-sm font-semibold text-amber-400 transition hover:text-amber-300">Back to Cart</Link>
          </div>
          <p className="mt-3 text-sm font-semibold uppercase tracking-[0.2em] text-amber-400">Customer Information</p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            {fields.map((field) => (
              <label key={field.key} className={field.key === "address" ? "sm:col-span-2" : ""}>
                <span className="text-sm font-medium text-slate-300">{field.label}</span>
                <input
                  required
                  type={field.type || "text"}
                  value={customer[field.key]}
                  onChange={(event) => updateCustomer(field.key, event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-800 bg-slate-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
                />
              </label>
            ))}
          </div>

          {error && <p className="mt-6 rounded-2xl bg-red-500/10 px-4 py-3 text-sm font-medium text-red-400">{error}</p>}

          <button type="submit" disabled={isSubmitting} className="mt-8 w-full rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:bg-slate-700 disabled:text-slate-400">
            {isSubmitting ? "Placing Order..." : "Place Order"}
          </button>
        </form>

        <aside className="h-fit rounded-3xl border border-slate-800 bg-slate-900 p-6 shadow-2xl sm:p-8">
          <h2 className="text-2xl font-semibold tracking-tight text-white">Order Summary</h2>
          <div className="mt-6 divide-y divide-slate-800">
            {items.map((item) => (
              <div key={item._id} className="flex gap-4 py-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-950">
                  {item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-white">{item.name}</p>
                  <p className="mt-1 text-sm text-slate-400">₹{item.price.toLocaleString("en-IN")} x {item.quantity}</p>
                </div>
                <p className="text-sm font-semibold text-white">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 space-y-3 border-t border-slate-800 pt-6 text-sm">
            <div className="flex justify-between text-slate-400"><span>Total items</span><span>{items.reduce((total, item) => total + item.quantity, 0)}</span></div>
            <div className="flex justify-between text-slate-400"><span>Subtotal</span><span>₹{totalPrice.toLocaleString("en-IN")}</span></div>
            <div className="flex justify-between text-slate-400"><span>Shipping</span><span>{shipping === 0 ? "Free" : `₹${shipping.toLocaleString("en-IN")}`}</span></div>
            <div className="flex justify-between text-lg font-semibold text-white"><span>Total</span><span>₹{finalTotal.toLocaleString("en-IN")}</span></div>
          </div>
        </aside>
      </div>
    </main>
  );
}
