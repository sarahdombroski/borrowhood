"use client";

import { Bell, BellDot, Trash, X } from "lucide-react";
import { useEffect, useState } from "react";
import {
  deleteNotificationAction,
  getNotfications,
  markAsReadAction,
} from "../actions";
import { Notification } from "../generated/prisma/client";
import { NotificationPayloads } from "@/lib/validation/notifications";
import toast from "react-hot-toast";

export function NotificationInbox() {
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const unreadCount = notifications.filter(
    (notification) => !notification.readAt
  ).length;

  useEffect(() => {
    async function loadNotifications() {
      const data = await getNotfications();
      setNotifications(data);
    }

    loadNotifications();
  }, []);

  async function closeInbox() {
    setIsOpen(false);

    const unreadIds = notifications
      .filter((notification) => !notification.readAt)
      .map((notification) => notification.id);

    if (unreadIds.length === 0) return;

    try {
      await markAsReadAction(unreadIds);

      const now = new Date();

      setNotifications((prev) =>
        prev.map((notification) =>
          unreadIds.includes(notification.id)
            ? { ...notification, readAt: now }
            : notification
        )
      );
    } catch (error) {
      console.error("Failed to mark notifications as read:", error);
      toast.error("Could not mark notifications as read");
    }
  }

  async function handleDelete(notificationId: number) {
    try {
      await deleteNotificationAction(notificationId);

      setNotifications((prev) =>
        prev.filter(
          (notification) => notification.id !== notificationId
        )
      );

      toast.success("Notification deleted");
    } catch (error) {
      console.error("Failed to delete notification:", error);
      toast.error("Could not delete notification");
    }
  }

  // Shared styling for individual notifications
  function notificationClassName(notification: Notification) {
    return `
      flex justify-between gap-3
      rounded-xl border p-3 text-sm
      text-[#514650] leading-relaxed
      ${
        notification.readAt
          ? "bg-white border-[var(--primary-color)]/10"
          : "bg-[var(--primary-color)]/[0.08] border-[var(--primary-color)]/20"
      }
    `;
  }

  // Shared icons for individual notifications
  function notificationIcons(notification: Notification) {
    return (
      <div className="flex shrink-0 flex-col items-center gap-2">
        {!notification.readAt && (
          <BellDot
            size={20}
            className="text-[var(--primary-color)]"
            aria-label="Unread notification"
          />
        )}

        <button
          onClick={() => handleDelete(notification.id)}
          aria-label="Delete notification"
          className="
            cursor-pointer rounded-lg p-1.5
            text-[var(--foreground)]
            transition-colors
            hover:bg-[var(--primary-color)]/10
            hover:text-[var(--primary-color)]
            focus-visible:ring-2
            focus-visible:ring-[var(--primary-color)]
          "
        >
          <Trash size={18} />
        </button>
      </div>
    );
  }

  // Shared date styling
  function notificationDate(notification: Notification) {
    return (
      <p className="mb-1 text-xs text-[var(--foreground)]">
        {notification.createdAt.toLocaleDateString("en-US")}
      </p>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Collapsed notification button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          aria-label={`Open notifications, ${unreadCount} unread`}
          aria-expanded={isOpen}
          className="
            relative flex h-14 w-14
            cursor-pointer items-center justify-center
            rounded-full
            bg-[var(--primary-color)]
            text-white shadow-lg
            transition-all duration-200
            hover:scale-105 hover:shadow-xl
            active:scale-95
            focus-visible:ring-2
            focus-visible:ring-[var(--primary-color)]
            focus-visible:ring-offset-2
          "
        >
          <Bell size={24} strokeWidth={1.8} />

          {unreadCount > 0 && (
            <span
              className="
                absolute -right-1 -top-1
                flex h-6 min-w-6 items-center
                justify-center rounded-full
                border-2 border-[var(--background)]
                bg-[var(--blue-color)]
                px-1 text-xs font-bold text-gray-800
              "
            >
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>
      )}

      {/* Expanded notification inbox */}
      {isOpen && (
        <section
          aria-label="Notifications"
          className="
            flex w-[340px] max-w-[calc(100vw-3rem)]
            max-h-[75dvh] flex-col
            overflow-hidden rounded-2xl
            border border-[var(--primary-color)]/30
            bg-[#fffcf8] shadow-xl
          "
        >
          {/* Inbox header */}
          <div
            className="
              flex shrink-0 items-center justify-between
              bg-[var(--primary-color)]
              px-4 py-3 text-white
            "
          >
            <div>
              <div className="flex items-center gap-2">
                <Bell size={18} />

                <h2 className="font-semibold">
                  Notifications
                </h2>
              </div>

              {unreadCount > 0 && (
                <p className="mt-1 text-xs text-white/80">
                  {unreadCount} unread
                  {unreadCount === 1
                    ? " notification"
                    : " notifications"}
                </p>
              )}
            </div>

            <button
              onClick={closeInbox}
              aria-label="Close notifications"
              className="
                cursor-pointer rounded-full p-2
                transition-colors hover:bg-white/20
                focus-visible:ring-2
                focus-visible:ring-white
              "
            >
              <X size={20} />
            </button>
          </div>

          {/* Notification list */}
          <ul className="min-h-0 space-y-2 overflow-y-auto p-3">
            {/* Empty inbox */}
            {notifications.length === 0 && (
              <li
                className="
                  flex flex-col items-center
                  gap-3 px-4 py-8 text-center
                "
              >
                <div
                  className="
                    flex h-14 w-14 items-center
                    justify-center rounded-full
                    bg-[var(--primary-color)]/10
                    text-[var(--primary-color)]
                  "
                >
                  <Bell size={26} strokeWidth={1.5} />
                </div>

                <h3 className="font-semibold text-[var(--primary-color)]">
                  You&apos;re all caught up!
                </h3>

                <p className="text-sm text-[var(--foreground)]">
                  New notifications will appear here when
                  there&apos;s something to share.
                </p>
              </li>
            )}

            {/* Individual notifications */}
            {notifications.map((notification) => {
              if (notification.type === "EARLY_RETURN_REQUESTED") {
                const payload =
                  notification.payload as NotificationPayloads["EARLY_RETURN_REQUESTED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        {payload.owner} has requested an early
                        return {payload.itemName}. If possible,
                        please return the item as soon as you can.
                      </p>

                      <p className="mt-1">{payload.message}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_PREEMPTED") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_PREEMPTED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Reservation on {payload.itemName} has been
                        preempted by {payload.preemptedBy}.
                      </p>

                      <p className="mt-1">{payload.reason}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_PENDING") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_PENDING"];

                const start = new Date(payload.start);
                const end = new Date(payload.end);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        {payload.requester} has requested to reserve{" "}
                        {payload.itemName} from{" "}
                        {start.toLocaleDateString()} to{" "}
                        {end.toLocaleDateString()} and are awaiting
                        your approval.
                      </p>

                      <p className="mt-1">{payload.message}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_APPROVED") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_APPROVED"];

                const start = new Date(payload.start);
                const end = new Date(payload.end);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your reservation on {payload.itemName} from{" "}
                        {start.toLocaleDateString()} to{" "}
                        {end.toLocaleDateString()} has been
                        approved. Don&apos;t forget to pick it up!
                      </p>

                      <p className="mt-1">{payload.message}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_DENIED") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_DENIED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        We&apos;re sorry, but your reservation on{" "}
                        {payload.itemName} has been denied.
                      </p>

                      <p className="mt-1">{payload.reason}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_CANCELLED") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_CANCELLED"];

                const start = new Date(payload.originalStart);
                const end = new Date(payload.originalEnd);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        {payload.originalBorrower}&apos;s reservation
                        on {payload.itemName} from{" "}
                        {start.toLocaleDateString()} to{" "}
                        {end.toLocaleDateString()} has been cancelled.
                      </p>

                      <p className="mt-1">{payload.reason}</p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "RESERVATION_EXPIRED") {
                const payload =
                  notification.payload as NotificationPayloads["RESERVATION_EXPIRED"];

                const start = new Date(payload.originalStart);
                const end = new Date(payload.originalEnd);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your reservation on {payload.itemName} from{" "}
                        {start.toLocaleDateString()} to{" "}
                        {end.toLocaleDateString()} has expired.
                      </p>

                      <p className="mt-1">
                        Try reaching out to the owner or submit
                        the request again.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "PICKUP_REMINDER") {
                const payload =
                  notification.payload as NotificationPayloads["PICKUP_REMINDER"];

                const start = new Date(payload.originalStart);
                const end = new Date(payload.originalEnd);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your reservation on {payload.itemName} begins
                        at {start.toLocaleDateString()}. Don&apos;t
                        forget to pick it up!
                      </p>

                      <p className="mt-1">
                        The reservation ends on{" "}
                        {end.toLocaleDateString()}.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "OVERDUE_NUDGE") {
                const payload =
                  notification.payload as NotificationPayloads["OVERDUE_NUDGE"];

                const end = new Date(payload.originalEnd);

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your reservation on {payload.itemName} ended
                        on {end.toLocaleDateString()}. Please return
                        it to its owner.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "GROUP_JOIN_REQUESTED") {
                const payload =
                  notification.payload as NotificationPayloads["GROUP_JOIN_REQUESTED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        {payload.requester} has requested to join{" "}
                        {payload.groupName}.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "GROUP_JOIN_APPROVED") {
                const payload =
                  notification.payload as NotificationPayloads["GROUP_JOIN_APPROVED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your request to join {payload.groupName} has
                        been approved.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              if (notification.type === "GROUP_JOIN_DENIED") {
                const payload =
                  notification.payload as NotificationPayloads["GROUP_JOIN_DENIED"];

                return (
                  <li
                    key={notification.id}
                    className={notificationClassName(notification)}
                  >
                    <div className="min-w-0 break-words">
                      {notificationDate(notification)}

                      <p>
                        Your request to join {payload.groupName} has
                        been denied.
                      </p>
                    </div>

                    {notificationIcons(notification)}
                  </li>
                );
              }

              return null;
            })}
          </ul>
        </section>
      )}
    </div>
  );
}