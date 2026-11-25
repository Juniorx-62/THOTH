import { mkdirSync, writeFileSync } from 'node:fs'
import { launch } from 'file:///C:/Users/4Selet/www/THOTH/scripts/lib/chrome.mjs'
const out = 'C:/Users/4Selet/www/THOTH/docs/identity/quadro/img/'
mkdirSync(out, { recursive: true })
const shots = []
for (const theme of ['dark', 'light']) {
  shots.push([`inicio-${theme}`, '/', theme, 1440, 900], [`componentes-${theme}`, '/components', theme, 1440, 900], [`guias-${theme}`, '/guides', theme, 1440, 900], [`config-${theme}`, '/settings', theme, 1440, 900], [`celular-${theme}`, '/', theme, 390, 844])
}
const chrome = await launch()
try {
  for (const [name, path, theme, w, h] of shots) {
    const page = await chrome.newPage({ width: w, height: h, mobile: w < 500 })
    await page.goto('http://localhost:3000' + path, { waitMs: 6000 })
    await page.eval(`document.documentElement.dataset.theme='${theme}';document.documentElement.style.colorScheme='${theme}'`)
    await new Promise((r) => setTimeout(r, 3200))
    const { data } = await page.call('Page.captureScreenshot', { format: 'jpeg', quality: 80 })
    writeFileSync(out + name + '.jpg', Buffer.from(data, 'base64'))
    const err = page.errors().filter((e) => !/favicon/.test(e)).slice(0, 1)
    console.log(name, Math.round(Buffer.from(data, 'base64').length / 1024) + ' KB', err.length ? err[0].slice(0, 80) : '')
  }
} finally { await chrome.close() }
