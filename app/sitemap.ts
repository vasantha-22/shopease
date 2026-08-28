import clientPromise from "@/lib/mongodb";
import { MetadataRoute } from "next";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://shopease.example.com";

  const staticEntries = [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: 1,
    },
  ];

  try {
    const client = await clientPromise;
    const products = await client
      .db("ecommerce")
      .collection("products")
      .find({}, { projection: { _id: 1 } })
      .limit(5000)
      .toArray();

    const productEntries = products.map((product) => ({
      url: `${baseUrl}/products/${product._id.toString()}`,
      lastModified: new Date(),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    }));

    return [...staticEntries, ...productEntries];
  } catch {
    return staticEntries;
  }
}
