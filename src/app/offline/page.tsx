"use client";

import { loadSchedule } from "@/lib/offline-store";
import { useEffect, useState } from "react";

export default function OfflinePage() {
  const [schedule, setSchedule] = useState<any>(null);
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const userId = localStorage.getItem("bh-last-user");
      if (userId) {
        const cached = await loadSchedule(userId);
        if (cached) {
          setSchedule(cached.data);
          setSavedAt(cached.savedAt);
        }
      }
      setLoaded(true);
    })();
  }, []);

  type Row = {
    id: number;
    itemName: string;
    status: string;
    startDate: string;
    endDate: string;
    borrowerName?: string;
  };

  if (!loaded) return <p>Loading…</p>;
  
  return (
    <main>
      <h1>You&apos;re offline</h1>
      <p>{savedAt && `Last updated ${new Date(savedAt).toLocaleTimeString()}`}</p>

      {schedule ? (
      <>
        <h2>My reservations</h2>
        <ul>
          {(schedule.mine as Row[]).map((r) => (
            <li key={r.id}>
              {r.itemName} - {r.status}
              <br />
              {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
            </li>
          ))}
        </ul>

        <h2>Reservations on my items</h2>
        <ul>
          {(schedule.onMyItems as Row[]).map((r) => (
            <li key={r.id}>
              {r.itemName} ({r.borrowerName}) - {r.status}
              <br />
              {new Date(r.startDate).toLocaleDateString()} - {new Date(r.endDate).toLocaleDateString()}
            </li>
          ))}
        </ul>
      </>
      ) : (
        <p>No saved schedule on this device. ...</p>
      )}
    </main>
  );
}