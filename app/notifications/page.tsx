import { redirect } from "next/navigation";
import { getAuthenticatedUser } from "@/lib/auth";
import NotificationsClient from "./NotificationsClient";

export default async function NotificationsPage() {
  const authenticatedUser = await getAuthenticatedUser();
  if (!authenticatedUser) {
    redirect("/login");
  }

  return <NotificationsClient />;
}
