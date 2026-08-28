import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAdminUser } from "@/lib/auth";

export async function GET() {
  try {
    const client = await clientPromise;

    const db = client.db("ecommerce");

    const products = await db
      .collection("products")
      .find({}, {
        projection: {
          _id: 1,
          name: 1,
          description: 1,
          price: 1,
          category: 1,
          image: 1,
          stock: 1,
        },
      })
      .toArray();

    return NextResponse.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error("Products API error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch products",
      },
      { status: 500 }
    );
  }
}

function validateProduct(body: Record<string, unknown>) {
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const category = typeof body.category === "string" ? body.category.trim() : "";
  const image = typeof body.image === "string" ? body.image.trim() : "";
  const price = body.price;
  const stock = body.stock;

  if (!name || !description || !category || !Number.isFinite(price) || Number(price) < 0 || !Number.isInteger(stock) || Number(stock) < 0) {
    return null;
  }

  return { name, description, category, image, price: Number(price), stock: Number(stock) };
}

export async function POST(request: Request) {
  if (!await getAdminUser()) {
    return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  }

  try {
    const product = validateProduct(await request.json());
    if (!product) return NextResponse.json({ success: false, message: "Invalid product data" }, { status: 400 });
    const result = await (await clientPromise).db("ecommerce").collection("products").insertOne(product);
    return NextResponse.json({ success: true, product: { ...product, _id: result.insertedId.toString() } }, { status: 201 });
  } catch (error) {
    console.error("Admin product create error:", error);
    return NextResponse.json({ success: false, message: "Unable to create product" }, { status: 500 });
  }
}