"use client";

import Link from "next/link";
import { useWishlist } from "@/context/WishlistContext";
import { useCart } from "@/context/CartContext";

export default function WishlistPage() {
  const { items, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  if (items.length === 0) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
        <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
          <p className="text-lg font-semibold tracking-tight text-slate-950">
            ShopEase
          </p>

          <h1 className="mt-8 text-4xl font-semibold tracking-tight text-slate-950">
            Your Wishlist is Empty
          </h1>

          <p className="mt-4 text-base leading-7 text-slate-600">
            Save products you love and find them here later.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:-translate-y-0.5 hover:bg-slate-800"
          >
            Continue Shopping
          </Link>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
      <section className="mx-auto w-full max-w-5xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
            <h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Your Wishlist</h1>
          </div>
          <p className="text-sm text-slate-500">
            {items.length} {items.length === 1 ? "item" : "items"}
          </p>
        </div>

        <div className="mt-8 divide-y divide-slate-200">
          {items.map((item) => (
            <article key={item._id} className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex min-w-0 items-center gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" />
                  ) : null}
                </div>
                <div className="min-w-0">
                  <Link href={`/products/${item._id}`} className="truncate text-lg font-semibold text-slate-950 transition hover:text-slate-700">
                    {item.name}
                  </Link>
                  <p className="mt-1 text-sm text-slate-500">{item.category}</p>
                  <p className="mt-1 text-sm font-semibold text-slate-950">
                    ₹{item.price.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 sm:justify-end">
                <button
                  type="button"
                  onClick={() => addToCart(item)}
                  className="inline-flex items-center justify-center rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  onClick={() => removeFromWishlist(item._id)}
                  className="text-sm font-medium text-red-600 transition hover:text-red-800"
                >
                  Remove
                </button>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-8">
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
          >
            Continue Shopping
          </Link>
        </div>
      </section>
    </main>
  );
}
