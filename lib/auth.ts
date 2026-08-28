import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import clientPromise from "@/lib/mongodb";

const SESSION_COOKIE = "shopease-session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;
const RESET_TTL_MS = 1000 * 60 * 60;

type SafeUser = {
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
};

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [salt, hash] = storedHash.split(":");
  if (!salt || !hash) return false;

  const derivedHash = scryptSync(password, salt, 64);
  const storedHashBuffer = Buffer.from(hash, "hex");
  return (
    storedHashBuffer.length === derivedHash.length &&
    timingSafeEqual(storedHashBuffer, derivedHash)
  );
}

function hashResetToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function generateResetToken() {
  return randomBytes(32).toString("hex");
}

export async function createPasswordReset(userId: ObjectId) {
  const token = generateResetToken();
  const client = await clientPromise;
  await client.db("ecommerce").collection("passwordResets").deleteMany({ userId });
  await client.db("ecommerce").collection("passwordResets").insertOne({
    userId,
    tokenHash: hashResetToken(token),
    expiresAt: new Date(Date.now() + RESET_TTL_MS),
    createdAt: new Date(),
  });
  return token;
}

export async function consumePasswordReset(token: string): Promise<ObjectId | null> {
  const client = await clientPromise;
  const reset = await client.db("ecommerce").collection("passwordResets").findOne({
    tokenHash: hashResetToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!reset || !reset.userId) return null;

  await client.db("ecommerce").collection("passwordResets").deleteOne({ _id: reset._id });
  return reset.userId;
}

export async function createSession(userId: ObjectId) {
  const token = randomBytes(32).toString("hex");
  const client = await clientPromise;
  await client.db("ecommerce").collection("sessions").insertOne({
    userId,
    tokenHash: hashSessionToken(token),
    expiresAt: new Date(Date.now() + SESSION_TTL_MS),
    createdAt: new Date(),
  });

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token) {
    const client = await clientPromise;
    await client
      .db("ecommerce")
      .collection("sessions")
      .deleteOne({ tokenHash: hashSessionToken(token) });
  }

  cookieStore.delete(SESSION_COOKIE);
}

export async function getAuthenticatedUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  const client = await clientPromise;
  const session = await client.db("ecommerce").collection("sessions").findOne({
    tokenHash: hashSessionToken(token),
    expiresAt: { $gt: new Date() },
  });

  if (!session || !session.userId) return null;

  const user = await client.db("ecommerce").collection("users").findOne(
    { _id: session.userId },
    { projection: { name: 1, email: 1, role: 1 } }
  );

  if (!user) return null;
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role === "admin" ? "admin" : "user",
  };
}

export async function getAdminUser() {
  const user = await getAuthenticatedUser();
  return user?.role === "admin" ? user : null;
}

export { isValidEmail, isStrongPassword } from "@/lib/validation";
export { SESSION_COOKIE };
