/*
 * Suporte offline do THOTH (ADR 0026).
 * - Páginas: rede primeiro; sem rede, a última cópia vista (ou a página inicial).
 * - Arquivos (scripts, estilos, fontes, imagens): usa a cópia guardada e atualiza em segundo plano.
 * Só guarda o que a pessoa já abriu. Os dados dela moram no navegador (localStorage/IndexedDB) e nunca passam por aqui.
 */
const VERSION = 'thoth-v1'

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const req = event.request
  if (req.method !== 'GET') return
  const url = new URL(req.url)
  if (url.origin !== self.location.origin) return
  // O desenvolvimento e o próprio service worker ficam de fora.
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/@') || url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/')) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy))
          }
          return res
        })
        .catch(async () => (await caches.match(req)) || (await caches.match('/')) || new Response('Sem conexão e esta página ainda não foi aberta neste aparelho.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })),
    )
    return
  }

  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req)
      const network = fetch(req)
        .then((res) => {
          if (res.ok) cache.put(req, res.clone())
          return res
        })
        .catch(() => cached)
      return cached || network
    }),
  )
})
