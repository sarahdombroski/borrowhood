import * as webpush from "web-push";
import { deletePushSubscriptionQuery, getSubscriptionsForUserQuery } from "./push-subscriptions";

let configured = false;
function init() {
  if (configured) return;
  webpush.setVapidDetails(
    process.env.VAPID_SUBJECT!,
    process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!,
    process.env.VAPID_PRIVATE_KEY!
  );
  configured = true;
}

type Payload = { title: string; body: string; url?: string; tag?: string };

export async function sendPushToUser(userId: string, payload: Payload) {
  init();
  const subs = await getSubscriptionsForUserQuery(userId);
  if (!subs) return;

  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 } // drop it if the device can't be reached within an hour
        );
      } catch (err: any) {
        if (err.statusCode === 404 || err.statusCode === 410) {
          await deletePushSubscriptionQuery(userId, s.endpoint); // the subscription is dead
        } else {
          console.error("push failed", err.statusCode, err.body);
        }
      }
    })
  );
}