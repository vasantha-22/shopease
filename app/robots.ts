import { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shopease.example.com";

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products", "/products/", "/products/[id]"],
        disallow: [
          "/api/",
          "/admin",
          "/admin/",
          "/cart",
          "/cart/",
          "/checkout",
          "/checkout/",
          "/orders",
          "/orders/",
          "/profile",
          "/profile/",
          "/login",
          "/login/",
          "/signup",
          "/signup/",
          "/notifications",
          "/notifications/",
          "/forgot-password",
          "/forgot-password/",
          "/reset-password",
          "/reset-password/",
          "/order-success",
          "/order-success/",
          "/wishlist",
          "/wishlist/",
        ],
      },
    ],
    sitemap: [`${baseUrl}/sitemap.xml`],
  };
}
