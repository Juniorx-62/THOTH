/*
 * Suporte offline do THOTH (ADR 0026).
 * - Páginas: rede primeiro; sem rede, a última cópia vista (ou a página inicial).
 * - Arquivos com hash no nome (/assets/, gerados pelo build): usa a cópia guardada e atualiza em segundo plano.
 * - Os demais (miniaturas, fotos, imagens de compartilhamento…) trocam de conteúdo sem trocar de nome: rede
 *   primeiro, com a cópia guardada só sem rede. Antes, uma miniatura refeita aparecia velha na primeira visita
 *   (Etapas cortado no celular) e a prévia ao vivo, já no tamanho novo, entrava por cima dela.
 * Só guarda o que a pessoa já abriu. Os dados dela moram no navegador (localStorage/IndexedDB) e nunca passam por aqui.
 */
const VERSION = 'thoth-v2'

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
  // Vídeo e áudio chegam em pedaços (Range/206), que o cache não aceita: deixa o navegador cuidar disso.
  if (req.headers.has('range')) return
  if (url.pathname === '/sw.js' || url.pathname.startsWith('/@') || url.pathname.startsWith('/src/') || url.pathname.startsWith('/node_modules/')) return

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.status === 200) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {})
          }
          return res
        })
        .catch(async () => {
          const seen = await caches.match(req)
          if (seen) return seen
          // Página nunca vista: leva ao início. Entregar o HTML do início em outro endereço quebra a hidratação.
          if (url.pathname !== '/' && (await caches.match('/'))) return Response.redirect('/', 302)
          return new Response('Sem conexão e esta página ainda não foi aberta neste aparelho.', { status: 503, headers: { 'content-type': 'text/plain; charset=utf-8' } })
        }),
    )
    return
  }

  if (!url.pathname.startsWith('/assets/')) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res.status === 200) {
            const copy = res.clone()
            caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {})
          }
          return res
        })
        .catch(async () => (await caches.match(req)) || Response.error()),
    )
    return
  }

  event.respondWith(
    caches.open(VERSION).then(async (cache) => {
      const cached = await cache.match(req)
      const network = fetch(req)
        .then((res) => {
          if (res.status === 200) cache.put(req, res.clone()).catch(() => {})
          return res
        })
        .catch(() => cached || Response.error())
      return cached || network
    }),
  )
})
