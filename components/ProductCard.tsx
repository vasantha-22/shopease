"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useWishlist } from "@/context/WishlistContext";

type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image: string;
  stock: number;
};

const accents = [
  "from-amber-200 via-orange-200 to-rose-200",
  "from-sky-200 via-cyan-200 to-teal-200",
  "from-emerald-200 via-lime-200 to-yellow-200",
  "from-violet-200 via-fuchsia-200 to-pink-200",
];

export default function ProductCard({
  product,
  index,
  onAddToCart,
}: {
  product: Product;
  index: number;
  onAddToCart: (product: Product) => void;
}) {
  const accent = accents[index % accents.length];
  const { toggleWishlist, isInWishlist } = useWishlist();
  const saved = isInWishlist(product._id);

  const [addedToCart, setAddedToCart] = useState(false);
  const [wishlistMessage, setWishlistMessage] = useState("");

  useEffect(() => {
    if (!addedToCart) return;
    const timer = setTimeout(() => setAddedToCart(false), 2000);
    return () => clearTimeout(timer);
  }, [addedToCart]);

  useEffect(() => {
    if (!wishlistMessage) return;
    const timer = setTimeout(() => setWishlistMessage(""), 2000);
    return () => clearTimeout(timer);
  }, [wishlistMessage]);

  const handleAddToCart = useCallback(() => {
    onAddToCart(product);
    setAddedToCart(true);
  }, [onAddToCart, product]);

  const handleToggleWishlist = useCallback(() => {
    toggleWishlist(product);
    setWishlistMessage(saved ? "Removed from wishlist" : "Added to wishlist");
  }, [toggleWishlist, product, saved]);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_40px_rgba(15,23,42,0.08)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_rgba(15,23,42,0.12)]">
      <div className={`relative bg-gradient-to-br ${accent} p-6`}>
        <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.15em] text-slate-700">
          <span>{product.stock > 0 ? "In Stock" : "Out of Stock"}</span>
          <span>{product.category}</span>
        </div>

        <button
          type="button"
          onClick={handleToggleWishlist}
          className="absolute right-5 top-5 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-sm shadow-sm backdrop-blur-sm transition hover:scale-110"
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
        >
          <span aria-hidden="true" className={saved ? "text-red-500" : "text-slate-400"}>
            {saved ? "♥" : "♡"}
          </span>
        </button>

        <Link href={`/products/${product._id}`} className="mt-4 flex items-center justify-center">
          <div className="flex h-48 w-full items-center justify-center overflow-hidden rounded-2xl bg-white/70 shadow-sm backdrop-blur-sm">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-contain p-4 transition duration-300 group-hover:scale-105"
              />
            ) : (
              <span className="text-sm text-slate-400">No image</span>
            )}
          </div>
        </Link>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold text-slate-950">
              <Link href={`/products/${product._id}`} className="transition hover:text-slate-700">
                {product.name}
              </Link>
            </h3>
            <p className="mt-1 text-sm text-slate-500">{product.category}</p>
          </div>
          <p className="text-xl font-semibold text-slate-950">₹{product.price.toLocaleString("en-IN")}</p>
        </div>

        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600">{product.description}</p>

        <div className="mt-auto pt-5 space-y-3">
          <button
            onClick={handleAddToCart}
            disabled={product.stock === 0}
            className="inline-flex w-full items-center justify-center rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
          </button>
          <Link
            href={`/products/${product._id}`}
            className="inline-flex w-full items-center justify-center rounded-full border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
          >
            View Details
          </Link>
        </div>
        {(addedToCart || wishlistMessage) && (
          <p className={`mt-3 text-sm font-semibold ${addedToCart ? "text-emerald-700" : "text-amber-700"}`}>
            {addedToCart ? "Added to cart" : wishlistMessage}
          </p>
        )}
      </div>
    </article>
  );
}
