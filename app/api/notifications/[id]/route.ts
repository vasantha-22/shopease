import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";
import clientPromise from "@/lib/mongodb";
import { ObjectId } from "mongodb";

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
  }

  const { id } = await params;

  if (!id) {
    return NextResponse.json({ success: false, message: "Notification ID is required" }, { status: 400 });
  }

  try {
    const client = await clientPromise;
    const result = await client.db("ecommerce").collection("notifications").updateOne(
      { _id: new ObjectId(id), userId: new ObjectId(authenticatedUser.id) },
      { $set: { read: true } }
    );

    if (!result.matchedCount) {
      return NextResponse.json({ success: false, message: "Notification not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Notification update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update notification" }, { status: 500 });
  }
}
