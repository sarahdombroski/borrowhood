"use client";
import { useEffect, useState } from "react";

export function SwDebug() {
  const [info, setInfo] = useState("checking…");
  useEffect(() => {
    (async () => {
      const reg = await navigator.serviceWorker?.getRegistration();
      const keys = await caches.keys();
      const hasOffline = keys.length
        ? !!(await (await caches.open(keys[0])).match("/offline.html"))
        : false;
      setInfo(
        `registered: ${!!reg} | active: ${reg?.active?.state} | controlled: ${!!navigator.serviceWorker.controller} | caches: ${keys.join(",")} | /offline cached: ${hasOffline}`
      );
    })();
  }, []);
  return <p style={{ fontSize: 12 }}>{info}</p>;
}