"use client";

import Link from "next/link";

export default function GlobalRootError() {
  return (
    <html lang="en">
      <body className="min-h-full flex flex-col">
        <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-16 text-slate-900">
          <section className="w-full max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-12">
            <p className="text-lg font-semibold tracking-tight text-slate-950">ShopEase</p>
            <h1 className="mt-8 text-3xl font-semibold tracking-tight text-slate-950">Something went wrong</h1>
            <p className="mt-4 text-base leading-7 text-slate-600">
              We couldn&apos;t load this page. Please try again.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="inline-flex items-center justify-center rounded-full bg-slate-950 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-slate-800"
              >
                Try Again
              </button>
              <Link
                href="/"
                className="inline-flex items-center justify-center rounded-full border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
              >
                Back to Home
              </Link>
            </div>
          </section>
        </main>
      </body>
    </html>
  );
}
