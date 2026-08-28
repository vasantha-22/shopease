import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  }

  try {
    const db = (await clientPromise).db("ecommerce");
    const users = await db.collection("users").find({}, { projection: { passwordHash: 0 } }).toArray();
    const orderCounts = await db.collection("orders").aggregate([
      { $match: { userId: { $exists: true, $ne: null } } },
      { $group: { _id: "$userId", count: { $sum: 1 } } },
    ]).toArray();

    const orderCountMap = new Map(orderCounts.map((entry) => [entry._id.toString(), entry.count]));

    const customers = users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
      orderCount: orderCountMap.get(user._id.toString()) || 0,
    }));

    return NextResponse.json({ success: true, customers });
  } catch (error) {
    console.error("Admin customers error:", error);
    return NextResponse.json({ success: false, message: "Unable to load customers" }, { status: 500 });
  }
}
