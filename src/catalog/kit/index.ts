/**
 * Kit HTML — componentes em HTML, CSS e JavaScript puro (biblioteca Orthos UI),
 * importados por scripts/import-orthos.mjs. A lista leve fica no bundle; o
 * detalhe de cada componente (Markdown com HTML, CSS e JS recortados) é
 * carregado sob demanda.
 */
import type { IconSvgElement } from '@hugeicons/react'
import {
  ComponentIcon,
  DatabaseIcon,
  LayoutTemplateIcon,
  MessageSquareWarningIcon,
  Navigation03Icon,
  RectangleEllipsisIcon,
  SparklesIcon,
} from '@hugeicons/core-free-icons'
import items from './items.json'

export interface KitItem {
  id: string
  group: string
  name: string
  /** Nome em inglês, quando existe (Tooltip, Combobox…). */
  aka: string | null
  description: string
  /** Demonstração ocupa a largura toda (telas inteiras, tabelas). */
  wide: boolean
  addedAt: string | null
  order: number
  /** A demo tem um script extra, além da biblioteca. */
  hasScript: boolean
  usesPhotos: boolean
  keywords: string[]
}

export const kitItems = items as KitItem[]

export interface KitGroup {
  id: string
  name: string
  description: string
  icon: IconSvgElement
}

/** Keeps the group ids as a union type (KitGroupId), so a map keyed by group misses none. */
const groupList = <Id extends string>(list: (KitGroup & { id: Id })[]) => list

export const kitGroups = groupList([
  { id: 'Fundamentos', name: 'Fundamentos', description: 'Botões, selos, avatares, dicas e ícones.', icon: ComponentIcon },
  { id: 'Formulários', name: 'Formulários', description: 'Campos, validação, seletores, envio de arquivos.', icon: RectangleEllipsisIcon },
  { id: 'Navegação', name: 'Navegação', description: 'Abas, menus, paleta de comandos, etapas.', icon: Navigation03Icon },
  { id: 'Feedback', name: 'Feedback', description: 'Avisos, diálogos, carregamento e páginas de erro.', icon: MessageSquareWarningIcon },
  { id: 'Dados', name: 'Dados', description: 'Tabelas, gráficos, cartões, conversa, mídia.', icon: DatabaseIcon },
  { id: 'Movimento', name: 'Movimento', description: 'Textos animados, efeitos 3D e fundos.', icon: SparklesIcon },
  { id: 'Modelos', name: 'Modelos de tela', description: 'Telas inteiras montadas só com o kit.', icon: LayoutTemplateIcon },
])

export type KitGroupId = (typeof kitGroups)[number]['id']

export const getKitItem = (id: string) => kitItems.find((k) => k.id === id)
export const findKitGroup = (id: string) => kitGroups.find((g) => g.id === id)

/* ------------------------------------------------------------- detalhe */

interface KitDetailRaw {
  id: string
  markdown: string
  code: { html: string; script: string }
  /** [propriedade, tipo, padrão, descrição] */
  api: string[][]
  a11y: string[]
  guide: { usar?: string[]; evitar?: string[]; dicas?: string[] } | null
  ref: { nome: string; url?: string } | null
}

export interface KitDetail extends KitDetailRaw {
  /** HTML da demonstração, com a moldura do site quando houver. */
  html: string
  /** SVG com símbolos usados por `<use href>`, quando houver. */
  symbols: string
  /** CSS do componente recortado de orthos.css (inclui os tokens). */
  css: string
  /** JS do componente recortado de orthos.js. */
  js: string
  /** Script extra da demonstração, com `#demo` como raiz. */
  demoScript: string
  /** Regras do site que enquadram a demo (só para a prévia). */
  frameCss: string
  /** O componente é só CSS: o JS é opcional. */
  cssOnly: boolean
}

const loaders = import.meta.glob<{ default: KitDetailRaw }>('./data/*.json')

/** Splits the Markdown into its sections, ignoring headings inside code fences. */
function sections(md: string) {
  const out: Record<string, string[]> = {}
  let cur = '_intro'
  let fence = false
  for (const line of md.split('\n')) {
    if (line.startsWith('```')) fence = !fence
    const h = !fence && /^#{2,3} (.+)$/.exec(line)
    if (h) {
      cur = h[1].trim()
      out[cur] = []
    } else (out[cur] ??= []).push(line)
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n')]))
}

const fences = (text = '') => [...text.matchAll(/```[\w-]*\n([\s\S]*?)\n```/g)].map((m) => m[1])

const cache = new Map<string, Promise<KitDetail>>()

export function loadKitDetail(id: string): Promise<KitDetail> {
  const hit = cache.get(id)
  if (hit) return hit
  const load = loaders[`./data/${id}.json`]
  if (!load) return Promise.reject(new Error(`Componente do kit não encontrado: ${id}`))
  const p = load().then(({ default: raw }) => {
    const s = sections(raw.markdown)
    const [html = '', symbols = ''] = fences(s['Estrutura (HTML)'])
    return {
      ...raw,
      html,
      symbols,
      css: fences(s['Estilos (CSS)'])[0] ?? '',
      js: fences(s['Comportamento (JS)'])[0] ?? '',
      demoScript: fences(s['Script da demonstração'])[0] ?? '',
      frameCss: fences(s['Moldura da demonstração'])[0] ?? '',
      cssOnly: /é só CSS/.test(s['Comportamento (JS)'] ?? ''),
    }
  })
  cache.set(id, p)
  p.catch(() => cache.delete(id))
  return p
}

/* -------------------------------------------------------- código pronto */

const indent = (code: string, pad = '  ') =>
  code
    .split('\n')
    .map((l) => (l.trim() ? pad + l : l))
    .join('\n')

/** Página completa usando a biblioteca inteira (orthos.css + orthos.js). */
export function kitFullPage(item: KitItem, d: KitDetail) {
  return [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${item.name}</title>`,
    '  <link rel="stylesheet" href="orthos.css">',
    '</head>',
    '<body class="ac">',
    ...(d.symbols ? [indent(d.symbols)] : []),
    indent(d.code.html),
    '',
    '  <script src="orthos.js"></script>',
    ...(d.code.script ? ['  <!-- Só da demonstração: simula o que a sua aplicação faria. -->', '  <script>', indent(d.code.script, '    '), '  </script>'] : []),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/** Página que funciona sozinha, sem baixar a biblioteca: CSS e JS do componente embutidos. */
export function kitStandalonePage(item: KitItem, d: KitDetail) {
  return [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    `<title>${item.name}</title>`,
    '<style>',
    d.css,
    'body { margin: 0; padding: 32px 16px; font: var(--ac-fs-base)/1.55 var(--ac-font); color: var(--ac-text); background: var(--ac-bg); }',
    '</style>',
    '</head>',
    '<body class="ac">',
    ...(d.symbols ? [d.symbols] : []),
    d.code.html,
    '<script>',
    d.js,
    '</script>',
    ...(d.code.script ? ['<script>', d.code.script, '</script>'] : []),
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/** Caminhos relativos das fotos da demo viram absolutos (para a prévia e o editor). */
export const absolutizeAssets = (code: string, origin: string) =>
  code.replace(/(["'(])((?:assets|brand)\/[\w./-]+)/g, (_, q: string, p: string) => `${q}${origin}/kit/${p}`)
