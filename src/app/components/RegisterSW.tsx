"use client";

import { useEffect } from "react";

export function RegisterSW() {
  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;

    if (process.env.NODE_ENV !== "production") {
      // A service worker must not cache Next's development chunks. Those
      // chunks can change at the same URL and cause hydration mismatches.
      void navigator.serviceWorker.getRegistrations().then(async (registrations) => {
        await Promise.all(registrations.map((registration) => registration.unregister()));

        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => key.startsWith("bh-shell-"))
            .map((key) => caches.delete(key))
        );
      });
      return;
    }

    void navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" });
  }, []);

  return null;
}
