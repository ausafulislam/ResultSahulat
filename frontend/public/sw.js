const CACHE_NAME = 'resultsahulat-v5'
const STATIC_ASSETS = [
  '/',
  '/class9',
  '/class10',
  '/class11',
  '/class12',
  '/history',
]
const API_CACHE = 'resultsahulat-api-v1'

self.addEventListener('install', (event) => {
  self.skipWaiting()
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(STATIC_ASSETS)
    })
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME && key !== API_CACHE)
          .map((key) => caches.delete(key))
      )
    }).then(() => clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  const url = new URL(request.url)

  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstWithCache(request, API_CACHE))
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(networkFirstWithCache(request, CACHE_NAME))
    return
  }

  if (
    request.destination === 'style' ||
    request.destination === 'script' ||
    request.destination === 'font' ||
    request.destination === 'image'
  ) {
    event.respondWith(cacheFirst(request))
    return
  }

  event.respondWith(networkFirstWithCache(request, CACHE_NAME))
})

async function networkFirstWithCache(request, cacheName) {
  try {
    const response = await fetch(request)
    if (response.ok && request.method === 'GET') {
      const cache = await caches.open(cacheName)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    if (request.method !== 'GET') return new Response('Error', { status: 500 })
    const cached = await caches.match(request)
    if (cached) return cached
    if (request.mode === 'navigate') {
      const fallback = await caches.match('/')
      if (fallback) return fallback
    }
    return new Response('Offline', { status: 503 })
  }
}

async function cacheFirst(request) {
  const cached = await caches.match(request)
  if (cached) return cached
  if (request.method !== 'GET') return fetch(request)
  try {
    const response = await fetch(request)
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME)
      cache.put(request, response.clone())
    }
    return response
  } catch {
    return new Response('Offline', { status: 503 })
  }
}

self.addEventListener('push', (event) => {
  if (!event.data) return

  const payload = event.data.json()

  const options = {
    body:               payload.body               ?? 'You have a new notification',
    icon:               payload.icon               ?? '/favicon/web-app-manifest-192x192.png',
    badge:              payload.badge              ?? '/favicon/badge-128x128.png',
    image:              payload.image              ?? null,
    data:               payload.data               ?? { url: '/' },
    actions:            payload.actions            ?? [],
    tag:                payload.tag                ?? 'default',
    renotify:           true,
    requireInteraction: payload.requireInteraction ?? false,
    silent:             payload.silent             ?? false,
    vibrate:            payload.vibrate            ?? [200, 100, 200],
    timestamp:          payload.timestamp          ?? Date.now(),
  }

  event.waitUntil(
    self.registration.showNotification(payload.title ?? 'ResultSahulat', options)
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()

  const data = event.notification.data
  const action = event.action
  let urlToOpen = '/'

  if (action === 'view') {
    urlToOpen = data?.url ?? '/'
  } else if (action === 'dismiss') {
    return
  } else {
    urlToOpen = data?.url ?? '/'
  }

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus()
        }
      }
      return clients.openWindow(urlToOpen)
    })
  )
})

self.addEventListener('notificationclose', (event) => {
  const data = event.notification.data
  if (data) {
    fetch('/api/analytics/notification-dismissed', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: data.url, timestamp: Date.now() }),
    }).catch(() => {})
  }
})

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
