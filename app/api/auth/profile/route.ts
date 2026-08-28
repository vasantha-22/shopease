import { NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth";

export async function GET() {
  try {
    const user = await getAuthenticatedUser();
    if (!user) return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });
    return NextResponse.json({ success: true, user });
  } catch (error) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ success: false, message: "Unable to load profile" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });

    const body: { name?: unknown } = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";

    if (!name) {
      return NextResponse.json({ success: false, message: "Name is required" }, { status: 400 });
    }

    const client = await (await import("@/lib/mongodb")).default;
    const users = client.db("ecommerce").collection("users");

    await users.updateOne(
      { _id: new (await import("mongodb")).ObjectId(authenticatedUser.id) },
      { $set: { name } }
    );

    const updatedUser = {
      ...authenticatedUser,
      name,
    };

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update profile" }, { status: 500 });
  }
}
