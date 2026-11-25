/**
 * Teste de interação real (toque e teclado) dos componentes que dependem de
 * gestos: Raspadinha, Segurar para confirmar, Lista com excesso, Pilha de novidades.
 * Usa eventos de toque do Chrome (Input.dispatchTouchEvent), não cliques simulados.
 *
 *   node scripts/qa-interacao.mjs [origem=http://localhost:3000]
 */
import { launch } from './lib/chrome.mjs'

const origin = process.argv.find((a) => /^https?:/.test(a)) ?? 'http://localhost:3000'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
const chrome = await launch()
const results = []
const check = (name, ok, detail = '') => {
  results.push({ name, ok })
  console.log(`${ok ? '✓' : '✗'} ${name}${detail ? ' — ' + detail : ''}`)
}

try {
  for (const reduced of [false, true]) {
    const page = await chrome.newPage({ width: 375, height: 812, mobile: true })
    if (reduced) await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    const tag = reduced ? ' [movimento reduzido]' : ''
    const touch = async (type, x, y) => page.call('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, id: 1 }] })
    const key = async (type, k) => page.call('Input.dispatchKeyEvent', { type, key: k, code: k === ' ' ? 'Space' : k, text: type === 'keyDown' ? (k === ' ' ? ' ' : k === 'Enter' ? String.fromCharCode(13) : undefined) : undefined, windowsVirtualKeyCode: k === ' ' ? 32 : k === 'Enter' ? 13 : k === 'Delete' ? 46 : 9 })
    const center = (sel) => page.eval(`(() => { const e = document.querySelector(${JSON.stringify(sel)}); e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2, l: r.left, t: r.top, w: r.width, h: r.height } })()`)
    const text = () => page.eval(`document.querySelector('[data-preview-frame]').innerText`)

    // Raspadinha: a prévia da galeria nasce coberta; raspar de lado a lado revela
    await page.goto(`${origin}/components?category=cards`, { waitMs: 1200 })
    await page.eval(`(async()=>{for(let i=0;i<80;i++){window.scrollBy(0,700);await new Promise(r=>setTimeout(r,100))}})()`)
    const card = await page.eval(`(() => { const a = [...document.querySelectorAll('article')].find((x) => x.querySelector('h3')?.innerText.includes('Raspadinha')); return a ? a.innerText : null })()`)
    check(`Raspadinha: cartão da galeria nasce coberto${tag}`, !!card && /cobert/i.test(card) && !/revelado/i.test(card), String(card).slice(0, 60))

    await page.goto(`${origin}/components/scratch-reveal`, { waitMs: 1500 })
    let b = await center('[data-preview-frame] canvas')
    // toque: zigue-zague horizontal cobrindo a cobertura inteira
    await touch('touchStart', b.l + 4, b.t + 4)
    for (let y = 10; y < b.h; y += 20) {
      for (let s = 0; s <= 10; s++) { await touch('touchMove', b.l + 4 + ((b.w - 8) * s) / 10, b.t + y); await sleep(8) }
    }
    await touch('touchEnd')
    await sleep(900)
    check(`Raspadinha: raspar com o dedo revela${tag}`, /Conteúdo revelado/.test(await text()))
    await page.eval(`[...document.querySelectorAll('[data-preview-frame] button')].find(b=>/Cobrir/.test(b.innerText)).click()`)
    await sleep(300)
    check(`Raspadinha: "Cobrir de novo" volta ao início${tag}`, /coberto/.test(await text()))
    // teclado: Tab até o botão e Enter
    await page.eval(`document.querySelector('[data-preview-frame] button').focus()`)
    await key('keyDown', 'Enter')
    await key('keyUp', 'Enter')
    await sleep(300)
    check(`Raspadinha: botão revela pelo teclado${tag}`, /Conteúdo revelado/.test(await text()))

    // Segurar para confirmar
    await page.goto(`${origin}/components/hold-button`, { waitMs: 1500 })
    b = await center('[data-preview-frame] button')
    await touch('touchStart', b.x, b.y)
    await sleep(350)
    await touch('touchEnd')
    await sleep(500)
    check(`Segurar: soltar cedo cancela${tag}`, !/Pronto/.test(await text()))
    await touch('touchStart', b.x, b.y)
    await sleep(2000)
    check(`Segurar: segurar com o dedo confirma${tag}`, /Pronto/.test(await text()))
    await touch('touchEnd')
    await sleep(1800)
    await page.eval(`document.querySelector('[data-preview-frame] button').focus()`)
    await key('keyDown', ' ')
    await sleep(2000)
    check(`Segurar: Espaço segurado confirma${tag}`, /Pronto/.test(await text()))
    await key('keyUp', ' ')
    const hb = await page.eval(`(() => { const r = document.querySelector('[data-preview-frame] button').getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height) } })()`)
    check(`Segurar: alvo de toque ≥ 44 px (${hb.w}x${hb.h})${tag}`, hb.h >= 44 && hb.w >= 44)

    // Lista com excesso
    await page.goto(`${origin}/components/overflow-list`, { waitMs: 1500 })
    const more = await page.eval(`(() => { const b = [...document.querySelectorAll('[data-preview-frame] button')].find(b => /^\\+\\d+/.test(b.innerText)); if (!b) return null; const r = b.getBoundingClientRect(); const pa = getComputedStyle(b, "::after"); const ext = pa.position === "absolute"; return { h: Math.round(Math.max(r.height, ext ? parseFloat(pa.height) : 0)), w: Math.round(Math.max(r.width, ext ? parseFloat(pa.width) : 0)) } })()`)
    check(`Lista com excesso: botão "+N" aparece em 375 px${tag}`, !!more)
    if (more) {
      check(`Lista com excesso: alvo de toque ≥ 44 px (${more.w}x${more.h})${tag}`, more.h >= 44)
      await page.eval(`[...document.querySelectorAll('[data-preview-frame] button')].find(b => /^\\+\\d+/.test(b.innerText)).click()`)
      await sleep(300)
      const open = await page.eval(`(() => { const u = document.querySelector('[data-preview-frame] ul'); return { sw: u.scrollWidth, cw: u.clientWidth, less: !!([...document.querySelectorAll('[data-preview-frame] button')].find(b => /menos/.test(b.innerText))) } })()`)
      check(`Lista com excesso: abre sem estourar e oferece "Mostrar menos"${tag}`, open.less && open.sw <= open.cw + 1)
    }

    // Pilha de novidades
    await page.goto(`${origin}/components/news-stack`, { waitMs: 1500 })
    const first = () => page.eval(`document.querySelector('[data-preview-frame] article[tabindex="0"]')?.querySelector('h3')?.innerText`)
    const before = await first()
    b = await center('[data-preview-frame] article[tabindex="0"]')
    await touch('touchStart', b.l + 20, b.y)
    for (let i = 1; i <= 8; i++) { await touch('touchMove', b.l + 20 + i * 20, b.y); await sleep(16) }
    await touch('touchEnd')
    await sleep(600)
    const after = await first()
    check(`Pilha: arrastar de lado dispensa o cartão${tag}`, after !== before, `${before} → ${after}`)
    await page.eval(`document.querySelector('[data-preview-frame] article[tabindex="0"]').focus()`)
    await key('keyDown', 'Delete')
    await sleep(500)
    const after2 = await first()
    check(`Pilha: Delete dispensa o cartão em foco${tag}`, after2 !== after, `${after} → ${after2}`)
    const left = await page.eval(`document.querySelector('[data-preview-frame]').getBoundingClientRect().height`)
    check(`Pilha: o palco não colapsa ao esvaziar a pilha (${Math.round(left)} px)${tag}`, left >= 120)
    await page.close()
  }
} finally {
  await chrome.close()
}
const bad = results.filter((r) => !r.ok)
console.log(`\n${results.length} verificações, ${bad.length} falharam.`)
process.exitCode = bad.length ? 1 : 0
