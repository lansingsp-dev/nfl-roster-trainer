// Build replaces the asset list and version after Vite has hashed the output.
const urls = ["index.html","manifest.webmanifest","licenses.txt","icon.svg","icon-192.png","icon-512.png","icon-180.png","assets/index-BLgEtWQt.js","assets/index-CzNDZWFF.css","assets/orchard-park-B3TQSuqc.png"].map((file) => new URL(file, self.registration.scope).href)
const prefix = 'nfl-roster-trainer:' + self.registration.scope + ':'
const name = prefix + '062fe5f3b6f09a40'
const home = new URL('index.html', self.registration.scope).href
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(name)
      .then((cache) => cache.addAll(urls.map((url) => new Request(url, { cache: 'reload' })))),
  )
})
// New shells wait for the previous clients to close so active rounds stay on one build.
self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefix) && key !== name) await caches.delete(key)
      await self.clients.claim()
    })(),
  )
})
self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const isHome =
    req.mode === 'navigate' && [self.registration.scope, home].includes(req.url.split('?')[0])
  const target = isHome ? home : req.url
  if (!urls.includes(target)) return
  event.respondWith(
    caches.open(name).then(async (cache) => (await cache.match(target)) ?? fetch(req)),
  )
})
