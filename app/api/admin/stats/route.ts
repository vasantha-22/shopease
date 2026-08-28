import { NextResponse } from "next/server";
import { getAdminUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";

type StatsResponse = {
  totalProducts: number;
  totalOrders: number;
  totalUsers: number;
  totalRevenue: number;
  orderStatusCounts: Record<string, number>;
  recentOrders: Array<{
    _id: string;
    customerName: string;
    customerEmail: string;
    totalItems: number;
    totalPrice: number;
    status: string;
    paymentMethod?: string;
    paymentStatus?: string;
    createdAt: string;
  }>;
  topProducts: Array<{
    productId: string;
    name: string;
    totalSold: number;
    totalRevenue: number;
  }>;
};

export async function GET() {
  if (!await getAdminUser()) {
    return NextResponse.json({ success: false, message: "Admin access required" }, { status: 403 });
  }

  try {
    const db = (await clientPromise).db("ecommerce");

    const [
      totalProducts,
      totalOrders,
      totalUsers,
      revenueResult,
      statusCountsCursor,
      recentOrdersCursor,
      topProductsCursor,
    ] = await Promise.all([
      db.collection("products").countDocuments(),
      db.collection("orders").countDocuments(),
      db.collection("users").countDocuments(),
      db.collection("orders").aggregate([{ $group: { _id: null, total: { $sum: "$totalPrice" } } }]).toArray(),
      db.collection("orders").aggregate([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ]).toArray(),
      db.collection("orders")
        .find({}, {
          projection: {
            customer: { name: 1, email: 1 },
            totalItems: 1,
            totalPrice: 1,
            status: 1,
            paymentMethod: 1,
            paymentStatus: 1,
            createdAt: 1,
          },
        })
        .sort({ createdAt: -1 })
        .limit(8)
        .toArray(),
      db.collection("orders").aggregate([
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.name" },
            totalSold: { $sum: "$items.quantity" },
            totalRevenue: { $sum: { $multiply: ["$items.price", "$items.quantity"] } },
          },
        },
        { $sort: { totalSold: -1 } },
        { $limit: 5 },
      ]).toArray(),
    ]);

    const orderStatusCounts: Record<string, number> = {};
    for (const entry of statusCountsCursor) {
      orderStatusCounts[entry._id] = entry.count;
    }

    const recentOrders = recentOrdersCursor.map((order) => ({
      _id: order._id.toString(),
      customerName: order.customer?.name || "Guest",
      customerEmail: order.customer?.email || "",
      totalItems: order.totalItems,
      totalPrice: order.totalPrice,
      status: order.status,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      createdAt: order.createdAt.toISOString(),
    }));

    const topProducts = topProductsCursor.map((product) => ({
      productId: product._id.toString(),
      name: product.name || "Unknown",
      totalSold: product.totalSold,
      totalRevenue: product.totalRevenue,
    }));

    const stats: StatsResponse = {
      totalProducts,
      totalOrders,
      totalUsers,
      totalRevenue: revenueResult[0]?.total || 0,
      orderStatusCounts,
      recentOrders,
      topProducts,
    };

    return NextResponse.json({ success: true, stats });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json({ success: false, message: "Unable to load dashboard statistics" }, { status: 500 });
  }
}
