// F1: drives the real THOTH UI (localhost:3000) in headless Chrome (CDP 9301): "Copiar para IA",
// the Markdown tab's "Copiar Markdown" and "Baixar .md", and "Baixar .zip". Saves what the UI
// produced, to compare with exportMarkdown / createZip output from dump.mjs.
import { mkdirSync, readdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const F1 = 'C:/Users/4Selet/AppData/Local/Temp/auditoria-integral/F1'
process.env.TEMP = process.env.TMP = F1
const { launch } = await import(pathToFileURL('C:/Users/4Selet/www/THOTH/scripts/lib/chrome.mjs').href)
const DL = join(F1, 'ui-downloads')
rmSync(DL, { recursive: true, force: true })
mkdirSync(DL, { recursive: true })
const PAGES = (process.env.PAGES ?? '/components/button,/layouts/profile-cards').split(',')
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const chrome = await launch({ port: 9301 })
const out = []
try {
  await chrome.send('Browser.grantPermissions', { origin: 'http://localhost:3000', permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] })
  for (const path of PAGES) {
    const page = await chrome.newPage({ width: 1440, height: 1000 })
    const dir = join(DL, path.replace(/\W+/g, '-').replace(/^-/, ''))
    mkdirSync(dir, { recursive: true })
    await chrome.send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: dir })
    const r = { path }
    try {
      await page.goto(`http://localhost:3000${path}`, { waitMs: 6000, timeout: 60000 })
      const click = (label, scope = 'button') => page.eval(`(async () => { const b = [...document.querySelectorAll(${JSON.stringify(scope)})].find((e) => e.textContent.trim() === ${JSON.stringify(label)} && !e.disabled); if (!b) return false; b.scrollIntoView({ block: 'center' }); b.click(); return true })()`)
      const clip = () => page.eval(`navigator.clipboard.readText()`)
      await page.call('Page.bringToFront')
      r.copyForAi = await click('Copiar para IA')
      await sleep(1500)
      r.clipAi = await clip()
      // React tab is the default; the Markdown tab of the export panel
      r.tabMd = await click('Markdown para IA', '[role="tab"], button')
      await sleep(2500)
      r.copyMd = await click('Copiar Markdown')
      await sleep(800)
      r.clipMd = await clip()
      r.dlMd = await click('Baixar .md')
      await sleep(1500)
      // back to the code tab for the zip
      r.tabReact = await click('React', '[role="tab"], button')
      await sleep(1500)
      r.dlZip = await click('Baixar .zip')
      await sleep(6000)
      r.errors = page.errors().filter((e) => !/favicon|\[vite\]|Download the React DevTools/.test(e)).slice(0, 5)
      r.files = readdirSync(dir)
      writeFileSync(join(dir, 'clip-copiar-para-ia.md'), r.clipAi ?? '')
      writeFileSync(join(dir, 'clip-copiar-markdown.md'), r.clipMd ?? '')
    } catch (e) {
      r.error = String(e.message ?? e).slice(0, 300)
    } finally {
      await page.close()
    }
    out.push({ ...r, clipAi: r.clipAi?.length, clipMd: r.clipMd?.length })
  }
} finally {
  await chrome.close()
}
console.log(JSON.stringify(out, null, 1))
