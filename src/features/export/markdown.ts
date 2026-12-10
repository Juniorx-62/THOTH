/**
 * "Prompt para IA": a technical spec of a catalogue item, written so an AI
 * assistant (Claude, ChatGPT…) can implement it in another project without
 * access to THOTH. Built from the item's real data — description, controls,
 * variants, accessibility notes, tokens read from its code and the export's
 * own files — with a profile per kind of item (form, overlay, chart, motion,
 * screen…) that adds what that kind needs to be right.
 */
import brandColors from '@brand/tokens/colors.css?raw'
import { getAnimation, getComponent, getLayout } from './lookup'
import { findAnimationCategory, findComponentCategory, type ComponentCategoryId } from '~/catalog/categories'
import { techName } from '~/catalog/define'
import { findKitGroup, getKitItem, loadKitDetail, type KitDetail, type KitGroupId, type KitItem } from '~/catalog/kit'
import { getEasing, offeredSettings } from '~/catalog/animations/runtime'
import type { AnimationDefinition, AnimationParams, ComponentDefinition, Control, ControlSchema, LayoutDefinition } from '~/catalog/types'
import { THEME_FILE } from './theme'
import { isAvailable, PORTABILITY_LABEL, type ExportBundle, type ExportFile, type ExportFormat, type ExportImplementation } from './types'

const fence = '```'
const TARGET: Record<ExportFormat, string> = { react: 'React (TSX)', html: 'HTML, CSS e JavaScript puro' }

/* ---------------------------------------------------------------- profiles */

type Profile = 'form' | 'overlay' | 'navigation' | 'data' | 'chart' | 'feedback' | 'status' | 'display' | 'action' | 'motion' | 'screen' | 'media'

// Keyed by the category and group ids: a new category without a profile fails the type-check here.
const COMPONENT_PROFILE: Record<ComponentCategoryId, Profile> = {
  buttons: 'action',
  inputs: 'form',
  selects: 'form',
  'date-pickers': 'form',
  checkboxes: 'form',
  'radio-groups': 'form',
  alerts: 'feedback',
  modals: 'overlay',
  popovers: 'overlay',
  dropdowns: 'overlay',
  tabs: 'navigation',
  navigation: 'navigation',
  cards: 'display',
  tables: 'data',
  'data-display': 'data',
  badges: 'display',
  loaders: 'status',
  charts: 'chart',
  media: 'media',
  messaging: 'display',
  layout: 'display',
}

const KIT_GROUP_PROFILE: Record<KitGroupId, Profile> = {
  Fundamentos: 'display',
  Formulários: 'form',
  Navegação: 'navigation',
  Feedback: 'feedback',
  Dados: 'data',
  Movimento: 'motion',
  Modelos: 'screen',
}

const KIT_ID_PROFILE: Record<string, Profile> = {
  button: 'action',
  magnetic: 'action',
  'morph-icons': 'action',
  dialog: 'overlay',
  sheet: 'overlay',
  'sheet-mobile': 'overlay',
  confirm: 'overlay',
  popover: 'overlay',
  tooltip: 'overlay',
  menu: 'overlay',
  contextmenu: 'overlay',
  command: 'overlay',
  tour: 'overlay',
  progress: 'status',
  skeleton: 'status',
  empty: 'status',
  'logo-loader': 'status',
  orbit: 'status',
  'wait-long': 'status',
  sync: 'status',
  result: 'screen',
  charts: 'chart',
  stats: 'chart',
  gallery: 'media',
  'carousel-images': 'media',
  hero: 'media',
  coverflow: 'media',
  video: 'media',
}

/**
 * What the Markdown does with each field of a definition: 'lido' (it goes into
 * the spec) or 'ignorado' (nothing for whoever implements it elsewhere). A field
 * added to one of these types fails the type-check here until someone decides,
 * so new metadata never goes missing from the Markdown in silence.
 */
type Coverage<T> = Record<keyof T, 'lido' | 'ignorado'>
export const MARKDOWN_FIELDS = {
  component: {
    id: 'lido',
    name: 'lido',
    term: 'lido',
    description: 'lido',
    category: 'lido',
    tags: 'lido',
    addedAt: 'ignorado',
    files: 'lido',
    reference: 'ignorado',
    defaultProps: 'lido',
    controls: 'lido',
    variants: 'lido',
    states: 'lido',
    Preview: 'ignorado',
    usage: 'lido',
    layout: 'lido',
    // Only the library card's thumbnail: nothing for whoever copies the component.
    card: 'ignorado',
    a11y: 'lido',
  } satisfies Coverage<ComponentDefinition>,
  animation: {
    id: 'lido',
    name: 'lido',
    term: 'lido',
    description: 'lido',
    category: 'lido',
    tags: 'ignorado',
    addedAt: 'ignorado',
    engine: 'lido',
    trigger: 'lido',
    gestures: 'lido',
    defaults: 'lido',
    controls: 'lido',
    settings: 'lido',
    durationRange: 'ignorado',
    supportsSpring: 'lido',
    cycle: 'lido',
    continuous: 'lido',
    Demo: 'ignorado',
    code: 'lido',
    html: 'ignorado',
    example: 'ignorado',
    // Only the demo's staging in the lab (a scene around the piece): never in the code.
    hasScene: 'ignorado',
    cardFit: 'ignorado',
    // The same values the code prints (keyframes, transition): the Markdown already has them.
    spec: 'ignorado',
    // A port to plain JavaScript: the HTML export ships it; the Markdown points to the reference code.
    vanilla: 'ignorado',
    previewMinHeight: 'ignorado',
    reference: 'ignorado',
  } satisfies Coverage<AnimationDefinition>,
  layout: {
    id: 'lido',
    name: 'lido',
    description: 'lido',
    category: 'lido',
    tags: 'ignorado',
    addedAt: 'ignorado',
    structure: 'lido',
    grid: 'lido',
    Component: 'ignorado',
    files: 'lido',
    // How the lab frames the screen (on the page or in a window): nothing for whoever copies it.
    inline: 'ignorado',
  } satisfies Coverage<LayoutDefinition>,
  kitItem: {
    id: 'lido',
    group: 'lido',
    name: 'lido',
    aka: 'lido',
    description: 'lido',
    wide: 'ignorado',
    addedAt: 'ignorado',
    order: 'ignorado',
    hasScript: 'ignorado',
    usesPhotos: 'ignorado',
    keywords: 'ignorado',
  } satisfies Coverage<KitItem>,
  kitDetail: {
    id: 'ignorado',
    markdown: 'ignorado',
    code: 'ignorado',
    api: 'lido',
    a11y: 'lido',
    guide: 'lido',
    ref: 'ignorado',
    html: 'ignorado',
    symbols: 'ignorado',
    css: 'lido',
    js: 'ignorado',
    demoScript: 'ignorado',
    frameCss: 'ignorado',
    cssOnly: 'lido',
  } satisfies Coverage<KitDetail>,
}

const PROFILE_NAME: Record<Profile, string> = {
  form: 'campo ou controle de formulário',
  overlay: 'elemento flutuante (sobreposição)',
  navigation: 'navegação',
  data: 'exibição de dados',
  chart: 'gráfico',
  feedback: 'aviso ao usuário',
  status: 'indicador de estado ou carregamento',
  display: 'elemento de exibição',
  action: 'ação (botão)',
  motion: 'animação',
  screen: 'tela completa',
  media: 'mídia (imagens e vídeo)',
}

/** What each kind of item must get right — added to "Comportamento esperado" and the acceptance criteria. */
const PROFILE_BEHAVIOUR: Record<Profile, string[]> = {
  form: [
    'Rótulo visível ligado ao campo (label com for/id ou aria-labelledby); texto de ajuda e erro ligados por aria-describedby.',
    'Validação: diga quando valida (ao sair do campo, ao enviar) e mostre uma mensagem específica, anunciada a leitores de tela; o foco vai para o primeiro erro ao enviar.',
    'Estados: padrão, foco, preenchido, erro, desativado e somente leitura, todos visualmente distintos (não só pela cor).',
    'Teclado completo: Tab chega ao controle; Enter, Espaço e setas fazem o que o padrão WAI-ARIA do controle prevê.',
    'Em telas de toque, fonte de 16 px nos campos (abaixo disso o Safari do iPhone dá zoom ao focar).',
  ],
  overlay: [
    'Abertura: diga qual gatilho abre (clique, foco, passar o mouse, atalho) e para onde vai o foco (primeiro elemento útil ou o próprio painel).',
    'Fechamento: Esc sempre fecha; clique fora fecha quando não houver dados a perder; o foco volta para o elemento que abriu.',
    'Modal: foco preso dentro e o resto da página inerte (use <dialog> com showModal() ou inert); não modal: Tab segue a ordem natural.',
    'Posição: preso ao gatilho, vira de lado quando não cabe e nunca sai da tela; em telas estreitas pode virar painel de baixo.',
    'Entrada e saída curtas (150 a 250 ms), desligadas com prefers-reduced-motion.',
  ],
  navigation: [
    'Item atual marcado com aria-current (navegação) ou aria-selected (abas), além do destaque visual.',
    'Widgets compostos (abas, menus, árvores) têm um só ponto de Tab e setas entre os itens (roving tabindex), com Home e End.',
    'Partes que abrem e fecham usam aria-expanded e aria-controls no botão.',
    'Diga o que acontece quando não cabe: rolagem lateral, itens recolhidos em “mais” ou menu.',
  ],
  data: [
    'Estrutura semântica: <table> com <th scope>, ou listas (<dl>, <ul>) quando não for tabela.',
    'Ordenação, seleção e expansão anunciadas (aria-sort, aria-selected, aria-expanded).',
    'Estados: carregando, vazio (com o próximo passo), erro e muitos itens (paginação ou rolagem).',
    'Em telas estreitas: rolagem horizontal com a primeira coluna fixa, ou cartões empilhados.',
  ],
  chart: [
    'Dados: formato de entrada (séries e pontos), escalas (mínimo, máximo, divisões) e formatação dos números (pt-BR).',
    'Interação: dica com o valor ao passar o mouse e também pelo teclado (foco nos pontos ou barras).',
    'Alternativa acessível: título e resumo em texto, ou a tabela de dados (“Ver tabela”).',
    'Séries distinguíveis sem depender só da cor (legenda, rótulos ou padrões), com contraste suficiente.',
    'Animação de entrada curta e desligada com prefers-reduced-motion.',
  ],
  feedback: [
    'Anúncio para leitores de tela: role="status" (informação) ou role="alert" (erro urgente), com aria-live.',
    'Tons de informação, sucesso, atenção e erro, com ícone e texto (nunca só pela cor).',
    'Avisos que somem sozinhos pausam enquanto o mouse ou o foco estão neles; ações (como Desfazer) acessíveis pelo teclado.',
  ],
  status: [
    'Informe o carregamento a leitores de tela (role="status", aria-busy ou um rótulo como “Carregando”).',
    'Ocupe o mesmo espaço do conteúdo final, para a página não pular quando ele chega.',
    'Com prefers-reduced-motion, a animação para ou fica mais calma.',
  ],
  display: [
    'Use o elemento HTML com o significado certo (lista, figura, cabeçalho, botão só quando há ação).',
    'Texto com contraste de pelo menos 4,5:1; imagens com alt (ou alt="" quando decorativas).',
  ],
  action: [
    'Use <button type="button"> para ações e <a href> para navegação; Enter e Espaço acionam o botão.',
    'Carregando: desative o botão e marque aria-busy, sem mudar a largura (o texto não pula).',
    'Botões só com ícone precisam de aria-label.',
  ],
  motion: [
    'Anime transform e opacity (e filter, com moderação): não anime width, height, top ou left.',
    'Respeite prefers-reduced-motion: desligue ou troque por um fade curto.',
    'A animação não pode esconder conteúdo de quem não a vê (o estado final é o estado normal).',
  ],
  screen: [
    'Marcos da página: header, nav, main, aside e footer; um único h1 e títulos em ordem.',
    'Regiões na ordem da tabela de estrutura; a ordem do HTML segue a ordem de leitura.',
    'Os dados são de exemplo: deixe-os em constantes ou props, fáceis de trocar pelos do sistema.',
  ],
  media: [
    'Imagens com alt descritivo e dimensões (width/height) para não pular o layout.',
    'Controles (setas, miniaturas, play) acessíveis pelo teclado e com nome.',
    'Troca automática pausável e desligada com prefers-reduced-motion.',
  ],
}

const RESPONSIVE: Record<Profile, string> = {
  form: 'Ocupa a largura do contêiner em telas estreitas; rótulos acima dos campos; alvos de toque de pelo menos 44 × 44 px no celular.',
  overlay: 'Em telas estreitas, painéis e menus grandes viram painel de baixo ou ocupam a largura; nada sai da tela.',
  navigation: 'Diga como fica em 375 px: itens recolhidos, rolagem lateral ou menu.',
  data: 'Em 375 px: rolagem lateral dentro do componente (a página não rola de lado) ou cartões empilhados.',
  chart: 'O gráfico acompanha a largura do contêiner (SVG com viewBox); rótulos não se sobrepõem em telas estreitas.',
  feedback: 'No celular, avisos ocupam a largura com margens e não cobrem os controles principais.',
  status: 'Acompanha a largura do conteúdo que substitui.',
  display: 'Acompanha a largura do contêiner sem rolagem lateral.',
  action: 'Pode ocupar a largura toda em telas estreitas (opção de largura total).',
  motion: 'A animação funciona em qualquer largura; distâncias em px pequenas (4 a 12 px) para não parecer exagerada no celular.',
  screen: 'Responde ao espaço disponível (container queries) em 375, 768 e 1280 px; nada rola de lado.',
  media: 'Imagens com object-fit e proporção fixa (aspect-ratio); no toque, arrastar troca a imagem.',
}

/* ----------------------------------------------------------- tokens (visual) */

const COLOR_TOKENS = [...brandColors.matchAll(/--color-([\w-]+):/g)].map((m) => m[1]).filter((v, i, a) => a.indexOf(v) === i)
const lightStart = brandColors.indexOf("[data-theme='light']")
const tokenValue = (name: string, light = false) => new RegExp(`--color-${name}:\\s*([^;]+);`).exec(light ? brandColors.slice(lightStart) : brandColors.slice(0, lightStart))?.[1].trim()

/** THOTH colour tokens a piece of Tailwind code uses (bg-surface, text-fg-muted, border-primary/30…). */
function colorTokensIn(code: string) {
  const names = new Set<string>()
  const re = /(?:^|[\s"'`:])!?(?:[\w-]+:)*(?:bg|text|border(?:-[trblxy])?|ring|outline|fill|stroke|from|via|to|divide|placeholder|accent|caret|decoration|shadow)-([a-z]+(?:-[a-z0-9]+)*)/g
  for (const m of code.matchAll(re)) {
    const name = m[1].replace(/\/\d+$/, '')
    if (COLOR_TOKENS.includes(name)) names.add(name)
  }
  for (const m of code.matchAll(/var\(--color-([\w-]+)/g)) if (COLOR_TOKENS.includes(m[1])) names.add(m[1])
  return COLOR_TOKENS.filter((n) => names.has(n))
}

function tokenTable(code: string) {
  const names = colorTokensIn(code)
  if (!names.length) return []
  return [
    '| Token | Tema escuro | Tema claro |',
    '|---|---|---|',
    ...names.map((n) => `| \`--color-${n}\` | ${tokenValue(n) ?? '—'} | ${tokenValue(n, true) ?? '—'} |`),
  ]
}

/** --ac-* tokens of the Orthos UI CSS (light values; dark ones follow the theme). */
function kitTokenTable(css: string, used: string) {
  const names = [...new Set([...used.matchAll(/var\(--(ac-[\w-]+)\)/g)].map((m) => m[1]))].filter((n) => /color|bg|surface|border|text|primary|accent|success|warning|danger|r$|r-|radius|shadow/.test(n))
  const rows = names
    .slice(0, 24)
    .map((n) => {
      const v = new RegExp(`--${n}:\\s*([^;]+);`).exec(css)?.[1].trim()
      return v ? `| \`--${n}\` | ${v} |` : ''
    })
    .filter(Boolean)
  return rows.length ? ['| Token | Valor (tema claro) |', '|---|---|', ...rows] : []
}

/* ------------------------------------------------------------------ pieces */

const controlType = (c: Control) =>
  c.type === 'boolean' ? 'boolean' : c.type === 'number' ? `number (${c.min}–${c.max}${'unit' in c && c.unit ? ` ${c.unit}` : ''})` : c.type === 'text' ? 'string' : c.options.map((o) => `'${o.value}'`).join(' \\| ')

function propsTable(controls: ControlSchema<Record<string, unknown>>, defaults: Record<string, unknown>) {
  const rows = Object.entries(controls).filter(([, c]) => !!c) as Array<[string, Control]>
  if (!rows.length) return ['Sem propriedades configuráveis na demonstração.']
  return [
    '| Propriedade | Tipo | Padrão | Descrição |',
    '|---|---|---|---|',
    ...rows.map(([k, c]) => `| \`${k}\` | ${controlType(c)} | \`${JSON.stringify(defaults[k])}\` | ${c.label}${c.description ? `: ${c.description}` : ''} |`),
  ]
}

const list = (items: string[]) => items.map((i) => `- ${i}`)

const langOf = (path: string) => {
  const ext = path.split('.').pop() ?? ''
  return { tsx: 'tsx', ts: 'ts', jsx: 'jsx', js: 'js', css: 'css', html: 'html', json: 'json', md: 'md' }[ext] ?? ''
}

/** Files of an implementation worth reading: the code itself, not the project scaffolding or the shared theme. */
function referenceFiles(impl: ExportImplementation): ExportFile[] {
  return impl.files.filter((f) => f.role !== 'project' && !f.path.endsWith(THEME_FILE) && !f.path.endsWith('arquivo-unico.html') && f.path !== 'pagina.html')
}

function codeBlocks(files: ExportFile[]) {
  return files.flatMap((f) => [`### \`${f.path}\`${f.label && f.label !== f.path.split('/').pop() ? ` (${f.label})` : ''}`, '', `${fence}${langOf(f.path)}`, f.code.replace(/\n$/, ''), fence, ''])
}

function dependencySection(impl: ExportImplementation | undefined) {
  if (!impl) return ['Nenhuma além da plataforma de destino.']
  const deps = impl.dependencies.map((d) => `\`${d.name}\`${d.version ? ` ${d.version}` : ''}${d.optional ? ' (opcional)' : ''}: ${d.reason}.`)
  return [...list(deps.length ? deps : ['Nenhuma: só HTML, CSS e JavaScript do navegador.']), ...(impl.install ? ['', `Instalação: \`${impl.install}\``] : [])]
}

const instructions = (target: ExportFormat) => [
  'Implemente esse recurso no projeto atual, respeitando sua arquitetura, identidade visual, tecnologias e convenções existentes.',
  '',
  '1. Antes de implementar, analise a estrutura do projeto de destino: framework, pasta de componentes, sistema de estilos (Tailwind, CSS Modules, CSS puro…), tokens de cor e tipografia, ícones e convenções de nome.',
  target === 'react'
    ? '2. Crie o componente como componente React com TypeScript, tipando as propriedades. Use os tokens e utilitários do projeto no lugar das classes de token do THOTH (a tabela de tokens acima mostra os valores originais).'
    : '2. Crie a implementação com HTML semântico, CSS próprio com classes prefixadas (para não colidir com o resto da página) e JavaScript puro só onde houver comportamento. Não use React nem dependa de bibliotecas que o projeto não tem.',
  '3. Reproduza o comportamento, os estados e a acessibilidade descritos acima. Quando algo não for possível na tecnologia de destino, diga o que ficou diferente.',
  '4. Não faça refatorações desnecessárias e não altere funcionalidades que não estejam relacionadas à tarefa.',
  '5. Valide a implementação em execução real: teclado, leitor de tela (nomes e anúncios), 375 px e 1280 px de largura, tema claro e escuro (se o projeto tiver) e o console sem erros.',
]

/* -------------------------------------------------------------------- main */

export interface MarkdownOptions {
  target: ExportFormat
  props?: Record<string, unknown>
  params?: AnimationParams
  /**
   * 'full' (padrão): a especificação inteira, com o código de referência. 'short': objetivo, estrutura,
   * comportamento, propriedades, dependência principal e a lista de arquivos, sem código; diz o tamanho
   * do completo. É o que o botão "Copiar para IA" copia, porque o completo de uma tela passa de 100 mil caracteres.
   */
  size?: 'short' | 'full'
}

/** Tamanho legível de um texto ("2 mil caracteres", "136 mil caracteres"). */
export const promptSize = (text: string) => (text.length < 1000 ? `${text.length} caracteres` : `${Math.round(text.length / 1000)} mil caracteres`)

export async function exportMarkdown(bundle: ExportBundle, { target, props, params, size = 'full' }: MarkdownOptions): Promise<string> {
  const impl = bundle[target]
  const other = bundle[target === 'react' ? 'html' : 'react']
  const targetImpl = isAvailable(impl) ? impl : undefined
  const reference = targetImpl ?? (isAvailable(other) ? other : undefined)
  const today = new Date().toLocaleDateString('pt-BR')
  const { kind, id } = bundle.ref

  let title = ''
  let objective: string[] = []
  let visual: string[] = []
  let behaviour: string[] = []
  let properties: string[] = []
  let a11y: string[] = []
  /** O que o prompt curto leva de "Contexto visual": a estrutura, sem a tabela de cores. */
  let structure: string[] = []
  let profile: Profile = 'display'

  if (kind === 'component') {
    const def = (await getComponent(id))!
    // check:catalog guarantees every component's category exists in componentCategories.
    profile = COMPONENT_PROFILE[def.category as ComponentCategoryId] ?? 'display'
    const category = findComponentCategory(def.category)?.name ?? def.category
    // The look to reproduce is this component's own, even when the HTML reference is a Orthos UI equivalent.
    const code = (isAvailable(bundle.react) ? bundle.react : reference)?.files.map((f) => f.code).join('\n') ?? ''
    title = `Implementar componente: ${def.name}${def.term ? ` (${def.term})` : ''}`
    objective = [
      def.description,
      '',
      `Tipo: ${PROFILE_NAME[profile]} (categoria “${category}” do THOTH; nome no código: \`${techName(def)}\`). O resultado esperado é o mesmo componente funcionando no projeto de destino, com as variações, os estados e a acessibilidade abaixo.`,
      ...(def.tags.length ? ['', `Palavras-chave: ${def.tags.join(', ')}.`] : []),
    ]
    visual = [
      `Posição na demonstração: ${def.layout === 'fill' ? 'ocupa a largura toda (componente largo: tabela, gráfico ou faixa)' : def.layout === 'top' ? 'alinhado ao topo' : 'centralizado, com largura própria'}.`,
      'Tema escuro por padrão, com variante clara; cantos arredondados de 6 a 14 px, bordas finas (1 px) e sombras suaves; tipografia Geist (ou a fonte do sistema), texto base de 14 px e controles de 28, 32 ou 40 px de altura.',
      ...(tokenTable(code).length ? ['', 'Cores usadas (tokens do THOTH; no seu projeto, use os equivalentes):', '', ...tokenTable(code)] : []),
    ]
    structure = visual.slice(0, 1)
    behaviour = [
      ...list(def.variants.map((v) => `Variação “${v.name}”${v.description ? `: ${v.description}` : ''} (${JSON.stringify(v.props)})`)),
      ...(def.states?.length ? list(def.states.map((s) => `Estado “${s.name}” (${JSON.stringify(s.props)})`)) : []),
      ...(props ? ['', `Configuração escolhida na página: \`${JSON.stringify(props)}\`.`] : []),
    ]
    properties = [
      ...propsTable(def.controls as ControlSchema<Record<string, unknown>>, def.defaultProps),
      '',
      'Estas são as propriedades da demonstração. A API completa, com os tipos em TypeScript, está no código de referência.',
      ...(isAvailable(bundle.react) ? ['', 'Exemplo de uso:', '', `${fence}tsx`, def.usage(props ?? def.defaultProps), fence] : []),
    ]
    a11y = def.a11y ?? []
  }

  if (kind === 'kit') {
    const item = getKitItem(id)!
    const d = await loadKitDetail(id)
    // check:catalog guarantees every Kit item's group exists in kitGroups.
    profile = KIT_ID_PROFILE[id] ?? KIT_GROUP_PROFILE[item.group as KitGroupId] ?? 'display'
    title = `Implementar componente: ${item.name}${item.aka ? ` (${item.aka})` : ''}`
    objective = [
      item.description,
      '',
      `Tipo: ${PROFILE_NAME[profile]}, do Orthos UI do THOTH (grupo “${findKitGroup(item.group)?.name ?? item.group}”). O resultado esperado é o mesmo componente, com o mesmo comportamento e acessibilidade.`,
    ]
    visual = [
      'Tema claro por padrão, com escuro pelo sistema ou por data-theme="dark"; cantos de 8 a 18 px, bordas finas, sombras suaves e fonte Geist/Inter (ou a do sistema).',
      ...(kitTokenTable(d.css, `${d.css}`).length ? ['', 'Tokens principais do componente:', '', ...kitTokenTable(d.css, d.css)] : []),
    ]
    behaviour = [
      ...(d.guide?.usar?.length ? ['Quando usar:', ...list(d.guide.usar), ''] : []),
      ...(d.guide?.evitar?.length ? ['Quando evitar:', ...list(d.guide.evitar), ''] : []),
      ...(d.guide?.dicas?.length ? ['Boas práticas:', ...list(d.guide.dicas), ''] : []),
      d.cssOnly ? 'O componente é só CSS: o JavaScript é opcional.' : 'O comportamento é ativado por atributos data-ac (veja a API) e pelo JavaScript do componente.',
    ]
    properties = d.api.length
      ? ['| Propriedade | Tipo | Padrão | Descrição |', '|---|---|---|---|', ...d.api.map(([p, t, def, desc]) => `| \`${p}\` | ${t} | ${def} | ${desc} |`)]
      : ['O componente não tem opções além da marcação.']
    a11y = d.a11y
  }

  if (kind === 'animation') {
    const def = (await getAnimation(id))!
    profile = 'motion'
    const p = params ?? def.defaults
    const easing = getEasing(p.easing)
    const code = def.code(p)
    const props = [...new Set([...code.matchAll(/\b(opacity|scale|rotate|x|y|filter|clipPath|clip-path|transform|background-position|offset-distance|pathLength|width|height|skew\w*)\s*[:=]/g)].map((m) => m[1]))]
    title = `Implementar animação: ${def.name}${def.term ? ` (${def.term})` : ''}`
    objective = [
      def.description,
      '',
      `Categoria “${findAnimationCategory(def.category)?.name ?? def.category}” do THOTH. Feita com ${def.engine === 'css' ? 'CSS puro (keyframes)' : 'Motion para React'}; o resultado esperado é o mesmo movimento, com os mesmos tempos e a mesma curva.`,
    ]
    visual = ['Movimento discreto, pensado para interfaces: distâncias pequenas, durações curtas e curvas que freiam no fim.']
    const offered = offeredSettings(def)
    behaviour = [
      `- Gatilho: ${{ timeline: 'ao aparecer (toca sozinha; pode repetir)', hover: 'passar o mouse (e foco do teclado, quando houver controle)', press: 'clique ou toque', drag: 'arrastar (com alternativa pelo teclado)', scroll: 'rolagem da página ou da área' }[def.trigger]}.`,
      ...(def.gestures?.length
        ? [`- Além de tocar sozinha, responde a: ${def.gestures.map((g) => ({ hover: 'passar o mouse', press: 'clique ou toque', drag: 'arrastar', scroll: 'rolagem' })[g]).join(', ')}.`]
        : []),
      ...(p.duration && offered.duration ? [`- Duração: ${p.duration} ms.`] : []),
      ...(offered.delay ? [`- Atraso: ${p.delay} ms.`] : []),
      ...(offered.easing
        ? [`- Curva: ${easing.bezier ? `cubic-bezier(${easing.bezier.join(', ')}) (${easing.label})` : `mola (bounce ${p.bounce ?? 0.3}); em CSS, a aproximação é cubic-bezier(0.34, 1.56, 0.64, 1)`}.`]
        : []),
      ...(props.length ? [`- Propriedades animadas: ${props.join(', ')}.`] : []),
      ...(def.continuous ? ['- Contínua: roda sem parar enquanto está na tela (pause quando não estiver visível).'] : []),
      ...(def.cycle ? [`- Um ciclo completo dura cerca de ${def.cycle(p)} ms.`] : []),
    ]
    properties = def.controls
      ? propsTable(def.controls as ControlSchema<Record<string, unknown>>, p)
      : ['Só duração, atraso e curva (acima).']
    a11y = ['Com prefers-reduced-motion, a animação não toca sozinha (ou vira um fade curto); o conteúdo fica visível no estado final.']
  }

  if (kind === 'layout') {
    const def = (await getLayout(id))!
    profile = 'screen'
    const code = (isAvailable(bundle.react) ? bundle.react : reference)?.files.map((f) => f.code).join('\n') ?? ''
    title = `Implementar tela: ${def.name}`
    objective = [def.description, '', `Modelo de tela do THOTH (categoria “${def.category}”). O resultado esperado é a tela completa, com a mesma hierarquia e o mesmo comportamento responsivo; os dados são de exemplo.`]
    visual = [
      `Grade: ${def.grid}.`,
      '',
      'Estrutura (de cima para baixo / da esquerda para a direita):',
      '',
      ...def.structure.map((r, i) => `${i + 1}. **${r.name}**: ${r.detail}`),
      ...(tokenTable(code).length ? ['', 'Cores usadas (tokens do THOTH):', '', ...tokenTable(code)] : []),
    ]
    structure = [`Grade: ${def.grid}.`, '', ...def.structure.map((r, i) => `${i + 1}. **${r.name}**: ${r.detail}`)]
    behaviour = ['Os componentes da tela (botões, campos, abas, tabelas…) seguem o comportamento padrão de cada um; o código de referência traz todos.']
    properties = ['A tela não recebe propriedades: os dados são constantes no próprio arquivo. Transforme-os em props ou ligue-os à sua fonte de dados.']
    a11y = []
  }

  // The UI's advice ("use o prompt para IA…") makes no sense inside the Markdown itself.
  const reason = isAvailable(impl) ? '' : impl.reason.replace(/[^.]*Prompt para IA[^.]*\.\s*/g, '').trim()
  const targetNote = targetImpl
    ? targetImpl.relation === 'native'
      ? `Há uma implementação pronta nesta tecnologia (abaixo). Portabilidade: ${PORTABILITY_LABEL[targetImpl.portability]}.`
      : targetImpl.relation === 'generated'
        ? `Há uma implementação pronta nesta tecnologia (abaixo), gerada da mesma fonte que a outra versão: movimento e tempos iguais por construção. Portabilidade: ${PORTABILITY_LABEL[targetImpl.portability]}.`
        : targetImpl.relation === 'static'
          ? `Há só a estrutura e o visual no estado inicial nesta tecnologia (abaixo): o comportamento não vem junto e precisa ser escrito. ${targetImpl.equivalence ?? ''}`
          : targetImpl.relation === 'wrapper'
            ? `Há uma implementação pronta, que monta o componente HTML dentro do React. ${targetImpl.equivalence ?? ''}`
            : `Há um equivalente pronto nesta tecnologia. ${targetImpl.equivalence ?? ''}`
    : `Não há implementação pronta nesta tecnologia no THOTH. ${reason} ${reference ? `O código de referência abaixo está em ${TARGET[reference.format]}: use-o como referência de comportamento e reescreva em ${TARGET[target]}.` : ''}`

  const out = [
    `# ${title}`,
    '',
    `> Especificação gerada pelo THOTH em ${today}, a partir do código-fonte do recurso. Tecnologia de destino: ${TARGET[target]}.`,
    '',
    '## Objetivo',
    '',
    ...objective,
    '',
    '## Contexto visual',
    '',
    ...visual,
    '',
    '## Tecnologia de destino',
    '',
    `${TARGET[target]}.`,
    '',
    targetNote.trim(),
    '',
    '## Comportamento esperado',
    '',
    ...behaviour,
    ...(behaviour.length ? [''] : []),
    `Requisitos de ${PROFILE_NAME[profile]}:`,
    '',
    ...list(PROFILE_BEHAVIOUR[profile]),
    '',
    '## Propriedades',
    '',
    ...properties,
    '',
    '## Responsividade',
    '',
    RESPONSIVE[profile],
    '',
    '## Acessibilidade',
    '',
    ...list(a11y.length ? a11y : ['Siga o padrão WAI-ARIA correspondente; tudo que funciona com o mouse funciona pelo teclado.']),
    '',
    '## Dependências',
    '',
    ...(reference && reference !== targetImpl
      ? [
          `Da implementação de referência (${TARGET[reference.format]}); na implementação em ${TARGET[target]}, use o que o projeto já tem${target === 'html' ? ' (CSS, Web Animations API e JavaScript do navegador; o Motion também tem versão para JavaScript puro, o pacote motion)' : ''}:`,
          '',
        ]
      : []),
    ...dependencySection(reference),
    '',
    '## Referência de implementação',
    '',
    ...(reference
      ? [
          reference === targetImpl
            ? `Código ${reference.relation === 'counterpart' ? 'do equivalente' : 'pronto'} em ${TARGET[reference.format]}${reference.counterpart ? ` (“${reference.counterpart.name}”)` : ''}. Os caminhos indicam a estrutura de pastas esperada.`
            : `Código em ${TARGET[reference.format]}, para referência de comportamento: reescreva em ${TARGET[target]}.`,
          ...(reference.format === 'react' && reference.files.some((f) => f.path.endsWith(THEME_FILE))
            ? ['', `As classes de cor e tamanho (bg-surface, text-fg, h-control-md…) vêm do tema do THOTH (\`${THEME_FILE}\`, Tailwind CSS 4). Mapeie-as para os tokens do projeto; a tabela de cores acima traz os valores.`]
            : []),
          '',
          ...codeBlocks(referenceFiles(reference)),
        ]
      : ['Sem código de referência: implemente a partir da descrição acima.', '']),
    '## Instruções de implementação',
    '',
    ...instructions(target),
    '',
    '## Critérios de aceite',
    '',
    ...list([
      'Funciona com as variações e os estados descritos, com os dados reais do projeto.',
      ...PROFILE_BEHAVIOUR[profile].slice(0, 2).map((t) => t.replace(/\.$/, '') + '.'),
      'Sem erros no console; sem rolagem lateral em 375 px.',
      'Usa as convenções, os tokens e as dependências que o projeto já tem.',
    ]),
    '',
  ]
  const full = out.join('\n').replace(/\n{3,}/g, '\n\n')
  if (size === 'full') return full

  const files = reference ? referenceFiles(reference) : []
  const usageAt = properties.indexOf('Exemplo de uso:')
  const short = [
    `# ${title}`,
    '',
    `> Resumo gerado pelo THOTH em ${today}. Tecnologia de destino: ${TARGET[target]}. O prompt completo, com o código de referência, tem ${promptSize(full)}; use-o quando a IA precisar do código.`,
    '',
    '## Objetivo',
    '',
    ...objective,
    '',
    ...(structure.length ? ['## Estrutura', '', ...structure, ''] : []),
    '## Comportamento esperado',
    '',
    ...behaviour,
    ...(behaviour.length ? [''] : []),
    ...list(PROFILE_BEHAVIOUR[profile].slice(0, 2)),
    '',
    '## Propriedades',
    '',
    // The usage example of a component is code: the short prompt keeps only the table.
    ...(usageAt > 0 ? properties.slice(0, usageAt) : properties),
    '',
    '## Dependências',
    '',
    ...dependencySection(reference),
    '',
    ...(reference && files.length
      ? [`## Arquivos da implementação ${reference === targetImpl ? 'pronta' : `de referência (${TARGET[reference.format]})`}`, '', ...list(files.map((f) => `\`${f.path}\``)), '']
      : []),
    '## Instruções',
    '',
    '- Implemente no projeto atual, com a arquitetura, os tokens, os ícones e as convenções que ele já tem.',
    '- Reproduza o comportamento, os estados e a acessibilidade descritos; tudo que funciona com o mouse funciona pelo teclado.',
    '- Valide em 375 px e 1280 px, no tema claro e no escuro, com movimento reduzido e sem erros no console.',
    '',
  ]
  return short.join('\n').replace(/\n{3,}/g, '\n\n')
}
