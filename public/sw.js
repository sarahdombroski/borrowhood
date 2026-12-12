const CACHE = "bh-shell-v5";
const PRECACHE = ["offline.html", "/192bhicon.png", "/512bhicon.png"];
const hostname = self.location.hostname;
const DEV_HOST =
  hostname === "localhost" ||
  hostname === "127.0.0.1" ||
  hostname === "::1" ||
  hostname.startsWith("10.") ||
  hostname.startsWith("192.168.") ||
  /^172\.(1[6-9]|2\d|3[0-1])\./.test(hostname);

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  // Never cache Next development output. Its URLs can stay the same while
  // the server-rendered HTML changes, which causes hydration mismatches.
  if (DEV_HOST) return;

  const req = e.request;
  if (req.method !== "GET") return;

  // Page navigations: try network, fall back to the offline page
  if (req.mode === "navigate") {
    e.respondWith(fetch(req).catch(() => caches.match("/offline.html")));
    return;
  }

  // Static build assets: cache-first (they're content-hashed)
  if (new URL(req.url).pathname.startsWith("/_next/static/")) {
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          })
      )
    );
  }
  // Everything else (including /api/*) goes straight to the network, uncached
});

self.addEventListener("push", (event) => {
  let data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch {
    data = { body: event.data ? event.data.text() : "" };
  }

  event.waitUntil(
    self.registration.showNotification(data.title || "Borrowhood", {
      body: data.body,
      icon: "/192bhicon.png",
      tag: data.tag, // same tag replaces an older notification instead of stacking
      data: { url: data.url || "/reservations" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || "/", self.location.origin).href;

  event.waitUntil(
    (async () => {
      const wins = await clients.matchAll({ type: "window", includeUncontrolled: true });
      if (wins.length > 0) {
        await wins[0].focus();
        if ("navigate" in wins[0]) return wins[0].navigate(url);
        return;
      }
      return clients.openWindow(url);
    })()
  );
});
