import { Suspense } from "react";
import type { Metadata } from "next";
import HomePageClient from "./page-client";

export const metadata: Metadata = {
  title: "ShopEase | Modern Online Shopping",
  description:
    "Discover the latest products at ShopEase. Browse categories, find great deals, and enjoy a seamless shopping experience with fast delivery.",
  openGraph: {
    title: "ShopEase | Modern Online Shopping",
    description:
      "Discover the latest products at ShopEase. Browse categories, find great deals, and enjoy a seamless shopping experience.",
  },
  twitter: {
    title: "ShopEase | Modern Online Shopping",
    description:
      "Discover the latest products at ShopEase. Browse categories, find great deals, and enjoy a seamless shopping experience.",
  },
};

function HomeLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-950 px-4 py-16 text-slate-900 sm:px-6">
      <p className="text-sm text-slate-500">Loading...</p>
    </main>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<HomeLoading />}>
      <HomePageClient />
    </Suspense>
  );
}
