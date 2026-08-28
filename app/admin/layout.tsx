import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getAuthenticatedUser();

  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/");

  return children;
}
