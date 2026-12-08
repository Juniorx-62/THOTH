/**
 * HTML estático das peças sem HTML próprio (decisão 0027, etapas 6 e 7): a estrutura e o
 * visual no estado inicial, capturados da versão React, sem comportamento.
 *
 *   THOTH_URL=http://localhost:3000 npm run export:static -- layout:faq-sections settings component:donut-chart …
 *   npm run export:static -- component:*     todos os componentes que static-policy.ts libera
 *   npm run export:static -- --rebase        só reparte o CSS dos JSON que já existem (sem capturar)
 *
 * Um id sem tipo é um modelo de tela. Componentes só entram se a política
 * (src/features/export/static-policy.ts) os liberar. Para cada peça:
 * 1. abre /estatico/<tipo>/<id> (rota isolada, noindex e fora do sitemap) num Chrome sem
 *    janela com movimento reduzido; a rota liga MotionGlobalConfig.instantAnimations, então
 *    as animações do Motion já estão no fim. A janela cresce até a altura da página, para
 *    tudo o que espera entrar na tela (useInView, whileInView) entrar;
 * 2. telas de seções (seletor “Variação”): passa por todas as variações e junta todas no
 *    HTML, uma depois da outra, cada uma com uma faixa com o nome; o seletor sai;
 * 3. lê a marcação (com o estado dos campos passado para os atributos), as classes usadas e
 *    os comportamentos que o estático não leva (abas, menus, formulários, botões…);
 * 4. compila só essas classes com o compile() do Tailwind CSS 4, sobre os tokens do THOTH
 *    (brand/tokens) e src/styles/catalog.css: os tokens dos dois temas vão inteiros;
 * 5. a parte do CSS que toda peça tem (cabeçalho, base, tokens) vai uma vez só para
 *    static/_base.css; o JSON da peça guarda só o resto, com marcas (static-css.ts). A
 *    exportação junta as duas partes e entrega o CSS completo;
 * 6. grava src/features/export/static/<tipo>-<id>.json com o hash da fonte (a exportação
 *    avisa quando a peça mudou depois) e mostra o tamanho de cada parte.
 *
 * Precisa do servidor de desenvolvimento (ou de um build servido) em THOTH_URL.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { compile } from 'tailwindcss'
import { assembleCss, baseRefs, blockHash, cssBlocks, splitCss } from '../src/features/export/static-css.ts'
import { componentStaticPolicy } from '../src/features/export/static-policy.ts'
import { launch } from './lib/chrome.mjs'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = (process.env.THOTH_URL ?? 'http://localhost:3000').replace(/\/$/, '')
const outDir = join(root, 'src/features/export/static')
const basePath = join(outDir, '_base.css')
const rebase = process.argv.includes('--rebase')
/** Acima disso, a tela de seções guarda só a primeira variação (e o aviso diz por quê). */
const MAX_VARIATIONS_HTML = 400 * 1024

const refs = process.argv
  .slice(2)
  .filter((a) => !a.startsWith('--'))
  .map((a) => (a.includes(':') ? a.split(':') : ['layout', a]))
  .flatMap(([kind, id]) =>
    kind === 'component' && id === '*'
      ? Object.entries(componentStaticPolicy)
          .filter(([, p]) => p.mode === 'static')
          .map(([cid]) => ({ kind, id: cid }))
      : [{ kind, id }],
  )
if (!refs.length && !rebase) {
  console.error('Diga quais peças: npm run export:static -- layout:<id> [component:<id>|component:*…] (ou --rebase)')
  process.exit(1)
}
for (const r of refs) {
  if (r.kind === 'component' && componentStaticPolicy[r.id]?.mode !== 'static') {
    const p = componentStaticPolicy[r.id]
    console.error(`✗ component:${r.id}: a política não libera o estático (${p ? `fila de HTML nativo: ${p.reason}` : 'fora de static-policy.ts'})`)
    process.exit(1)
  }
  if (r.kind !== 'layout' && r.kind !== 'component') {
    console.error(`Só modelos de tela (layout:<id>) e componentes (component:<id>): ${r.kind}:${r.id}`)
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

/* ------------------------------------------------------------ base CSS */

const kb = (bytes) => `${(bytes / 1024).toFixed(1)} KB`
/** As mesmas linhas, em qualquer ordem: a montagem só reordena as variáveis da camada theme. */
const sameLines = (a, b) => a.split('\n').sort().join('\n') === b.split('\n').sort().join('\n')

// A base é o que o compile() entrega sem classe nenhuma: está em todo CSS de peça.
const baseCss = await compileCss([])
const oldBase = existsSync(basePath) ? readFileSync(basePath, 'utf8') : undefined
if (oldBase !== baseCss) {
  writeFileSync(basePath, baseCss)
  console.log(`${oldBase ? 'Base atualizada' : 'Base gravada'}: _base.css, ${kb(Buffer.byteLength(baseCss))} (${cssBlocks(baseCss).length} blocos)`)
}
const baseHashes = new Set(cssBlocks(baseCss).map((b) => blockHash(b.text)))

/** CSS da peça sem a base, conferido: juntar de volta dá o CSS completo. */
function ownCss(full, label) {
  const own = splitCss(full, baseCss)
  if (!sameLines(assembleCss(own, baseCss), full)) throw new Error(`${label}: o CSS repartido não volta ao original`)
  return own
}

if (rebase) {
  for (const f of readdirSync(outDir).filter((f) => f.endsWith('.json'))) {
    const path = join(outDir, f)
    const snap = JSON.parse(readFileSync(path, 'utf8'))
    const before = Buffer.byteLength(snap.css)
    // Monta com a base de antes (a de agora, se não mudou) e reparte de novo.
    const full = assembleCss(snap.css, oldBase ?? baseCss)
    snap.css = ownCss(full, f)
    if (Buffer.byteLength(snap.css) === before) continue
    writeFileSync(path, `${JSON.stringify(snap, null, 1)}\n`)
    console.log(`✓ ${f}: CSS ${kb(before)} → ${kb(Buffer.byteLength(snap.css))}`)
  }
}

/* ------------------------------------------------------------- capture */

/** Funções que rodam na página. `analyse` trabalha sobre um clone já montado. */
const HELPERS = `window.__st = {
  piece() { return document.getElementById('static-capture').firstElementChild; },
  // O estado dos campos vive em propriedades: passa para os atributos, que é o que o HTML guarda.
  fixFields(root) {
    for (const i of root.querySelectorAll('input')) {
      if (i.type === 'checkbox' || i.type === 'radio') i.toggleAttribute('checked', i.checked);
      else if (i.type !== 'file' && i.type !== 'password') i.setAttribute('value', i.value);
    }
    for (const t of root.querySelectorAll('textarea')) t.textContent = t.value;
    for (const o of root.querySelectorAll('select option')) o.toggleAttribute('selected', o.selected);
  },
  cloneClean(el) {
    this.fixFields(el);
    const clone = el.cloneNode(true);
    clone.querySelectorAll('script, noscript').forEach((n) => n.remove());
    const walker = document.createTreeWalker(clone, NodeFilter.SHOW_COMMENT);
    const comments = [];
    while (walker.nextNode()) comments.push(walker.currentNode);
    comments.forEach((c) => c.remove());
    return clone;
  },
  // Telas de seções: o seletor de variação, a barra dele e a área da variação visível.
  picker() { return this.piece().querySelector('[role="radiogroup"][aria-label="Variação"]'); },
  options() { const p = this.picker(); return p ? [...p.querySelectorAll('[role="radio"]')] : []; },
  toolbar() {
    let el = this.picker();
    while (el && !el.querySelector('p[aria-live]')) el = el.parentElement;
    return el && el.nextElementSibling ? el : null;
  },
  select(i) { this.options()[i].click(); },
  variation(i) {
    const tb = this.toolbar();
    const opt = this.options()[i];
    return { label: opt.textContent.trim(), description: tb.querySelector('p[aria-live]').textContent.trim(), html: this.cloneClean(tb.nextElementSibling).outerHTML, checked: opt.getAttribute('aria-checked') === 'true' };
  },
  // Junta as variações num clone da tela: tira o seletor e põe cada variação com uma faixa com o nome.
  compose(parts) {
    const tb = this.toolbar();
    tb.setAttribute('data-st-toolbar', '');
    const clone = this.cloneClean(this.piece());
    tb.removeAttribute('data-st-toolbar');
    const ctb = clone.querySelector('[data-st-toolbar]');
    const host = ctb.parentElement;
    ctb.nextElementSibling.remove();
    ctb.remove();
    parts.forEach((p, i) => {
      const bar = document.createElement('div');
      bar.className = 'border-b border-border bg-background-subtle px-4 py-2.5 @4xl:px-6' + (i ? ' border-t' : '');
      const text = document.createElement('p');
      text.className = 'text-xs text-fg-muted';
      const name = document.createElement('span');
      name.className = 'font-medium text-fg';
      name.textContent = 'Variação ' + (i + 1) + ' de ' + parts.length + ': ' + p.label + '. ';
      text.append(name, p.description);
      bar.append(text);
      host.append(bar);
      host.insertAdjacentHTML('beforeend', p.html);
    });
    return clone;
  },
  // Um mesmo desenho SVG repetido (logos de faixas que rolam, ícones de estrela) vai uma vez só num
  // <symbol>, e cada cópia vira <use href>. Só desenhos grandes e sem id por dentro, para nada mudar.
  shareSvgs(clone) {
    const groups = new Map();
    for (const svg of clone.querySelectorAll('svg')) {
      if (svg.closest('[data-st-symbols]') || svg.querySelector('[id], use, svg')) continue;
      const key = (svg.getAttribute('viewBox') || '') + '|' + svg.innerHTML;
      if (key.length < 600) continue;
      groups.set(key, [...(groups.get(key) || []), svg]);
    }
    const repeated = [...groups.values()].filter((list) => list.length > 1);
    if (!repeated.length) return 0;
    const NS = 'http://www.w3.org/2000/svg';
    const defs = document.createElementNS(NS, 'svg');
    defs.setAttribute('data-st-symbols', '');
    defs.setAttribute('aria-hidden', 'true');
    defs.setAttribute('width', '0');
    defs.setAttribute('height', '0');
    defs.setAttribute('style', 'position:absolute;overflow:hidden');
    repeated.forEach((list, i) => {
      const id = 'st-svg-' + (i + 1);
      const symbol = document.createElementNS(NS, 'symbol');
      symbol.id = id;
      if (list[0].getAttribute('viewBox')) symbol.setAttribute('viewBox', list[0].getAttribute('viewBox'));
      symbol.innerHTML = list[0].innerHTML;
      defs.append(symbol);
      for (const svg of list) {
        svg.innerHTML = '';
        const use = document.createElementNS(NS, 'use');
        use.setAttribute('href', '#' + id);
        svg.append(use);
      }
    });
    clone.prepend(defs);
    return repeated.length;
  },
  analyse(clone, extraWarnings) {
    this.shareSvgs(clone);
    const classes = new Set();
    for (const el of [clone, ...clone.querySelectorAll('[class]')]) for (const c of (el.getAttribute('class') || '').split(/\\s+/)) if (c) classes.add(c);
    const n = (sel) => clone.querySelectorAll(sel).length;
    const behaviors = [];
    const add = (count, text) => count && behaviors.push(text.replace('#', count));
    add(n('[role="tab"]'), 'troca de abas (# abas)');
    add(n('[aria-expanded]'), 'abrir e fechar (# controles com aria-expanded: menus, acordeões, listas)');
    add(n('[aria-haspopup]'), 'menus, listas e janelas que abrem por cima (# gatilhos)');
    add(n('[role="radio"]'), 'escolha entre opções (# botões de opção com role="radio")');
    add(n('[role="switch"], [aria-pressed]'), 'ligar e desligar chaves e botões de alternância (#)');
    add(n('form'), 'envio e validação dos formulários (#)');
    add(n('input:not([type="hidden"]), textarea, select'), 'o que a peça faz com o que se digita ou escolhe nos campos (# campos)');
    add(n('button, [role="button"]'), 'a ação dos botões (# botões)');
    add(n('a[href^="#"]'), 'rolagem e foco dos links internos (#)');
    add(n('[aria-live], [role="status"], [role="timer"]'), 'conteúdo que muda sozinho (# regiões: contadores, avisos)');
    add(n('[style*="opacity"], [style*="transform"], [class*="animate-"], [class*="transition"]'), 'animações e transições (# elementos: o estático mostra o estado final)');
    const invisible = [...clone.querySelectorAll('*')].filter((el) => el.style && el.style.opacity !== '' && Number(el.style.opacity) < 0.05);
    const warnings = [...extraWarnings];
    if (invisible.length) warnings.push(invisible.length + ' elemento(s) ficaram com opacidade zero na captura: confira se são estados fechados de propósito.');
    if (n('canvas')) warnings.push(n('canvas') + ' canvas: o desenho feito por script não vem no estático.');
    if (n('video')) warnings.push(n('video') + ' vídeo(s): tocam pelos controles do navegador, sem a lógica da versão React.');
    return { html: clone.outerHTML, classes: [...classes], behaviors, warnings, invisible: invisible.slice(0, 5).map((el) => el.tagName.toLowerCase() + '.' + String(el.getAttribute('class') || '').split(' ').slice(0, 3).join('.')) };
  },
};`

const chrome = refs.length ? await launch() : undefined
const sizes = []
let failed = 0
try {
  const page = chrome && (await chrome.newPage({ width: 1440, height: 900 }))
  await page?.call('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: 'reduce' }] })
  mkdirSync(outDir, { recursive: true })
  /** Janela da altura da página: o que espera entrar na tela entra, e as animações instantâneas terminam. */
  const settle = async (width) => {
    const height = await page.eval(`Math.min(20000, Math.max(800, document.documentElement.scrollHeight))`)
    await page.resize(width, height, false)
    await page.eval(`new Promise((r) => setTimeout(r, 1200))`)
  }
  for (const { kind, id } of refs) {
    // Componentes numa largura de página comum; telas na de um monitor largo, como no piloto.
    const width = kind === 'component' ? 1280 : 1440
    await page.resize(width, 900, false)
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
    await page.eval(HELPERS)
    await settle(width)
    const count = await page.eval(`window.__st.toolbar() ? window.__st.options().length : 0`)
    let cap
    let variations
    if (count > 1) {
      // Uma variação de cada vez: cada uma monta do zero ao ser escolhida, com as animações já no fim.
      const parts = []
      for (let i = 0; i < count; i++) {
        await page.eval(`window.__st.select(${i})`)
        await page.eval(`new Promise((r) => setTimeout(r, 300))`)
        await settle(width)
        parts.push(await page.eval(`window.__st.variation(${i})`))
      }
      const total = parts.reduce((s, p) => s + p.html.length, 0)
      const unchecked = parts.filter((p) => !p.checked).map((p) => p.label)
      if (unchecked.length) console.log(`    aviso: o seletor não marcou ${unchecked.join(', ')}`)
      if (total <= MAX_VARIATIONS_HTML) {
        variations = parts.map((p) => p.label)
        const note = `As ${count} variações vêm uma depois da outra, cada uma com uma faixa com o nome; o seletor de variação foi tirado. Use a que quiser e apague as outras.`
        cap = await page.eval(`window.__st.analyse(window.__st.compose(${JSON.stringify(parts)}), ${JSON.stringify([note])})`)
      } else {
        const note = `Só a primeira variação (“${parts[0].label}”, 1 de ${count}): as ${count} juntas passariam de ${kb(MAX_VARIATIONS_HTML)} de HTML (${kb(total)}).`
        cap = await page.eval(`window.__st.analyse(window.__st.compose(${JSON.stringify(parts.slice(0, 1))}), ${JSON.stringify([note])})`)
        variations = [parts[0].label]
      }
    } else {
      cap = await page.eval(`window.__st.analyse(window.__st.cloneClean(window.__st.piece()), [])`)
    }
    const errors = page.errors().filter((e) => !/favicon\.ico/.test(e))
    const full = await compileCss(cap.classes)
    const css = ownCss(full, `${kind}:${id}`)
    const snapshot = {
      kind,
      id,
      name: meta.name,
      capturedAt: new Date().toISOString(),
      sourceHash: meta.hash,
      ...(variations ? { variations } : {}),
      behaviors: cap.behaviors,
      warnings: cap.warnings,
      html: cap.html,
      css,
    }
    const json = `${JSON.stringify(snapshot, null, 1)}\n`
    writeFileSync(join(outDir, `${kind}-${id}.json`), json)
    const size = { piece: `${kind}:${id}`, html: Buffer.byteLength(cap.html), css: Buffer.byteLength(css), full: Buffer.byteLength(full), json: Buffer.byteLength(json), gzip: gzipSync(json).length, classes: cap.classes.length }
    sizes.push(size)
    console.log(
      `✓ ${size.piece}${variations ? ` (${variations.length} de ${count} variações)` : ''}: ${cap.classes.length} classes · HTML ${kb(size.html)} · CSS ${kb(size.css)} da peça (${kb(size.full)} completo) · JSON ${kb(size.json)} (${kb(size.gzip)} com gzip)`,
    )
    for (const w of cap.warnings) console.log(`    aviso: ${w}`)
    if (cap.invisible.length) console.log(`    invisíveis: ${cap.invisible.join(', ')}`)
    if (errors.length) console.log(`    console: ${errors.slice(0, 2).join(' | ').slice(0, 300)}`)
  }
  await page?.close()
} finally {
  await chrome?.close()
}
if (sizes.length > 1) {
  const sum = (k) => sizes.reduce((s, x) => s + x[k], 0)
  console.log(`\nNesta rodada, ${sizes.length} peças: JSON ${kb(sum('json'))} (${kb(sum('gzip'))} com gzip) · média ${kb(sum('json') / sizes.length)} por peça`)
}

// Conferência de todos os JSON contra a base atual, e o tamanho da pasta no repositório.
let raw = 0
let gz = 0
const stale = []
for (const f of readdirSync(outDir)) {
  const buf = readFileSync(join(outDir, f))
  raw += buf.length
  gz += gzipSync(buf).length
  if (f.endsWith('.json') && baseRefs(JSON.parse(buf.toString('utf8')).css).some((h) => !baseHashes.has(h))) stale.push(f)
}
console.log(`Pasta static/: ${readdirSync(outDir).length} arquivos, ${kb(raw)} (${kb(gz)} com gzip)`)
if (stale.length) {
  console.error(`✗ A base mudou e estes JSON pedem blocos que não existem mais: ${stale.join(', ')}. Capture de novo.`)
  process.exitCode = 1
}
if (failed) process.exitCode = 1
