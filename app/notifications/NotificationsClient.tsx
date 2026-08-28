"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

export default function NotificationsClient() {
  const { notifications, unreadCount, markNotificationAsRead, markAllNotificationsAsRead, fetchNotifications } = useAuth();

  useEffect(() => {
    fetchNotifications().catch(() => {
      // silent fail
    });
  }, [fetchNotifications]);

  useEffect(() => {
    markAllNotificationsAsRead().catch(() => {
      // silent fail
    });
  }, [markAllNotificationsAsRead]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Notifications</h1>
          <p className="mt-1 text-sm text-slate-500">Stay updated on your order status changes.</p>
        </div>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={() => markAllNotificationsAsRead()}
            className="shrink-0 rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-slate-300"
          >
            Mark all as read
          </button>
        )}
      </div>

      <div className="mt-8 space-y-4">
        {notifications.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-white p-10 text-center shadow-sm">
            <p className="text-sm text-slate-500">No notifications yet.</p>
          </div>
        ) : (
          notifications.map((notification) => (
            <Link
              key={notification._id}
              href={`/orders/${notification.orderId}`}
              className={`flex flex-col gap-2 rounded-2xl border bg-white p-5 shadow-sm transition hover:border-slate-300 ${
                notification.read ? "border-slate-200" : "border-amber-200 bg-amber-50/40"
              }`}
              onClick={async () => {
                if (!notification.read) {
                  await markNotificationAsRead(notification._id);
                }
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between">
                <p className="text-sm font-semibold text-slate-900">{notification.message}</p>
                <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                  notification.read ? "bg-slate-100 text-slate-500" : "bg-amber-100 text-amber-700"
                }`}>
                  {notification.read ? "Read" : "Unread"}
                </span>
              </div>
              <div className="flex flex-col gap-1 text-xs text-slate-500 sm:flex-row sm:gap-4">
                <span>Order #{notification.orderId || "N/A"}</span>
                <span>{new Date(notification.createdAt).toLocaleString()}</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
