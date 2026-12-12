"use client";
import { useEffect, useState } from "react";
import { savePushSubscription } from "../actions";
import toast from "react-hot-toast";
import { Bell } from "lucide-react";

function urlBase64ToUint8Array(base64: string) {
  const padding = "=".repeat((4 - (base64.length % 4)) % 4);
  const b64 = (base64 + padding).replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
}

type State = "loading" | "unsupported" | "needs-install" | "denied" | "off" | "on";

export function EnableNotifications() {
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    (async () => {
      const standalone =
        window.matchMedia("(display-mode: standalone)").matches ||
        (navigator as Navigator & { standalone?: boolean }).standalone === true;
      if (!standalone) return;
      const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);

      // On iOS, PushManager only exists in the installed home screen app
      if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
        return setState(isIOS && !standalone ? "needs-install" : "unsupported");
      }
      if (Notification.permission === "denied") return setState("denied");

      const reg = await navigator.serviceWorker.ready;
      const existing = await reg.pushManager.getSubscription();
      setState(existing && Notification.permission === "granted" ? "on" : "off");
    })();
  }, []);

  async function enable() {
    // Must run directly from the click, so no awaits before requestPermission
    const permission = await Notification.requestPermission();
    if (permission !== "granted") return setState(permission === "denied" ? "denied" : "off");

    const reg = await navigator.serviceWorker.ready;
    const sub =
      (await reg.pushManager.getSubscription()) ??
      (await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY!),
      }));

    try {
      await savePushSubscription(sub.toJSON());
      setState("on");
      toast.success("Notifications enabled");
    } catch {
      toast.error("Could not enable notifications");
    }
  }

  if (state === "loading") return null;
  if (state === "unsupported") return <p>Notifications aren&apos;t supported in this browser.</p>;
  if (state === "needs-install")
    return <p>To get notifications on iPhone, add Borrowhood to your Home Screen and open it from there.</p>;
  if (state === "denied")
    return <p>Notifications are blocked. Turn them on in your device&apos;s settings for this app.</p>;
  if (state === "on") return <p>Notifications are on for this device.</p>;
  return (
      <div className="mt-5 flex items-center justify-between rounded-2xl border border-[var(--primary-color)]/10 bg-white/70 px-4 py-3 text-sm text-[var(--foreground)] shadow-sm sm:px-5">
        <div className="flex items-center gap-3">
          <Bell size={18} className="text-[var(--primary-color)]" aria-hidden="true" />
          <button
            type="button"
            onClick={enable}
          >
            Enable notifications
          </button>
        </div>
        <span className="text-xs text-[var(--foreground)]/70 sm:block">
          Stay in the loop on activity
        </span>
      </div>
  );
}
