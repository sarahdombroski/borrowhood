"use client";

import { useEffect } from "react";
import { saveSchedule } from "@/lib/offline-store";

export function SaveOffline({ userId, data }: { userId: string; data: unknown }) {
  useEffect(() => {
    localStorage.setItem("bh-last-user", userId);
    saveSchedule(userId, data).catch(console.error);
  }, [userId, data]);
  return null;
}