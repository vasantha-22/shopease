import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAdminUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!ObjectId.isValid(id)) {
    return NextResponse.json(
      { success: false, message: "Product not found" },
      { status: 404 }
    );
  }

  try {
    const client = await clientPromise;
    const db = client.db("ecommerce");
    const product = await db.collection("products").findOne({
      _id: new ObjectId(id),
    });

    if (!product) {
      return NextResponse.json(
        { success: false, message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Product API error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch product" },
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
  if (!name || !description || !category || !Number.isFinite(price) || Number(price) < 0 || !Number.isInteger(stock) || Number(stock) < 0) return null;
  return { name, description, category, image, price: Number(price), stock: Number(stock) };
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await getAdminUser()) return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  const { id } = await params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
  try {
    const product = validateProduct(await request.json());
    if (!product) return NextResponse.json({ success: false, message: "Invalid product data" }, { status: 400 });
    const result = await (await clientPromise).db("ecommerce").collection("products").updateOne({ _id: new ObjectId(id) }, { $set: product });
    if (!result.matchedCount) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    return NextResponse.json({ success: true, product: { ...product, _id: id } });
  } catch (error) {
    console.error("Admin product update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update product" }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!await getAdminUser()) return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  const { id } = await params;
  if (!ObjectId.isValid(id)) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
  try {
    const result = await (await clientPromise).db("ecommerce").collection("products").deleteOne({ _id: new ObjectId(id) });
    if (!result.deletedCount) return NextResponse.json({ success: false, message: "Product not found" }, { status: 404 });
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Admin product delete error:", error);
    return NextResponse.json({ success: false, message: "Unable to delete product" }, { status: 500 });
  }
}
