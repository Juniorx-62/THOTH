/**
 * HTML estático das peças sem HTML próprio (decisão 0027, etapa 6): a estrutura e o
 * visual no estado inicial, capturados da versão React, sem comportamento.
 *
 *   THOTH_URL=http://localhost:3000 npm run export:static -- layout:faq-sections settings …
 *
 * Um id sem tipo é um modelo de tela (o piloto só cobre modelos de tela). Para cada peça:
 * 1. abre /estatico/<tipo>/<id> (rota isolada, noindex e fora do sitemap) num Chrome sem
 *    janela com movimento reduzido; a rota liga MotionGlobalConfig.instantAnimations, então
 *    as animações do Motion já estão no fim. A janela cresce até a altura da página, para
 *    tudo o que espera entrar na tela (useInView, whileInView) entrar;
 * 2. lê a marcação (com o estado dos campos passado para os atributos), as classes usadas e
 *    os comportamentos que o estático não leva (abas, menus, formulários, botões…);
 * 3. compila só essas classes com o compile() do Tailwind CSS 4, sobre os tokens do THOTH
 *    (brand/tokens) e src/styles/catalog.css: os tokens dos dois temas vão inteiros;
 * 4. grava src/features/export/static/<tipo>-<id>.json com o hash da fonte (a exportação
 *    avisa quando a peça mudou depois) e mostra o tamanho de cada parte.
 *
 * Precisa do servidor de desenvolvimento (ou de um build servido) em THOTH_URL.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { compile } from 'tailwindcss'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.THOTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
const outDir = join(root, 'src/features/export/static')
const refs = process.argv
  .slice(2)
  .filter((a) => !a.startsWith('--'))
  .map((a) => (a.includes(':') ? a.split(':') : ['layout', a]))
  .map(([kind, id]) => ({ kind, id }))
if (!refs.length) {
  console.error('Diga quais peças: npm run export:static -- layout:<id> [<id>…]')
  process.exit(1)
}
for (const r of refs) {
  if (r.kind !== 'layout') {
    console.error(`Por enquanto só modelos de tela (layout:<id>): ${r.kind}:${r.id}`)
    process.exit(1)
  }
}

/* --------------------------------------------------------- Tailwind CSS 4 */

const TW = join(root, 'node_modules/tailwindcss')
/** As mesmas fontes do thoth-theme.css (src/features/export/theme.ts), sem a base só do app. */
const INPUT = `@import 'tailwindcss';
@import './brand/tokens/tailwind.css';
@import './brand/tokens/design-tokens.css';
@import './src/styles/catalog.css';
`
async function loadStylesheet(id, from) {
  let path
  if (id === 'tailwindcss') path = join(TW, 'index.css')
  else if (id.startsWith('tailwindcss/')) path = join(TW, id.slice('tailwindcss/'.length).replace(/(\.css)?$/, '.css'))
  else path = resolve(from, id)
  let content = readFileSync(path, 'utf8')
  // Os tokens do THOTH vão inteiros (não só os que as classes usam): um style="…var(--radius-lg)…" da
  // marcação, ou quem for adaptar o HTML, encontra todos.
  if (path.replace(/\\/g, '/').endsWith('brand/tokens/tailwind.css')) content = content.replace(/@theme\s*\{/, '@theme static {')
  return { path, base: dirname(path), content }
}

async function compileCss(candidates) {
  const compiler = await compile(INPUT, { base: root, loadStylesheet })
  return compiler.build(candidates)
}

/* ------------------------------------------------------------- capture */

const CAPTURE = `(() => {
  const cap = document.getElementById('static-capture');
  const piece = cap.firstElementChild;
  // O estado dos campos vive em propriedades: passa para os atributos, que é o que o HTML guarda.
  for (const i of piece.querySelectorAll('input')) {
    if (i.type === 'checkbox' || i.type === 'radio') i.toggleAttribute('checked', i.checked);
    else if (i.type !== 'file' && i.type !== 'password') i.setAttribute('value', i.value);
  }
  for (const t of piece.querySelectorAll('textarea')) t.textContent = t.value;
  for (const o of piece.querySelectorAll('select option')) o.toggleAttribute('selected', o.selected);

  const invisible = [...piece.querySelectorAll('*')].filter((el) => el.style && el.style.opacity !== '' && Number(el.style.opacity) < 0.05);
  const clone = piece.cloneNode(true);
  clone.querySelectorAll('script, noscript').forEach((n) => n.remove());
  const walker = document.createTreeWalker(clone, NodeFilter.SHOW_COMMENT);
  const comments = [];
  while (walker.nextNode()) comments.push(walker.currentNode);
  comments.forEach((c) => c.remove());

  const classes = new Set();
  for (const el of [clone, ...clone.querySelectorAll('[class]')]) for (const c of (el.getAttribute('class') || '').split(/\\s+/)) if (c) classes.add(c);

  const n = (sel) => piece.querySelectorAll(sel).length;
  const behaviors = [];
  const add = (count, text) => count && behaviors.push(text.replace('#', count));
  add(n('[role="tab"]'), 'troca de abas (# abas)');
  add(n('[aria-expanded]'), 'abrir e fechar (# controles com aria-expanded: menus, acordeões, listas)');
  add(n('[aria-haspopup]'), 'menus, listas e janelas que abrem por cima (# gatilhos)');
  add(n('[role="radio"]'), 'escolha entre opções (# botões de opção com role="radio")');
  add(n('[role="switch"], [aria-pressed]'), 'ligar e desligar chaves e botões de alternância (#)');
  add(n('form'), 'envio e validação dos formulários (#)');
  add(n('input:not([type="hidden"]), textarea, select'), 'o que a tela faz com o que se digita ou escolhe nos campos (# campos)');
  add(n('button, [role="button"]'), 'a ação dos botões (# botões)');
  add(n('a[href^="#"]'), 'rolagem e foco dos links internos (#)');
  add(n('[aria-live], [role="status"], [role="timer"]'), 'conteúdo que muda sozinho (# regiões: contadores, avisos)');
  add(n('[style*="opacity"], [style*="transform"], [class*="animate-"], [class*="transition"]'), 'animações e transições (# elementos: o estático mostra o estado final)');

  const warnings = [];
  // Telas de seções mostram uma variação de cada vez, escolhida no seletor do alto.
  const picker = piece.querySelector('[role="radiogroup"][aria-label="Variação"]');
  if (picker) {
    const options = [...picker.querySelectorAll('[role="radio"]')];
    const current = options.find((o) => o.getAttribute('aria-checked') === 'true');
    warnings.push('Só a variação visível na captura (' + (current ? '“' + current.textContent.trim() + '”, ' : '') + '1 de ' + options.length + '): o seletor de variação aparece, mas não troca.');
  }
  if (invisible.length) warnings.push(invisible.length + ' elemento(s) ficaram com opacidade zero na captura: confira se são estados fechados de propósito.');
  if (n('canvas')) warnings.push(n('canvas') + ' canvas: o desenho feito por script não vem no estático.');
  if (n('video')) warnings.push(n('video') + ' vídeo(s): tocam pelos controles do navegador, sem a lógica da versão React.');

  return { html: clone.outerHTML, classes: [...classes], behaviors, warnings, invisible: invisible.slice(0, 5).map((el) => el.tagName.toLowerCase() + '.' + String(el.getAttribute('class') || '').split(' ').slice(0, 3).join('.')) };
})()`

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
const chrome = await launch()
const sizes = []
let failed = 0
try {
  const page = await chrome.newPage({ width: 1440, height: 900 })
  await page.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  mkdirSync(outDir, { recursive: true })
  for (const { kind, id } of refs) {
    await page.resize(1440, 900, false)
    await page.goto(`${base}/estatico/${kind}/${id}`, { waitMs: 800 })
    const meta = await page
      .eval(
        `(async () => {
          for (let i = 0; i < 150; i++) {
            const cap = document.getElementById('static-capture');
            if (cap?.dataset.ready === 'true' && cap.firstElementChild) return { name: cap.dataset.name, hash: cap.dataset.sourceHash };
            await new Promise((r) => setTimeout(r, 100));
          }
          return null;
        })()`,
        { timeout: 30000 },
      )
      .catch(() => null)
    if (!meta) {
      console.error(`✗ ${kind}:${id}: a rota não montou a peça (o servidor está em ${base}?)`)
      failed++
      continue
    }
    // Janela da altura da página: o que espera entrar na tela entra, e as animações instantâneas terminam.
    const height = await page.eval(`Math.min(20000, Math.max(900, document.documentElement.scrollHeight))`)
    await page.resize(1440, height, false)
    await page.eval(`new Promise((r) => setTimeout(r, 1200))`)
    const cap = await page.eval(CAPTURE)
    const errors = page.errors().filter((e) => !/favicon\.ico/.test(e))
    const css = await compileCss(cap.classes)
    const snapshot = {
      kind,
      id,
      name: meta.name,
      capturedAt: new Date().toISOString(),
      sourceHash: meta.hash,
      behaviors: cap.behaviors,
      warnings: cap.warnings,
      html: cap.html,
      css,
    }
    const json = `${JSON.stringify(snapshot, null, 1)}\n`
    writeFileSync(join(outDir, `${kind}-${id}.json`), json)
    const size = { piece: `${kind}:${id}`, html: Buffer.byteLength(cap.html), css: Buffer.byteLength(css), json: Buffer.byteLength(json), gzip: gzipSync(json).length, classes: cap.classes.length }
    sizes.push(size)
    console.log(`✓ ${size.piece}: ${cap.classes.length} classes · HTML ${kb(size.html)} · CSS ${kb(size.css)} · JSON ${kb(size.json)} (${kb(size.gzip)} com gzip)`)
    for (const w of cap.warnings) console.log(`    aviso: ${w}`)
    if (cap.invisible.length) console.log(`    invisíveis: ${cap.invisible.join(', ')}`)
    if (errors.length) console.log(`    console: ${errors.slice(0, 2).join(' | ').slice(0, 300)}`)
  }
  await page.close()
} finally {
  await chrome.close()
}
if (sizes.length > 1) {
  const sum = (k) => sizes.reduce((s, x) => s + x[k], 0)
  console.log(`\nTotal de ${sizes.length} peças: JSON ${kb(sum('json'))} (${kb(sum('gzip'))} com gzip) · média ${kb(sum('json') / sizes.length)} por peça`)
}
if (failed) process.exitCode = 1
