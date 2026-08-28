import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import { AuthProvider } from "@/context/AuthContext";
import { WishlistProvider } from "@/context/WishlistContext";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL)
    : new URL("http://localhost:3000"),
  title: {
    default: "ShopEase | Modern Online Shopping",
    template: "%s | ShopEase",
  },
  description:
    "Browse products, manage your cart, and checkout securely on ShopEase. A modern e-commerce experience built with Next.js, TypeScript, Tailwind CSS, and MongoDB.",
  keywords: ["online shopping", "e-commerce", "ShopEase", "products", "cart", "checkout"],
  authors: [{ name: "ShopEase" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: process.env.NEXT_PUBLIC_SITE_URL || "https://shopease.example.com",
    siteName: "ShopEase",
    title: "ShopEase | Modern Online Shopping",
    description:
      "Browse products, manage your cart, and checkout securely on ShopEase. A modern e-commerce experience built with Next.js, TypeScript, Tailwind CSS, and MongoDB.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ShopEase | Modern Online Shopping",
    description:
      "Browse products, manage your cart, and checkout securely on ShopEase.",
  },
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>{children}</CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
