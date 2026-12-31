/* Diário da Gratidão Antecipada · guarda as telas do app no aparelho para abrir sem internet.
   Na instalação já guarda tudo o que o app precisa. Depois, sempre tenta a internet primeiro (a versão nova chega na hora)
   e usa a cópia guardada quando não há conexão. As letras (Google Fonts) ficam guardadas na primeira vez.
   A função do banco (outro endereço) nunca passa por aqui. As gratidões não passam por aqui: moram no localStorage. */
var CAIXA = "diario-gratidao-10";
var BASE = ["./", "index.html", "estilo.css?v=10", "config.js?v=10", "app.js?v=10", "manifest.json", "icone.svg", "icone-192.png", "icone-512.png"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CAIXA).then(function (c) { return c.addAll(BASE); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("diario-gratidao-") === 0 && k !== CAIXA; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET") return;
  var u = new URL(e.request.url);
  if (/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(e.request).then(function (m) {
      return m || fetch(e.request).then(function (r) { var c = r.clone(); caches.open(CAIXA).then(function (x) { x.put(e.request, c); }); return r; });
    }));
    return;
  }
  if (u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok) { var copia = r.clone(); caches.open(CAIXA).then(function (c) { c.put(e.request, copia); }); }
      return r;
    }).catch(function () {
      return caches.match(e.request).then(function (m) {
        return m || caches.match(e.request, { ignoreSearch: true }).then(function (m2) {
          return m2 || (e.request.mode === "navigate" ? caches.match("index.html") : undefined);
        });
      });
    })
  );
});
