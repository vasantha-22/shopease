import { ObjectId } from "mongodb";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { getAuthenticatedUser, isValidEmail } from "@/lib/auth";

type OrderRequest = {
  paymentMethod?: unknown;
  customer?: {
    name?: unknown;
    email?: unknown;
    phone?: unknown;
    address?: unknown;
    city?: unknown;
    state?: unknown;
    postalCode?: unknown;
    country?: unknown;
  };
  items?: Array<{
    _id?: unknown;
    quantity?: unknown;
  }>;
};

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

export async function POST(request: Request) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    const body: OrderRequest = await request.json();
    const paymentMethod = body.paymentMethod || "COD";
    if (paymentMethod !== "COD") {
      return NextResponse.json({ success: false, message: "Use the payment endpoint for online orders" }, { status: 400 });
    }
    const customer = body.customer;
    const requestedItems = body.items;

    const customerFields = [
      customer?.name,
      customer?.email,
      customer?.phone,
      customer?.address,
      customer?.city,
      customer?.state,
      customer?.postalCode,
      customer?.country,
    ];

    if (!customer || customerFields.some((field) => !isNonEmptyString(field))) {
      return NextResponse.json(
        { success: false, message: "All customer fields are required" },
        { status: 400 }
      );
    }

    if (!isNonEmptyString(customer.email) || !isValidEmail(customer.email)) {
      return NextResponse.json(
        { success: false, message: "A valid email is required" },
        { status: 400 }
      );
    }

    if (!requestedItems?.length) {
      return NextResponse.json(
        { success: false, message: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    const items = requestedItems.map((item) => ({
      productId: item._id,
      quantity: item.quantity,
    }));

    if (
      items.some(
        (item) =>
          !isNonEmptyString(item.productId) ||
          typeof item.quantity !== "number" ||
          !Number.isInteger(item.quantity) ||
          item.quantity < 1
      )
    ) {
      return NextResponse.json(
        { success: false, message: "Invalid order items" },
        { status: 400 }
      );
    }

    const typedItems = items as Array<{ productId: string; quantity: number }>;
    const typedCustomer = customer as {
      name: string;
      email: string;
      phone: string;
      address: string;
      city: string;
      state: string;
      postalCode: string;
      country: string;
    };
    const productIds = typedItems.map((item) => item.productId);
    if (new Set(productIds).size !== productIds.length || productIds.some((id) => !ObjectId.isValid(id))) {
      return NextResponse.json(
        { success: false, message: "Invalid product IDs" },
        { status: 400 }
      );
    }

    const client = await clientPromise;
    const db = client.db("ecommerce");
    const products = await db
      .collection("products")
      .find({ _id: { $in: productIds.map((id) => new ObjectId(id)) } })
      .toArray();

    if (products.length !== productIds.length) {
      return NextResponse.json(
        { success: false, message: "One or more products were not found" },
        { status: 400 }
      );
    }

    const orderItems = typedItems.map((item) => {
      const product = products.find((candidate) => candidate._id.toString() === item.productId);

      if (!product || (typeof product.stock === "number" && item.quantity > product.stock)) {
        throw new Error("Requested quantity is unavailable");
      }

      return {
        productId: product._id.toString(),
        name: product.name,
        price: product.price,
        image: product.image || "",
        quantity: item.quantity,
      };
    });

    const totalItems = orderItems.reduce((total, item) => total + item.quantity, 0);
    const totalPrice = orderItems.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    );

    const orderDocument: Record<string, unknown> = {
      customer: {
        name: typedCustomer.name.trim(),
        email: typedCustomer.email.trim(),
        phone: typedCustomer.phone.trim(),
      },
      shippingAddress: {
        address: typedCustomer.address.trim(),
        city: typedCustomer.city.trim(),
        state: typedCustomer.state.trim(),
        postalCode: typedCustomer.postalCode.trim(),
        country: typedCustomer.country.trim(),
      },
      paymentMethod: "COD",
      paymentStatus: "Pending",
      items: orderItems,
      totalItems,
      totalPrice,
      status: "pending",
      createdAt: new Date(),
    };

    if (authenticatedUser) {
      orderDocument.userId = new ObjectId(authenticatedUser.id);
    }

    const result = await db.collection("orders").insertOne(orderDocument);

    return NextResponse.json(
      { success: true, orderId: result.insertedId.toString(), totalPrice },
      { status: 201 }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to create order";
    const status = message === "Requested quantity is unavailable" ? 400 : 500;

    console.error("Orders API error:", error);
    return NextResponse.json({ success: false, message }, { status });
  }
}

export async function GET(
  request: Request
) {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
  }

  const searchParams = new URL(request.url).searchParams;
  const orderId = searchParams.get("orderId");

  if (orderId) {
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
        { projection: { totalPrice: 1, userId: 1 } }
      );

      if (!order) {
        return NextResponse.json(
          { success: false, message: "Order not found" },
          { status: 404 }
        );
      }

      if (authenticatedUser.role !== "admin" && order.userId?.toString() !== authenticatedUser.id) {
        return NextResponse.json(
          { success: false, message: "Order not found" },
          { status: 404 }
        );
      }

      return NextResponse.json({ success: true, totalPrice: order.totalPrice });
    } catch (error) {
      console.error("Order lookup error:", error);
      return NextResponse.json(
        { success: false, message: "Failed to fetch order" },
        { status: 500 }
      );
    }
  }

  try {
    const client = await clientPromise;
    const db = client.db("ecommerce");
    const filter: Record<string, unknown> = {};

    if (authenticatedUser.role !== "admin") {
      filter.userId = new ObjectId(authenticatedUser.id);
    }

    const orders = await db
      .collection("orders")
      .find(filter, {
        projection: {
          customer: { name: 1, email: 1 },
          status: 1,
          paymentMethod: 1,
          paymentStatus: 1,
          totalItems: 1,
          totalPrice: 1,
          createdAt: 1,
        },
      })
      .sort({ createdAt: -1 })
      .toArray();

    return NextResponse.json({
      success: true,
      orders: orders.map((order) => ({
        _id: order._id.toString(),
        customerName: order.customer?.name || "",
        customerEmail: order.customer?.email || "",
        status: order.status,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        totalItems: order.totalItems,
        totalPrice: order.totalPrice,
        createdAt: order.createdAt,
      })),
    });
  } catch (error) {
    console.error("Orders history error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}
