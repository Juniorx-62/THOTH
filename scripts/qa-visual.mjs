/**
 * QA visual e de responsividade: abre cada rota e página de detalhe num Chrome
 * sem janela, em várias larguras e nos dois temas, grava capturas e sinaliza
 * automaticamente o que costuma quebrar no celular.
 *
 *   node scripts/qa-visual.mjs [origem=http://localhost:3000] [opções]
 *
 *   --only=/components,/kit   só essas rotas (prefixo)
 *   --extra=/sites/ver/x      páginas que nenhum índice linka
 *   --widths=375,768,1280     larguras (padrão: as três)
 *   --themes=dark,light       temas (padrão: os dois)
 *   --reduced                 liga prefers-reduced-motion
 *   --out=pasta               saída (padrão: .qa-visual/<data>); grava report.json, resumo.md e capturas
 *   --no-shots                não grava capturas (só o relatório)
 *   --shots=bad               só capturas das páginas com alerta
 *   --limit=N                 só as N primeiras páginas (teste rápido)
 *   --sample=N                de cada índice de detalhe, só N páginas espalhadas (ex.: --sample=5)
 *
 * Alertas (tipo): estouro-horizontal, sobreposicao, texto-cortado, botao-quebra,
 * alvo-toque (<44 px, só ≤768 px), imagem-quebrada, canvas-vazio, previa-vazia,
 * previa-baixa, contraste, console, foco-invisivel, nao-encontrada.
 * Os alertas são heurísticas: confirme olhando a captura antes de agir.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateSync } from 'node:zlib'
import { launch } from './lib/chrome.mjs'

const args = process.argv.slice(2)
const opt = (name) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3)
const origin = args.find((a) => /^https?:/.test(a)) ?? 'http://localhost:3000'
const only = opt('only')?.split(',')
const extra = opt('extra')?.split(',')
const widths = (opt('widths') ?? '375,768,1280').split(',').map(Number)
const themes = (opt('themes') ?? 'dark,light').split(',')
const reduced = args.includes('--reduced')
const noShots = args.includes('--no-shots')
const shotsBadOnly = opt('shots') === 'bad'
const limit = Number(opt('limit') ?? 0)
const sample = Number(opt('sample') ?? 0)
const out = opt('out') ?? join('.qa-visual', new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-'))
mkdirSync(join(out, 'capturas'), { recursive: true })

const THEME_KEY = 'thoth:theme-preference'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** Decodifica um PNG 8 bits (o que o Chrome grava) e devolve a fração de pixels que diferem da cor dominante. */
function paintedFraction(png) {
  let o = 8
  let w = 0
  let h = 0
  let ct = 6
  const idat = []
  while (o < png.length) {
    const len = png.readUInt32BE(o)
    const type = png.toString('ascii', o + 4, o + 8)
    if (type === 'IHDR') {
      w = png.readUInt32BE(o + 8)
      h = png.readUInt32BE(o + 12)
      ct = png[o + 17]
    } else if (type === 'IDAT') idat.push(png.subarray(o + 8, o + 8 + len))
    o += 12 + len
  }
  const bpp = ct === 6 ? 4 : 3
  const raw = inflateSync(Buffer.concat(idat))
  const stride = w * bpp
  const px = Buffer.alloc(stride * h)
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)]
    const row = y * stride
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x]
      const a = x >= bpp ? px[row + x - bpp] : 0
      const b = y ? px[row - stride + x] : 0
      const c = x >= bpp && y ? px[row - stride + x - bpp] : 0
      let r
      if (f === 0) r = v
      else if (f === 1) r = v + a
      else if (f === 2) r = v + b
      else if (f === 3) r = v + ((a + b) >> 1)
      else {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c)
      }
      px[row + x] = r & 255
    }
  }
  const counts = new Map()
  for (let i = 0; i < px.length; i += bpp) {
    const k = ((px[i] >> 3) << 10) | ((px[i + 1] >> 3) << 5) | (px[i + 2] >> 3)
    counts.set(k, (counts.get(k) ?? 0) + 1)
  }
  const total = w * h
  const top = Math.max(...counts.values())
  const dark = [...counts.entries()].reduce((n, [k, c]) => n + (k === 0 ? c : 0), 0)
  return { painted: 1 - top / total, distinct: counts.size, black: dark / total }
}

/** Roda dentro da página. Devolve a lista de alertas. */
const probe = (vw) => `(async () => {
  const issues = [];
  const add = (type, el, detail) => { if (issues.filter((i) => i.type === type).length < 8) issues.push({ type, sel: el ? describe(el) : '', detail }); };
  function describe(el) {
    let s = el.tagName.toLowerCase();
    if (el.id) s += '#' + el.id;
    const c = typeof el.className === 'string' ? el.className.trim().split(/\\s+/).slice(0, 2).join('.') : '';
    if (c) s += '.' + c;
    const t = (el.getAttribute('aria-label') || el.innerText || '').trim().replace(/\\s+/g, ' ').slice(0, 30);
    return t ? s + ' "' + t + '"' : s;
  }
  const visible = (el) => { const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) return false; if (el.closest('.sr-only,[class*="sr-only"]')) return false; const cs = getComputedStyle(el); return cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > 0.05 && !el.closest('[hidden],[inert],[aria-hidden="true"]'); };
  const cw = document.documentElement.clientWidth;

  // estouro horizontal
  if (document.documentElement.scrollWidth > cw + 1) {
    const offenders = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width && r.right > cw + 1 && getComputedStyle(el).position !== 'fixed' && !el.closest('[data-preview-frame],.still-preview,pre,code,[class*="overflow-x"],[class*="overflow-auto"],[class*="overflow-hidden"]')) {
        const p = el.parentElement.getBoundingClientRect();
        if (p.right <= cw + 1) offenders.push(el);
      }
    }
    add('estouro-horizontal', offenders[0] || document.body, 'scrollWidth ' + document.documentElement.scrollWidth + ' > ' + cw + (offenders.length ? '; culpados: ' + offenders.slice(0, 3).map(describe).join(' | ') : ''));
  }

  // imagens quebradas
  for (const img of document.querySelectorAll('img')) {
    if (img.complete && img.naturalWidth === 0 && img.currentSrc && visible(img)) add('imagem-quebrada', img, img.currentSrc.slice(0, 80));
  }

  // canvas todo preto/branco/transparente
  for (const cv of document.querySelectorAll('canvas')) {
    if (!visible(cv) || cv.width < 4) continue;
    try {
      await new Promise((r) => requestAnimationFrame(() => r()));
      const t = document.createElement('canvas'); t.width = 32; t.height = 32;
      const g = t.getContext('2d'); g.drawImage(cv, 0, 0, 32, 32);
      const d = g.getImageData(0, 0, 32, 32).data; let lum = 0, mn = 255, mx = 0, alpha = 0;
      for (let i = 0; i < d.length; i += 4) { const l = (d[i] + d[i + 1] + d[i + 2]) / 3; lum += l; mn = Math.min(mn, l); mx = Math.max(mx, l); alpha += d[i + 3]; }
      lum /= 1024;
      if (alpha === 0) add('canvas-vazio', cv, 'transparente');
      else if (mx - mn < 3 && lum < 6) add('canvas-vazio', cv, 'todo preto');
      else if (mx - mn < 3 && lum > 250) add('canvas-vazio', cv, 'todo branco');
    } catch (e) { /* canvas contaminado: a análise de pixels da captura cobre */ }
  }

  // áreas de prévia: altura e conteúdo
  for (const el of document.querySelectorAll('[data-preview-frame],.still-preview')) {
    if (el.closest('[hidden]')) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 1) continue;
    if (r.height < 40) add('previa-baixa', el, 'altura ' + Math.round(r.height) + 'px');
    const kids = el.querySelectorAll('*');
    const text = (el.innerText || '').trim();
    if (!kids.length && !text) add('previa-vazia', el, 'sem nenhum elemento');
  }

  // alvo de toque
  if (${vw} <= 768) {
    let n = 0;
    for (const el of document.querySelectorAll('a[href],button,input:not([type=hidden]),select,textarea,[role=button],[role=tab],[role=switch],[role=checkbox]')) {
      if (!visible(el) || el.closest('.still-preview,[data-preview-frame],[data-qa-ignore]')) continue;
      if (el.matches('a') && getComputedStyle(el).display === 'inline') continue;
      const r = el.getBoundingClientRect();
      let hw = r.width, hh = r.height; const pa = getComputedStyle(el, '::after'); if (pa.position === 'absolute') { hw = Math.max(hw, parseFloat(pa.width) || 0); hh = Math.max(hh, parseFloat(pa.height) || 0); }
      if (hw < 44 || hh < 44) { n++; if (n <= 4) add('alvo-toque', el, Math.round(r.width) + 'x' + Math.round(r.height)); }
    }
    if (n > 4) issues.push({ type: 'alvo-toque', sel: '(total)', detail: n + ' alvos menores que 44px' });
  }

  // botão em duas linhas: texto curto que quebra
  for (const el of document.querySelectorAll('button,a[class*="btn"],[role=button],[role=tab]')) {
    if (!visible(el) || el.closest('.still-preview,[data-qa-ignore]')) continue;
    const txt = (el.innerText || '').trim();
    if (!txt || txt.length > 28 || txt.includes('\\n')) continue;
    let lines = 1; const tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (tw.nextNode()) { if (!tw.currentNode.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(tw.currentNode); const tp = new Set([...rg.getClientRects()].filter((r) => r.width > 2).map((r) => Math.round(r.top / 6))); lines = Math.max(lines, tp.size); }
    const tops = { size: lines };
    const cs = getComputedStyle(el);
    if (tops.size > 1 && cs.flexDirection !== 'column' && cs.whiteSpace !== 'pre-line') add('botao-quebra', el, '"' + txt + '" em ' + tops.size + ' linhas');
  }

  // texto cortado (overflow escondido sem reticências nem line-clamp)
  for (const el of document.querySelectorAll('h1,h2,h3,h4,p,span,a,button,label,li,td,th,code')) {
    if (!visible(el) || el.closest('.still-preview,[data-preview-frame],pre')) continue;
    const cs = getComputedStyle(el);
    if (!/hidden|clip/.test(cs.overflowX + cs.overflowY)) continue;
    if (cs.textOverflow === 'ellipsis' || cs.webkitLineClamp !== 'none' || cs.display === 'inline') continue;
    if (!(el.innerText || '').trim()) continue;
    if (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2) add('texto-cortado', el, el.scrollWidth + 'x' + el.scrollHeight + ' em ' + el.clientWidth + 'x' + el.clientHeight);
  }

  // sobreposição entre controles
  const ctrls = [...document.querySelectorAll('a[href],button,input:not([type=hidden]),select,[role=button],[role=tab]')].filter((e) => visible(e) && !e.closest('.still-preview,[data-preview-frame],[data-qa-ignore]') && getComputedStyle(e).display !== 'inline');
  const clipped = (e) => { let r = e.getBoundingClientRect(); let l = r.left, t = r.top, rt = r.right, b = r.bottom; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const cs = getComputedStyle(n); if (/(auto|scroll|hidden|clip)/.test(cs.overflowX + cs.overflowY)) { const p = n.getBoundingClientRect(); l = Math.max(l, p.left); t = Math.max(t, p.top); rt = Math.min(rt, p.right); b = Math.min(b, p.bottom); } } return { left: l, top: t, right: rt, bottom: b, width: Math.max(0, rt - l), height: Math.max(0, b - t) }; };
  const rects = ctrls.map(clipped);
  let hit = 0;
  for (let i = 0; i < ctrls.length && hit < 5; i++) for (let j = i + 1; j < ctrls.length && hit < 5; j++) {
    if (ctrls[i].contains(ctrls[j]) || ctrls[j].contains(ctrls[i])) continue;
    const a = rects[i], b = rects[j];
    const w = Math.min(a.right, b.right) - Math.max(a.left, b.left), h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (w > 4 && h > 4 && (w * h) / Math.min(a.width * a.height, b.width * b.height) > 0.3) {
      const mid = document.elementFromPoint(Math.max(a.left, b.left) + w / 2, Math.max(a.top, b.top) + h / 2);
      if (mid && (ctrls[i].contains(mid) || ctrls[j].contains(mid) || mid === ctrls[i] || mid === ctrls[j])) { hit++; add('sobreposicao', ctrls[i], 'com ' + describe(ctrls[j])); }
    }
  }

  // contraste (texto sobre fundo sólido)
  const parse = (s) => { const m = s.match(/rgba?\\(([^)]+)\\)/); if (!m) return null; const p = m[1].split(/[ ,\\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  function bgOf(el) { let stack = []; for (let n = el; n; n = n.parentElement) { const cs = getComputedStyle(n); if (cs.backgroundImage !== 'none') return null; const c = parse(cs.backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } } let base = { r: 255, g: 255, b: 255, a: 1 }; if (!stack.length || stack[stack.length - 1].a < 1) base = parse(getComputedStyle(document.documentElement).backgroundColor) || base; if (base.a < 1) base = { r: 0, g: 0, b: 0, a: 1 }; for (let i = stack.length - 1; i >= 0; i--) base = over(stack[i], base); return base; }
  const seen = new Set(); let bad = 0, checked = 0;
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) {
    const t = walker.currentNode; const el = t.parentElement;
    if (!el || seen.has(el) || !t.textContent.trim() || !visible(el) || el.closest('.still-preview,[data-preview-frame],canvas,svg,[disabled],[aria-disabled=true],code[class*="token"],pre')) continue;
    seen.add(el); checked++;
    const cs = getComputedStyle(el); const fg = parse(cs.color); const bg = bgOf(el); if (!fg || !bg) continue;
    const f = fg.a < 1 ? over(fg, bg) : fg; const L1 = lum(f), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
    const big = parseFloat(cs.fontSize) >= 24 || (parseFloat(cs.fontSize) >= 18.66 && +cs.fontWeight >= 700);
    if (ratio < (big ? 3 : 4.5)) { bad++; if (bad <= 5) add('contraste', el, ratio.toFixed(2) + ':1 (' + cs.color + ' sobre rgb(' + Math.round(bg.r) + ',' + Math.round(bg.g) + ',' + Math.round(bg.b) + ')) "' + el.innerText.trim().slice(0, 24) + '"'); }
  }
  if (bad > 5) issues.push({ type: 'contraste', sel: '(total)', detail: bad + ' textos abaixo de 4,5:1 de ' + checked });

  // não encontrada
  const h1 = document.querySelector('h1'); if (/(página|rota).{0,12}não encontrad|not found|^404/i.test((h1 ? h1.innerText : '') + ' ' + document.title)) add('nao-encontrada', document.body, document.title);
  return issues;
})()`

/** Tab por tab: o foco precisa aparecer. */
async function focusProbe(page) {
  const issues = []
  await page.eval('document.activeElement && document.activeElement.blur(); window.scrollTo(0,0)')
  for (let i = 0; i < 8; i++) {
    await page.call('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    await page.call('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 })
    const r = await page.eval(`(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el);
      const ring = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
      let host = el, cardRing = false; for (let n = el; n && n !== document.body; n = n.parentElement) { const c = getComputedStyle(n); if ((c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0 && n !== el) ) { cardRing = true; break; } }
      const r = el.getBoundingClientRect();
      return { ring: ring || cardRing, sel: el.tagName.toLowerCase() + '.' + String(el.className).split(' ').slice(0, 2).join('.') + ' "' + (el.getAttribute('aria-label') || el.innerText || '').trim().slice(0, 24) + '"', onscreen: r.width > 0 && r.bottom > 0 };
    })()`)
    if (r && r.onscreen && !r.ring) issues.push({ type: 'foco-invisivel', sel: r.sel, detail: 'sem contorno nem sombra ao receber foco do teclado' })
  }
  return issues.slice(0, 4)
}

const chrome = await launch()
const results = []
try {
  const boot = await chrome.newPage()
  let paths = ['/', '/favorites', '/components', '/kit', '/animations', '/layouts', '/sites', '/guides', '/playground', '/playground/button', '/code', '/design-system', '/studio', '/inspiration', '/settings']
  for (const index of ['/components', '/kit', '/animations', '/layouts', '/sites', '/guides']) {
    await boot.goto(origin + index, { waitMs: 800 })
    // a galeria monta aos poucos: rola até o fim para listar tudo
    await boot.eval(`(async () => { for (let i = 0; i < 40; i++) { window.scrollBy(0, 1500); await new Promise(r => setTimeout(r, 120)); } })()`)
    const links = await boot.eval(`[...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')).filter(h => h && h.startsWith('${index}/'))`)
    let list = [...new Set(links.map((p) => p.split('#')[0].split('?')[0]))].filter((p) => !/\.[a-z0-9]+$/i.test(p))
    if (sample && list.length > sample) list = Array.from({ length: sample }, (_, i) => list[Math.floor((i * list.length) / sample)])
    paths = paths.concat(list)
  }
  await boot.close()
  paths = [...new Set(paths)]
  if (extra) paths = [...new Set([...paths, ...extra])]
  if (only) paths = paths.filter((p) => only.some((o) => p === o || p.startsWith(o + '/') || p.startsWith(o + '?')))
  if (limit) paths = paths.slice(0, limit)
  console.log(`${paths.length} páginas × ${widths.length} larguras × ${themes.length} temas${reduced ? ' (movimento reduzido)' : ''}`)

  for (const width of widths) {
    const mobile = width <= 480
    const page = await chrome.newPage({ width, height: mobile ? 812 : 900, mobile })
    if (reduced) await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
    for (const theme of themes) {
      await page.call('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-color-scheme', value: theme },
          ...(reduced ? [{ name: 'prefers-reduced-motion', value: 'reduce' }] : []),
        ],
      })
      await page.goto(origin + '/robots.txt', { waitMs: 0 }).catch(() => {})
      // o tema de verdade vem das configurações salvas (IndexedDB, banco 'thoth', chave 'settings'); o espelho em localStorage só serve ao script de abertura
      await page.eval(`(async () => { localStorage.setItem(${JSON.stringify(THEME_KEY)}, ${JSON.stringify(theme)}); await new Promise((ok, fail) => { const rq = indexedDB.open('thoth', 1); rq.onupgradeneeded = () => { const d = rq.result; if (!d.objectStoreNames.contains('kv')) d.createObjectStore('kv'); if (!d.objectStoreNames.contains('assets')) d.createObjectStore('assets'); }; rq.onsuccess = () => { const tx = rq.result.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ v: 2, data: { theme: ${JSON.stringify(theme)}, motion: 'system', previewBackground: 'grid', previewScene: 'scene', codeWrap: true, previewOutline: false, sidebarCollapsed: false, autoRunCode: true, exportTech: null, inspirationView: 'grid' } }, 'settings'); tx.oncomplete = () => { rq.result.close(); ok(); }; tx.onerror = fail; }; rq.onerror = fail; }); })()`).catch(() => {})
      for (const path of paths) {
        const t0 = Date.now()
        page.clearEvents()
        await page.goto(origin + path, { waitMs: 900 })
        let issues = []
        try {
          const applied = await page.eval('document.documentElement.dataset.theme')
          if (applied !== theme) issues.push({ type: 'tema-nao-aplicado', sel: '', detail: 'pedido ' + theme + ', aplicado ' + applied })
          // rola a página inteira para montar as prévias preguiçosas, depois volta ao topo
          await page.eval(`(async () => { const h = () => document.documentElement.scrollHeight; for (let y = 0; y < Math.min(h(), 30000); y += innerHeight * 0.8) { window.scrollTo(0, y); await new Promise(r => setTimeout(r, 160)); } window.scrollTo(0, 0); await new Promise(r => setTimeout(r, 500)); })()`, { timeout: 40000 })
          issues = await page.eval(probe(width), { timeout: 40000 })
          issues.push(...(await focusProbe(page)))
          // prévias em branco por análise de pixels da captura
          let empties = 0
          // captura por elemento, uma de cada vez, para não depender de rolagem acumulada
          const total = await page.eval(`document.querySelectorAll('.still-preview,[data-preview-frame]').length`)
          for (let i = 0; i < Math.min(total, 80); i++) {
            const box = await page.eval(`(() => { const e = document.querySelectorAll('.still-preview,[data-preview-frame]')[${i}]; if (!e || e.closest('[hidden]')) return null; e.scrollIntoView({ block: 'center' }); const r = e.getBoundingClientRect(); return { x: Math.max(0, r.x), y: r.y, w: Math.min(r.width, innerWidth - Math.max(0, r.x)), h: Math.min(r.height, innerHeight), name: (e.closest('article')?.querySelector('h3')?.innerText || '').slice(0, 30) } })()`)
            if (!box || box.w < 20 || box.h < 20) continue
            await sleep(60)
            const snap = async () => {
              const { data } = await page.call('Page.captureScreenshot', { format: 'png', clip: { x: box.x, y: box.y + (await page.eval('scrollY')), width: box.w, height: box.h, scale: 1 }, captureBeyondViewport: true })
              return paintedFraction(Buffer.from(data, 'base64'))
            }
            let s = await snap()
            // a galeria monta aos poucos: só vale como vazia se continuar vazia depois de uma espera
            if (s.painted < 0.003) {
              await sleep(1500)
              s = await snap()
            }
            if (s.painted < 0.003) {
              empties++
              if (empties <= 8) issues.push({ type: 'previa-vazia', sel: box.name || `prévia ${i}`, detail: `${(s.painted * 100).toFixed(2)}% de pixels pintados (${s.distinct} cores)${s.black > 0.97 ? ', quase tudo preto' : ''}` })
            }
          }
          if (empties > 8) issues.push({ type: 'previa-vazia', sel: '(total)', detail: `${empties} prévias vazias` })
          await page.eval('window.scrollTo(0,0)')
        } catch (e) {
          issues.push({ type: 'erro-qa', sel: '', detail: String(e).slice(0, 160) })
        }
        for (const e of page.errors().filter((e) => !/favicon|Failed to load resource.*(404)?.*robots/.test(e)).slice(0, 4)) issues.push({ type: 'console', sel: '', detail: e.slice(0, 200) })
        const file = `${width}-${theme}${reduced ? '-rm' : ''}${path.replace(/[/?=&]+/g, '_') || '_home'}.png`
        if (!noShots && (!shotsBadOnly || issues.length)) {
          const h = await page.eval('Math.min(document.documentElement.scrollHeight, 5000)')
          const { data } = await page.call('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width, height: h, scale: 1 } })
          writeFileSync(join(out, 'capturas', file), Buffer.from(data, 'base64'))
        }
        results.push({ width, theme, path, file, issues })
        const tipos = [...new Set(issues.map((i) => i.type))]
        console.log(`${issues.length ? '✗' : '✓'} ${width} ${theme} ${path}${tipos.length ? '  ' + tipos.join(',') : ''}  (${Math.round((Date.now() - t0) / 100) / 10}s)`)
      }
    }
    await page.close()
  }
} finally {
  await chrome.close()
}

// resumo
const byType = {}
const byPage = {}
for (const r of results) for (const i of r.issues) {
  byType[i.type] = (byType[i.type] ?? 0) + 1
  byPage[r.path] = (byPage[r.path] ?? 0) + 1
}
writeFileSync(join(out, 'report.json'), JSON.stringify({ origin, widths, themes, reduced, byType, byPage, results }, null, 1))
const md = [`# QA visual — ${new Date().toISOString().slice(0, 16)}`, '', `${results.length} verificações; ${results.filter((r) => r.issues.length).length} com alerta.`, '', '## Por tipo', ...Object.entries(byType).map(([k, v]) => `- ${k}: ${v}`), '', '## Por página', ...Object.entries(byPage).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k}: ${v}`), '', '## Detalhe', ...results.filter((r) => r.issues.length).flatMap((r) => [`### ${r.path} — ${r.width}px ${r.theme}`, ...r.issues.map((i) => `- **${i.type}** ${i.sel} — ${i.detail}`)])]
writeFileSync(join(out, 'resumo.md'), md.join('\n'))
console.log(`\n${results.length} verificações, ${results.filter((r) => r.issues.length).length} com alerta. Relatório: ${join(out, 'resumo.md')}`)
console.log(Object.entries(byType).map(([k, v]) => `${k}=${v}`).join('  '))
