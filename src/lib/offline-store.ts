import { openDB } from "idb";

const db = () =>
  openDB("bh-offline", 1, {
    upgrade(d) {
      d.createObjectStore("schedule"); // key is `${userId}`
    }
});

export async function saveSchedule(userId: string, data: unknown) {
  await (await db()).put("schedule", { data, savedAt: Date.now() }, userId);
} // this is erroring...

export async function loadSchedule(userId: string) {
  return (await db()).get("schedule", userId) as
    | Promise<{ data: any; savedAt: number } | undefined>;
}

export async function clearOfflineData() {
  await (await db()).clear("schedule");
  localStorage.removeItem("bh-last-user");
}