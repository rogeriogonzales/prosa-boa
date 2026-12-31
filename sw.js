/* rede primeiro, com a última cópia de reserva: abre até sem internet */
const CAIXA = "prosa-boa-2";
const CASCA = ["./", "estilo.css", "extras.js", "app.js", "manifest.webmanifest", "icones/icone-192.png", "dados/hoje.json", "dados/dias.json", "dados/bau.json", "dados/fotos.json", "dados/piadas.json", "dados/lembrancas.json", "dados/almanaque.json", "dados/cruzadas.json", "cruzada.html", "cruzada.css", "cruzada.js"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(CAIXA).then((c) => c.addAll(CASCA)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("prosa-boa-") && k !== CAIXA).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return; // a música vem da pasta da Paciência e toca direto
  e.respondWith(fetch(e.request).then((r) => {
    if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CAIXA).then((c) => c.put(e.request, copia))); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("./") : Response.error()))));
});
