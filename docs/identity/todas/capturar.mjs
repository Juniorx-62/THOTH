// Aplica cada identidade (overlay.css) sobre o site em execução e captura as telas, nos dois temas.
//   node docs/identity/todas/capturar.mjs   (site em localhost:3000; Chrome instalado)
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { launch } from '../../../scripts/lib/chrome.mjs'

const here = dirname(fileURLToPath(import.meta.url))
const css = readFileSync(join(here, 'overlay.css'), 'utf8')
const only = process.env.IDS ? process.env.IDS.split(',') : null
const ids = JSON.parse(readFileSync(join(here, 'identidades.json'), 'utf8')).map((r) => r.id).filter((id) => !only || only.includes(id))
const out = join(here, 'img')
mkdirSync(out, { recursive: true })
const screens = [['inicio', '/'], ['componentes', '/components']]

const chrome = await launch()
const wait = (ms) => new Promise((r) => setTimeout(r, ms))
try {
  for (const [screen, path] of screens) {
    const page = await chrome.newPage({ width: 1280, height: 800 })
    await page.goto('http://localhost:3000' + path, { waitMs: 7000 })
    await page.eval(`(() => { const s=document.createElement('style'); s.id='overlay'; s.textContent=${JSON.stringify(css)}; document.head.appendChild(s); return true })()`)
    for (const id of ids) {
      for (const theme of ['dark', 'light']) {
        await page.eval(`(() => { const r=document.documentElement; ${id === 'm' ? "delete r.dataset.identity" : `r.dataset.identity='${id}'`}; r.dataset.theme='${theme}'; r.style.colorScheme='${theme}' })()`)
        await wait(650)
        const info = JSON.parse(await page.eval(`(() => { const b=document.querySelector('main a[class*="bg-primary"], main button[class*="bg-primary"]'); const h=document.querySelector('h1'); return JSON.stringify({ btn:b?getComputedStyle(b).backgroundColor:null, h1:h?getComputedStyle(h).fontFamily.slice(0,14):null, bg:getComputedStyle(document.documentElement).getPropertyValue('--color-background').trim() }) })()`))
        const { data } = await page.call('Page.captureScreenshot', { format: 'jpeg', quality: 72 })
        writeFileSync(join(out, `${id}-${screen}-${theme}.jpg`), Buffer.from(data, 'base64'))
        console.log(`${id}-${screen}-${theme}`.padEnd(26), info.btn ?? '-', '|', info.h1, '|', info.bg)
      }
    }
    const errs = page.errors().filter((e) => !/favicon/.test(e))
    console.log(screen, 'erros de console:', errs.length ? errs.map((e) => e.slice(0, 100)).join(' | ') : 'nenhum')
  }
} finally {
  await chrome.close()
}
