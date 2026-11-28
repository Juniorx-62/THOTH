/**
 * Gera as miniaturas das animações (public/animations/thumbs/<id>-<tema>.webp).
 *
 *   THOTH_URL=http://localhost:3000 node scripts/animation-thumbs.mjs [id…]
 *
 * Fotografa a área de prévia de cada cartão da lista de Animações (/animations)
 * num Chrome sem janela, nos temas escuro e claro, com movimento reduzido: o
 * cartão mostra a demo parada no quadro de repouso, que é o que a miniatura
 * precisa ser. O cartão usa a imagem enquanto a demo ao vivo não monta (e quando
 * ela é descarregada por estar longe da tela), então a área nunca fica em branco.
 * Sem ids, gera todas. Precisa do servidor de desenvolvimento (ou de um build
 * servido) rodando em THOTH_URL.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const out = join(root, 'public/animations/thumbs')
mkdirSync(out, { recursive: true })
const base = (process.env.THOTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
const only = process.argv.slice(2)
const QUALITY = 85

const chrome = await launch()
let done = 0
const missing = []
try {
  for (const theme of ['dark', 'light']) {
    const page = await chrome.newPage({ width: 1280, height: 900 })
    await page.call('Emulation.setDeviceMetricsOverride', { width: 1280, height: 900, deviceScaleFactor: 2, mobile: false })
    await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    await page.goto(`${base}/animations`, { waitMs: 2500 })
    // The app's own theme button, pressed until the page has hydrated and switched. Writing data-theme
    // by hand was undone by the app on its next render, so every "light" thumbnail came out dark.
    const label = theme === 'light' ? 'Mudar para o tema claro' : 'Mudar para o tema escuro'
    await page.eval(`(async () => {
      for (let i = 0; i < 40 && document.documentElement.dataset.theme !== ${JSON.stringify(theme)}; i++) {
        document.querySelector('button[aria-label="${label}"]')?.click()
        await new Promise((r) => setTimeout(r, 500))
      }
      await new Promise((r) => setTimeout(r, 600))
    })()`)
    const ids = await page.eval(`[...document.querySelectorAll('article a[href^="/animations/"]')].map((a) => a.getAttribute('href').split('/').pop())`)
    for (const id of ids) {
      if (only.length && !only.includes(id)) continue
      // Scroll the card in, wait for the live demo to mount, then measure its preview box.
      const rect = await page.eval(`(async () => {
        const card = [...document.querySelectorAll('article')].find((a) => a.querySelector('a[href="/animations/${id}"]'))
        const box = card?.querySelector('.still-preview')
        if (!box) return null
        box.scrollIntoView({ block: 'center' })
        for (let i = 0; i < 80; i++) {
          if (box.querySelector('.origin-top-left')?.style.opacity === '1') break
          await new Promise((r) => setTimeout(r, 50))
        }
        await new Promise((r) => setTimeout(r, 350))
        const r = box.getBoundingClientRect()
        return { x: r.left + scrollX, y: r.top + scrollY, width: r.width, height: r.height, mounted: box.querySelector('.origin-top-left')?.style.opacity === '1' }
      })()`)
      if (!rect || !rect.mounted) {
        missing.push(`${id}-${theme}`)
        continue
      }
      const { mounted, ...clip } = rect
      const { data } = await page.call('Page.captureScreenshot', { format: 'webp', quality: QUALITY, clip: { ...clip, scale: 1 } })
      writeFileSync(join(out, `${id}-${theme}.webp`), Buffer.from(data, 'base64'))
      done++
      process.stdout.write(`\r${done} miniaturas`)
    }
    await page.close()
  }
} finally {
  await chrome.close()
}
if (missing.length) console.log(`\nSem miniatura (a demo não montou): ${missing.join(', ')}`)
console.log(`\nPronto: ${done} imagens em ${out}`)
