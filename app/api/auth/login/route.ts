import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { createSession, verifyPassword } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: { email?: unknown; password?: unknown } = await request.json();
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";
    const user = await (await clientPromise).db("ecommerce").collection("users").findOne({ email });

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json({ success: false, message: "Invalid email or password" }, { status: 401 });
    }

    await createSession(user._id);
    return NextResponse.json({ success: true, user: { id: user._id.toString(), name: user.name, email: user.email, role: user.role === "admin" ? "admin" : "user" } });
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json({ success: false, message: "Unable to log in" }, { status: 500 });
  }
}
