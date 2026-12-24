/* Texas Garden Planting Calendar — offline service worker.
   All paths are relative to this file, so the same worker works at a GitHub Pages
   subpath (e.g. /tx-planting-calender/pwa/), at a domain root, and inside Capacitor. */
"use strict";
var VERSION = "v1.3.0";
var CACHE = "tx-garden-pwa-" + VERSION;
var PRECACHE = [
  "./",
  "./index.html",
  "./styles.css",
  "./bed-planner.css",
  "./app.js",
  "./pwa-install.js",
  "./bed-planner.js",
  "./usda-zones.css",
  "./usda-zones-data.js",
  "./usda-zones.js",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/icon-maskable-512.png",
  "./icons/apple-touch-icon.png"
];

self.addEventListener("install", function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      return Promise.all(PRECACHE.map(function (url) {
        return cache.add(new Request(url, { cache: "reload" })).catch(function () { /* skip a missing optional file */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k.indexOf("tx-garden-pwa-") === 0 && k !== CACHE;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener("message", function (event) {
  if (event.data === "SKIP_WAITING") self.skipWaiting();
  if (event.data === "GET_VERSION" && event.source) event.source.postMessage({ type: "SW_VERSION", version: VERSION });
});

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Stripe and other outside links go straight to the network

  // Page navigations: serve the cached app shell when offline; keep query strings such as ?unlock=CODE working online.
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok && !url.search) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put("./index.html", copy); });
        }
        return res;
      }).catch(function () {
        return caches.match("./index.html", { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match("./", { ignoreSearch: true });
        });
      })
    );
    return;
  }

  // Static assets: cache-first, then network (and store the fresh copy).
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok && res.type === "basic") {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
