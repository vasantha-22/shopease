import { ObjectId, type Db } from "mongodb";

export type RequestedOrderItem = {
  _id: string;
  quantity: number;
};

export async function getVerifiedOrderItems(
  db: Db,
  requestedItems: RequestedOrderItem[]
) {
  const productIds = requestedItems.map((item) => item._id);
  const products = await db
    .collection("products")
    .find({ _id: { $in: productIds.map((id) => new ObjectId(id)) } })
    .toArray();

  if (products.length !== productIds.length) {
    throw new Error("One or more products were not found");
  }

  return requestedItems.map((item) => {
    const product = products.find((candidate) => candidate._id.toString() === item._id);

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
}

export function calculateOrderTotals(items: Array<{ price: number; quantity: number }>) {
  return {
    totalItems: items.reduce((total, item) => total + item.quantity, 0),
    totalPrice: items.reduce((total, item) => total + item.price * item.quantity, 0),
  };
}
