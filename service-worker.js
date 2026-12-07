const CACHE_NAME = "bps-attendance-pwa-v3";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./admin-calendar.html",
  "./teacher-calendar.html",
  "./manifest.json",
  "./admin-manifest.json"
];

importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

firebase.initializeApp({
  apiKey: "AIzaSyBmwn4kfa_5_b-6jwn03b4DeGT_YfwSzYE",
  authDomain: "bps-face-app-notification.firebaseapp.com",
  projectId: "bps-face-app-notification",
  storageBucket: "bps-face-app-notification.firebasestorage.app",
  messagingSenderId: "697672594838",
  appId: "1:697672594838:web:18c1ce7f4c0ccc9d7c19b7",
  measurementId: "G-P2H3G2VWG0"
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const title = (payload.notification && payload.notification.title) || "BPS Attendance Alert";
  const body = (payload.notification && payload.notification.body) || "New teacher attendance recorded.";
  const targetUrl = (payload.data && payload.data.url) || "./admin-calendar.html";

  self.registration.showNotification(title, {
    body: body,
    icon: "https://drive.google.com/thumbnail?id=13ZFSPQaCDl_ixj9ThF53F5Hq6v14ENF4&sz=w192",
    badge: "https://drive.google.com/thumbnail?id=13ZFSPQaCDl_ixj9ThF53F5Hq6v14ENF4&sz=w192",
    data: { url: targetUrl }
  });
});

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then((res) => {
        const clone = res.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, clone)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(event.request))
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const urlToOpen = (event.notification.data && event.notification.data.url) || "./admin-calendar.html";
  event.waitUntil(
    clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ("focus" in client) return client.focus();
      }
      if (clients.openWindow) return clients.openWindow(urlToOpen);
    })
  );
});
