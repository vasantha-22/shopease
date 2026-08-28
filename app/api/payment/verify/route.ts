import { createHmac, timingSafeEqual } from "node:crypto";
import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";
import { calculateOrderTotals, getVerifiedOrderItems } from "@/lib/order-service";

type VerifyRequest = {
  razorpay_order_id?: unknown;
  razorpay_payment_id?: unknown;
  razorpay_signature?: unknown;
  customer?: Record<string, unknown>;
  items?: Array<{ _id?: unknown; quantity?: unknown }>;
};

function validText(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: Request) {
  const user = await getAuthenticatedUser();
  if (!user) return NextResponse.json({ success: false, message: "Login required" }, { status: 401 });
  if (!process.env.RAZORPAY_KEY_SECRET || !process.env.RAZORPAY_KEY_ID) return NextResponse.json({ success: false, message: "Online payments are not configured" }, { status: 503 });

  try {
    const body: VerifyRequest = await request.json();
    const paymentFields = [body.razorpay_order_id, body.razorpay_payment_id, body.razorpay_signature];
    if (paymentFields.some((field) => !validText(field))) return NextResponse.json({ success: false, message: "Invalid payment verification data" }, { status: 400 });
    const requestedItems = body.items || [];
    if (!requestedItems.length || requestedItems.some((item) => typeof item._id !== "string" || !ObjectId.isValid(item._id) || typeof item.quantity !== "number" || !Number.isInteger(item.quantity) || item.quantity < 1)) return NextResponse.json({ success: false, message: "Invalid order items" }, { status: 400 });
    const customer = body.customer;
    const customerFields = [customer?.name, customer?.email, customer?.phone, customer?.address, customer?.city, customer?.state, customer?.postalCode, customer?.country];
    if (!customer || customerFields.some((field) => !validText(field))) return NextResponse.json({ success: false, message: "Customer information is required" }, { status: 400 });

    const expectedSignature = createHmac("sha256", process.env.RAZORPAY_KEY_SECRET).update(`${body.razorpay_order_id}|${body.razorpay_payment_id}`).digest("hex");
    const actualSignature = Buffer.from(body.razorpay_signature as string, "utf8");
    const expectedBuffer = Buffer.from(expectedSignature, "utf8");
    if (actualSignature.length !== expectedBuffer.length || !timingSafeEqual(actualSignature, expectedBuffer)) return NextResponse.json({ success: false, message: "Payment verification failed" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("ecommerce");
    const existingOrder = await db.collection("orders").findOne({ paymentId: body.razorpay_payment_id });
    if (existingOrder) {
      return NextResponse.json({ success: true, orderId: existingOrder._id.toString(), totalPrice: existingOrder.totalPrice });
    }
    const items = await getVerifiedOrderItems(db, requestedItems as Array<{ _id: string; quantity: number }>);
    const { totalItems, totalPrice } = calculateOrderTotals(items);
    const paymentOrderResponse = await fetch(`https://api.razorpay.com/v1/orders/${body.razorpay_order_id}`, { headers: { Authorization: `Basic ${Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64")}` } });
    if (!paymentOrderResponse.ok) return NextResponse.json({ success: false, message: "Payment order could not be confirmed" }, { status: 400 });
    const paymentOrderData: { amount: number; currency: string } = await paymentOrderResponse.json();
    if (paymentOrderData.amount !== totalPrice * 100 || paymentOrderData.currency !== "INR") return NextResponse.json({ success: false, message: "Payment amount could not be verified" }, { status: 400 });

    const result = await db.collection("orders").insertOne({ userId: new ObjectId(user.id), customer: { name: (customer.name as string).trim(), email: (customer.email as string).trim(), phone: (customer.phone as string).trim() }, shippingAddress: { address: (customer.address as string).trim(), city: (customer.city as string).trim(), state: (customer.state as string).trim(), postalCode: (customer.postalCode as string).trim(), country: (customer.country as string).trim() }, items, totalItems, totalPrice, paymentMethod: "Online Payment", paymentStatus: "Paid", paymentId: body.razorpay_payment_id, status: "pending", createdAt: new Date() });
    return NextResponse.json({ success: true, orderId: result.insertedId.toString(), totalPrice });
  } catch (error) {
    console.error("Payment verification error:", error);
    return NextResponse.json({ success: false, message: "Unable to verify payment" }, { status: 500 });
  }
}
