// Regressão F10-09 (Orthos UI): a gaveta do menu no celular é modal.
// Uso: node regressao-gaveta.js  (servidor do Orthos UI em http://localhost:8124; @playwright/test instalado ao lado)
const { chromium } = require(process.env.PW || 'C:/Users/4Selet/AppData/Local/Temp/auditoria-integral/pw/node_modules/@playwright/test')
const URL = process.env.URL || 'http://localhost:8124/index.html'
const fail = []
const ok = (c, m) => { if (!c) fail.push(m); console.log(c ? 'ok  ' : 'FALHA', m) }
;(async () => {
  const b = await chromium.launch({ channel: 'chrome', headless: true })
  try {
    const p = await (await b.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })).newPage()
    await p.goto(URL, { waitUntil: 'load' })
    await p.waitForTimeout(1200)
    const inert = () => p.evaluate(() => ({ main: document.getElementById('main').inert, top: document.querySelector('.top-m').inert, side: document.getElementById('side').inert }))
    let s = await inert()
    ok(!s.main && !s.top && s.side, 'fechada: página ativa, gaveta fora do Tab')
    await p.locator('#side-open').focus()
    await p.keyboard.press('Enter')
    await p.waitForTimeout(400)
    s = await inert()
    ok(s.main && s.top && !s.side, 'aberta: página inerte, gaveta ativa')
    const n = await p.locator('#side a, #side button').count()
    let outside = false
    for (let i = 0; i < n + 4; i++) {
      await p.keyboard.press('Tab')
      if (await p.evaluate(() => { const a = document.activeElement; return a !== document.body && !a.closest('#side') && !a.closest('#veil') })) outside = true
    }
    ok(!outside, 'Tab além do último item não alcança a página atrás')
    await p.keyboard.press('Escape')
    await p.waitForTimeout(300)
    s = await inert()
    ok(!s.main && !s.top && s.side, 'Esc fecha e devolve a página')
    ok(await p.evaluate(() => document.activeElement.id === 'side-open'), 'Esc devolve o foco ao botão do menu')
    await p.locator('#side-open').click()
    await p.waitForTimeout(300)
    await p.locator('#side a[href^="#/"]').nth(2).click()
    await p.waitForTimeout(600)
    s = await inert()
    ok(!s.main && !s.top, 'navegar pelo menu fecha a gaveta e devolve a página')
    ok(await p.evaluate(() => document.activeElement.id === 'main'), 'a navegação leva o foco ao main')
    await p.setViewportSize({ width: 1280, height: 800 })
    await p.waitForTimeout(300)
    s = await inert()
    ok(!s.main && !s.top && !s.side, 'no desktop nada fica inerte')
  } finally {
    await b.close()
  }
  if (fail.length) { console.log('\n' + fail.length + ' falha(s)'); process.exit(1) }
})()
