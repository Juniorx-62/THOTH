/**
 * Confere o SEO técnico de todas as páginas do sitemap.
 *
 *   node scripts/check-seo.mjs [origem]      (padrão: http://localhost:3000)
 *
 * Lê /robots.txt e /sitemap.xml da origem, abre cada página do sitemap (as
 * URLs de produção são trocadas pela origem) e confere no HTML que chega do
 * servidor, antes de qualquer JavaScript: status 200, título e descrição
 * (tamanho e duplicatas), canonical igual à URL da página, robots, Open Graph,
 * cartão do Twitter, JSON-LD válido, idioma, um único H1 e imagens sem alt.
 * Depois confere as páginas que não devem ser indexadas e as que não existem.
 * Termina com código 1 se encontrar erro (avisos não contam).
 */
const origin = (process.argv[2] ?? 'http://localhost:3000').replace(/\/+$/, '')
const CONCURRENCY = 6
const errors = []
const warnings = []
const err = (url, msg) => errors.push(`${url}  ${msg}`)
const warn = (url, msg) => warnings.push(`${url}  ${msg}`)

async function get(path) {
  const res = await fetch(origin + path, { redirect: 'manual', headers: { 'user-agent': 'thoth-check-seo' } })
  return { status: res.status, type: res.headers.get('content-type') ?? '', text: await res.text(), headers: res.headers }
}

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
const attr = (tag, name) => {
  const m = tag.match(new RegExp(`\\s${name}="([^"]*)"`))
  return m ? decode(m[1]) : undefined
}

function parse(html) {
  const head = html.match(/<head>([\s\S]*?)<\/head>/)?.[1] ?? ''
  const metas = [...head.matchAll(/<meta\b[^>]*>/g)].map((m) => m[0])
  const meta = (key) => {
    const tag = metas.find((t) => attr(t, 'name') === key || attr(t, 'property') === key)
    return tag ? attr(tag, 'content') : undefined
  }
  const links = [...head.matchAll(/<link\b[^>]*>/g)].map((m) => m[0])
  const ld = [...html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1])
  const body = html.replace(/<head>[\s\S]*?<\/head>/, '')
  return {
    lang: html.match(/<html[^>]*\slang="([^"]*)"/)?.[1],
    title: decode(head.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ''),
    titles: (head.match(/<title>/g) ?? []).length,
    description: meta('description'),
    descriptions: metas.filter((t) => attr(t, 'name') === 'description').length,
    robots: meta('robots'),
    canonicals: links.filter((t) => attr(t, 'rel') === 'canonical').map((t) => attr(t, 'href')),
    og: { title: meta('og:title'), description: meta('og:description'), url: meta('og:url'), image: meta('og:image'), type: meta('og:type') },
    twitter: meta('twitter:card'),
    ld,
    h1: (body.match(/<h1\b/g) ?? []).length,
    imgNoAlt: [...body.matchAll(/<img\b[^>]*>/g)].filter((m) => !/\salt="/.test(m[0])).length,
  }
}

function checkPage(url, path, page) {
  const p = parse(page.text)
  if (page.status !== 200) return err(path, `status ${page.status}`)
  if (p.lang !== 'pt-BR') err(path, `lang="${p.lang}"`)
  if (p.titles !== 1) err(path, `${p.titles} <title>`)
  if (!p.title) err(path, 'sem título')
  else if (p.title.length > 65) warn(path, `título com ${p.title.length} caracteres: ${p.title}`)
  if (p.descriptions !== 1) err(path, `${p.descriptions} meta description`)
  if (!p.description) err(path, 'sem descrição')
  else if (p.description.length < 70 || p.description.length > 160) warn(path, `descrição com ${p.description.length} caracteres`)
  if (p.canonicals.length !== 1) err(path, `${p.canonicals.length} canonical`)
  else if (p.canonicals[0] !== url) err(path, `canonical ${p.canonicals[0]} ≠ ${url}`)
  if (/noindex/.test(p.robots ?? '')) err(path, `está no sitemap mas tem robots="${p.robots}"`)
  if (p.og.url !== url) err(path, `og:url ${p.og.url}`)
  if (!p.og.title || !p.og.description || !p.og.image) err(path, 'Open Graph incompleto')
  if (p.twitter !== 'summary_large_image') err(path, 'sem twitter:card')
  if (!p.ld.length) warn(path, 'sem JSON-LD')
  for (const raw of p.ld) {
    try {
      const data = JSON.parse(raw)
      if (data['@context'] !== 'https://schema.org' || !data['@type']) err(path, 'JSON-LD sem @context/@type')
    } catch {
      err(path, 'JSON-LD inválido')
    }
  }
  if (p.h1 !== 1) warn(path, `${p.h1} <h1> no HTML do servidor`)
  if (p.imgNoAlt) err(path, `${p.imgNoAlt} <img> sem alt`)
  return p
}

/* ---------------------------------------------------------------- run */

const robots = await get('/robots.txt')
if (robots.status !== 200 || !/^text\/plain/.test(robots.type)) err('/robots.txt', `status ${robots.status} ${robots.type}`)
const sitemapLine = robots.text.match(/^Sitemap:\s*(\S+)/m)?.[1]
if (!sitemapLine) err('/robots.txt', 'sem linha Sitemap')
if (/^Disallow:\s*\/\s*$/m.test(robots.text)) err('/robots.txt', 'bloqueia o site inteiro')

const sitemap = await get('/sitemap.xml')
if (sitemap.status !== 200 || !/xml/.test(sitemap.type)) err('/sitemap.xml', `status ${sitemap.status} ${sitemap.type}`)
const urls = [...sitemap.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decode(m[1]))
if (!urls.length) err('/sitemap.xml', 'vazio')
const site = urls[0] ? new URL(urls[0]).origin : ''
if (sitemapLine && site && !sitemapLine.startsWith(site)) err('/robots.txt', `Sitemap em outro domínio: ${sitemapLine}`)
if (new Set(urls).size !== urls.length) err('/sitemap.xml', 'URLs repetidas')

const results = new Map()
let next = 0
await Promise.all(
  Array.from({ length: CONCURRENCY }, async () => {
    while (next < urls.length) {
      const url = urls[next++]
      const path = url.slice(site.length) || '/'
      try {
        results.set(url, checkPage(url, path, await get(path)))
      } catch (e) {
        err(path, `falhou: ${e.message}`)
      }
    }
  }),
)

for (const key of ['title', 'description']) {
  const seen = new Map()
  for (const [url, p] of results) if (p?.[key]) seen.set(p[key], [...(seen.get(p[key]) ?? []), url])
  for (const [value, list] of seen) if (list.length > 1) err(list.map((u) => u.slice(site.length)).join(', '), `${key} repetido: ${value}`)
}

for (const path of ['/favorites', '/settings', '/inspiration', '/playground/button']) {
  const page = await get(path)
  const p = parse(page.text)
  if (page.status !== 200) err(path, `status ${page.status}`)
  if (!/noindex/.test(p.robots ?? '')) err(path, 'deveria ter noindex')
  if (p.canonicals.length) err(path, 'página noindex com canonical')
  if (urls.includes(site + path)) err(path, 'página noindex no sitemap')
}
for (const path of ['/pagina-que-nao-existe', '/components/nao-existe', '/kit/nao-existe']) {
  const page = await get(path)
  if (page.status !== 404) err(path, `deveria responder 404, respondeu ${page.status}`)
}

console.log(`${results.size} páginas do sitemap conferidas em ${origin}`)
if (warnings.length) console.log(`\nAvisos (${warnings.length}):\n  ` + warnings.join('\n  '))
if (errors.length) console.log(`\nErros (${errors.length}):\n  ` + errors.join('\n  '))
else console.log('\nNenhum erro.')
process.exit(errors.length ? 1 : 0)
