/* Briefing do Líder · guarda as telas do app no aparelho (o montar_site.py troca o nome e a CAIXA de cada app) para abrir sem internet.
   Sempre tenta a internet primeiro (assim a versão nova chega na hora) e só usa a cópia guardada quando não há conexão.
   Só guarda arquivos do próprio site; a função do banco (outro endereço) nunca passa por aqui. */
var CAIXA = "briefing-do-lider-5";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(
    fetch(e.request).then(function (r) {
      if (r.ok) { var copia = r.clone(); caches.open(CAIXA).then(function (c) { c.put(e.request, copia); }); }
      return r;
    }).catch(function () {
      return caches.match(e.request).then(function (m) { return m || caches.match(e.request, { ignoreSearch: true }); });
    })
  );
});
