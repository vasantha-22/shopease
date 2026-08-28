"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ProductCard from "@/components/ProductCard";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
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

const categories = [
  {
    name: "Fashion",
    description: "Curated wardrobe essentials for every season.",
  },
  {
    name: "Electronics",
    description:
      "Reliable devices and accessories for daily productivity.",
  },
  {
    name: "Home & Living",
    description: "Functional pieces that make your space feel complete.",
  },
  {
    name: "Beauty",
    description:
      "High-quality self-care products with a premium feel.",
  },
];

const benefits = [
  {
    title: "Secure Payment",
    description:
      "Checkout with confidence using trusted payment standards.",
  },
  {
    title: "Fast Delivery",
    description:
      "Quick fulfillment to get products to your door on time.",
  },
  {
    title: "Quality Products",
    description:
      "Handpicked items that balance style, value, and reliability.",
  },
];

function SectionHeading({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description: string;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-600">
        {eyebrow}
      </p>

      <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">
        {title}
      </h2>

      <p className="mt-4 text-base leading-7 text-slate-600">
        {description}
      </p>
    </div>
  );
}

export default function HomePageClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialSearch = searchParams.get("search") || "";
  const initialCategory = searchParams.get("category") || "All Categories";
  const initialSort = searchParams.get("sort") || "default";
  const initialMinPrice = searchParams.get("minPrice") || "";
  const initialMaxPrice = searchParams.get("maxPrice") || "";

  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [sortOption, setSortOption] = useState(initialSort);
  const [minPrice, setMinPrice] = useState(initialMinPrice);
  const [maxPrice, setMaxPrice] = useState(initialMaxPrice);
  const PAGE_SIZE = 8;
  const [visibleProductCount, setVisibleProductCount] = useState(PAGE_SIZE);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addToCart, totalItems } = useCart();
  const { wishlistCount } = useWishlist();
  const { user, loading: authLoading, logout, unreadCount } = useAuth();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setVisibleProductCount(PAGE_SIZE);
  }, [searchQuery, selectedCategory, sortOption, minPrice, maxPrice, PAGE_SIZE]);

  const buildQueryString = useCallback(() => {
    const params = new URLSearchParams();

    if (searchQuery.trim()) params.set("search", searchQuery.trim());
    if (selectedCategory && selectedCategory !== "All Categories") params.set("category", selectedCategory);
    if (sortOption && sortOption !== "default") params.set("sort", sortOption);
    if (minPrice.trim()) params.set("minPrice", minPrice.trim());
    if (maxPrice.trim()) params.set("maxPrice", maxPrice.trim());

    const queryString = params.toString();
    return queryString ? `?${queryString}` : "";
  }, [searchQuery, selectedCategory, sortOption, minPrice, maxPrice]);

  const syncURL = useCallback(() => {
    const queryString = buildQueryString();
    router.replace(queryString ? `${pathname}${queryString}` : pathname, { scroll: false });
  }, [router, pathname, buildQueryString]);

  useEffect(() => {
    syncURL();
  }, [syncURL]);

  function updateSearch(value: string) {
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    searchTimeoutRef.current = setTimeout(() => {
      setSearchQuery(value);
    }, 300);
  }

  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }
    };
  }, []);

  function updateCategory(value: string) {
    setSelectedCategory(value);
  }

  function updateSort(value: string) {
    setSortOption(value);
  }

  function updateMinPrice(value: string) {
    setMinPrice(value);
  }

  function updateMaxPrice(value: string) {
    setMaxPrice(value);
  }

  function clearFilters() {
    setSearchQuery("");
    setSelectedCategory("All Categories");
    setSortOption("default");
    setMinPrice("");
    setMaxPrice("");
  }

  const filteredProducts = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const parsedMinPrice = minPrice.trim() === "" ? NaN : Number(minPrice);
    const parsedMaxPrice = maxPrice.trim() === "" ? NaN : Number(maxPrice);

    const matchingProducts = products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.category,
        product.description,
      ].some((value) => value.toLowerCase().includes(normalizedQuery));
      const matchesCategory =
        selectedCategory === "All Categories" ||
        product.category === selectedCategory;
      const matchesMinPrice =
        Number.isNaN(parsedMinPrice) || product.price >= parsedMinPrice;
      const matchesMaxPrice =
        Number.isNaN(parsedMaxPrice) || product.price <= parsedMaxPrice;

      return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice;
    });

    return [...matchingProducts].sort((firstProduct, secondProduct) => {
      switch (sortOption) {
        case "price-low-high":
          return firstProduct.price - secondProduct.price;
        case "price-high-low":
          return secondProduct.price - firstProduct.price;
        case "name-a-z":
          return firstProduct.name.localeCompare(secondProduct.name);
        case "name-z-a":
          return secondProduct.name.localeCompare(firstProduct.name);
        default:
          return 0;
      }
    });
  }, [products, searchQuery, selectedCategory, sortOption, minPrice, maxPrice]);

  const visibleProducts = useMemo(() => {
    return filteredProducts.slice(0, visibleProductCount);
  }, [filteredProducts, visibleProductCount]);

  function handleAddToCart(product: Product) {
    addToCart(product);
  }

  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true);

        const response = await fetch("/api/products", { cache: "no-store" });

        if (!response.ok) {
          throw new Error("Failed to fetch products");
        }

        const data = await response.json();

        if (data.success) {
          setProducts(data.products);
        } else {
          throw new Error(data.message || "Failed to load products");
        }
      } catch (err) {
        console.error("Product loading error:", err);
        setError("Unable to load products.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = "hidden";

      function handleEscape(event: KeyboardEvent) {
        if (event.key === "Escape") {
          setMobileMenuOpen(false);
        }
      }

      document.addEventListener("keydown", handleEscape);
      return () => {
        document.body.style.overflow = "";
        document.removeEventListener("keydown", handleEscape);
      };
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!accountMenuOpen) return;

    function handleClickOutside(event: MouseEvent | TouchEvent) {
      if (accountMenuRef.current && !accountMenuRef.current.contains(event.target as Node)) {
        setAccountMenuOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("touchstart", handleClickOutside);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("touchstart", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [accountMenuOpen]);

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top_left,_rgba(251,191,36,0.16),_transparent_30%),radial-gradient(circle_at_top_right,_rgba(148,163,184,0.18),_transparent_25%),linear-gradient(to_bottom,_#fffdf8,_#f8fafc_35%,_#ffffff_100%)] text-slate-900">

      {/* ================= HEADER ================= */}

      <header className="sticky top-0 z-50 border-b border-white/70 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <a href="#top" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-950 text-sm font-bold text-white shadow-lg shadow-slate-950/20">
              S
            </div>

            <div>
              <p className="text-lg font-semibold tracking-tight text-slate-950">
                ShopEase
              </p>

              <p className="text-xs text-slate-500">
                Modern shopping made simple
              </p>
            </div>
          </a>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((current) => !current)}
            className="md:hidden inline-flex items-center justify-center rounded-full border border-slate-200 bg-white p-2 text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          {/* Desktop Navigation */}
          <nav className="hidden items-center gap-8 text-sm font-medium text-slate-600 md:flex">
            <a
              className="transition hover:text-slate-950"
              href="#top"
            >
              Home
            </a>

            <a
              className="transition hover:text-slate-950"
              href="#products"
            >
              Products
            </a>

            <a
              className="transition hover:text-slate-950"
              href="#categories"
            >
              Categories
            </a>

            <a
              className="transition hover:text-slate-950"
              href="#benefits"
            >
              Why ShopEase
            </a>

            <Link
              className="transition hover:text-slate-950"
              href="/orders"
            >
              My Orders
            </Link>
            <Link
              className="relative transition hover:text-slate-950"
              href="/wishlist"
            >
              Wishlist
              {wishlistCount > 0 && (
                <span className="absolute -top-2 -right-3 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                  {wishlistCount}
                </span>
              )}
            </Link>
          </nav>

          {/* Search */}
          <div className="hidden min-w-0 flex-1 items-center justify-end gap-4 lg:flex">
            <label className="relative w-full max-w-md">
              <span className="sr-only">
                Search products
              </span>

              <input
                type="search"
                placeholder="Search products, brands, or categories"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 pr-12 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />

              <span className="absolute inset-y-0 right-4 flex items-center text-xs text-slate-400">
                Search
              </span>
            </label>
          </div>

          <div className="hidden md:flex shrink-0 items-center gap-4 text-sm font-semibold text-slate-700">
            <Link href="/cart" className="relative transition hover:text-slate-950">
              {totalItems > 0 ? `Cart (${totalItems})` : "Cart"}
              {totalItems > 0 && (
                <span className="absolute -top-2 -right-3 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
            {!authLoading && user && unreadCount > 0 && (
              <Link href="/notifications" className="relative transition hover:text-slate-950">
                <span aria-hidden="true">🔔</span>
                <span className="absolute -top-2 -right-3 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                  {unreadCount}
                </span>
                <span className="sr-only">Notifications</span>
              </Link>
            )}
            {!authLoading && user ? (
              <div className="relative" ref={accountMenuRef}>
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((current) => !current)}
                  className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
                  aria-expanded={accountMenuOpen}
                  aria-haspopup="true"
                >
                  Hi, {user.name}
                  <svg
                    className={`h-4 w-4 transition ${accountMenuOpen ? "rotate-180" : ""}`}
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {accountMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-slate-200 bg-white p-2 shadow-lg">
                    <Link
                      href="/profile"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-xl px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      Profile
                    </Link>
                    <Link
                      href="/orders"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-xl px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      My Orders
                    </Link>
                    <Link
                      href="/wishlist"
                      onClick={() => setAccountMenuOpen(false)}
                      className="block rounded-xl px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                    >
                      Wishlist
                    </Link>
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setAccountMenuOpen(false)}
                        className="block rounded-xl px-4 py-2 text-sm text-slate-700 transition hover:bg-slate-50 hover:text-slate-950"
                      >
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={async () => {
                        setAccountMenuOpen(false);
                        await logout();
                        router.push("/");
                      }}
                      className="block w-full rounded-xl px-4 py-2 text-left text-sm text-red-600 transition hover:bg-red-50"
                    >
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="transition hover:text-slate-950">Login</Link>
                <Link href="/signup" className="transition hover:text-slate-950">Sign Up</Link>
              </>
            )}
          </div>
        </div>

        {/* Mobile Navigation */}
        {mobileMenuOpen && (
          <div className="border-t border-slate-200 bg-white md:hidden">
            <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
              <div className="mb-4">
                <label className="relative">
                  <span className="sr-only">Search products</span>
                  <input
                    type="search"
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    className="w-full rounded-full border border-slate-200 bg-white px-5 py-3 pr-12 text-sm text-slate-700 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                  />
                  <span className="absolute inset-y-0 right-4 flex items-center text-xs text-slate-400">Search</span>
                </label>
              </div>
              <nav className="flex flex-col gap-3 text-sm font-medium text-slate-600">
                <a href="#top" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Home</a>
                <a href="#products" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Products</a>
                <a href="#categories" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Categories</a>
                <a href="#benefits" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Why ShopEase</a>
                <Link href="/orders" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>My Orders</Link>
                <Link href="/notifications" className="relative rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                      {unreadCount}
                    </span>
                  )}
                </Link>
                <Link href="/wishlist" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>
                  Wishlist
                  {wishlistCount > 0 && (
                    <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                      {wishlistCount}
                    </span>
                  )}
                </Link>
                <Link href="/cart" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>
                  Cart
                  {totalItems > 0 && (
                    <span className="ml-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-amber-500 text-xs font-bold text-white">
                      {totalItems}
                    </span>
                  )}
                </Link>
                {!authLoading && (user ? (
                  <>
                    <span className="px-4 py-2 text-slate-500">Hi, {user.name}</span>
                    <Link href="/profile" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Profile</Link>
                    {user.role === "admin" && <Link href="/admin" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Admin</Link>}
                    <button type="button" onClick={async () => { setMobileMenuOpen(false); await logout(); router.push("/"); }} className="rounded-2xl px-4 py-3 text-left transition hover:bg-slate-50 hover:text-slate-950">Logout</button>
                  </>
                ) : (
                  <>
                    <Link href="/login" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Login</Link>
                    <Link href="/signup" className="rounded-2xl px-4 py-3 transition hover:bg-slate-50 hover:text-slate-950" onClick={() => setMobileMenuOpen(false)}>Sign Up</Link>
                  </>
                ))}
              </nav>
            </div>
          </div>
        )}
      </header>

      <main id="top">

        {/* ================= HERO ================= */}

        <section className="relative overflow-hidden bg-slate-950 py-20 sm:py-28 lg:py-32">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(251,191,36,0.25),_transparent_40%),radial-gradient(circle_at_bottom_left,_rgba(148,163,184,0.2),_transparent_40%)]" />
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
              <div className="max-w-2xl">
                <p className="inline-flex rounded-full border border-amber-400/30 bg-amber-500/10 px-4 py-2 text-sm font-semibold text-amber-300">
                  Premium storefront for modern shoppers
                </p>

                <h1 className="mt-6 text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Discover products that make everyday shopping feel effortless.
                </h1>

                <p className="mt-6 max-w-xl text-lg leading-8 text-slate-300">
                  ShopEase brings together curated products, clear navigation,
                  and a polished shopping experience designed to help customers
                  browse and buy with confidence.
                </p>

                <div className="mt-8 flex flex-col gap-4 sm:flex-row">
                  <a
                    href="#products"
                    className="inline-flex items-center justify-center rounded-full bg-amber-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-lg shadow-amber-500/20 transition hover:-translate-y-0.5 hover:bg-amber-400"
                  >
                    Shop Now
                  </a>

                  <a
                    href="#categories"
                    className="inline-flex items-center justify-center rounded-full border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white transition hover:border-white/40 hover:bg-white/10"
                  >
                    Explore Categories
                  </a>
                </div>

                <div className="mt-10 grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <p className="text-2xl font-semibold text-white">12K+</p>
                    <p className="mt-1 text-sm text-slate-400">Happy customers</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <p className="text-2xl font-semibold text-white">{products.length}+</p>
                    <p className="mt-1 text-sm text-slate-400">Products available</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
                    <p className="text-2xl font-semibold text-white">24/7</p>
                    <p className="mt-1 text-sm text-slate-400">Support ready</p>
                  </div>
                </div>
              </div>

              <div className="relative">
                <div className="grid gap-4 rounded-[2rem] border border-white/10 bg-white/5 p-4 backdrop-blur sm:grid-cols-2">
                  <div className="rounded-[1.75rem] bg-slate-900 p-6 text-white sm:col-span-2">
                    <p className="text-sm font-semibold uppercase tracking-[0.24em] text-amber-300">ShopEase Collection</p>
                    <h2 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">Quality products. Simple shopping.</h2>
                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Browse our collection of products powered directly by MongoDB.</p>
                  </div>
                  <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-400"><span>Products</span><span>{products.length}</span></div>
                    <div className="mt-5 flex h-44 items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-sky-500/20 via-white/10 to-cyan-500/20">
                      <div className="text-center">
                        <p className="text-4xl font-bold text-white">{products.length}</p>
                        <p className="mt-2 text-sm text-slate-400">Products loaded</p>
                      </div>
                    </div>
                  </div>
                  <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center justify-between text-sm text-slate-400"><span>Store status</span><span className="text-emerald-400">Online</span></div>
                    <div className="mt-5 grid gap-3">
                      <div className="rounded-2xl bg-white/5 p-4"><p className="text-sm font-semibold text-white">MongoDB</p><p className="mt-1 text-xs text-emerald-400">Connected</p></div>
                      <div className="rounded-2xl bg-white/5 p-4"><p className="text-sm font-semibold text-white">Next.js</p><p className="mt-1 text-xs text-emerald-400">Running</p></div>
                      <div className="rounded-2xl bg-white/5 p-4"><p className="text-sm font-semibold text-white">API</p><p className="mt-1 text-xs text-emerald-400">Connected</p></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= PRODUCTS ================= */}

        <section
          id="products"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16"
        >

          <SectionHeading
            eyebrow="Products from MongoDB"
            title="Our latest products."
            description="These products are loaded dynamically from your MongoDB database through the /api/products API."
          />

          <div className="mt-8 grid gap-4 rounded-3xl border border-slate-200 bg-white/80 p-4 shadow-sm sm:grid-cols-[1fr_1fr_1fr_auto_auto] sm:items-end">
            <label className="text-sm font-medium text-slate-700">
              Search products
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => updateSearch(event.target.value)}
                placeholder="Search name, category, or description"
                className="mt-2 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Category
              <select
                value={selectedCategory}
                onChange={(event) => updateCategory(event.target.value)}
                className="mt-2 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
              >
                <option>All Categories</option>
                {categories.map((category) => (
                  <option key={category.name}>{category.name}</option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-sm font-medium text-slate-700">
                Min Price
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(event) => updateMinPrice(event.target.value)}
                  placeholder="Min"
                  className="mt-2 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </label>
              <label className="text-sm font-medium text-slate-700">
                Max Price
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(event) => updateMaxPrice(event.target.value)}
                  placeholder="Max"
                  className="mt-2 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                />
              </label>
            </div>

            <label className="text-sm font-medium text-slate-700">
              Sort by
              <select
                value={sortOption}
                onChange={(event) => updateSort(event.target.value)}
                className="mt-2 w-full rounded-full border border-slate-200 bg-white px-4 py-2.5 text-sm text-slate-700 outline-none transition focus:border-slate-400"
              >
                <option value="default">Default</option>
                <option value="price-low-high">Price: Low to High</option>
                <option value="price-high-low">Price: High to Low</option>
                <option value="name-a-z">Name: A to Z</option>
                <option value="name-z-a">Name: Z to A</option>
              </select>
            </label>

            <button
              type="button"
              onClick={clearFilters}
              className="rounded-full border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:text-slate-950"
            >
              Clear Filters
            </button>
          </div>

          {!loading && !error && (
            <p className="mt-6 text-sm font-medium text-slate-500">
              {filteredProducts.length === 0
                ? "No products found"
                : `Showing ${visibleProducts.length} of ${filteredProducts.length} products`}
            </p>
          )}

          {/* Loading */}

          {loading && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="animate-pulse overflow-hidden rounded-3xl border border-slate-200 bg-white"
                >
                  <div className="h-64 bg-slate-200" />

                  <div className="space-y-4 p-6">
                    <div className="h-5 w-2/3 rounded bg-slate-200" />

                    <div className="h-4 w-1/2 rounded bg-slate-200" />

                    <div className="h-10 rounded-full bg-slate-200" />
                  </div>
                </div>
              ))}

            </div>
          )}

          {/* Error */}

          {!loading && error && (
            <div className="mt-10 rounded-3xl border border-red-200 bg-red-50 p-6 text-red-700">
              <p className="font-semibold">
                {error}
              </p>

              <p className="mt-2 text-sm">
                Check your MongoDB connection and make sure the
                /api/products endpoint is working.
              </p>
            </div>
          )}

          {/* No products */}

          {!loading && !error && filteredProducts.length === 0 && (
            <div className="mt-10 rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">

              <h3 className="text-xl font-semibold text-slate-950">
                No products found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try adjusting your search, category, or price filters.
              </p>

              <button
                type="button"
                onClick={clearFilters}
                className="mt-6 rounded-full bg-slate-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Clear Filters
              </button>

            </div>
          )}

          {/* Products */}

          {!loading && !error && visibleProducts.length > 0 && (
            <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">

              {visibleProducts.map((product, index) => (
                <ProductCard
                  key={product._id}
                  product={product}
                  index={index}
                  onAddToCart={handleAddToCart}
                />
              ))}

            </div>
          )}

          {!loading && !error && visibleProductCount < filteredProducts.length && (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleProductCount((current) => current + PAGE_SIZE)}
                className="rounded-full bg-slate-950 px-8 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Load More Products
              </button>
            </div>
          )}
        </section>

        {/* ================= CATEGORIES ================= */}

        <section
          id="categories"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16"
        >

          <SectionHeading
            eyebrow="Product categories"
            title="Organize shopping around clear, useful product groups."
            description="Help visitors move quickly from discovery to the category that fits their needs."
          />

          <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">

            {categories.map((category, index) => (
              <article
                key={category.name}
                className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-950 text-lg font-semibold text-white">
                  0{index + 1}
                </div>

                <h3 className="mt-6 text-xl font-semibold text-slate-950">
                  {category.name}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {category.description}
                </p>

                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-slate-50 to-white opacity-0 transition duration-300 group-hover:opacity-100" />
              </article>
            ))}

          </div>
        </section>

        {/* ================= BENEFITS ================= */}

        <section
          id="benefits"
          className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-16"
        >

          <SectionHeading
            eyebrow="Why ShopEase"
            title="Build trust with the essentials customers expect."
            description="This section highlights the fundamentals of a strong e-commerce experience."
          />

          <div className="mt-10 grid gap-6 lg:grid-cols-3">

            {benefits.map((benefit) => (
              <article
                key={benefit.title}
                className="group relative overflow-hidden rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-lg font-semibold text-amber-700">
                  {benefit.title.slice(0, 1)}
                </div>

                <h3 className="mt-6 text-xl font-semibold text-slate-950">
                  {benefit.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {benefit.description}
                </p>

                <div className="absolute inset-0 -z-10 bg-gradient-to-br from-amber-50 to-white opacity-0 transition duration-300 group-hover:opacity-100" />
              </article>
            ))}

          </div>
        </section>
      </main>

      {/* ================= FOOTER ================= */}

      <footer
        id="footer"
        className="mt-12 border-t border-slate-200 bg-slate-950 text-white"
      >

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr] lg:px-8">

          <div>

            <div className="flex items-center gap-3">

              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white text-sm font-bold text-slate-950">
                S
              </div>

              <div>
                <p className="text-lg font-semibold">
                  ShopEase
                </p>

                <p className="text-sm text-slate-400">
                  Modern e-commerce platform
                </p>
              </div>

            </div>

            <p className="mt-4 max-w-md text-sm leading-6 text-slate-400">
              ShopEase is a modern e-commerce application built with
              Next.js, TypeScript, Tailwind CSS, and MongoDB.
            </p>

          </div>

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
              Navigation
            </p>

            <div className="mt-4 space-y-3 text-sm text-slate-300">

              <a
                className="block transition hover:text-white"
                href="#top"
              >
                Home
              </a>

              <a
                className="block transition hover:text-white"
                href="#products"
              >
                Products
              </a>

              <a
                className="block transition hover:text-white"
                href="#categories"
              >
                Categories
              </a>

              <a
                className="block transition hover:text-white"
                href="#benefits"
              >
                Why ShopEase
              </a>

            </div>
          </div>

          <div>

            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-slate-400">
              Contact
            </p>

            <div className="mt-4 space-y-3 text-sm text-slate-300">

              <p>
                support@shopease.com
              </p>

              <p>
                Mon - Sat, 9:00 AM - 6:00 PM
              </p>

              <p>
                Fast help for shopping questions
              </p>

            </div>

          </div>

        </div>

        <div className="border-t border-white/10 px-4 py-4 text-center text-sm text-slate-400 sm:px-6 lg:px-8">
          <p>
            Built with Next.js, TypeScript, Tailwind CSS, and MongoDB.
          </p>
        </div>

      </footer>
    </div>
  );
}