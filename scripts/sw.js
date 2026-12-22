const prefix = 'colours-and-cannon-rulebook-'
const cacheName = prefix + '__VERSION__'
const assets = new Set(__PATHS__)

// Keep the offline HTML and its hashed assets together as one complete build.
self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...assets].map(path => new Request(path, { cache: 'reload' })))
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys()
    await Promise.all(names
      .filter(name => name.startsWith(prefix) && name !== cacheName)
      .map(name => caches.delete(name)))
    await self.clients.claim()
  })())
})

async function networkFirst(request, path) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 5000)
  let response
  try {
    response = await fetch(request, { signal: controller.signal })
    if (response.ok) return response
  } catch {
    // An offline or stalled connection uses the same fallback as a failed response.
  } finally {
    clearTimeout(timer)
  }
  const cache = await caches.open(cacheName)
  return (await cache.match(path)) ?? response ?? Response.error()
}

self.addEventListener('fetch', event => {
  const { request } = event
  const url = new URL(request.url)
  if (request.method !== 'GET' || url.origin !== self.location.origin || request.headers.has('range')) return

  let path = url.pathname
  if (path === '/index.html' || (request.mode === 'navigate' && !assets.has(path))) path = '/'
  if (assets.has(path)) event.respondWith(networkFirst(request, path))
})
