import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { consumePasswordReset, hashPassword, isStrongPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: { token?: unknown; newPassword?: unknown } = await request.json();
    const token = typeof body.token === "string" ? body.token.trim() : "";
    const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";

    if (!token || !newPassword) {
      return NextResponse.json({ success: false, message: "Token and new password are required" }, { status: 400 });
    }

    if (!isStrongPassword(newPassword)) {
      return NextResponse.json({ success: false, message: "New password must be at least 8 characters with uppercase, lowercase, number, and symbol" }, { status: 400 });
    }

    const userId = await consumePasswordReset(token);
    if (!userId) {
      return NextResponse.json({ success: false, message: "Invalid or expired reset token" }, { status: 400 });
    }

    const client = await clientPromise;
    await client.db("ecommerce").collection("users").updateOne(
      { _id: userId },
      { $set: { passwordHash: hashPassword(newPassword) } }
    );

    return NextResponse.json({ success: true, message: "Password has been reset successfully" });
  } catch (error) {
    console.error("Reset password error:", error);
    return NextResponse.json({ success: false, message: "Unable to reset password" }, { status: 500 });
  }
}
