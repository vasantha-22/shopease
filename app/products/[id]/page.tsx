import { Metadata } from "next";
import clientPromise from "@/lib/mongodb";
import ProductClient from "./ProductClient";

type Props = {
  params: Promise<{ id: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;

  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    return {
      title: "Product Not Found | ShopEase",
      description: "The requested product could not be found.",
      robots: { index: false, follow: false },
    };
  }

  try {
    const client = await clientPromise;
    const product = await client.db("ecommerce").collection("products").findOne({
      _id: new (await import("mongodb")).ObjectId(id),
    });

    if (!product) {
      return {
        title: "Product Not Found | ShopEase",
        description: "The requested product could not be found.",
        robots: { index: false, follow: false },
      };
    }

    const title = `${product.name} | ShopEase`;
    const description = product.description || `Buy ${product.name} at ShopEase. ${product.category} product available now.`;
    const image = product.image || undefined;
    const url = process.env.NEXT_PUBLIC_SITE_URL
      ? `${process.env.NEXT_PUBLIC_SITE_URL}/products/${id}`
      : `/products/${id}`;

    return {
      title,
      description,
      alternates: { canonical: url },
      openGraph: {
        title,
        description,
        url,
        siteName: "ShopEase",
        type: "website",
        images: image ? [{ url: image, alt: product.name }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: image ? [image] : undefined,
      },
      other: {
        "product:price:amount": String(product.price),
        "product:price:currency": "INR",
        "product:availability": product.stock > 0 ? "in_stock" : "out_of_stock",
      },
    };
  } catch {
    return {
      title: "ShopEase | Product Details",
      description: "Product details at ShopEase.",
    };
  }
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;

  if (!id || !/^[a-f\d]{24}$/i.test(id)) {
    return <ProductClient product={null} id={id} />;
  }

  let product: {
    _id: { toString(): string };
    name: string;
    description: string;
    price: number;
    category: string;
    image: string;
    stock: number;
  } | null = null;

  try {
    const client = await clientPromise;
    const rawProduct = await client.db("ecommerce").collection("products").findOne({
      _id: new (await import("mongodb")).ObjectId(id),
    });

    if (rawProduct) {
      product = {
        _id: rawProduct._id,
        name: rawProduct.name,
        description: rawProduct.description,
        price: rawProduct.price,
        category: rawProduct.category,
        image: rawProduct.image || "",
        stock: rawProduct.stock,
      };
    }
  } catch {
    // product remains null
  }

  if (!product) {
    return <ProductClient product={null} id={id} />;
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Product",
            name: product.name,
            description: product.description,
            image: product.image || undefined,
            offers: {
              "@type": "Offer",
              price: String(product.price),
              priceCurrency: "INR",
              availability: product.stock > 0
                ? "https://schema.org/InStock"
                : "https://schema.org/OutOfStock",
            },
          }),
        }}
      />
      <ProductClient
        product={{
          _id: product._id.toString(),
          name: product.name,
          description: product.description,
          price: product.price,
          category: product.category,
          image: product.image || "",
          stock: product.stock,
        }}
        id={id}
      />
    </>
  );
}
