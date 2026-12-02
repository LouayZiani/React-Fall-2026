const prefix = 'funland-shell-'
const cacheName = prefix + '__FUNLAND_VERSION__'
const root = new URL('./', self.registration.scope)

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    const response = await fetch(root, { cache: 'reload' })
    if (!response.ok) throw new Error('Funland shell unavailable')
    const html = await response.clone().text()
    const assets = [...html.matchAll(/(?:src|href)="([^"]+)"/g)]
      .map(match => new URL(match[1], root))
      .filter(url => url.origin === root.origin && url.pathname.startsWith(root.pathname))
    await cache.addAll(new Set([...assets.map(url => url.href), ...['roster.json', 'nose-192.png', 'nose-512.png'].map(file => new URL(file, root).href)]))
    await cache.put(root.href, response)
    await self.skipWaiting()
  })())
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  const url = new URL(event.request.url)
  if (event.request.method !== 'GET' || url.origin !== root.origin ||
      !url.pathname.startsWith(root.pathname)) return
  event.respondWith((async () => {
    const cache = await caches.open(cacheName)
    try {
      const response = await fetch(event.request)
      if (response.ok && event.request.mode !== 'navigate') {
        await cache.put(event.request, response.clone()).catch(() => {})
      }
      return response
    } catch {
      return await cache.match(event.request) ||
        (event.request.mode === 'navigate' && await cache.match(root.href)) ||
        Response.error()
    }
  })())
})
