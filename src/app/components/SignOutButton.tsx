"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearOfflineData } from "@/lib/offline-store";
import { removePushSubscription } from "../actions";

export default function SignOutButton() {
  const router = useRouter();

  async function onClick() {
    try {
      await clearOfflineData();
      const reg = await navigator.serviceWorker?.getRegistration();
      const sub = await reg?.pushManager.getSubscription();
      if (sub) {
        await removePushSubscription(sub.endpoint); // needs the session, so do it before signOut
        await sub.unsubscribe();
      }
    } catch (e) {
      console.error("failed to clear offline data", e);
    }
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push("/login");
          router.refresh();
        },
      },
    });
  }

  return <button onClick={onClick}>Sign out</button>;
}