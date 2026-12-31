/* Catálogo Pure Style no GitHub Pages — fotos sob demanda.
   A publicação no GitHub só aceita arquivos de texto, então as
   fotos .webp e fontes .woff2 moram codificadas em base64 em
   fotos/parte-*.txt. Este service worker intercepta cada pedido
   assets/*.webp|woff2, busca SÓ a parte que contém aquela foto
   (fotos/manifest.json diz qual, com posição e tamanho do trecho),
   decodifica e responde a foto de verdade. Nada baixa tudo na
   abertura: a inicial usa uma parte só; grade e detalhe baixam
   quando a pessoa entra na categoria / abre o produto.
   Versão gerada do conteúdo: republicação troca a versão, o cache
   velho é apagado e nenhuma foto antiga fica presa. */
var VERSION = "0a3fdaad59e8";
var CACHE = "ps-fotos-" + VERSION;
var SCOPE = self.registration.scope;
var manifestPromise = null;
var partPromises = {};
var partOrder = [];

function loadManifest() {
  if (!manifestPromise) {
    manifestPromise = caches.open(CACHE).then(function (cache) {
      return cache.match("fotos/manifest.json").then(function (hit) {
        if (hit) return hit.json();
        return fetch(new URL("fotos/manifest.json", SCOPE).href,
                     { cache: "no-cache" }).then(function (res) {
          if (!res.ok) throw new Error("manifest " + res.status);
          cache.put("fotos/manifest.json", res.clone());
          return res.json();
        });
      });
    }).catch(function (err) { manifestPromise = null; throw err; });
  }
  return manifestPromise;
}

function loadPart(manifest, idx) {
  var name = manifest.partes[idx];
  if (!partPromises[name]) {
    partOrder.push(name);
    if (partOrder.length > 4) delete partPromises[partOrder.shift()];
    partPromises[name] = fetch(new URL("fotos/" + name, SCOPE).href)
      .then(function (res) {
        if (!res.ok) throw new Error("parte " + res.status);
        return res.text();
      })
      .catch(function (err) { delete partPromises[name]; throw err; });
  }
  return partPromises[name];
}

function decode(b64) {
  var bin = atob(b64);
  var bytes = new Uint8Array(bin.length);
  for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

self.addEventListener("install", function (event) {
  self.skipWaiting();
  event.waitUntil(loadManifest().catch(function () {}));
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        return k.indexOf("ps-fotos-") === 0 && k !== CACHE
          ? caches.delete(k) : null;
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  var scopePath = new URL(SCOPE).pathname;
  if (url.pathname.indexOf(scopePath) !== 0) return;
  var rel = decodeURIComponent(url.pathname.slice(scopePath.length));
  if (!/\.(webp|woff2)$/.test(rel)) return;

  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(rel).then(function (hit) {
        if (hit) return hit;
        return loadManifest().then(function (manifest) {
          var entry = manifest.arquivos[rel];
          if (!entry) return fetch(req);
          return loadPart(manifest, entry[0]).then(function (text) {
            var bytes = decode(text.substr(entry[1], entry[2]));
            var type = rel.slice(-5) === "woff2"
              ? "font/woff2" : "image/webp";
            var res = new Response(bytes, { headers: {
              "Content-Type": type,
              "Cache-Control": "public, max-age=600"
            }});
            cache.put(rel, res.clone());
            return res;
          });
        });
      });
    }).catch(function () {
      return new Response("", { status: 504 });
    })
  );
});
