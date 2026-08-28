import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { createPasswordReset, isValidEmail } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: { email?: unknown } = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";

    if (!isValidEmail(email)) {
      return NextResponse.json({ success: false, message: "Enter a valid email address" }, { status: 400 });
    }

    const client = await clientPromise;
    const user = await client.db("ecommerce").collection("users").findOne({ email });

    if (user) {
      await createPasswordReset(user._id);
    }

    return NextResponse.json({ success: true, message: "If an account exists with this email, password reset instructions have been generated." });
  } catch (error) {
    console.error("Forgot password error:", error);
    return NextResponse.json({ success: false, message: "Unable to process request" }, { status: 500 });
  }
}
