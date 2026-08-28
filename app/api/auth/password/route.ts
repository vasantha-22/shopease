import { NextResponse } from "next/server";
import { getAuthenticatedUser, verifyPassword, hashPassword, isStrongPassword } from "@/lib/auth";

export async function PATCH(request: Request) {
  try {
    const authenticatedUser = await getAuthenticatedUser();
    if (!authenticatedUser) return NextResponse.json({ success: false, message: "Not authenticated" }, { status: 401 });

    const body: { currentPassword?: unknown; newPassword?: unknown } = await request.json();
    const currentPassword = typeof body.currentPassword === "string" ? body.currentPassword : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ success: false, message: "Current password and new password are required" }, { status: 400 });
    }

    if (!isStrongPassword(newPassword)) {
      return NextResponse.json({ success: false, message: "New password must be at least 8 characters with uppercase, lowercase, number, and symbol" }, { status: 400 });
    }

    const client = await (await import("@/lib/mongodb")).default;
    const users = client.db("ecommerce").collection("users");

    const user = await users.findOne(
      { _id: new (await import("mongodb")).ObjectId(authenticatedUser.id) },
      { projection: { passwordHash: 1 } }
    );

    if (!user || !verifyPassword(currentPassword, user.passwordHash)) {
      return NextResponse.json({ success: false, message: "Current password is incorrect" }, { status: 401 });
    }

    await users.updateOne(
      { _id: new (await import("mongodb")).ObjectId(authenticatedUser.id) },
      { $set: { passwordHash: hashPassword(newPassword) } }
    );

    return NextResponse.json({ success: true, message: "Password updated successfully" });
  } catch (error) {
    console.error("Password update error:", error);
    return NextResponse.json({ success: false, message: "Unable to update password" }, { status: 500 });
  }
}
