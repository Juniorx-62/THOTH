/**
 * HTML estático (decisão 0027, etapa 6): a estrutura e o visual de uma peça no
 * estado inicial, capturados da versão React por scripts/export-static.mjs e
 * gravados em static/<tipo>-<id>.json. Aqui ficam o carregamento desses JSON
 * (sob demanda: só a exportação os busca), o hash da fonte (para avisar quando a
 * peça mudou depois da captura) e a montagem da exportação HTML com relation
 * 'static' e portability 'adaptable'.
 */
import { collectModules } from './graph'
import { cyrb53 } from './fingerprint'
import { assembleCss } from './static-css'
import { formatHtml } from './format-html'
import type { ExportAsset, ExportImplementation, ResourceKind } from './types'

/** O que scripts/export-static.mjs grava para cada peça. */
export interface StaticSnapshot {
  kind: ResourceKind
  id: string
  name: string
  /** Data da captura (ISO). */
  capturedAt: string
  /** Hash da fonte da peça e de tudo o que ela importa do catálogo, na captura. */
  sourceHash: string
  /** Marcação da peça, com o invólucro que leva o fundo, a fonte e a cor do texto. */
  html: string
  /**
   * Só as classes usadas, compiladas pelo Tailwind CSS 4, mais os tokens dos dois temas. No JSON, os
   * blocos comuns a todas as peças vêm como marcas (static-css.ts) e ficam uma vez só em
   * static/_base.css; loadStaticSnapshot devolve o CSS já completo.
   */
  css: string
  /** Telas de seções: os nomes das variações capturadas, na ordem do seletor (todas vêm no HTML, uma depois da outra). */
  variations?: string[]
  /** O que a versão React faz e o estático não: fica por conta de quem usa. */
  behaviors: string[]
  /** Avisos da captura (elementos que ficaram invisíveis, desenho em canvas…). */
  warnings: string[]
}

const loaders = import.meta.glob<{ default: StaticSnapshot }>('./static/*.json')

/** O JSON estático de uma peça, com o CSS completo (base + o da peça), ou undefined quando ela não tem. */
export async function loadStaticSnapshot(kind: ResourceKind, id: string): Promise<StaticSnapshot | undefined> {
  const load = loaders[`./static/${kind}-${id}.json`]
  if (!load) return undefined
  const snap = (await load()).default
  const base = (await import('./static/_base.css?raw')).default
  return { ...snap, css: assembleCss(snap.css, base) }
}

const normalize = (text: string) => text.replace(/\r\n?/g, '\n')

/**
 * Hash da fonte: os arquivos da peça e tudo o que eles importam do catálogo
 * (uma tela leva os componentes que usa). Muda quando qualquer um deles muda.
 */
export async function staticSourceHash(entries: string[]): Promise<string> {
  const graph = await collectModules(entries)
  const files = graph.files.map((f) => [f.path, normalize(f.source)]).sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))
  return cyrb53(JSON.stringify(files)).toString(16).padStart(14, '0')
}

/** Fotos e vídeos de exemplo que a marcação usa (src, srcset, poster e url() em style). */
const MEDIA = /\/(?:fotos|kit\/assets)\/[\w./%-]+\.(?:webp|jpe?g|png|avif|gif|svg|mp4|webm)/g

/** /fotos/x.webp → fotos/x.webp: a página abre também direto do disco (file://). */
const relativeMedia = (code: string) => code.replace(/(["'(\s,])\/(fotos|kit\/assets)\//g, '$1$2/')

/**
 * Modelos de tela ocupam a janela inteira: a raiz deles usa min-h-full, que só vale com um pai de altura
 * definida. Sem isto, numa janela mais alta que a captura, o fundo (e a barra lateral) param no meio.
 */
const FILL_STYLE = 'body{display:flex;flex-direction:column}body>div{flex:1;display:flex;flex-direction:column}body>div>:not(svg){flex:1}'

export function staticPage({ title, css, body, fill = false }: { title: string; css: string; body: string; fill?: boolean }) {
  return [
    '<!doctype html>',
    '<html lang="pt-BR" data-theme="dark">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${title}</title>`,
    `  <link rel="stylesheet" href="${css}">`,
    ...(fill ? [`  <style>${FILL_STYLE}</style>`] : []),
    '</head>',
    '<body>',
    body,
    '</body>',
    '</html>',
    '',
  ].join('\n')
}

/** Exportação HTML de uma peça a partir do JSON estático. `currentHash` vem de staticSourceHash. */
export function staticHtml(snap: StaticSnapshot, currentHash: string | undefined): ExportImplementation {
  const slug = `${snap.kind}-${snap.id}`
  // Indentada para ler e copiar: a captura vem numa linha só (format-html.ts).
  const markup = formatHtml(relativeMedia(snap.html))
  const css = relativeMedia(snap.css)
  const urls = [...new Set([...snap.html.matchAll(MEDIA), ...snap.css.matchAll(MEDIA)].map((m) => m[0]))]
  const assets: ExportAsset[] = urls.map((url) => ({ path: url.slice(1), url }))
  const stale = !!currentHash && currentHash !== snap.sourceHash
  const todo = snap.behaviors.length ? snap.behaviors : ['nenhum comportamento identificado na captura']
  return {
    format: 'html',
    stack: 'HTML · CSS (estático, sem JavaScript)',
    relation: 'static',
    equivalence: `Captura da versão React no estado inicial, com as animações já no fim: a estrutura e o visual são os mesmos, o comportamento não vem junto. Fica por conta de quem usa: ${todo.join('; ')}.`,
    files: [
      { path: `${snap.id}.html`, label: 'HTML', role: 'markup', code: `${markup}\n`, zip: false },
      { path: `${snap.id}.css`, label: 'CSS', role: 'style', code: css },
      { path: 'index.html', role: 'project', code: staticPage({ title: snap.name, css: `${snap.id}.css`, body: markup, fill: snap.kind === 'layout' }) },
    ],
    assets,
    dependencies: [
      { name: `${snap.id}.css`, kind: 'file', reason: 'Só as classes que a peça usa, geradas pelo Tailwind CSS 4, mais os tokens do THOTH nos dois temas' },
      { name: 'Geist', kind: 'font', reason: 'Fonte da interface: não vem junto. Sem ela, vale a fonte do sistema', optional: true },
      ...(assets.length ? [{ name: `${assets.length} ${assets.length === 1 ? 'arquivo' : 'arquivos'} de mídia de exemplo`, kind: 'asset' as const, reason: 'Fotos da demonstração: vêm no .zip (pasta fotos/); troque pelas suas' }] : []),
    ],
    steps: [
      `Inclua ${snap.id}.css no <head> (ou cole o conteúdo num <style>).`,
      'Cole o HTML onde a peça deve aparecer e troque textos, dados e imagens pelos seus.',
      'Ligue os comportamentos que a versão React tem (lista nas observações): o estático só traz a estrutura e o visual.',
      'Tema escuro por padrão: ponha data-theme="light" no <html> (ou num bloco) para o claro.',
    ],
    portability: 'adaptable',
    notes: [
      'Estático: estrutura e visual no estado inicial, capturados da versão React. Não há JavaScript: botões, abas, menus e formulários aparecem, mas não fazem nada.',
      `Fica por conta de quem usa: ${todo.join('; ')}.`,
      'O CSS foi gerado pelo Tailwind CSS 4 com só as classes usadas: se mudar a marcação, gere de novo ou use o Tailwind no projeto.',
      ...snap.warnings,
      ...(stale ? [`A peça mudou depois da captura (${snap.capturedAt.slice(0, 10)}): o estático pode estar desatualizado. Gere de novo com npm run export:static -- ${snap.kind}:${snap.id}.`] : []),
    ],
    slug: `${slug}-static`,
  }
}
