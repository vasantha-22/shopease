"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";

export default function CartPage() {
	const {
		items,
		totalItems,
		totalPrice,
		increaseQuantity,
		decreaseQuantity,
		removeFromCart,
	} = useCart();

	if (items.length > 0) {
		return (
			<main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
				<section className="mx-auto w-full max-w-4xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
					<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
						<div>
							<p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
							<h1 className="mt-2 text-4xl font-semibold tracking-tight text-slate-950">Your Cart</h1>
						</div>
						<p className="text-sm text-slate-500">{totalItems} items</p>
					</div>

					<div className="mt-8 divide-y divide-slate-200">
						{items.map((item) => (
							<article key={item._id} className="flex flex-col gap-5 py-6 sm:flex-row sm:items-center sm:justify-between">
								<div className="flex min-w-0 items-center gap-4">
									<div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-slate-100">
										{item.image ? <img src={item.image} alt={item.name} className="h-full w-full object-contain p-2" /> : null}
									</div>
									<div className="min-w-0">
										<h2 className="truncate text-lg font-semibold text-slate-950">{item.name}</h2>
										<p className="mt-1 text-sm text-slate-500">₹{item.price.toLocaleString("en-IN")} each</p>
									</div>
								</div>

								<div className="flex items-center justify-between gap-5 sm:justify-end">
									<div className="flex items-center rounded-full border border-slate-200">
										<button type="button" onClick={() => decreaseQuantity(item._id)} disabled={item.quantity <= 1} aria-label={`Decrease ${item.name} quantity`} className="px-4 py-2 text-lg text-slate-600 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:text-slate-300">-</button>
										<span className="min-w-8 text-center text-sm font-semibold text-slate-950">{item.quantity}</span>
										<button type="button" onClick={() => increaseQuantity(item._id)} disabled={item.quantity >= (item.stock ?? Infinity)} aria-label={`Increase ${item.name} quantity`} className="px-4 py-2 text-lg text-slate-600 transition hover:text-slate-950 disabled:cursor-not-allowed disabled:text-slate-300">+</button>
									</div>
									<p className="min-w-24 text-right font-semibold text-slate-950">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
									<button type="button" onClick={() => removeFromCart(item._id)} className="text-sm font-medium text-red-600 transition hover:text-red-800">Remove</button>
								</div>
							</article>
						))}
					</div>

					<div className="flex flex-col gap-5 border-t border-slate-200 pt-6 sm:flex-row sm:items-center sm:justify-between">
						<div className="flex flex-col gap-4 sm:flex-row sm:items-center">
							<Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-slate-950">Continue Shopping</Link>
							<Link href="/checkout" className="inline-flex items-center justify-center rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-slate-950/20 transition hover:bg-slate-800">Proceed to Checkout</Link>
						</div>
						<p className="text-xl font-semibold text-slate-950">Total: ₹{totalPrice.toLocaleString("en-IN")}</p>
					</div>
				</section>
			</main>
		);
	}

	return (
		<main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900 sm:px-6">
			<section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
				<div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-950 text-2xl font-bold text-white">
					S
				</div>

				<h1 className="mt-8 text-4xl font-semibold tracking-tight text-slate-950">
					Your Cart
				</h1>

			<p className="mt-4 text-base leading-7 text-slate-600">
				Your cart is empty. Browse our products and add items you love.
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
