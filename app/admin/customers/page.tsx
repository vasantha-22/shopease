"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Customer = { id: string; name: string; email: string; createdAt: string; orderCount: number };

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch("/api/admin/customers", { cache: "no-store" })
      .then(async (response) => {
        const data: { success: boolean; customers?: Customer[]; message?: string } = await response.json();
        if (!response.ok || !data.success) throw new Error(data.message || "Unable to load customers");
        setCustomers(data.customers || []);
      })
      .catch((err) => setError(err instanceof Error ? err.message : "Unable to load customers"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <section className="mx-auto w-full max-w-6xl rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-10">
        <p className="text-lg font-semibold text-slate-950">ShopEase Admin</p>
        <div className="mt-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Management</p>
            <h1 className="mt-2 text-4xl font-semibold text-slate-950">Customers</h1>
          </div>
          <Link href="/admin" className="text-sm font-semibold text-slate-600 hover:text-slate-950">Dashboard</Link>
        </div>

        {error && <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {loading && <p className="mt-8 text-sm text-slate-500">Loading customers...</p>}

        {!loading && customers.length === 0 && (
          <p className="mt-8 text-sm text-slate-500">No customers found.</p>
        )}

        {!loading && customers.length > 0 && (
          <div className="mt-8 divide-y divide-slate-200">
            {customers.map((customer) => (
              <article key={customer.id} className="flex flex-col gap-4 py-6 lg:flex-row lg:items-center lg:justify-between">
                <div>
                  <p className="font-semibold text-slate-950">{customer.name}</p>
                  <p className="mt-1 text-sm text-slate-600">{customer.email}</p>
                  <p className="mt-1 text-sm text-slate-500">Joined {new Date(customer.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-slate-500">{customer.orderCount} {customer.orderCount === 1 ? "order" : "orders"}</p>
                </div>
              </article>
            ))}
          </div>
        )}

        <Link href="/admin" className="mt-8 inline-flex text-sm font-semibold text-slate-600 hover:text-slate-950">Back to Dashboard</Link>
      </section>
    </main>
  );
}
