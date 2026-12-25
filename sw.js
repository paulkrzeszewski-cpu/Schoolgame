// Schoolgame service worker.
// It keeps a copy of the game files, so the game opens and plays with no internet.
// When the player is online, page and code files come fresh from the network.
// Sound files and icons come from the saved copy first (they do not change often).

var CACHE = "schoolgame-v3";

var ASSETS = [
  "./",
  "index.html",
  "style.css",
  "data.js",
  "custom-questions.js",
  "game.js",
  "editor.html",
  "editor.js",
  "sounds.html",
  "manifest.webmanifest",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "sounds/tap.mp3",
  "sounds/egg-shake.mp3",
  "sounds/egg-crack.mp3",
  "sounds/confetti-pop.mp3",
  "sounds/celebrate-kazoo.mp3"
];

self.addEventListener("install", function (ev) {
  ev.waitUntil(
    caches.open(CACHE).then(function (cache) { return cache.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (ev) {
  ev.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function saveCopy(req, res) {
  if (res && res.ok) {
    var copy = res.clone();
    caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
  }
  return res;
}

self.addEventListener("fetch", function (ev) {
  var req = ev.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  // Pages: try the network first (so updates arrive), then the saved copy.
  if (req.mode === "navigate") {
    ev.respondWith(
      fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (cache) { cache.put(req, copy); });
        }
        return res;
      }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (hit) {
          return hit || caches.match("index.html");
        });
      })
    );
    return;
  }

  // Sounds and icons: saved copy first.
  if (url.pathname.indexOf("/sounds/") !== -1 || /\.png$/.test(url.pathname)) {
    ev.respondWith(
      caches.match(req).then(function (hit) {
        return hit || fetch(req).then(function (res) { return saveCopy(req, res); });
      })
    );
    return;
  }

  // Code and style files: network first, then the saved copy.
  ev.respondWith(
    fetch(req).then(function (res) { return saveCopy(req, res); })
      .catch(function () { return caches.match(req); })
  );
});
