/**
 * Title, description, canonical and structured data of every page, written
 * from the catalogue itself so each page describes what it really shows.
 * Routes call one function here from `head()`; see `pageHead` in ~/lib/seo.
 *
 * Writing rules (docs/TEXTOS.md): Portuguese for non-specialists, no em dash,
 * titles up to ~60 characters and descriptions up to 160.
 */
import { catalogIndex, findAnimationMeta, findComponentMeta, findLayoutMeta } from '~/catalog/catalog-index'
import { getGuide, guides } from '~/catalog/guides'
import { getIdeaTopic, ideaTopics } from '~/catalog/ideas'
import { getKitItem, kitItems } from '~/catalog/kit'
import { OG_VERSION } from './og-version'
import { breadcrumbLd, clip, collectionLd, pageHead, webAppLd, websiteLd, type Crumb, type PageSeo } from '~/lib/seo'
import { SITE_DESCRIPTION, SITE_NAME, absoluteUrl } from '~/lib/site'
import ogImages from './og-images.json'

const HOME: Crumb = { name: 'Início', path: '/' }

/** The site sections, as named in the sidebar and in the breadcrumb. */
export const SECTIONS = {
  components: { name: 'Componentes', path: '/components' },
  kit: { name: 'Orthos UI', path: '/kit' },
  animations: { name: 'Animações', path: '/animations' },
  layouts: { name: 'Modelos de tela', path: '/layouts' },
  guides: { name: 'Guias', path: '/guides' },
  playground: { name: 'Área de testes', path: '/playground' },
} satisfies Record<string, Crumb>

const withSite = (title: string) => `${title} · ${SITE_NAME}`

/** Search results cut titles at ~60 characters: use the richest wording that still fits. */
const TITLE_MAX = 62
function fitTitle(...candidates: string[]) {
  return candidates.find((c) => withSite(c).length <= TITLE_MAX) ?? candidates[candidates.length - 1]
}

function sectionHead(section: Crumb, title: string, description: string, items: Crumb[]) {
  return pageHead({
    title: withSite(title),
    description,
    path: section.path,
    jsonLd: [collectionLd({ name: section.name, description, path: section.path, items }), breadcrumbLd([HOME, section])],
  })
}

/**
 * The share image of one piece (public/og/<kind>/<id>.jpg, made by `npm run og:pieces`):
 * the piece's own preview with its name. Pieces without one yet keep the site image.
 */
type PieceKind = keyof typeof ogImages
const OG_LABEL: Record<PieceKind, string> = {
  components: 'componente React',
  kit: 'componente em HTML, CSS e JavaScript',
  animations: 'animação',
  layouts: 'modelo de tela',
}
const ogSets = Object.fromEntries(Object.entries(ogImages).map(([kind, ids]) => [kind, new Set(ids)])) as Record<PieceKind, Set<string>>

export function pieceImage(kind: PieceKind, id: string, name: string): PageSeo['image'] {
  if (!ogSets[kind].has(id)) return undefined
  return { url: absoluteUrl(`/og/${kind}/${id}.jpg?v=${OG_VERSION}`), width: 1200, height: 630, alt: `Prévia de ${name}, ${OG_LABEL[kind]}, no ${SITE_NAME}` }
}

function itemHead(section: Crumb, item: Crumb, title: string, description: string, image?: PageSeo['image']) {
  return pageHead({
    title: withSite(title),
    description: clip(description),
    path: item.path,
    image,
    jsonLd: [breadcrumbLd([HOME, section, item])],
  })
}

/* ----------------------------------------------------------------- home */

export const homeHead = () =>
  pageHead({
    title: `${SITE_NAME}: biblioteca de componentes React, HTML e animações`,
    description: SITE_DESCRIPTION,
    path: '/',
    jsonLd: [websiteLd(SITE_DESCRIPTION)],
  })

/* ------------------------------------------------------------- sections */

export const componentsHead = () =>
  sectionHead(
    SECTIONS.components,
    'Componentes React com Tailwind CSS e HTML puro',
    `${catalogIndex.components.length} componentes de interface em React e Tailwind CSS e ${kitItems.length} em HTML, CSS e JavaScript puro (Orthos UI), com prévia ao vivo, variações e código pronto para copiar.`,
    catalogIndex.components.map((c) => ({ name: c.name, path: `/components/${c.id}` })),
  )

export const kitHead = () =>
  sectionHead(
    SECTIONS.kit,
    'Orthos UI: componentes em HTML, CSS e JavaScript',
    `${kitItems.length} componentes em HTML, CSS e JavaScript puro, sem framework e sem instalar nada: copie a estrutura, os estilos e o comportamento de cada um.`,
    kitItems.map((k) => ({ name: k.name, path: `/kit/${k.id}` })),
  )

export const animationsHead = () =>
  sectionHead(
    SECTIONS.animations,
    'Animações para interfaces com código pronto',
    `${catalogIndex.animations.length} animações e microinterações com prévia ao vivo: entrada e saída, texto, rolagem, hover, carregamento, 3D e fundos, com duração e curva ajustáveis.`,
    catalogIndex.animations.map((a) => ({ name: a.name, path: `/animations/${a.id}` })),
  )

export const layoutsHead = () =>
  sectionHead(
    SECTIONS.layouts,
    'Modelos de tela em React: painel, login, checkout e mais',
    `${catalogIndex.layouts.length} telas em React, de painel administrativo, login e checkout a seções de site como destaque, preços e rodapé, com prévia ao vivo e código para copiar.`,
    catalogIndex.layouts.map((l) => ({ name: l.name, path: `/layouts/${l.id}` })),
  )

export const guidesHead = () =>
  sectionHead(
    SECTIONS.guides,
    'Guias de padrões de interface',
    'Guias práticos com exemplos ao vivo: como levar um componente para o seu projeto, que mensagem usar em cada situação e como tratar carregamento, vazio e erro.',
    guides.map((g) => ({ name: g.title, path: `/guides/${g.id}` })),
  )

/* ---------------------------------------------------------------- items */

export function componentHead(id: string | undefined) {
  const def = id ? findComponentMeta(id) : undefined
  if (!def) return pageHead({ title: withSite('Componente'), description: SITE_DESCRIPTION, path: SECTIONS.components.path })
  const code = def.techName
  const label = code && code.toLowerCase() !== def.name.toLowerCase() ? `${def.name} (${code})` : def.name
  return itemHead(
    SECTIONS.components,
    { name: def.name, path: `/components/${def.id}` },
    fitTitle(`${label} em React`, `${def.name} em React`, def.name),
    `${def.description} Prévia ao vivo, variações e código em React com Tailwind CSS.`,
    pieceImage('components', def.id, def.name),
  )
}

export function kitItemHead(id: string | undefined) {
  const item = id ? getKitItem(id) : undefined
  if (!item) return pageHead({ title: withSite('Orthos UI'), description: SITE_DESCRIPTION, path: SECTIONS.kit.path })
  return itemHead(
    SECTIONS.kit,
    { name: item.name, path: `/kit/${item.id}` },
    fitTitle(`${item.name} em HTML, CSS e JS · Orthos UI`, `${item.name} em HTML, CSS e JS`, `${item.name} · Orthos UI`, item.name),
    `${item.name} em HTML, CSS e JavaScript puro. ${item.description}`,
    pieceImage('kit', item.id, item.name),
  )
}

export function animationHead(id: string | undefined) {
  const def = id ? findAnimationMeta(id) : undefined
  if (!def) return pageHead({ title: withSite('Animação'), description: SITE_DESCRIPTION, path: SECTIONS.animations.path })
  return itemHead(
    SECTIONS.animations,
    { name: def.name, path: `/animations/${def.id}` },
    fitTitle(`${def.name}: animação com código pronto`, `${def.name}: animação com código`, `${def.name} · Animações`, def.name),
    `${def.description} Veja ao vivo, ajuste duração e curva e copie o código.`,
    pieceImage('animations', def.id, def.name),
  )
}

export function layoutHead(id: string | undefined) {
  const def = id ? findLayoutMeta(id) : undefined
  if (!def) return pageHead({ title: withSite('Modelo de tela'), description: SITE_DESCRIPTION, path: SECTIONS.layouts.path })
  return itemHead(
    SECTIONS.layouts,
    { name: def.name, path: `/layouts/${def.id}` },
    fitTitle(`${def.name}: modelo de tela em React`, `${def.name}: modelo de tela`, `${def.name} · Modelos de tela`, def.name),
    `${def.description} Tela completa em React, com prévia ao vivo e código para copiar.`,
    pieceImage('layouts', def.id, def.name),
  )
}

export function guideHead(id: string | undefined) {
  const guide = id ? getGuide(id) : undefined
  if (!guide) return pageHead({ title: withSite('Guia'), description: SITE_DESCRIPTION, path: SECTIONS.guides.path })
  return pageHead({
    title: withSite(fitTitle(`${guide.title} · Guias`, guide.title)),
    description: clip(guide.summary),
    path: `/guides/${guide.id}`,
    type: 'article',
    jsonLd: [breadcrumbLd([HOME, SECTIONS.guides, { name: guide.title, path: `/guides/${guide.id}` }])],
  })
}

/** The Área de testes is a tool view of a component already indexed at /components/<id>. */
export function playgroundHead(id: string | undefined) {
  const def = id ? findComponentMeta(id) : undefined
  return pageHead({
    title: withSite(`${def?.name ?? 'Componente'} · Área de testes`),
    description: def
      ? clip(`Teste ${def.name} com propriedades, tema e largura de tela ajustáveis e copie o código pronto.`)
      : 'Teste os componentes com propriedades, tema e largura de tela ajustáveis e copie o código pronto.',
    path: `/playground/${def?.id ?? ''}`,
    noindex: true,
  })
}

/* ---------------------------------------------------------------- tools */

const CODE_DESCRIPTION =
  'Escreva HTML, CSS, JavaScript ou React e veja o resultado ao vivo, sem instalar nada. Os projetos ficam salvos no seu navegador para continuar depois.'

export const codeHead = () =>
  pageHead({
    title: withSite('Editor de código HTML, CSS, JS e React no navegador'),
    description: CODE_DESCRIPTION,
    path: '/code',
    jsonLd: [webAppLd({ name: `Editor de código do ${SITE_NAME}`, description: CODE_DESCRIPTION, path: '/code' })],
  })

const DESIGN_SYSTEM_DESCRIPTION =
  'Mude os tokens de cor, fonte, espaçamento e forma e veja os componentes reais se ajustarem na hora. Depois, exporte tudo como variáveis CSS ou JSON.'

export const designSystemHead = () =>
  pageHead({
    title: withSite('Sistema de design: cores, tipografia e tokens'),
    description: DESIGN_SYSTEM_DESCRIPTION,
    path: '/design-system',
    jsonLd: [webAppLd({ name: `Sistema de design do ${SITE_NAME}`, description: DESIGN_SYSTEM_DESCRIPTION, path: '/design-system' })],
  })

export const ideasHead = () =>
  sectionHead(
    { name: 'Ideias para…', path: '/ideias' },
    'Ideias para mudar uma tela ou um componente',
    'Tabela, formulário longo, configurações, avisos, painel: jeitos diferentes de resolver cada um, com peças prontas e quando usar cada uma.',
    ideaTopics.map((t) => ({ name: `Ideias para ${t.title}`, path: `/ideias/${t.id}` })),
  )

export const ideaTopicHead = (id: string) => {
  const t = getIdeaTopic(id)
  if (!t) return pageHead({ title: withSite('Tópico não encontrado'), description: 'Este tópico de Ideias para… não existe.', path: `/ideias/${id}`, noindex: true })
  const path = `/ideias/${t.id}`
  return pageHead({
    title: withSite(`Ideias para ${t.title}`),
    description: clip(`${t.question} ${t.criterion}`, 160),
    path,
    jsonLd: [breadcrumbLd([HOME, { name: 'Ideias para…', path: '/ideias' }, { name: t.title, path }])],
  })
}

export const newsHead = () => {
  const head = pageHead({
    title: withSite('Novidades: peças novas'),
    description: 'As peças na ordem em que chegaram ao THOTH: componentes React, HTML puro do Orthos UI, animações e modelos de tela. Também em RSS.',
    path: '/novidades',
    jsonLd: [breadcrumbLd([HOME, { name: 'Novidades', path: '/novidades' }])],
  })
  return { ...head, links: [...head.links, { rel: 'alternate', type: 'application/rss+xml', title: `${SITE_NAME}: novidades`, href: absoluteUrl('/novidades.xml') }] }
}

/** Pages built from the visitor's own data: useful to them, empty for search engines. */
export const privateHead = (title: string, path: string, description: string) =>
  pageHead({ title: withSite(title), description, path, noindex: true })
