// Hält die App offline verfügbar.
// Die Seite selbst kommt immer zuerst frisch aus dem Netz (neue Version sofort da), ohne Netz aus dem Speicher.
var C = "daro-inventar-v10";
var FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== C; }).map(function (k) { return caches.delete(k); })); })); self.clients.claim(); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  var page = e.request.mode === "navigate" || /\/(index\.html)?$/.test(u.pathname);
  if (page) {
    e.respondWith(caches.open(C).then(function (c) {
      var net = fetch(e.request, { cache: "no-store" }).then(function (r) { if (r.ok) c.put("index.html", r.clone()); return r; });
      var slow = new Promise(function (res) { setTimeout(res, 4000); }).then(function () { return c.match("index.html"); });
      return Promise.race([net.catch(function () { return c.match("index.html"); }), slow.then(function (hit) { return hit || net; })]);
    }));
    return;
  }
  e.respondWith(caches.open(C).then(function (c) {
    return c.match(e.request).then(function (hit) {
      var net = fetch(e.request).then(function (r) { if (r.ok) c.put(e.request, r.clone()); return r; }).catch(function () { return hit; });
      return hit || net;
    });
  }));
});
