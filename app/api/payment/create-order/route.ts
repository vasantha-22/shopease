import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { calculateOrderTotals, getVerifiedOrderItems } from "@/lib/order-service";

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ success: false, message: "Login required" }, { status: 401 });

  if (!process.env.RAZORPAY_KEY_ID || !process.env.RAZORPAY_KEY_SECRET || !process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID) {
    return NextResponse.json({ success: false, message: "Online payments are not configured" }, { status: 503 });
  }

  try {
    const body: { items?: Array<{ _id?: unknown; quantity?: unknown }> } = await request.json();
    const requestedItems = body.items || [];
    if (!requestedItems.length || requestedItems.some((item) => typeof item._id !== "string" || !ObjectId.isValid(item._id) || typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity < 1)) {
      return NextResponse.json({ success: false, message: "Invalid order items" }, { status: 400 });
    }

    const client = await clientPromise;
    const items = await getVerifiedOrderItems(client.db("ecommerce"), requestedItems as Array<{ _id: string; quantity: number }>);
    const { totalPrice } = calculateOrderTotals(items);
    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ amount: totalPrice * 100, currency: "INR", receipt: `shopease-${Date.now()}` }),
    });

    if (!response.ok) throw new Error("Unable to create payment order");
    const paymentOrder: { id: string; amount: number; currency: string } = await response.json();
    return NextResponse.json({ success: true, keyId: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, paymentOrder });
  } catch (error) {
    console.error("Payment order error:", error);
    return NextResponse.json({ success: false, message: "Unable to start online payment" }, { status: 500 });
  }
}
