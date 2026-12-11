import { Notification, NotificationType, Prisma } from "@/app/generated/prisma/client";
import { prisma } from "./prisma";
import { sendPushToUser } from "./push";
import { NotificationPayloads } from "./validation/notifications";

function formatDate(value: string | Date) {
  return new Date(value).toLocaleDateString();
}

function appendOptionalMessage(message: string | null) {
  return message ? ` ${message}` : "";
}

function getNotificationUrl(notification: Notification) {
  if (notification.type.startsWith("GROUP_JOIN_")) {
    const payload = notification.payload as { groupId: number };
    return `/groups/${payload.groupId}`;
  }
  return "/reservations";
}

function getNotificationBody(notification: Notification) {
  switch (notification.type) {
    case "EARLY_RETURN_REQUESTED": {
      const payload = notification.payload as NotificationPayloads["EARLY_RETURN_REQUESTED"];
      return `${payload.owner} has requested an early return ${payload.itemName}. If possible, please return the item as soon as you can.${appendOptionalMessage(payload.message)}`;
    }
    case "RESERVATION_PREEMPTED": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_PREEMPTED"];
      return `Reservation on ${payload.itemName} has been preempted by ${payload.preemptedBy}.${appendOptionalMessage(payload.reason)}`;
    }
    case "RESERVATION_PENDING": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_PENDING"];
      return `${payload.requester} has requested to reserve ${payload.itemName} from ${formatDate(payload.start)} to ${formatDate(payload.end)} and are awaiting your approval.${appendOptionalMessage(payload.message)}`;
    }
    case "RESERVATION_APPROVED": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_APPROVED"];
      return `Your reservation on ${payload.itemName} from ${formatDate(payload.start)} to ${formatDate(payload.end)} has been approved. Don't forget to pick it up!${appendOptionalMessage(payload.message)}`;
    }
    case "RESERVATION_DENIED": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_DENIED"];
      return `We're sorry, but your reservation on ${payload.itemName} has been denied.${appendOptionalMessage(payload.reason)}`;
    }
    case "RESERVATION_CANCELLED": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_CANCELLED"];
      return `${payload.originalBorrower}'s reservation on ${payload.itemName} from ${formatDate(payload.originalStart)} to ${formatDate(payload.originalEnd)} has been cancelled.${appendOptionalMessage(payload.reason)}`;
    }
    case "RESERVATION_EXPIRED": {
      const payload = notification.payload as NotificationPayloads["RESERVATION_EXPIRED"];
      return `Your reservation on ${payload.itemName} from ${formatDate(payload.originalStart)} to ${formatDate(payload.originalEnd)} has expired. Try reaching out to the owner or submit the request again.`;
    }
    case "PICKUP_REMINDER": {
      const payload = notification.payload as NotificationPayloads["PICKUP_REMINDER"];
      return `Your reservation on ${payload.itemName} begins at ${formatDate(payload.originalStart)}. Don't forget to pick it up! The reservation ends on ${formatDate(payload.originalEnd)}.`;
    }
    case "OVERDUE_NUDGE": {
      const payload = notification.payload as NotificationPayloads["OVERDUE_NUDGE"];
      return `Your reservation on ${payload.itemName} ended on ${formatDate(payload.originalEnd)}. Please return it to it's owner.`;
    }
    case "GROUP_JOIN_REQUESTED": {
      const payload = notification.payload as NotificationPayloads["GROUP_JOIN_REQUESTED"];
      return `${payload.requester} has requested to join ${payload.groupName}.`;
    }
    case "GROUP_JOIN_APPROVED": {
      const payload = notification.payload as NotificationPayloads["GROUP_JOIN_APPROVED"];
      return `Your request to join ${payload.groupName} has been approved.`;
    }
    case "GROUP_JOIN_DENIED": {
      const payload = notification.payload as NotificationPayloads["GROUP_JOIN_DENIED"];
      return `Your request to join ${payload.groupName} has been denied.`;
    }
  }
}

export async function createNotifications(
  tx: Prisma.TransactionClient,
  rows: {
    recipientId: string;
    reservationId?: number;
    type: NotificationType;
    payload: Prisma.InputJsonValue;
    idempotencyKey: string;
  }[]
) {
  await tx.notification.createMany({
    data: rows,
    skipDuplicates: true
  });
}

export async function notify(notification: Notification): Promise<void> {
  await sendPushToUser(notification.recipientId, {
    title: "Borrowhood",
    body: getNotificationBody(notification),
    url: getNotificationUrl(notification),
    tag: `notification-${notification.id}`
  });
  
  await prisma.notification.update({
    where: { id: notification.id },
    data: { status: "SENT", sentAt: new Date() },
  });
}

export async function dispatchPending() {
  const pending = await prisma.notification.findMany({
    where: { status: "PENDING" },
    orderBy: { createdAt: "asc" },
    take: 50,
  });

  for (const n of pending) {
    try {
      await notify(n);
    } catch (e) {
      await prisma.notification.update({
        where: { id: n.id },
        data: {
          status: "FAILED",
          attempts: { increment: 1 },
          lastError: String(e)
        },
      });
    }
  }
}

export async function getNotificaitonsForUser(userId: string) {
  return await prisma.notification.findMany({
    where: { recipientId: userId }
  });
}

export async function getUnreadCount(userId: string) {
  const notifs = await prisma.notification.findMany({
    where: { 
      recipientId: userId,
      readAt: null
    }
  });
  return notifs;
}

export async function deleteNotification(userId: string, notificationId: number) {
  return await prisma.notification.delete({
    where: { id: notificationId, recipientId: userId }
  });
}

export async function requestPreempt(
  ownerId: string,
  reservationId: number,
  message?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true },
    });
    const owner = await prisma.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Cannot find the owner.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: reservation.borrowerId,
        reservationId: reservation.id,
        type: "EARLY_RETURN_REQUESTED",
        payload: {
          itemName: reservation.item.name,
          owner: owner.name,
          message: message ?? null,
        },
        idempotencyKey: `preempt-request:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}

export async function informOfPreempt(
  ownerId: string,
  reservationId: number,
  reason?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true },
    });

    const owner = await tx.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Could not find user record.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: reservation.borrowerId,
        reservationId: reservation.id,
        type: "RESERVATION_PREEMPTED",
        payload: {
          itemName: reservation.item.name,
          originalStart: reservation.startDate.toISOString(),
          originalEnd: reservation.endDate.toISOString(),
          preemptedBy: owner.name,
          reason: reason ?? null,
        },
        idempotencyKey: `preempted:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}

export async function informOnwerOfNewReservation(
  ownerId: string,
  reservationId: number,
  message?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true, borrower: true },
    });

    const owner = await tx.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Could not find user record.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: ownerId,
        reservationId: reservation.id,
        type: "RESERVATION_PENDING",
        payload: {
          itemName: reservation.item.name,
          start: reservation.startDate.toISOString(),
          end: reservation.endDate.toISOString(),
          requester: reservation.borrower.name,
          message: message ?? null
        },
        idempotencyKey: `requested:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}

export async function informOfApproved(
  ownerId: string,
  reservationId: number,
  message?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true },
    });

    const owner = await tx.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Could not find user record.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: reservation.borrowerId,
        reservationId: reservation.id,
        type: "RESERVATION_APPROVED",
        payload: {
          itemName: reservation.item.name,
          start: reservation.startDate.toISOString(),
          end: reservation.endDate.toISOString(),
          message: message ?? null
        },
        idempotencyKey: `approved:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}

export async function informOfDenied(
  ownerId: string,
  reservationId: number,
  reason?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true },
    });

    const owner = await tx.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Could not find user record.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: reservation.borrowerId,
        reservationId: reservation.id,
        type: "RESERVATION_DENIED",
        payload: {
          itemName: reservation.item.name,
          reason: reason ?? null
        },
        idempotencyKey: `denied:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}

export async function informOfCancelled(
  ownerId: string,
  reservationId: number,
  reason?: string
) {
  await prisma.$transaction(async (tx) => {
    const reservation = await tx.reservation.findUniqueOrThrow({
      where: { id: reservationId },
      include: { item: true, borrower: true },
    });

    const owner = await tx.user.findFirst({
      where: { id: ownerId }
    });
    if (!owner) throw new Error("Could not find user record.")

    if (reservation.item.ownerId !== ownerId) {
      throw new Error("Not the item owner");
    }

    await createNotifications(tx, [
      {
        recipientId: ownerId,
        reservationId: reservation.id,
        type: "RESERVATION_CANCELLED",
        payload: {
          itemName: reservation.item.name,
          originalStart: reservation.startDate,
          originalEnd: reservation.endDate,
          originalBorrower: reservation.borrower.name,
          reason: reason ?? null
        },
        idempotencyKey: `cancelled:${reservation.id}`,
      },
    ]);
  });
  await dispatchPending();
}
