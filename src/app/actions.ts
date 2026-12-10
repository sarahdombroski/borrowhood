"use server";

import { deleteNotification, getNotificaitonsForUser, getUnreadCount } from "@/lib/notify";
import { getCurrentUser, requireUser } from "@/lib/session";
import { prisma } from "@/lib/prisma";
import { idSchema, idsSchema } from "@/lib/validation/schemas";
import { z } from "zod";
import { deletePushSubscriptionQuery, getSubscriptionsForUserQuery, savePushSubscriptionUpsert } from "@/lib/push-subscriptions";

export async function getNotfications() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return await getNotificaitonsForUser(user.id);
}

export async function getUnreadAction() {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  return await getUnreadCount(user.id);
}

export async function markAsReadAction(notificationIds: number[]) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const ids = idsSchema.parse(notificationIds);

  await prisma.notification.updateMany({
    where: {
      id: { in: ids },
      recipientId: user.id,
      readAt: null
    },
    data: {
      readAt: new Date()
    }
  });
}

export async function deleteNotificationAction(notificationId: number) {
  const user = await getCurrentUser();
  if (!user) throw new Error("Unauthorized");
  const id = idSchema.parse(notificationId);
  await deleteNotification(user.id, id);
}

const subSchema = z.object({
  endpoint: z.string().url().max(2000),
  keys: z.object({ p256dh: z.string().min(1), auth: z.string().min(1) }),
});

export async function savePushSubscription(input: unknown) {
  const user = await requireUser();
  const sub = subSchema.parse(input);
  await savePushSubscriptionUpsert(user.id, sub)
}

export async function removePushSubscription(endpoint: string) {
  const user = await requireUser();
  await deletePushSubscriptionQuery(user.id, endpoint);
}