import { prisma } from "@/lib/prisma";

export async function savePushSubscriptionUpsert(
  userId: string, 
  subscription: {
    endpoint: string; keys: { p256dh: string; auth: string; };
  }) {
  return await prisma.push_Subscriptions.upsert({
    where: {
      endpoint: subscription.endpoint,
    },
    update: {
      userId,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
    create: {
      userId,
      endpoint: subscription.endpoint,
      p256dh: subscription.keys.p256dh,
      auth: subscription.keys.auth,
    },
  });
}

export async function deletePushSubscriptionQuery(userId: string, endpoint: string) {
  return await prisma.push_Subscriptions.delete({
    where: {
      endpoint: endpoint,
      userId: userId
    }
  })
}

export async function getSubscriptionsForUserQuery(userId: string) {
  return await prisma.push_Subscriptions.findMany({
    where: { userId: userId }
  });
}