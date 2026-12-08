/**
 * Builders: one per kind of catalogue item and format. Each returns the files
 * to copy, the ready-to-run project around them, the dependencies and the
 * honest portability of the result — or says why the format is unavailable.
 */
import { getComponent, getLayout } from './lookup'
import { sandboxApps } from '~/catalog/components/sandbox-apps'
import { getKitItem, kitFullPage, kitStandalonePage, loadKitDetail, type KitDetail, type KitItem } from '~/catalog/kit'
import { sourcePaths } from '~/catalog/sources'
import type { AnimationDefinition, AnimationParams, ComponentDefinition, LayoutDefinition, VanillaPort } from '~/catalog/types'
import { KNOWN_VERSIONS } from '~/lib/code/dependencies'
import { appFromUsage } from './app-from-usage'
import { componentToKit, layoutToKit, layoutsForKit, reactForKit, type KitCounterpart } from './counterparts'
import { assetUrls, collectModules, importSpecifiers, packagesOf, type ModuleFile } from './graph'
import { htmlPage, reactProject } from './project'
import { loadStaticSnapshot, staticHtml, staticSourceHash } from './static'
import { componentStaticPolicy } from './static-policy'
import { COMPONENT_TIMING } from './html-port-policy'
import { loadHtmlPort } from './html-ports'
import { THEME_FILE, themeCss, tokenBlock } from './theme'
import type { Counterpart, ExportAsset, ExportDependency, ExportFile, ExportImplementation, ExportResult, Portability, Unavailable } from './types'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

const unavailable = (format: 'react' | 'html', reason: string): Unavailable => ({ format, unavailable: true, reason })

const fileName = (path: string) => path.split('/').pop() ?? path
const baseName = (path: string) => fileName(path).replace(/\.(t|j)sx?$/, '')
const pascal = (id: string) => id.replace(/(^|[-_ ]+)(\w)/g, (_, __, c: string) => c.toUpperCase())

/* ------------------------------------------------------------------ deps */

const PACKAGE_REASON: Record<string, string> = {
  react: 'Biblioteca de interface',
  'react-dom': 'Renderização no navegador (e portais, nos componentes flutuantes)',
  motion: 'Animações (Motion para React)',
  '@hugeicons/react': 'Componente que desenha os ícones',
  '@hugeicons/core-free-icons': 'Ícones usados (conjunto gratuito, MIT)',
}

function npmDeps(names: string[]): ExportDependency[] {
  const all = [...new Set(['react', 'react-dom', ...names])]
  return all.map((name) => ({ name, kind: 'npm' as const, version: KNOWN_VERSIONS[name], reason: PACKAGE_REASON[name] ?? 'Pacote importado pelo código' }))
}

const TAILWIND_DEPS: ExportDependency[] = [
  { name: 'tailwindcss', kind: 'tooling', version: '4', reason: 'As classes do código são do Tailwind CSS 4' },
  { name: '@tailwindcss/vite', kind: 'tooling', version: '4', reason: 'Plugin do Tailwind para o Vite (ou use @tailwindcss/postcss em outro bundler)' },
  { name: THEME_FILE, kind: 'file', reason: 'Tokens, utilitários e animações do THOTH (incluído na exportação)' },
]

const FONT_DEP: ExportDependency = {
  name: '@fontsource-variable/geist',
  kind: 'font',
  reason: 'Fonte Geist (e @fontsource-variable/geist-mono). Sem ela, vale a fonte do sistema',
  optional: true,
}

const installLine = (packages: string[]) => {
  const extra = packages.filter((p) => p !== 'react' && p !== 'react-dom')
  return extra.length ? `npm install ${extra.join(' ')}` : undefined
}

/* ---------------------------------------------------------------- assets */

/** /fotos/x.webp → public/fotos/x.webp (Vite serves public/ at the root). */
const publicAssets = (urls: string[]): ExportAsset[] => urls.map((url) => ({ path: `public${url}`, url }))

const assetDep = (assets: ExportAsset[]): ExportDependency[] =>
  assets.length
    ? [{ name: `${assets.length} ${assets.length === 1 ? 'arquivo' : 'arquivos'} de mídia de exemplo`, kind: 'asset', reason: 'Fotos ou vídeo da demonstração: vêm no .zip; troque pelos seus' }]
    : []

/* ------------------------------------------------- example import rewrite */

/** Basename → path inside src (without extension), for the files of an export. */
const basenameIndex = (files: ModuleFile[]) => new Map(files.map((f) => [baseName(f.path), f.path.replace(/\.(t|j)sx?$/, '')]))

/** "./Button" in an example at src/App.tsx → "./components/button/Button". */
function rewriteFlatImports(code: string, index: Map<string, string>) {
  return code.replace(/(from\s+['"])\.\/([\w-]+)(['"])/g, (m, a: string, name: string, b: string) => {
    const target = index.get(name)
    return target ? `${a}./${target}${b}` : m
  })
}

/** Catalogue files an example imports by bare name (./Button) that the component's own files don't bring. */
function exampleEntries(example: string, known: Set<string>): string[] {
  const all = sourcePaths()
  const out: string[] = []
  for (const spec of importSpecifiers(example)) {
    const m = /^\.\/([\w-]+)$/.exec(spec)
    if (!m || known.has(m[1])) continue
    const hits = all.filter((p) => baseName(p) === m[1] && p.startsWith('components/'))
    if (hits.length === 1) out.push(hits[0])
  }
  return out
}

/* ------------------------------------------------------------ components */

function counterpartRef(kitId: string): Counterpart | undefined {
  const item = getKitItem(kitId)
  return item && { kind: 'kit', id: item.id, name: item.name, href: `/kit/${item.id}` }
}

/** React export of a catalogue component: real files (folders kept), theme, example and project. */
export async function componentReact(def: AnyDef, props: Record<string, unknown> = def.defaultProps): Promise<ExportImplementation> {
  const example = sandboxApps[def.id] ?? appFromUsage(def.usage(def.defaultProps))
  const entries = def.files.map((f) => f.path)
  const graph0 = await collectModules(entries)
  const extra = exampleEntries(example, new Set(graph0.files.map((f) => baseName(f.path))))
  const graph = extra.length ? await collectModules([...entries, ...extra]) : graph0
  const index = basenameIndex(graph.files)
  // The usage snippet follows the props chosen on the page (an icon brings @hugeicons/react): its packages count too.
  const usage = def.usage(props)
  const packages = [...new Set([...graph.packages.map((p) => p.name), ...packagesOf(example).map((p) => p.name), ...packagesOf(usage).map((p) => p.name)])].filter((p) => p !== 'react' && p !== 'react-dom')
  const assets = publicAssets([...new Set([...graph.assets, ...assetUrls(example)])])
  const slug = `component-${def.id}`
  const portability: Portability = graph.missing.length ? 'not-portable' : assets.length ? 'adaptable' : 'portable-deps'
  return {
    format: 'react',
    stack: 'React 19 · TypeScript · Tailwind CSS 4',
    relation: 'native',
    files: [
      { path: 'src/usage.tsx', label: 'Como usar', role: 'example', code: rewriteFlatImports(usage, index), zip: false },
      ...graph.files.map((f): ExportFile => ({ path: `src/${f.path}`, role: 'source', code: f.source })),
      { path: `src/${THEME_FILE}`, role: 'style', code: themeCss() },
      { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: rewriteFlatImports(example, index) },
      ...reactProject({ slug, title: def.name, packages, tailwind: true }),
    ],
    assets,
    dependencies: [...npmDeps(packages), ...TAILWIND_DEPS, FONT_DEP, ...assetDep(assets)],
    install: installLine(packages),
    steps: [
      ...(packages.length ? [`Instale os pacotes: npm install ${packages.join(' ')}`] : []),
      'Tenha o Tailwind CSS 4 no projeto e, no CSS de entrada, importe o tema depois dele: @import "tailwindcss"; @import "./thoth-theme.css";',
      `Copie os arquivos mantendo as pastas (${graph.files.map((f) => f.path).join(', ')}): os imports entre eles são relativos.`,
      'Importe pelo caminho a partir de src/ e use como em “Como usar” ou no exemplo App.tsx. O .zip traz o projeto pronto: npm install e npm run dev.',
      ...(assets.length ? ['As fotos do exemplo vêm no .zip (pasta public/): troque pelas suas.'] : []),
    ],
    portability,
    notes: [
      ...(graph.missing.length ? [`Imports sem arquivo: ${graph.missing.join('; ')}`] : []),
      'O tema é escuro por padrão; ponha data-theme="light" no <html> para o claro.',
      'thoth-theme.css acrescenta as cores do THOTH sem apagar as do Tailwind, mas ajusta as escalas que os dois têm (text-base vira 14 px).',
      ...(assets.length ? ['Usa fotos de exemplo do THOTH: troque pelas suas antes de publicar.'] : []),
    ],
    slug,
  }
}

/**
 * HTML for a React component, in order: the THOTH hand port (components/<id>/html.ts, decisão 0027),
 * the Orthos UI piece with the same pattern, the static snapshot the policy allows, or why there is none.
 */
export async function componentHtml(def: AnyDef, props: Record<string, unknown> = def.defaultProps): Promise<ExportResult> {
  const port = await loadHtmlPort(def.id)
  if (port) return componentHtmlFromPort(def, port, props)
  const pair = componentToKit[def.id]
  if (!pair) {
    // Sem equivalente: o estático, só se a política (static-policy.ts) liberar o componente (decisão 0027, etapa 7).
    const policy = componentStaticPolicy[def.id]
    if (policy?.mode === 'static') {
      const snap = await loadStaticSnapshot('component', def.id)
      if (snap) return staticHtml(snap, await staticSourceHash(def.files.map((f) => f.path)).catch(() => undefined))
    }
    if (policy?.mode === 'native') {
      return unavailable(
        'html',
        `Ainda não há versão em HTML, CSS e JavaScript puro deste componente: ele está na fila de HTML nativo do THOTH, porque um retrato parado enganaria (${policy.reason.replace(/\.$/, '')}). Enquanto isso, use “Prompt para IA” com destino HTML, com este código como referência de comportamento.`,
      )
    }
    return unavailable(
      'html',
      'Não há versão em HTML, CSS e JavaScript puro deste componente, nem um equivalente no Orthos UI. Use “Prompt para IA” com destino HTML para pedir a implementação a uma IA, com este código como referência de comportamento.',
    )
  }
  return kitAsCounterpart(pair, def.name)
}

/**
 * Light theme also by the system preference when the page sets no data-theme, and dark tokens under
 * [data-theme='dark'] too, so a dark block inside a light page works (tokenBlock gives :root and light).
 */
export function portTokens(css: string): string {
  const block = tokenBlock(css)
  if (!block) return ''
  const light = /\[data-theme='light'\] \{\n([\s\S]*?)\n\}/.exec(block)?.[1]
  const withScheme = block
    .replace(':root {\n', ":root,\n[data-theme='dark'] {\n  color-scheme: dark;\n")
    .replace("[data-theme='light'] {\n", "[data-theme='light'] {\n  color-scheme: light;\n")
  if (!light) return withScheme
  const indented = light.replace(/^/gm, '  ')
  return `${withScheme.trimEnd()}\n@media (prefers-color-scheme: light) {\n  :root:not([data-theme]) {\n    color-scheme: light;\n${indented}\n  }\n}\n`
}

/** The example page around a component port: the theme's background and text, the piece centred. */
const PORT_PAGE_STYLE =
  'body { margin: 0; min-height: 100vh; display: grid; grid-template-columns: minmax(0, 1fr); place-items: center; justify-items: center; align-content: center; gap: 24px; padding: 32px; box-sizing: border-box; font-family: system-ui, sans-serif; background: var(--color-background); color: var(--color-fg); }'

/**
 * HTML of a component with a hand port (src/catalog/components/<id>/html.ts): markup, CSS with THOTH's
 * colour tokens in both themes and plain JavaScript turned on by data- attributes, from the page's props.
 */
async function componentHtmlFromPort(def: AnyDef, port: VanillaPort, props: Record<string, unknown>): Promise<ExportImplementation> {
  const raw = port({ ...COMPONENT_TIMING, ...(props as Record<string, AnimationParams[string]>) }, COMPONENT_TIMING)
  const relative = (s: string) => s.replace(/(["'(])\/(fotos|kit\/assets)\//g, '$1$2/')
  const assets: ExportAsset[] = [...new Set([raw.html, raw.css, raw.js].flatMap((s) => assetUrls(s)))].map((url) => ({ path: url.slice(1), url }))
  const css = relative(raw.css).trim()
  const tokens = portTokens(`${css}\n${PORT_PAGE_STYLE}`)
  const page = [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${def.name}</title>`,
    `  <link rel="stylesheet" href="${def.id}.css">`,
    `  <style>${PORT_PAGE_STYLE}</style>`,
    `  <script src="${def.id}.js" defer></script>`,
    '</head>',
    '<body>',
    relative(raw.html).replace(/^/gm, '  '),
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return {
    format: 'html',
    stack: 'HTML · CSS · JavaScript puro',
    relation: 'native',
    equivalence:
      'Porte à mão da versão em React para HTML, CSS e JavaScript puro, sem biblioteca: o mesmo comportamento, o mesmo teclado e os mesmos avisos para leitores de tela. Os ajustes da página entram na marcação e no objeto options do .js.',
    files: [
      { path: `${def.id}.css`, label: 'CSS', role: 'style', code: `${tokens ? `${tokens}\n` : ''}${css}\n` },
      { path: `${def.id}.js`, label: 'JavaScript', role: 'script', code: relative(raw.js) },
      { path: 'index.html', label: 'Página de exemplo', role: 'markup', code: page },
    ],
    assets,
    dependencies: assetDep(assets),
    steps: [
      `Copie ${def.id}.css para a sua folha de estilos e ${def.id}.js para o projeto.`,
      `Carregue o script com defer: <script src="${def.id}.js" defer></script>.`,
      'Use a marcação da página de exemplo: o script acha cada exemplar pelos atributos data- e funciona com vários na mesma página.',
      ...(assets.length ? ['As fotos do exemplo vêm no .zip, ao lado da página (pasta fotos/): troque pelas suas.'] : []),
    ],
    portability: 'portable',
    notes: [
      'As cores são os tokens do THOTH, no topo do CSS: escuro por padrão, claro com data-theme="light" ou, sem data-theme, quando o sistema pede o claro. Troque pelos do seu projeto, se quiser.',
      'Respeita prefers-reduced-motion: com a preferência ligada, as transições somem e nada se move sozinho.',
    ],
    slug: `component-html-${def.id}`,
  }
}

async function kitAsCounterpart(pair: KitCounterpart, name: string): Promise<ExportImplementation> {
  const item = getKitItem(pair.kit)!
  const html = await kitHtml(item)
  return {
    ...html,
    relation: 'counterpart',
    counterpart: counterpartRef(item.id),
    equivalence: [
      `Equivalente do Orthos UI: “${item.name}”. Implementa o mesmo padrão de interface de “${name}” em HTML, CSS e JavaScript puro, com o comportamento e a acessibilidade do padrão.`,
      'Não é uma tradução linha a linha: o visual segue o Orthos UI (tokens --ac-*) e as opções têm outros nomes (veja a API na página do componente no Orthos UI).',
      ...(pair.note ? [pair.note] : []),
    ].join(' '),
  }
}

/* --------------------------------------------------------------- layouts */

export async function layoutReact(def: LayoutDefinition): Promise<ExportImplementation> {
  const graph = await collectModules(def.files.map((f) => f.path))
  const screen = def.files.find((f) => f.path.startsWith('layouts/screens/')) ?? def.files[0]
  const example = `import Screen from './${screen.path.replace(/\.(t|j)sx?$/, '')}'

export default function App() {
  return <Screen />
}
`
  const packages = graph.packages.map((p) => p.name).filter((p) => p !== 'react' && p !== 'react-dom')
  const assets = publicAssets(graph.assets)
  const used = graph.files.filter((f) => f.path.startsWith('components/')).length
  const slug = `layout-${def.id}`
  return {
    format: 'react',
    stack: 'React 19 · TypeScript · Tailwind CSS 4',
    relation: 'native',
    files: [
      ...graph.files.map((f): ExportFile => ({ path: `src/${f.path}`, role: 'source', code: f.source })),
      { path: `src/${THEME_FILE}`, role: 'style', code: themeCss() },
      { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: example },
      ...reactProject({ slug, title: def.name, packages, tailwind: true }),
    ],
    assets,
    dependencies: [...npmDeps(packages), ...TAILWIND_DEPS, FONT_DEP, ...assetDep(assets)],
    install: installLine(packages),
    steps: [
      ...(packages.length ? [`Instale os pacotes: npm install ${packages.join(' ')}`] : []),
      'Tenha o Tailwind CSS 4 no projeto e importe o tema depois dele: @import "tailwindcss"; @import "./thoth-theme.css";',
      `Copie os ${graph.files.length} arquivos mantendo as pastas: a tela usa ${used} ${used === 1 ? 'arquivo' : 'arquivos'} de componentes da biblioteca, que já vêm junto.`,
      'Os dados são de exemplo (constantes no próprio arquivo da tela): troque pelos do seu sistema.',
      ...(assets.length ? ['As fotos vêm no .zip (pasta public/): troque pelas suas.'] : []),
    ],
    portability: graph.missing.length ? 'not-portable' : assets.length ? 'adaptable' : 'portable-deps',
    notes: [
      ...(graph.missing.length ? [`Imports sem arquivo: ${graph.missing.join('; ')}`] : []),
      'A tela responde ao espaço que tem (container queries), não à janela: funciona dentro de um painel ou ocupando a página.',
      'thoth-theme.css acrescenta as cores do THOTH sem apagar as do Tailwind, mas ajusta as escalas que os dois têm (text-base vira 14 px).',
    ],
    slug,
  }
}

export async function layoutHtml(def: LayoutDefinition): Promise<ExportResult> {
  const pair = layoutToKit[def.id]
  if (pair) return kitAsCounterpart(pair, def.name)
  // Sem equivalente no Orthos UI: o HTML estático capturado por scripts/export-static.mjs (decisão 0027, etapa 6).
  const snap = await loadStaticSnapshot('layout', def.id)
  if (snap) return staticHtml(snap, await staticSourceHash(def.files.map((f) => f.path)).catch(() => undefined))
  return unavailable(
    'html',
    'Esta tela só existe em React. O Orthos UI tem telas prontas de painel, entrada, pagamento, preços e erro, mas não esta. Use “Prompt para IA” com destino HTML para pedir a versão em HTML puro.',
  )
}

/* --------------------------------------------------------------- Orthos UI */

/** Relative asset paths in kit code (assets/fotos/x.webp). */
const kitAssetPaths = (code: string) => [...new Set([...code.matchAll(/["'(]((?:assets|brand)\/[\w./%-]+\.\w+)/g)].map((m) => m[1]))]

const KIT_BODY_CSS = 'body { margin: 0; padding: 32px 16px; font: var(--ac-fs-base)/1.55 var(--ac-font); color: var(--ac-text); background: var(--ac-bg); }'

export async function kitHtml(item: KitItem, detail?: KitDetail): Promise<ExportImplementation> {
  const d = detail ?? (await loadKitDetail(item.id))
  const markup = [d.symbols, d.code.html].filter(Boolean).join('\n')
  const assetPaths = kitAssetPaths(`${markup}\n${d.code.script}`)
  const assets: ExportAsset[] = assetPaths.map((p) => ({ path: p, url: `/kit/${p}` }))
  const hasJs = !!d.js.trim()
  return {
    format: 'html',
    stack: 'HTML · CSS · JavaScript puro',
    relation: 'native',
    files: [
      { path: `${item.id}.html`, label: 'HTML', role: 'markup', code: d.code.html, zip: false },
      ...(d.code.script ? [{ path: `${item.id}-demo.js`, label: 'Script da demo', role: 'example' as const, code: d.code.script, zip: false }] : []),
      { path: 'pagina.html', label: 'Página pronta', role: 'example', code: kitFullPage(item, d), zip: false },
      { path: `${item.id}.css`, label: 'CSS isolado', role: 'style', code: d.css },
      ...(hasJs ? [{ path: `${item.id}.js`, label: 'JS isolado', role: 'script' as const, code: d.js }] : []),
      { path: `${item.id}-arquivo-unico.html`, label: 'Arquivo único', role: 'example', code: kitStandalonePage(item, d) },
      {
        path: 'index.html',
        role: 'project',
        code: htmlPage({
          title: item.name,
          css: [`${item.id}.css`, 'pagina.css'],
          js: hasJs ? [`${item.id}.js`] : [],
          body: markup,
          inlineScript: d.code.script || undefined,
        }),
      },
      { path: 'pagina.css', role: 'project', code: `${KIT_BODY_CSS}\n` },
    ],
    assets,
    dependencies: [
      { name: `${item.id}.css`, kind: 'file', reason: 'Tokens --ac-*, base .ac e as regras deste componente (recorte de orthos.css)' },
      ...(hasJs ? [{ name: `${item.id}.js`, kind: 'file' as const, reason: d.cssOnly ? 'Opcional: o componente é só CSS' : 'Comportamento (recorte de orthos.js): ativa os elementos com data-ac', optional: d.cssOnly }] : []),
      ...assetDep(assets),
    ],
    steps: [
      `Copie o CSS isolado (${item.id}.css) para a sua folha de estilos ou para um <style> no <head>.`,
      'Ponha class="ac" no <body>: a base do kit (box-sizing) e os elementos que o JS cria no <body> dependem dela.',
      'Cole o HTML onde o componente deve aparecer e troque textos, dados e imagens pelos seus.',
      ...(hasJs ? [`Inclua o JS isolado (${item.id}.js) no fim do <body>. HTML inserido depois? Chame Orthos.init(elemento).`] : []),
      ...(d.code.script ? ['O “Script da demo” só simula o que o seu sistema faria (salvar, enviar, avisar): adapte-o.'] : []),
      'Vários componentes na mesma página: use orthos.css e orthos.js inteiros (veja “Como usar no seu projeto”).',
    ],
    portability: assets.length ? 'adaptable' : 'portable',
    notes: [
      'Não depende de framework, servidor nem de outras bibliotecas.',
      ...(assets.length ? ['As fotos da demonstração usam caminhos relativos (assets/…): vêm no .zip; troque pelas suas.'] : []),
    ],
    slug: `kit-${item.id}`,
  }
}

/** Orthos UI piece inside React: same HTML, CSS and JS, mounted by React and started with Orthos.init. */
export async function kitReact(item: KitItem, detail?: KitDetail): Promise<ExportImplementation> {
  const d = detail ?? (await loadKitDetail(item.id))
  const name = `Kit${pascal(item.id)}`
  const markup = [d.symbols, d.code.html].filter(Boolean).join('\n')
  const hasJs = !!d.js.trim()
  const assets: ExportAsset[] = kitAssetPaths(markup).map((p) => ({ path: `public/${p}`, url: `/kit/${p}` }))
  const literal = markup.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
  const wrapper = `import { useEffect, useRef } from 'react'
import './${item.id}.css'
${hasJs ? `import './${item.id}.js'\n` : ''}
${
  hasJs
    ? `declare global {
  interface Window {
    Orthos?: { init: (root?: ParentNode) => void }
  }
}

`
    : ''
}/**
 * ${item.name} (Orthos UI) dentro do React. O HTML abaixo é o da demonstração:
 * troque textos, dados e imagens pelos seus.${hasJs ? '\n * O comportamento vem de ' + item.id + '.js, iniciado por Orthos.init.' : ''}
 */
const markup = \`
${literal}
\`

export function ${name}({ className }: { className?: string }) {
  const root = useRef<HTMLDivElement>(null)
  useEffect(() => {
    // A base do kit vale para o que o JS cria direto no <body> (avisos, balões, diálogos).
    document.body.classList.add('ac')${hasJs ? '\n    if (root.current) window.Orthos?.init(root.current)' : ''}
  }, [])
  // O React não mexe no conteúdo: quem cuida dele é o JS do kit.
  return <div ref={root} className={['ac', className].filter(Boolean).join(' ')} dangerouslySetInnerHTML={{ __html: markup }} />
}
`
  const example = `import { ${name} } from './kit/${name}'

export default function App() {
  return (
    <main>
      <${name} />
    </main>
  )
}
`
  const natives = (await Promise.all(reactForKit(item.id).map((id) => getComponent(id)))).filter(Boolean) as AnyDef[]
  const screens = (await Promise.all(layoutsForKit(item.id).map((id) => getLayout(id)))).filter(Boolean) as LayoutDefinition[]
  const slug = `kit-react-${item.id}`
  return {
    format: 'react',
    stack: 'React 19 · TypeScript · CSS e JS do Orthos UI',
    relation: 'wrapper',
    equivalence: [
      'Mesmo componente do Orthos UI: o React só monta o HTML e chama Orthos.init. Visual e comportamento são idênticos aos da versão HTML.',
      'O conteúdo é editado no HTML (texto), não por propriedades.',
      ...(natives.length ? [`Para um componente React nativo, com propriedades, veja ${natives.map((c) => `“${c.name}”`).join(' e ')} nos Componentes.`] : []),
      ...(screens.length ? [`A tela em React mais parecida é “${screens[0].name}”, nos Modelos de tela.`] : []),
    ].join(' '),
    counterpart: natives[0] ? { kind: 'component', id: natives[0].id, name: natives[0].name, href: `/components/${natives[0].id}` } : undefined,
    files: [
      { path: `src/kit/${name}.tsx`, role: 'source', code: wrapper },
      { path: `src/kit/${item.id}.css`, role: 'style', code: d.css },
      ...(hasJs ? [{ path: `src/kit/${item.id}.js`, role: 'script' as const, code: d.js }] : []),
      { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: example },
      ...reactProject({ slug, title: item.name, packages: [], tailwind: false, pageCss: KIT_BODY_CSS }),
    ],
    assets,
    dependencies: [
      ...npmDeps([]),
      { name: `${item.id}.css`, kind: 'file', reason: 'Tokens --ac-* e regras do componente (incluído)' },
      ...(hasJs ? [{ name: `${item.id}.js`, kind: 'file' as const, reason: 'Comportamento do componente (incluído); define window.Orthos' }] : []),
      ...assetDep(assets),
    ],
    steps: [
      `Copie ${name}.tsx, ${item.id}.css${hasJs ? ` e ${item.id}.js` : ''} para uma pasta do projeto (ex.: src/kit/).`,
      `Use <${name} /> onde o componente deve aparecer e edite o HTML dentro do arquivo.`,
      'Para a mesma tipografia e cores do kit na página: body { font: var(--ac-fs-base)/1.55 var(--ac-font); color: var(--ac-text); background: var(--ac-bg); }.',
      ...(d.code.script ? ['O script da demonstração não vem junto: ele só simulava a sua aplicação (avisos, envio). Ligue esses pontos ao seu código.'] : []),
      'Vários componentes do kit na mesma página: importe orthos.css e orthos.js inteiros, uma vez, em vez dos recortes.',
    ],
    portability: assets.length ? 'adaptable' : 'portable-deps',
    notes: [
      'Não precisa de Tailwind: o CSS do componente vem pronto.',
      ...(assets.length ? ['Usa fotos de exemplo (caminhos relativos assets/…): vêm no .zip, na pasta public/.'] : []),
    ],
    slug,
  }
}

/* ------------------------------------------------------------- animations */

type AnimationCodeKind = 'module' | 'css' | 'element' | 'snippet'

const ALLOWED = new Set(['motion', 'true', 'false', 'null', 'undefined', 'Infinity', 'NaN'])

/** A single <motion.x …/> element whose expressions use only literals (no outside variables). */
function isSelfContainedElement(code: string) {
  const c = code.trim()
  if (!/^<motion\.[a-z]+[\s>]/.test(c) || !c.endsWith('/>')) return false
  if ((c.match(/<motion\./g) ?? []).length !== 1) return false
  const noStrings = c.replace(/(["'`])(?:(?!\1)[^\\]|\\.)*\1/g, '""')
  const idents = [...noStrings.matchAll(/(?<![.\w$])([A-Za-z_$][\w$]*)(?!\s*[:=(]|[\w$])/g)].map((m) => m[1])
  return idents.every((id) => ALLOWED.has(id) || /^motion$/.test(id))
}

export function animationCodeKind(code: string): AnimationCodeKind {
  const c = code.trim()
  // A component file: an exported component plus a package import (react, motion/react, or only the icons
  // when the effect is pure CSS, as in glass-icons).
  if (/(^|\n)\s*export\s+(default\s+)?function\s+[A-Z]/.test(c) && /from\s+['"](?!\.)[^'"]+['"]/.test(c)) return 'module'
  if (isSelfContainedElement(c)) return 'element'
  const looksCss = /^(\/\*[\s\S]*?\*\/\s*)*(@keyframes|@property|@media|[.#\w[*:][^{;=()]*\{)/.test(c) && !/=>|\bfunction\b|\bconst\b|\bimport\b/.test(c)
  if (looksCss) return 'css'
  return 'snippet'
}

/** Markup kept in the trailing comment of CSS animations: <!-- <div class="…">…</div> -->. */
function cssMarkup(code: string) {
  const m = /<!--\s*([\s\S]*?)\s*-->\s*$/.exec(code.trim())
  return m ? m[1].trim() : undefined
}

const stripMarkupComment = (code: string) => code.trim().replace(/\n*<!--[\s\S]*?-->\s*$/, '').trim()

/** Placeholder text (…, “… conteúdo …”) becomes visible sample content. */
const fillPlaceholders = (html: string) => html.replace(/…\s*([^…<]*?)\s*…/g, (_, t: string) => (t.trim() ? t.trim() : 'Conteúdo')).replace(/…/g, 'Conteúdo')

/** Small, careful HTML → JSX for the example markup of CSS animations. */
function htmlToJsx(html: string) {
  return html
    // fill-rule, stroke-width… → fillRule, strokeWidth (aria-* and data-* stay as they are).
    .replace(/\s([a-z]+(?:-[a-z]+)+)=/g, (m, name: string) => (name.startsWith('aria-') || name.startsWith('data-') ? m : ` ${name.replace(/-([a-z])/g, (_x, c: string) => c.toUpperCase())}=`))
    .replace(/\sclass=/g, ' className=')
    .replace(/\sfor=/g, ' htmlFor=')
    .replace(/\stabindex=/g, ' tabIndex=')
    .replace(/\saria-hidden="true"/g, ' aria-hidden')
    .replace(/\sstyle="([^"]*)"/g, (_, s: string) => {
      const pairs = s
        .split(';')
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p) => {
          const [k, ...v] = p.split(':')
          const key = k.trim().startsWith('--') ? `'${k.trim()}'` : k.trim().replace(/-([a-z])/g, (_m, c: string) => c.toUpperCase())
          return `${key}: '${v.join(':').trim().replace(/'/g, "\\'")}'`
        })
      // Custom properties (--x) are valid CSS but not in React's CSSProperties type.
      const custom = pairs.some((p) => p.startsWith("'--"))
      return ` style={{ ${pairs.join(', ')} }${custom ? " as import('react').CSSProperties" : ''}}`
    })
    .replace(/<(img|br|hr|input|source)([^>]*?)\s*\/?>/g, '<$1$2 />')
    .replace(/<([a-z][\w-]*)([^<>]*?)><\/\1>/g, '<$1$2 />')
}

const MOTION_STACK = 'React 19 · TypeScript · Motion'

export async function animationReact(def: AnimationDefinition, params: AnimationParams = def.defaults): Promise<ExportResult> {
  const code = def.code(params)
  if (code.startsWith('// Carregando')) return unavailable('react', 'O código desta animação ainda está carregando. Tente de novo em instantes.')
  const kind = animationCodeKind(code)
  const name = pascal(def.id)
  const slug = `animation-${def.id}`
  const box = `<div style={{ width: 96, height: 96, borderRadius: 16, background: '#FFF21A' }} />`

  if (kind === 'module') {
    const exported = /export\s+(default\s+)?function\s+([A-Z]\w*)/.exec(code)
    const compName = exported?.[2] ?? name
    const isDefault = !!exported?.[1]
    const packages = packagesOf(code).map((p) => p.name).filter((p) => p !== 'react' && p !== 'react-dom')
    const usesTailwind = /className=/.test(code)
    const tokens = tokenBlock(code)
    // Components with required props say how to render them (definition `example`); the rest render bare.
    const usage = def.example?.(params) ?? `<${compName} />`
    // Photos the example passes in (an image list, say) ship too, as in the component exports.
    const assets = publicAssets([...new Set([...assetUrls(code), ...assetUrls(usage)])])
    const example = `import ${isDefault ? compName : `{ ${compName} }`} from './animations/${compName}'

export default function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 32 }}>
      ${usage.replace(/\n/g, '\n      ')}
    </main>
  )
}
`
    return {
      format: 'react',
      stack: usesTailwind ? `${MOTION_STACK} · Tailwind CSS 4` : MOTION_STACK,
      relation: 'native',
      files: [
        { path: `src/animations/${compName}.tsx`, role: 'source', code },
        ...(usesTailwind ? [{ path: `src/${THEME_FILE}`, role: 'style' as const, code: themeCss() }] : []),
        { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: example },
        ...reactProject({ slug, title: def.name, packages, tailwind: usesTailwind, pageCss: !usesTailwind && tokens ? tokens : undefined }),
      ],
      assets,
      dependencies: [...npmDeps(packages), ...(usesTailwind ? TAILWIND_DEPS : []), ...assetDep(assets)],
      install: installLine(packages),
      steps: [
        ...(packages.length ? [`Instale os pacotes: npm install ${packages.join(' ')}`] : []),
        ...(usesTailwind ? ['Tenha o Tailwind CSS 4 e importe o tema depois dele: @import "tailwindcss"; @import "./thoth-theme.css";'] : []),
        `Copie ${compName}.tsx para o projeto e use <${compName} /> como no exemplo.`,
        'Os ajustes da página (duração, curva…) já estão no código como valores padrão.',
        ...(assets.length ? ['As fotos do exemplo vêm no .zip (pasta public/): troque pelas suas.'] : []),
      ],
      portability: assets.length ? 'adaptable' : 'portable-deps',
      notes: ['Respeita a preferência de movimento reduzido do sistema quando o código usa useReducedMotion.'],
      slug,
    }
  }

  if (kind === 'element') {
    const tag = /^<motion\.([a-z]+)/.exec(code.trim())![1]
    const open = code.trim().replace(/\s*\/>$/, '>')
    const component = `import type { ReactNode } from 'react'
import { motion } from 'motion/react'

/** ${def.name}: ${def.description} */
export function ${name}({ children }: { children?: ReactNode }) {
  return (
${open.replace(/^/gm, '    ')}
      {children}
    </motion.${tag}>
  )
}
`
    // Buttons and inline elements get text (a control needs a name); blocks get a visible square.
    const content = tag === 'button' ? 'Salvar' : tag === 'span' || tag === 'a' ? 'Novo' : box
    const example = `import { ${name} } from './animations/${name}'

export default function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 32 }}>
      <${name}>
        ${content}
      </${name}>
    </main>
  )
}
`
    return {
      format: 'react',
      stack: MOTION_STACK,
      relation: 'native',
      equivalence: 'O THOTH mostra o elemento animado; aqui ele vira um componente que envolve o conteúdo (children), com os mesmos valores.',
      files: [
        { path: `src/animations/${name}.tsx`, role: 'source', code: component },
        { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: example },
        ...reactProject({ slug, title: def.name, packages: ['motion'], tailwind: false }),
      ],
      assets: [],
      dependencies: npmDeps(['motion']),
      install: installLine(['motion']),
      steps: ['Instale o Motion: npm install motion', `Copie ${name}.tsx e envolva o conteúdo: <${name}>…</${name}>.`],
      portability: 'portable-deps',
      notes: ['Para respeitar o movimento reduzido do sistema, envolva o app em <MotionConfig reducedMotion="user">.'],
      slug,
    }
  }

  if (kind === 'css') {
    const markup = def.html?.(params) ?? cssMarkup(code)
    const css = stripMarkupComment(code)
    // Photos the stylesheet or the sample markup point to ship too.
    const assets = publicAssets([...new Set([...assetUrls(css), ...assetUrls(markup ?? '')])])
    const tokens = tokenBlock(css)
    const fileCss = `${tokens ? `${tokens}\n` : ''}${css}\n`
    const example = markup
      ? `import './animations/${def.id}.css'

export default function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 32 }}>
      ${htmlToJsx(fillPlaceholders(markup))}
    </main>
  )
}
`
      : `import './animations/${def.id}.css'

export default function App() {
  return <main style={{ minHeight: '100vh', padding: 32 }}>Aplique as classes de ${def.id}.css nos seus elementos.</main>
}
`
    return {
      format: 'react',
      stack: 'React 19 · CSS puro',
      relation: 'native',
      equivalence: 'A animação é CSS puro: a mesma folha de estilos serve para React e para HTML.',
      files: [
        { path: `src/animations/${def.id}.css`, role: 'style', code: fileCss },
        { path: 'src/App.tsx', label: 'Exemplo (App.tsx)', role: 'example', code: example },
        ...reactProject({ slug, title: def.name, packages: [], tailwind: false }),
      ],
      assets,
      dependencies: [...npmDeps([]), ...assetDep(assets)],
      steps: [`Importe ${def.id}.css uma vez (ex.: no componente que o usa).`, markup ? 'Use a marcação do exemplo, com className.' : 'Aplique as classes nos seus elementos.', ...(assets.length ? ['As fotos do exemplo vêm no .zip (pasta public/): troque pelas suas.'] : [])],
      portability: markup ? 'portable' : 'adaptable',
      notes: [
        ...(tokens ? ['Os tokens do THOTH usados (cores, curvas) vêm no topo do CSS, com os valores dos dois temas.'] : []),
        'Respeita prefers-reduced-motion quando o CSS traz a regra @media correspondente.',
      ],
      slug,
    }
  }

  return {
    ...unavailable(
      'react',
      'O código abaixo usa variáveis e estado do componente onde ele entra, então não dá para exportá-lo como um projeto que roda sozinho. Copie o trecho para dentro do seu componente, ou use “Prompt para IA” para pedir a uma IA que o encaixe.',
    ),
    title: 'Trecho, não um componente pronto.',
  }
}

/**
 * HTML of a fromSpec animation (decisão 0027, etapa 3): CSS generated from the same Motion values as the
 * React export (spec-html.ts), a sample element and, for an entrance, a "Repetir" button.
 */
async function animationHtmlFromSpec(def: AnimationDefinition, params: AnimationParams): Promise<ExportImplementation> {
  const spec = def.spec!(params)
  const { specToCss } = await import('./spec-html')
  const cls = def.id
  const tag = spec.tag ?? 'div'
  const hoverShadow = /hover:shadow/.test(spec.className ?? '')
  const sample =
    tag === 'button'
      ? `.${cls} {
  padding: 10px 20px;
  border: 0;
  border-radius: 8px;
  background: #FFF21A;
  color: #171717;
  font: 500 14px/1.2 system-ui, sans-serif;
  cursor: pointer;
}`
      : `.${cls} {
  width: 96px;
  height: 96px;
  border-radius: 16px;
  background: #FFF21A;
}`
  const css = `/* ${def.name}: gerado dos mesmos valores da versão em React (THOTH). */

/* Aparência do exemplo: troque pela do seu elemento. */
${sample}

/* A animação. */
${specToCss(spec, cls, { hoverShadow })}
`
  const focusable = !!spec.whileHover && tag !== 'button'
  const element =
    tag === 'button'
      ? `<button type="button" class="${cls}">${spec.whileTap ? 'Pressione e segure' : 'Salvar'}</button>`
      : `<${tag} class="${cls}"${focusable ? ' tabindex="0" aria-label="Cartão de exemplo"' : ''}></${tag}>`
  const replay = !!spec.keyframes
  const page = [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${def.name}</title>`,
    `  <link rel="stylesheet" href="${def.id}.css">`,
    '  <style>body { margin: 0; min-height: 100vh; display: grid; place-items: center; gap: 24px; padding: 32px; font-family: system-ui, sans-serif; background: #0a0a0a; color: #fafafa; } .frame { overflow: hidden; padding: 16px; } .replay { font: inherit; padding: 6px 12px; border-radius: 6px; border: 1px solid #444; background: transparent; color: inherit; cursor: pointer; }</style>',
    '</head>',
    '<body>',
    `  <div class="frame">${element}</div>`,
    ...(replay
      ? [
          '  <button type="button" class="replay">Repetir</button>',
          '  <script>',
          "    // Recomeça a entrada: tira a animação, força o navegador a notar e devolve.",
          `    document.querySelector('.replay').addEventListener('click', () => {`,
          `      const el = document.querySelector('.${cls}')`,
          "      el.style.animation = 'none'",
          '      void el.offsetWidth',
          "      el.style.animation = ''",
          '    })',
          '  </script>',
        ]
      : []),
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return {
    format: 'html',
    stack: 'HTML · CSS puro',
    relation: 'generated',
    equivalence: 'Gerado dos mesmos valores da versão em React: movimento, tempos e curva iguais. A mola vira uma curva linear() calculada pelo Motion na exportação, então o arquivo não leva biblioteca.',
    files: [
      { path: `${def.id}.css`, label: 'CSS', role: 'style', code: css },
      { path: 'index.html', label: 'Página de exemplo', role: 'markup', code: page },
    ],
    assets: [],
    dependencies: [],
    steps: [
      `Copie ${def.id}.css para a sua folha de estilos (a primeira regra é só a aparência do exemplo).`,
      `Ponha a classe ${cls} no elemento${spec.keyframes ? ' que deve entrar' : spec.whileTap ? ' que responde ao toque' : ' que responde ao mouse e ao foco do teclado'}.`,
      'Com movimento reduzido no sistema, o elemento aparece pronto, sem se mover.',
    ],
    portability: 'portable',
    notes: ['A curva linear() funciona nos navegadores atuais (Chrome 113, Firefox 112, Safari 17.2); nos mais antigos, o navegador usa a curva padrão.'],
    slug: `animation-html-${def.id}`,
  }
}

/**
 * HTML of an animation with a hand port (decisão 0027, etapa 4; animations/vanilla/): the port's markup,
 * CSS and plain JavaScript, with the page's settings as its options and the curve already computed.
 */
async function animationHtmlFromPort(def: AnimationDefinition, params: AnimationParams): Promise<ExportImplementation> {
  const [{ cssTiming }, { toTransition }] = await Promise.all([import('./spec-html'), import('~/catalog/animations/runtime')])
  const raw = def.vanilla!(params, cssTiming(toTransition(params) as Record<string, unknown>))
  // Photos of the example (/fotos/…) go in the .zip next to the page, with relative paths, so the page also
  // works opened straight from the folder (file://), as in the CSS-only export below.
  const relative = (s: string) => s.replace(/(["'(])\/(fotos|kit\/assets)\//g, '$1$2/')
  const assets: ExportAsset[] = [...new Set([raw.html, raw.css, raw.js].flatMap((s) => assetUrls(s)))].map((url) => ({ path: url.slice(1), url }))
  const port = { html: relative(raw.html), css: relative(raw.css), js: relative(raw.js) }
  const page = [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${def.name}</title>`,
    `  <link rel="stylesheet" href="${def.id}.css">`,
    '  <style>body { margin: 0; min-height: 100vh; display: grid; place-items: center; align-content: center; gap: 24px; padding: 32px; font-family: system-ui, sans-serif; background: #0a0a0a; color: #fafafa; } .replay { font: inherit; padding: 6px 12px; border-radius: 6px; border: 1px solid #444; background: transparent; color: inherit; cursor: pointer; }</style>',
    `  <script src="${def.id}.js" defer></script>`,
    '</head>',
    '<body>',
    port.html.replace(/^/gm, '  '),
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return {
    format: 'html',
    stack: 'HTML · CSS · JavaScript puro',
    relation: 'native',
    equivalence: 'Porte à mão da versão em React para JavaScript puro, sem biblioteca: os mesmos ajustes da página entram como opções no topo do arquivo .js.',
    files: [
      { path: `${def.id}.css`, label: 'CSS', role: 'style', code: `${port.css}\n` },
      { path: `${def.id}.js`, label: 'JavaScript', role: 'script', code: port.js },
      { path: 'index.html', label: 'Página de exemplo', role: 'markup', code: page },
    ],
    assets,
    dependencies: assetDep(assets),
    steps: [
      `Copie ${def.id}.css para a sua folha de estilos e ${def.id}.js para o projeto.`,
      `Carregue o script com defer: <script src="${def.id}.js" defer></script>.`,
      'Use a marcação da página de exemplo (o script acha os elementos pelos atributos data-).',
      'Mude os ajustes no objeto options, no topo do .js.',
      ...(assets.length ? ['As fotos do exemplo vêm no .zip, ao lado da página (pasta fotos/): troque pelas suas.'] : []),
    ],
    portability: 'portable',
    notes: ['Respeita prefers-reduced-motion: com a preferência ligada, nada se move sozinho.'],
    slug: `animation-html-${def.id}`,
  }
}

export async function animationHtml(def: AnimationDefinition, params: AnimationParams = def.defaults): Promise<ExportResult> {
  const code = def.code(params)
  const kind = animationCodeKind(code)
  if (def.vanilla) return animationHtmlFromPort(def, params)
  if (kind === 'element' && def.spec) return animationHtmlFromSpec(def, params)
  if (kind !== 'css') {
    return unavailable(
      'html',
      def.engine === 'css'
        ? 'Esta animação usa CSS, mas depende de JavaScript ligado ao React para funcionar. Use “Prompt para IA” com destino HTML para pedir a versão em JavaScript puro.'
        : 'Esta animação usa o Motion para React. Não há versão em HTML, CSS e JavaScript puro equivalente no THOTH; use “Prompt para IA” com destino HTML para pedir uma com CSS ou a Web Animations API.',
    )
  }
  const markup = def.html?.(params) ?? cssMarkup(code)
  const css = stripMarkupComment(code)
  const tokens = tokenBlock(css)
  // A plain HTML page: the photos sit next to it (fotos/…) and the page and the stylesheet point to them
  // with relative paths, so it also works opened straight from the folder (file://) or from a subfolder.
  const relative = (s: string) => s.replace(/(["'(])\/(fotos|kit\/assets)\//g, '$1$2/')
  const fileCss = `${tokens ? `${tokens}\n` : ''}${relative(css)}\n`
  const body = markup ? relative(fillPlaceholders(markup)) : `<p>Aplique as classes de ${def.id}.css nos seus elementos.</p>`
  const assets: ExportAsset[] = [...new Set([...assetUrls(css), ...assetUrls(markup ?? '')])].map((url) => ({ path: url.slice(1), url }))
  const page = [
    '<!doctype html>',
    '<html lang="pt-BR">',
    '<head>',
    '  <meta charset="utf-8">',
    '  <meta name="viewport" content="width=device-width, initial-scale=1">',
    `  <title>${def.name}</title>`,
    `  <link rel="stylesheet" href="${def.id}.css">`,
    '  <style>body { margin: 0; min-height: 100vh; display: grid; place-items: center; padding: 32px; font-family: system-ui, sans-serif; }</style>',
    '</head>',
    '<body>',
    `  ${body}`,
    '</body>',
    '</html>',
    '',
  ].join('\n')
  return {
    format: 'html',
    stack: 'HTML · CSS puro',
    relation: 'native',
    files: [
      { path: `${def.id}.css`, label: 'CSS', role: 'style', code: fileCss },
      { path: 'index.html', label: 'Página de exemplo', role: 'markup', code: page },
    ],
    assets,
    dependencies: assetDep(assets),
    steps: [`Copie ${def.id}.css para a sua folha de estilos.`, markup ? 'Use a marcação da página de exemplo.' : 'Aplique as classes nos seus elementos.', ...(assets.length ? ['As fotos do exemplo vêm no .zip, ao lado da página (pasta fotos/): troque pelas suas.'] : [])],
    portability: markup ? 'portable' : 'adaptable',
    notes: tokens ? ['Os tokens do THOTH usados vêm no topo do CSS (tema escuro e claro): troque pelos do seu projeto se quiser.'] : [],
    slug: `animation-html-${def.id}`,
  }
}

/* ------------------------------------------------------------ public API */

