/**
 * Conferência no navegador das peças do catálogo: abre a página de cada peça de
 * /animations/:id ou /components/:id no Chrome, em celular (375), tablet (768) e
 * computador (1280), nos dois temas, e aponta erros no console, rolagem lateral,
 * canvas liso (shader ou efeito que não desenhou) e uma prévia que prende a roda
 * do mouse (com o mouse parado sobre a prévia, girar a roda tem de rolar a página).
 *
 *   node scripts/check-pieces.mjs animations id1 id2 …
 *   node scripts/check-pieces.mjs components --all
 *   node scripts/check-pieces.mjs --changed            peças novas ou alteradas desde origin/main
 *   node scripts/check-pieces.mjs --changed=main       …desde outra referência do git
 *   BASE=http://localhost:3100 node scripts/check-pieces.mjs animations id1
 *
 * Sem BASE, sobe o próprio servidor do Vite numa porta livre e o encerra no fim.
 * Precisa do Chrome (veja scripts/lib/chrome.mjs).
 */
import { spawn, spawnSync } from 'node:child_process'
import { createServer } from 'node:net'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { readFileSync } from 'node:fs'
import { launch } from './lib/chrome.mjs'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const flag = (name) => args.find((a) => a === `--${name}` || a.startsWith(`--${name}=`))
const positional = args.filter((a) => !a.startsWith('--'))

/** Canvas que fica vazio de propósito até o mouse chegar: não conta como "liso". */
const FLAT_OK = new Set(['signature-pad', 'scratch-reveal', 'pixel-card', 'splash-cursor', 'ghost-cursor', 'swarm-cursor', 'pixel-trail', 'ribbons'])
const KINDS = ['animations', 'components']

const index = JSON.parse(readFileSync(resolve(ROOT, 'src/catalog/catalog-index.json'), 'utf8'))

function changedSince(ref) {
  const old = spawnSync('git', ['show', `${ref}:src/catalog/catalog-index.json`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  const before = old.status === 0 ? JSON.parse(old.stdout) : {}
  const jobs = []
  for (const kind of KINDS) {
    const prev = new Map((before[kind] ?? []).map((x) => [x.id, JSON.stringify(x)]))
    for (const item of index[kind] ?? []) if (prev.get(item.id) !== JSON.stringify(item)) jobs.push([kind, item.id])
  }
  return jobs
}

let jobs = []
const changed = flag('changed')
if (changed) jobs = changedSince(changed.includes('=') ? changed.split('=')[1] : 'origin/main')
else {
  const kind = positional[0] ?? 'animations'
  if (!KINDS.includes(kind)) {
    console.error(`Tipo desconhecido: ${kind}. Use ${KINDS.join(' ou ')}.`)
    process.exit(2)
  }
  const ids = flag('all') ? (index[kind] ?? []).map((x) => x.id) : positional.slice(1)
  jobs = ids.map((id) => [kind, id])
}
if (!jobs.length) {
  console.log(changed ? 'Nenhuma peça nova ou alterada.' : 'Informe os ids das peças (ou --all, ou --changed).')
  process.exit(changed ? 0 : 2)
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function freePort() {
  return new Promise((ok, fail) => {
    const s = createServer()
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address()
      s.close(() => ok(port))
    })
    s.on('error', fail)
  })
}

let server = null
let base = process.env.BASE
if (!base) {
  const port = await freePort()
  server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'dev', '--port', String(port), '--strictPort'], { cwd: ROOT, stdio: 'ignore' })
  base = `http://localhost:${port}`
  for (let i = 0; i < 120; i++) {
    try {
      if ((await fetch(base)).ok) break
    } catch {
      /* ainda subindo */
    }
    await sleep(500)
  }
}

const WIDTHS = [
  { name: 'celular', width: 375, height: 800, mobile: true },
  { name: 'tablet', width: 768, height: 900, mobile: false },
  { name: 'desktop', width: 1280, height: 900, mobile: false },
]
const chrome = await launch()
const problems = []
let checked = 0

try {
  for (const [kind, id] of jobs) {
    for (const theme of ['dark', 'light']) {
      for (const vp of WIDTHS) {
        if (theme === 'light' && vp.name === 'tablet') continue
        const page = await chrome.newPage(vp)
        const tag = `${kind}/${id} · ${theme} · ${vp.name}`
        try {
          // Hydration has to finish before the theme is pinned, or React reports a (false) mismatch.
          await page.goto(`${base}/${kind}/${id}`, { waitMs: 2500 })
          await page.eval(`document.documentElement.dataset.theme = '${theme}'; document.querySelectorAll('main [data-theme]').forEach((e) => (e.dataset.theme = '${theme}'))`)
          await sleep(1200)
          const info = await page.eval(`(() => {
            const de = document.documentElement
            const main = document.querySelector('main')
            return {
              overflow: de.scrollWidth > innerWidth + 1,
              scrollWidth: de.scrollWidth,
              notFound: /não encontrada/i.test(main?.innerText ?? ''),
              emptyCanvas: [...document.querySelectorAll('main canvas')].some((c) => c.width === 0 || c.height === 0),
            }
          })()`)
          if (info.notFound) problems.push(`${tag}: página não encontrada`)
          if (info.overflow) problems.push(`${tag}: rolagem lateral (${info.scrollWidth}px > ${vp.width}px)`)
          if (info.emptyCanvas) problems.push(`${tag}: canvas com tamanho zero`)

          // A canvas that draws one flat colour is a shader that failed or an effect that never started.
          await page.eval("document.querySelector('main canvas')?.scrollIntoView({ block: 'center' })")
          await sleep(600)
          const measureFlat = () => page.eval(`new Promise((ok) => requestAnimationFrame(() => {
            const c = document.querySelector('main canvas')
            if (!c) return ok(null)
            try {
              const img = new Image()
              img.onload = () => {
                const t = document.createElement('canvas')
                t.width = 64
                t.height = 36
                const g = t.getContext('2d')
                g.drawImage(img, 0, 0, 64, 36)
                const d = g.getImageData(0, 0, 64, 36).data
                let min = 765
                let max = 0
                for (let i = 0; i < d.length; i += 4) {
                  const v = d[i] + d[i + 1] + d[i + 2] + d[i + 3] // inclui o alfa: um canvas transparente com pontos finos (globo) não é liso
                  if (v < min) min = v
                  if (v > max) max = v
                }
                ok(max - min < 12)
              }
              img.src = c.toDataURL()
            } catch {
              ok(null)
            }
          }))`)
          // Peças que carregam dados antes de desenhar (globo) precisam de mais tempo: só vale como liso se continuar assim por ~9 s.
          let flat = await measureFlat()
          for (let n = 0; flat === true && n < 9; n++) {
            await sleep(1000)
            flat = await measureFlat()
          }
          if (flat === true && !FLAT_OK.has(id)) problems.push(`${tag}: o canvas está de uma cor só (shader com erro ou efeito parado)`)

          // No tema claro a própria ferramenta troca data-theme depois do carregamento; se a peça hidrata depois disso, o React avisa de uma
          // divergência de atributos que o usuário nunca vê (o script de abertura aplica o tema antes da hidratação). Só vale no escuro.
          const errs = page.errors().filter((e) => !/favicon|Failed to load resource.*404/i.test(e) && !(theme === 'light' && /hydrated but some attributes/i.test(e)))
          for (const e of errs.slice(0, 3)) problems.push(`${tag}: console: ${e.slice(0, 200)}`)

          // Mouse wheel over the preview must scroll the page when it can scroll.
          if (vp.name === 'desktop' && theme === 'dark') {
            const before = await page.eval('scrollY')
            const box = await page.eval(`(() => {
              const el = document.querySelector('main section[data-theme]') || document.querySelector('main canvas') || document.querySelector('main')
              const r = el.getBoundingClientRect()
              return { x: r.left + r.width / 2, y: Math.max(8, Math.min(r.top + r.height / 2, innerHeight - 60)) }
            })()`)
            const canScroll = await page.eval('document.documentElement.scrollHeight > innerHeight + 40')
            if (canScroll) {
              await page.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: box.x, y: box.y })
              for (let i = 0; i < 16; i++) await page.call('Input.dispatchMouseEvent', { type: 'mouseWheel', x: box.x, y: box.y, deltaX: 0, deltaY: 160 })
              await sleep(400)
              const after = await page.eval('scrollY')
              if (after <= before) problems.push(`${tag}: a roda do mouse não rola a página sobre a prévia`)
            }
          }
        } catch (e) {
          problems.push(`${tag}: erro do teste: ${e.message}`)
        } finally {
          checked++
          await page.close()
        }
      }
    }
  }
} finally {
  await chrome.close()
  server?.kill()
}

console.log(`${checked} verificações em ${jobs.length} peça(s).`)
if (problems.length) {
  console.log(`${problems.length} problema(s):`)
  for (const p of problems) console.log(' - ' + p)
  process.exit(1)
}
console.log('Nenhum problema.')
process.exit(0)
