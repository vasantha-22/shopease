import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    return NextResponse.json(
      { success: false, message: "Not authenticated" },
      { status: 401 }
    );
  }

  const { orderId } = await params;

  if (!ObjectId.isValid(orderId)) {
    return NextResponse.json(
      { success: false, message: "Order not found" },
      { status: 404 }
    );
  }

  try {
    const client = await clientPromise;
    const order = await client
      .db("ecommerce")
      .collection("orders")
      .findOne(
      { _id: new ObjectId(orderId) },
      { projection: { userId: 1, customer: 1, shippingAddress: 1, items: 1, totalItems: 1, totalPrice: 1, paymentMethod: 1, paymentStatus: 1, status: 1, createdAt: 1 } }
    );

    if (!order) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    if (
      authenticatedUser.role !== "admin" &&
      order.userId?.toString() !== authenticatedUser.id
    ) {
      return NextResponse.json(
        { success: false, message: "Order not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        _id: order._id.toString(),
      },
    });
  } catch (error) {
    console.error("Order details error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch order" },
      { status: 500 }
    );
  }
}

const orderStatuses = ["pending", "processing", "shipped", "delivered", "cancelled"] as const;

const orderStatusMessages: Record<string, string> = {
  pending: "Your order #{orderId} has been placed and is awaiting processing.",
  processing: "Your order #{orderId} is being prepared.",
  shipped: "Your order #{orderId} has been shipped.",
  delivered: "Your order #{orderId} has been delivered.",
  cancelled: "Your order #{orderId} has been cancelled.",
};

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ orderId: string }> }
) {
  const user = await getAuthenticatedUser();
  if (!user || user.role !== "admin") return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  const { orderId } = await params;
  if (!ObjectId.isValid(orderId)) return NextResponse.json({ success: false, message: "Invalid order ID" }, { status: 400 });
  try {
    const body: { status?: unknown } = await request.json();
    if (typeof body.status !== "string" || !orderStatuses.includes(body.status as typeof orderStatuses[number])) return NextResponse.json({ success: false, message: "Invalid order status" }, { status: 400 });

    const client = await clientPromise;
    const db = client.db("ecommerce");
    const order = await db.collection("orders").findOne({ _id: new ObjectId(orderId) });
    if (!order) return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });

    const previousStatus = order.status;
    const newStatus = body.status;

    if (previousStatus === newStatus) {
      return NextResponse.json({ success: true, status: newStatus, message: "Order status unchanged" });
    }

    const result = await db.collection("orders").updateOne({ _id: new ObjectId(orderId) }, { $set: { status: newStatus } });
    if (!result.matchedCount) return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });

    if (order.userId && newStatus !== previousStatus) {
      const message = orderStatusMessages[newStatus]?.replace("{orderId}", order._id.toString());
      if (message) {
        await db.collection("notifications").insertOne({
          userId: order.userId,
          orderId: order._id,
          message,
          type: "order_status",
          read: false,
          createdAt: new Date(),
        });
      }
    }

    return NextResponse.json({ success: true, status: newStatus });
  } catch (error) {
    console.error("Admin order update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update order" }, { status: 500 });
  }
}
