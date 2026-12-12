import { openDB } from "idb";

const DB_NAME = "bh-offline";
const DB_VERSION = 3;
const SCHEDULE_STORE = "schedule";
type SavedSchedule = { data: unknown; savedAt: number };

let dbPromise: ReturnType<typeof openDB> | undefined;
let database: Awaited<ReturnType<typeof openDB>> | undefined;

function db() {
  if (typeof indexedDB === "undefined") {
    throw new Error("Offline storage is only available in a browser");
  }

  dbPromise ??= openDB(DB_NAME, DB_VERSION, {
    upgrade(database) {
      // This also repairs databases created by an earlier version that did
      // not create the store, while remaining safe for fresh databases.
      if (!database.objectStoreNames.contains(SCHEDULE_STORE)) {
        database.createObjectStore(SCHEDULE_STORE); // key is `${userId}`
      }
    },
    blocking() {
      // Let another tab upgrade the database rather than holding the old
      // connection open indefinitely.
      database?.close();
      database = undefined;
      dbPromise = undefined;
    },
  }).then((opened) => {
    database = opened;
    return opened;
  });

  return dbPromise;
}

export async function saveSchedule(userId: string, data: unknown) {
  await (await db()).put(SCHEDULE_STORE, { data, savedAt: Date.now() }, userId);
}

export async function loadSchedule(userId: string) {
  return (await (await db()).get(SCHEDULE_STORE, userId)) as
    | SavedSchedule
    | undefined;
}

export async function clearOfflineData() {
  try {
    const database = await db();
    if (database.objectStoreNames.contains(SCHEDULE_STORE)) {
      await database.clear(SCHEDULE_STORE);
    }
  } finally {
    // Signing out should not be blocked by a damaged/missing offline cache.
    if (typeof localStorage !== "undefined") {
      localStorage.removeItem("bh-last-user");
    }
  }
}
