"use client";
import { Bell, BellDot, Trash } from "lucide-react";
import { useEffect, useState } from "react";
import { deleteNotificationAction, getNotfications, markAsReadAction } from "../actions";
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
            ? {...notification, readAt: now }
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
        prev.filter((notification) => notification.id !== notificationId)
      );
      toast.success("Notification deleted");
    } catch (error) {
      console.error("Failed to delete notification:", error);
      toast.error("Could not delete notification");
    }
  }

  return (
   <div className="fixed bottom-6 right-6 z-50 max-h-[75vh] max-w-[300px] rounded-lg shadow-xl">
    {!isOpen && (
      <button onClick={() => setIsOpen(true)} className="flex -space-x-0.75">
        <Bell color="#9E643C" />
        <p className="text-xs text-[#9E643C]">{unreadCount}</p>
      </button>
    )}
    {isOpen && (
      <ul className="bg-[#8ACDEA]">
        {notifications.map((notification) => {
          if (notification.type === "EARLY_RETURN_REQUESTED") {
            const payload = notification.payload as NotificationPayloads["EARLY_RETURN_REQUESTED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                  <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                  <p>{payload.owner} has requested an early return {payload.itemName}. If possible, please return the item as soon as you can.</p>
                  <p>{payload.message}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_PREEMPTED") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_PREEMPTED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>Reservation on {payload.itemName} has been preempted by {payload.preemptedBy}.</p>
                <p>{payload.reason}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_PENDING") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_PENDING"];
            const start = new Date(payload.start);
            const end = new Date(payload.end);
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>{payload.requester} has requested to reserve {payload.itemName} from {start.toLocaleDateString()} to {end.toLocaleDateString()} and are awaiting your approval.</p>
                <p>{payload.message}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_APPROVED") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_APPROVED"];
            const start = new Date(payload.start)
            const end = new Date(payload.end)
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>Your reservation on {payload.itemName} from {start.toLocaleDateString()} to {end.toLocaleDateString()} has been approved. Don&apos;t forget to pick it up!</p>
                <p>{payload.message}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_DENIED") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_DENIED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>We&apos;re sorry, but your reservation on {payload.itemName} has been denied.</p>
                <p>{payload.reason}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_CANCELLED") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_CANCELLED"];
            const start = new Date(payload.originalStart)
            const end = new Date(payload.originalEnd)
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>{payload.originalBorrower}&apos;s reservation on {payload.itemName} from {start.toLocaleDateString()} to {end.toLocaleDateString()} has been cancelled.</p>
                <p>{payload.reason}</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "RESERVATION_EXPIRED") {
            const payload = notification.payload as NotificationPayloads["RESERVATION_EXPIRED"];
            const start = new Date(payload.originalStart)
            const end = new Date(payload.originalEnd)
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>Your reservation on {payload.itemName} from {start.toLocaleDateString()} to {end.toLocaleDateString()} has expired.</p>
                <p>Try reaching out to the owner or submit the request again.</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "PICKUP_REMINDER") {
            const payload = notification.payload as NotificationPayloads["PICKUP_REMINDER"];
            const start = new Date(payload.originalStart)
            const end = new Date(payload.originalEnd)
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>Your reservation on {payload.itemName} begins at {start.toLocaleDateString()}. Don&apos;t forget to pick it up!</p>
                <p>The reservation ends on {end.toLocaleDateString()}.</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "OVERDUE_NUDGE") {
            const payload = notification.payload as NotificationPayloads["OVERDUE_NUDGE"];
            const end = new Date(payload.originalEnd)
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                <p>Your reservation on {payload.itemName} ended on {end.toLocaleDateString()}. Please return it to it&apos;s owner.</p>
                </div>
                <div>
                  {!notification.readAt && (
                    <BellDot size={25} className="min-w-[25px]" />
                  )}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "GROUP_JOIN_REQUESTED") {
            const payload = notification.payload as NotificationPayloads["GROUP_JOIN_REQUESTED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                  <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                  <p>{payload.requester} has requested to join {payload.groupName}.</p>
                </div>
                <div>
                  {!notification.readAt && <BellDot size={25} className="min-w-[25px]" />}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "GROUP_JOIN_APPROVED") {
            const payload = notification.payload as NotificationPayloads["GROUP_JOIN_APPROVED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                  <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                  <p>Your request to join {payload.groupName} has been approved.</p>
                </div>
                <div>
                  {!notification.readAt && <BellDot size={25} className="min-w-[25px]" />}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
          if (notification.type === "GROUP_JOIN_DENIED") {
            const payload = notification.payload as NotificationPayloads["GROUP_JOIN_DENIED"];
            return (
              <li key={notification.id} className="border text-sm flex">
                <div>
                  <p>{notification.createdAt.toLocaleDateString('en-US')}</p>
                  <p>Your request to join {payload.groupName} has been denied.</p>
                </div>
                <div>
                  {!notification.readAt && <BellDot size={25} className="min-w-[25px]" />}
                  <button onClick={() => handleDelete(notification.id)}><Trash size={25} className="min-w-[25px]" /></button>
                </div>
              </li>
            )
          }
        })}
        <li className="text-right pr-2"><button onClick={closeInbox}>Close</button></li>
      </ul>
    )}
   </div> 
  )
}
