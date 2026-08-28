"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Product = { _id: string; name: string; description: string; price: number; category: string; image: string; stock: number };
type ProductForm = Omit<Product, "_id">;
const emptyForm: ProductForm = { name: "", description: "", price: 0, category: "Electronics", image: "", stock: 0 };

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<ProductForm>(emptyForm);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function loadProducts() {
    const response = await fetch("/api/products", { cache: "no-store" });
    const data: { success: boolean; products?: Product[] } = await response.json();
    if (!response.ok || !data.success) throw new Error("Unable to load products");
    setProducts(data.products || []);
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadProducts().catch((err) => setError(err instanceof Error ? err.message : "Unable to load products")).finally(() => setLoading(false));
  }, []);

  function updateForm(field: keyof ProductForm, value: string) {
    setForm((current) => ({ ...current, [field]: field === "price" || field === "stock" ? Number(value) : value }));
  }

  function editProduct(product: Product) {
    setEditingId(product._id);
    setForm({ name: product.name, description: product.description, price: product.price, category: product.category, image: product.image, stock: product.stock });
    setMessage("");
  }

  async function saveProduct(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    try {
      const response = await fetch(editingId ? `/api/products/${editingId}` : "/api/products", { method: editingId ? "PUT" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) });
      const data: { success: boolean; message?: string } = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to save product");
      await loadProducts();
      setEditingId(null);
      setForm(emptyForm);
      setMessage(editingId ? "Product updated." : "Product created.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to save product");
    }
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("Delete this product? This action cannot be undone.")) return;
    setError("");
    try {
      const response = await fetch(`/api/products/${id}`, { method: "DELETE" });
      const data: { success: boolean; message?: string } = await response.json();
      if (!response.ok || !data.success) throw new Error(data.message || "Unable to delete product");
      setProducts((current) => current.filter((product) => product._id !== id));
      setMessage("Product deleted.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to delete product");
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_45%,_#ffffff_100%)] px-4 py-12 text-slate-900 sm:px-6 sm:py-16">
      <div className="mx-auto grid w-full max-w-6xl gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <form onSubmit={saveProduct} className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-8">
          <p className="text-lg font-semibold text-slate-950">ShopEase Admin</p>
          <h1 className="mt-6 text-3xl font-semibold text-slate-950">{editingId ? "Edit Product" : "Add Product"}</h1>

          <div className="mt-6 space-y-4">
            {([["name", "Name"], ["description", "Description"], ["image", "Image URL"]] as const).map(([key, label]) => (
              <label key={key} className="block text-sm font-medium text-slate-700">
                {label}
                <input
                  required
                  value={form[key]}
                  onChange={(event) => updateForm(key, event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
              </label>
            ))}

            <label className="block text-sm font-medium text-slate-700">
              Category
              <select
                value={form.category}
                onChange={(event) => updateForm("category", event.target.value)}
                className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
              >
                <option>Fashion</option>
                <option>Electronics</option>
                <option>Home & Living</option>
                <option>Beauty</option>
              </select>
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block text-sm font-medium text-slate-700">
                Price
                <input
                  required
                  min="0"
                  step="0.01"
                  type="number"
                  value={form.price}
                  onChange={(event) => updateForm("price", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
              </label>
              <label className="block text-sm font-medium text-slate-700">
                Stock
                <input
                  required
                  min="0"
                  step="1"
                  type="number"
                  value={form.stock}
                  onChange={(event) => updateForm("stock", event.target.value)}
                  className="mt-2 w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-slate-400"
                />
              </label>
            </div>
          </div>

          {error && <p className="mt-5 rounded-2xl bg-red-50 px-4 py-3 text-sm font-medium text-red-700">{error}</p>}
          {message && <p className="mt-5 rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">{message}</p>}

          <div className="mt-6 flex gap-3">
            <button type="submit" className="rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800">
              {editingId ? "Save Changes" : "Create Product"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
                className="rounded-full border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
              >
                Cancel
              </button>
            )}
          </div>

          <Link href="/admin" className="mt-6 inline-flex text-sm font-semibold text-slate-600 transition hover:text-slate-950">
            Back to Dashboard
          </Link>
        </form>

        <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_rgba(15,23,42,0.08)] sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-amber-600">Catalog</p>
              <h2 className="mt-2 text-3xl font-semibold text-slate-950">Products</h2>
            </div>
            <Link href="/" className="text-sm font-semibold text-slate-600 transition hover:text-slate-950">
              Store
            </Link>
          </div>

          {error && <p className="mt-6 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {loading ? (
            <p className="mt-8 text-sm text-slate-500">Loading products...</p>
          ) : (
            <div className="mt-6 divide-y divide-slate-200">
              {products.length === 0 && <p className="py-8 text-sm text-slate-500">No products found.</p>}
              {products.map((product) => (
                <article key={product._id} className="flex flex-col gap-4 py-5 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-slate-950">{product.name}</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      {product.category} · ₹{product.price.toLocaleString("en-IN")} · {product.stock} in stock
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => editProduct(product)}
                      className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteProduct(product._id)}
                      className="rounded-full border border-red-200 px-4 py-2 text-sm font-semibold text-red-600 transition hover:border-red-300 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
