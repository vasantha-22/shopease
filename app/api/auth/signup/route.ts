import { NextResponse } from "next/server";
import { MongoServerError } from "mongodb";
import clientPromise from "@/lib/mongodb";
import { createSession, hashPassword, isStrongPassword, isValidEmail } from "@/lib/auth";

export async function POST(request: Request) {
  try {
    const body: { name?: unknown; email?: unknown; password?: unknown } = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!name || !isValidEmail(email) || !isStrongPassword(password)) {
      return NextResponse.json({ success: false, message: "Enter a name, valid email, and a strong password (min 8 chars with uppercase, lowercase, number, and symbol)" }, { status: 400 });
    }

    const client = await clientPromise;
    const users = client.db("ecommerce").collection("users");
    await users.createIndex({ email: 1 }, { unique: true });
    if (await users.findOne({ email })) {
      return NextResponse.json({ success: false, message: "An account with this email already exists" }, { status: 409 });
    }

    const result = await users.insertOne({ name, email, passwordHash: hashPassword(password), role: "user", createdAt: new Date() });
    await createSession(result.insertedId);

    return NextResponse.json({ success: true, user: { id: result.insertedId.toString(), name, email, role: "user" } }, { status: 201 });
  } catch (error) {
    if (error instanceof MongoServerError && error.code === 11000) {
      return NextResponse.json({ success: false, message: "An account with this email already exists" }, { status: 409 });
    }
    console.error("Signup error:", error);
    return NextResponse.json({ success: false, message: "Unable to create account" }, { status: 500 });
  }
}
