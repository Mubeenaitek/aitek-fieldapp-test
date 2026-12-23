// AITEK InstallPro service worker: shows phone alerts (push) when the app is closed.
// It caches nothing and never touches network requests, so the app works exactly as before.
// The alert text is built by the server: it never contains a place or a car.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var p = {};
  try { p = e.data ? e.data.json() : {}; } catch (err) { p = {}; }
  var d = p.data || p.notification || p;
  // an open app reloads its trip at once (transport.js)
  self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) { list.forEach(function (c) { c.postMessage({ type: 'push' }); }); });
  e.waitUntil(self.registration.showNotification(d.title || 'AITEK', {
    body: d.body || '', tag: d.tag || 'aitek', renotify: true,
    icon: 'app-icon-192.png', badge: 'app-icon-192.png', data: { url: d.url || './' }
  }));
});

self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) { if ('focus' in list[i]) return list[i].focus(); }
    return self.clients.openWindow('./');
  }));
});
