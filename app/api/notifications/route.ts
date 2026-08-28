import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function GET() {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    const notifications = await client
      .db("ecommerce")
      .collection("notifications")
      .find({ userId: new ObjectId(authenticatedUser.id) })
      .sort({ createdAt: -1 })
      .limit(50)
      .toArray();

    const safeNotifications = notifications.map((notification) => ({
      _id: notification._id.toString(),
      orderId: notification.orderId?.toString() || "",
      message: notification.message,
      type: notification.type,
      read: notification.read,
      createdAt: notification.createdAt.toISOString(),
    }));

    const unreadCount = safeNotifications.filter((notification) => !notification.read).length;

    return NextResponse.json({ success: true, notifications: safeNotifications, unreadCount });
  } catch (error) {
    console.error("Notifications fetch error:", error);
    return NextResponse.json({ success: false, message: "Unable to load notifications" }, { status: 500 });
  }
}

export async function PATCH() {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
  }

  try {
    const client = await clientPromise;
    await client.db("ecommerce").collection("notifications").updateMany(
      { userId: new ObjectId(authenticatedUser.id), read: false },
      { $set: { read: true } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notifications update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update notifications" }, { status: 500 });
  }
}
