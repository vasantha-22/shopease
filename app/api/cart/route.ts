import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const client = await clientPromise;
    const cart = await client.db("ecommerce").collection("carts").findOne({ userId: authenticatedUser.id });

    return NextResponse.json({
      success: true,
      items: cart?.items || [],
    });
  } catch (error) {
    console.error("Cart fetch error:", error);
    return NextResponse.json({ success: false, message: "Unable to load cart" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const body: { items?: unknown } = await request.json();
    const items = Array.isArray(body.items) ? body.items : [];

    const client = await clientPromise;
    await client.db("ecommerce").collection("carts").updateOne(
      { userId: authenticatedUser.id },
      { $set: { items, updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ success: true, items });
  } catch (error) {
    console.error("Cart update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update cart" }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) {
      return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    }

    const client = await clientPromise;
    await client.db("ecommerce").collection("carts").updateOne(
      { userId: authenticatedUser.id },
      { $set: { items: [], updatedAt: new Date() } },
      { upsert: true }
    );

    return NextResponse.json({ success: true, items: [] });
  } catch (error) {
    console.error("Cart clear error:", error);
    return NextResponse.json({ success: false, message: "Unable to clear cart" }, { status: 500 });
  }
}
