// Önce ağ, olmazsa önbellek: güncellemeler hemen gelir, internetsiz de oynanır.
const CACHE = "harf-harf-v4";
const FILES = ["./", "index.html", "style.css", "data.js", "app.js", "sound.js", "i18n/core.js", "i18n/tr.js", "i18n/en.js", "i18n/ko.js", "i18n/zh.js", "i18n/ar.js", "i18n/fa.js", "i18n/my.js", "i18n/fr.js", "i18n/hi.js", "manifest.webmanifest", "icon.svg", "icon-192.png", "icon-512.png"];
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "reload" }))))); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith("harf-harf-") && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  // no-cache: sunucuya sor, güncelleme sonrası eski ve yeni dosyalar karışmasın
  e.respondWith(fetch(e.request.url, { cache: "no-cache" }).then(r => {
    if (r.ok) { const copy = r.clone(); e.waitUntil(caches.open(CACHE).then(c => c.put(e.request, copy))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
