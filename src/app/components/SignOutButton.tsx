"use client";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";
import { clearOfflineData } from "@/lib/offline-store";
import { removePushSubscription } from "../actions";
import toast from "react-hot-toast";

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
    const { error } = await authClient.signOut();
    if (error) return toast.error(error.message ?? "Could not sign out");
    toast.success("Signed out");
    router.push("/login");
    router.refresh();
  }

  return <button onClick={onClick}>Sign out</button>;
}
