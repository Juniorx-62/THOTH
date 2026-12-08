import {
  ArrowDown01Icon,
  ArrowRight02Icon,
  Building03Icon,
  Cancel01Icon,
  Cardiogram02Icon,
  ChartColumnIcon,
  CreditCardIcon,
  DashboardSpeed02Icon,
  File02Icon,
  FlashIcon,
  LifebuoyIcon,
  Menu01Icon,
  Mortarboard02Icon,
  NewsIcon,
  QrCodeIcon,
  ReceiptDollarIcon,
  RepeatIcon,
  ShoppingBag01Icon,
  SourceCodeIcon,
  SparklesIcon,
  Store01Icon,
} from '@hugeicons/core-free-icons'
import type { IconSvgElement } from '@hugeicons/react'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'

/**
 * Menu de navegação em HTML, CSS e JavaScript puro (porte de navigation-menu/NavigationMenu.tsx): barra de
 * site com painéis (mega menu) de colunas de links e um cartão em destaque, no padrão de navegação com
 * divulgação. Abre com o mouse parado em cima (com atraso), com clique e pelo teclado: Enter ou Espaço
 * abrem e fecham, ↓ abre e leva ao primeiro link, ← → Home End andam pela barra, ↑ ↓ pelos links do
 * painel e Esc fecha e devolve o foco. Abaixo de 768 px de largura vira um botão Menu com acordeão.
 */
type Link = { label: string; href: string; description: string; icon: IconSvgElement; badge?: string }
type Feature = { eyebrow: string; title: string; description: string; href: string; cta: string; icon: IconSvgElement; image?: string }
type Item = { id: string; label: string; href?: string; columns?: Array<{ title: string; links: Link[] }>; featured?: Feature }

const ITEMS: Item[] = [
  {
    id: 'produto',
    label: 'Produto',
    columns: [
      {
        title: 'Receber',
        links: [
          { label: 'Pix', href: '#pix', description: 'Cobranças com QR Code e confirmação na hora.', icon: QrCodeIcon },
          { label: 'Boleto', href: '#boleto', description: 'Emita e acompanhe boletos pelo painel.', icon: ReceiptDollarIcon },
          { label: 'Cartão de crédito', href: '#cartao', description: 'Parcelamento em até 12 vezes.', icon: CreditCardIcon },
        ],
      },
      {
        title: 'Gerenciar',
        links: [
          { label: 'Assinaturas', href: '#assinaturas', description: 'Cobranças que se repetem todo mês.', icon: RepeatIcon },
          { label: 'Notas fiscais', href: '#notas-fiscais', description: 'Emissão automática a cada venda.', icon: File02Icon, badge: 'Novo' },
          { label: 'Relatórios', href: '#relatorios', description: 'Vendas, taxas e repasses por período.', icon: ChartColumnIcon },
        ],
      },
    ],
    featured: { eyebrow: 'Novidade', title: 'Pix automático', description: 'Cobre mensalidades por Pix sem pedir o pagamento todo mês.', href: '#pix-automatico', cta: 'Conhecer', icon: FlashIcon },
  },
  {
    id: 'solucoes',
    label: 'Soluções',
    columns: [
      {
        title: 'Por tamanho',
        links: [
          { label: 'Pequenos negócios', href: '#pequenos-negocios', description: 'Comece a vender hoje, sem mensalidade.', icon: Store01Icon },
          { label: 'Empresas', href: '#empresas', description: 'Várias contas, permissões e suporte dedicado.', icon: Building03Icon },
        ],
      },
      {
        title: 'Por setor',
        links: [
          { label: 'Varejo', href: '#varejo', description: 'Loja física e virtual no mesmo caixa.', icon: ShoppingBag01Icon },
          { label: 'Educação', href: '#educacao', description: 'Mensalidades e matrículas.', icon: Mortarboard02Icon },
          { label: 'Saúde', href: '#saude', description: 'Consultas, exames e convênios.', icon: Cardiogram02Icon },
        ],
      },
    ],
    featured: {
      eyebrow: 'Caso de sucesso',
      title: 'Padaria Pão Dourado',
      description: 'Passou a receber dois dias antes depois de trocar a maquininha pelo Pix.',
      href: '#caso-pao-dourado',
      cta: 'Ler a história',
      icon: SparklesIcon,
      image: '/fotos/lugares/padaria-paes.webp',
    },
  },
  {
    id: 'recursos',
    label: 'Recursos',
    columns: [
      {
        title: 'Aprender',
        links: [
          { label: 'Central de ajuda', href: '#ajuda', description: 'Respostas para as dúvidas mais comuns.', icon: LifebuoyIcon },
          { label: 'Blog', href: '#blog', description: 'Dicas de gestão e novidades do produto.', icon: NewsIcon },
        ],
      },
      {
        title: 'Para desenvolvedores',
        links: [
          { label: 'Documentação da API', href: '#api', description: 'Integre os pagamentos ao seu sistema.', icon: SourceCodeIcon },
          { label: 'Status do sistema', href: '#status', description: 'Disponibilidade em tempo real.', icon: DashboardSpeed02Icon },
        ],
      },
    ],
  },
  { id: 'precos', label: 'Preços', href: '#precos' },
]

const port: VanillaPort = (p) => {
  const trigger = p.trigger === 'click' ? 'click' : 'hover'
  const openDelay = Math.min(600, Math.max(0, Math.round(Number(p.openDelay ?? 150)) || 0))
  const descriptions = p.descriptions !== false
  const icons = p.icons !== false
  const featured = p.featured !== false
  const narrow = p.narrow === true
  const mobileOpen = p.mobileOpen === true

  const linkRow = (l: Link, compact: boolean, pad: string) => `${pad}<li><a class="navm__link${compact ? ' navm__link--compact' : ''}" href="${l.href}" data-nav-label="${l.label}">${
    icons ? `<span class="navm__link-icon" aria-hidden="true">${iconSvg(l.icon)}</span>` : ''
  }<span class="navm__link-text"><span class="navm__link-label">${l.label}${l.badge ? `<span class="navm__badge">${l.badge}</span>` : ''}</span>${
    descriptions && !compact ? `<span class="navm__link-desc">${l.description}</span>` : ''
  }</span></a></li>`
  const card = (f: Feature, compact: boolean) =>
    `<a class="navm__card${compact ? ' navm__card--compact' : ''}" href="${f.href}" data-nav-label="${f.title}">${
      compact ? '' : f.image ? `<img class="navm__card-img" src="${f.image}" alt="" width="640" height="360" loading="lazy" decoding="async">` : `<span class="navm__card-icon" aria-hidden="true">${iconSvg(f.icon)}</span>`
    }<span class="navm__eyebrow navm__eyebrow--primary">${f.eyebrow}</span><span class="navm__card-title">${f.title}</span><span class="navm__card-desc">${f.description}</span><span class="navm__card-cta">${f.cta}${iconSvg(ArrowRight02Icon, 'navm__card-arrow')}</span></a>`
  const columns = (item: Item, compact: boolean, pad: string) =>
    (item.columns ?? [])
      .map(
        (c) => `${pad}<div class="navm__col">
${pad}  <p class="navm__eyebrow">${c.title}</p>
${pad}  <ul class="navm__links">
${c.links.map((l) => linkRow(l, compact, pad + '    ')).join('\n')}
${pad}  </ul>
${pad}</div>`,
      )
      .join('\n')

  const bar = ITEMS.map((item) => {
    if (!item.columns) return `        <li><a class="navm__top" href="${item.href}" data-nav-top="${item.id}" data-nav-label="${item.label}">${item.label}</a></li>`
    const feat = featured && item.featured
    return `        <li data-nav-item="${item.id}">
          <button type="button" class="navm__top" data-nav-top="${item.id}" aria-expanded="false">${item.label}${iconSvg(ArrowDown01Icon, 'navm__chevron')}</button>
          <div class="navm__panel" data-nav-panel="${item.id}" hidden>
            <div class="navm__sheet" style="grid-template-columns: repeat(${item.columns.length}, minmax(0, 1fr))${feat ? ' minmax(0, 0.85fr)' : ''}">
${columns(item, false, '              ')}${feat ? `\n              <div class="navm__col">${card(item.featured!, false)}</div>` : ''}
            </div>
          </div>
        </li>`
  }).join('\n')

  const mobile = ITEMS.map((item) => {
    if (!item.columns) return `      <li><a class="navm__m-link" href="${item.href}" data-nav-label="${item.label}">${item.label}</a></li>`
    const feat = featured && item.featured
    return `      <li>
        <button type="button" class="navm__m-section" aria-expanded="false" data-nav-section="${item.id}">${item.label}${iconSvg(ArrowDown01Icon, 'navm__chevron')}</button>
        <div class="navm__m-body" data-nav-section-body="${item.id}" hidden>
${columns(item, true, '          ')}${feat ? `\n          <div class="navm__m-card">${card(item.featured!, true)}</div>` : ''}
        </div>
      </li>`
  }).join('\n')

  const actions = `<a class="navm__action" href="#entrar" data-nav-label="Entrar">Entrar</a><a class="navm__action navm__action--primary" href="#criar-conta" data-nav-label="Criar conta grátis">Criar conta grátis</a>`
  const hint = trigger === 'hover' ? 'Passe o mouse em Produto, ou chegue com o Tab e use ↓, ← → e Esc.' : 'Clique em Produto, ou chegue com o Tab e use Enter, ↓, ← → e Esc.'

  return {
    html: `<div class="nm-demo${narrow ? ' nm-demo--narrow' : ''}">
  <div class="nm-demo__frame">
    <nav class="navm" aria-label="Menu do site de exemplo" data-navigation-menu data-trigger="${trigger}" data-open-delay="${openDelay}" data-close-delay="250"${mobileOpen ? ' data-mobile-open' : ''}>
      <div class="navm__row">
        <a class="navm__brand" href="#inicio" data-nav-label="Ipê Pagamentos"><span class="navm__logo" aria-hidden="true">I</span>Ipê Pagamentos</a>
        <ul class="navm__bar">
${bar}
        </ul>
        <div class="navm__actions">${actions}</div>
        <button type="button" class="navm__toggle" aria-expanded="false" data-nav-toggle>${iconSvg(Menu01Icon, 'navm__toggle-open')}${iconSvg(Cancel01Icon, 'navm__toggle-close')}Menu</button>
      </div>
      <div class="navm__mobile" data-nav-mobile hidden>
        <ul class="navm__m-list">
${mobile}
        </ul>
        <div class="navm__m-actions">${actions}</div>
      </div>
    </nav>
    <section class="nm-hero">
      <span class="navm__eyebrow navm__eyebrow--primary">Pagamentos para pequenos negócios</span>
      <h2 class="nm-hero__title">Receba por Pix, boleto e cartão em um só lugar</h2>
      <p class="nm-hero__text">Taxa zero no Pix nos três primeiros meses. Sem mensalidade e sem fidelidade.</p>
      <p class="nm-hero__note" aria-live="polite" data-nav-note>${hint}</p>
    </section>
  </div>
</div>`,
    css: `.nm-demo { width: 100%; font-family: system-ui, sans-serif; }
.nm-demo--narrow { max-width: 360px; margin: 0 auto; }
.nm-demo__frame { overflow: hidden; border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-background); box-shadow: 0 1px 2px color-mix(in srgb, var(--color-fg) 6%, transparent); }
.nm-hero { display: flex; min-height: 380px; box-sizing: border-box; flex-direction: column; align-items: flex-start; gap: 12px; padding: 40px 20px; }
.nm-hero__title { max-width: 512px; margin: 0; font-size: 24px; line-height: 32px; font-weight: 600; letter-spacing: -0.01em; text-wrap: balance; color: var(--color-fg); }
.nm-hero__text { max-width: 448px; margin: 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.nm-hero__note { margin: auto 0 0; font-size: 12px; color: var(--color-fg-subtle); }
.navm { container: nav / inline-size; position: relative; border-bottom: 1px solid var(--color-border); background: var(--color-surface); }
.navm a { text-decoration: none; }
.navm__row { display: flex; height: 56px; align-items: center; gap: 12px; padding: 0 12px; }
.navm__brand { display: flex; flex-shrink: 0; align-items: center; gap: 8px; border-radius: 12px; font-size: 14px; font-weight: 600; color: var(--color-fg); }
.navm__logo { display: grid; width: 28px; height: 28px; place-items: center; border-radius: 12px; background: var(--color-primary); color: var(--color-primary-fg); font-size: 12px; font-weight: 600; }
.navm__bar { display: none; min-width: 0; flex: 1; align-items: center; gap: 2px; margin: 0; padding: 0; list-style: none; }
.navm__actions { display: none; flex-shrink: 0; align-items: center; gap: 8px; margin-left: auto; }
.navm__top {
  display: inline-flex;
  height: 36px;
  align-items: center;
  gap: 4px;
  padding: 0 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-muted);
  font: 500 14px/20px system-ui, sans-serif;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.navm__top:hover { background: color-mix(in srgb, var(--color-muted) 60%, transparent); color: var(--color-fg); }
.navm__top[aria-expanded='true'] { background: var(--color-muted); color: var(--color-fg); }
.navm__chevron { width: 14px; height: 14px; color: var(--color-fg-subtle); transition: transform 200ms; }
[aria-expanded='true'] > .navm__chevron { transform: rotate(180deg); }
.navm__panel { position: absolute; left: 0; right: 0; top: 100%; z-index: 50; padding: 6px 8px 0; animation: navm-in 160ms cubic-bezier(0.2, 0, 0, 1); }
.navm__panel[hidden] { display: none; }
@keyframes navm-in { from { opacity: 0; transform: translateY(-6px); } }
.navm__sheet {
  display: grid;
  gap: 4px;
  padding: 8px;
  border: 1px solid var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface-overlay);
  box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--color-fg) 15%, transparent);
}
.navm__col { display: flex; min-width: 0; flex-direction: column; gap: 4px; padding: 4px; }
.navm__eyebrow { margin: 0; padding: 4px 8px; font: 500 10px/14px ui-monospace, SFMono-Regular, Menlo, monospace; letter-spacing: 0.08em; text-transform: uppercase; color: var(--color-fg-subtle); }
.navm__eyebrow--primary { padding: 0; color: var(--color-primary-emphasis); }
.navm__links { display: flex; flex-direction: column; gap: 2px; margin: 0; padding: 0; list-style: none; }
.navm__link { display: flex; gap: 12px; padding: 8px; border-radius: 12px; transition: background-color 150ms; }
.navm__link--compact { align-items: center; padding: 8px 12px; }
.navm__link:hover, .navm__link:focus-visible, .navm__link[aria-current='page'] { background: var(--color-muted); }
.navm__link:focus-visible, .navm__m-link:focus-visible, .navm__m-section:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.navm__top:focus-visible, .navm__toggle:focus-visible, .navm__action:focus-visible { outline: 2px solid var(--color-ring); }
.navm__brand:focus-visible, .navm__card:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.navm__link-icon { display: grid; width: 32px; height: 32px; flex-shrink: 0; box-sizing: border-box; place-items: center; border: 1px solid var(--color-border); border-radius: 12px; background: var(--color-surface); color: var(--color-fg-muted); transition: color 150ms; }
.navm__link-icon svg { width: 16px; height: 16px; }
.navm__link--compact .navm__link-icon { width: 28px; height: 28px; }
.navm__link--compact .navm__link-icon svg { width: 14px; height: 14px; }
.navm__link:hover .navm__link-icon { color: var(--color-fg); }
.navm__link-text { display: flex; min-width: 0; flex-direction: column; gap: 2px; }
.navm__link-label { display: flex; align-items: center; gap: 8px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.navm__badge { padding: 0 6px; border-radius: 4px; box-shadow: 0 0 0 1px color-mix(in srgb, var(--color-primary) 30%, transparent); color: var(--color-primary-emphasis); font-size: 11px; line-height: 16px; font-weight: 500; }
.navm__link-desc { font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.navm__card {
  position: relative;
  display: flex;
  height: 100%;
  box-sizing: border-box;
  flex-direction: column;
  justify-content: flex-end;
  gap: 6px;
  overflow: hidden;
  padding: 16px;
  border: 1px solid color-mix(in srgb, var(--color-primary) 25%, transparent);
  border-radius: 12px;
  background: color-mix(in srgb, var(--color-primary) 8%, transparent);
  transition: border-color 150ms;
}
.navm__card--compact { height: auto; padding: 12px; }
.navm__card:hover { border-color: color-mix(in srgb, var(--color-primary) 45%, transparent); }
.navm__card-img { width: 100%; height: auto; margin-bottom: auto; aspect-ratio: 2 / 1; border-radius: 12px; background: var(--color-muted); object-fit: cover; }
.navm__card-icon { display: grid; width: 36px; height: 36px; margin-bottom: auto; place-items: center; border-radius: 12px; background: var(--color-primary); color: var(--color-primary-fg); }
.navm__card-icon svg { width: 16px; height: 16px; }
.navm__card-title { font-size: 16px; line-height: 22px; font-weight: 600; color: var(--color-fg); }
.navm__card-desc { font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.navm__card-cta { display: inline-flex; margin-top: 4px; align-items: center; gap: 4px; font-size: 14px; font-weight: 500; color: var(--color-primary-emphasis); }
.navm__card-arrow { width: 14px; height: 14px; transition: transform 200ms; }
.navm__card:hover .navm__card-arrow { transform: translateX(2px); }
.navm__action { display: inline-flex; height: 32px; box-sizing: border-box; align-items: center; justify-content: center; padding: 0 12px; border-radius: 12px; color: var(--color-fg-muted); font-size: 14px; font-weight: 500; transition: background-color 150ms, color 150ms; }
.navm__action:hover { background: var(--color-muted); color: var(--color-fg); }
.navm__action--primary { background: var(--color-primary); color: var(--color-primary-fg); }
.navm__action--primary:hover { background: var(--color-primary-hover); color: var(--color-primary-fg); }
.navm__toggle {
  display: inline-flex;
  height: 36px;
  align-items: center;
  gap: 8px;
  margin-left: auto;
  padding: 0 12px;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: 500 14px/20px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 150ms;
}
.navm__toggle:hover { background: var(--color-muted); }
.navm__toggle svg { width: 16px; height: 16px; }
.navm__toggle-close, .navm__toggle[aria-expanded='true'] .navm__toggle-open { display: none; }
.navm__toggle[aria-expanded='true'] .navm__toggle-close { display: inline; }
.navm__mobile { overflow: hidden; border-top: 1px solid var(--color-border); animation: navm-drop 240ms cubic-bezier(0.16, 1, 0.3, 1); }
.navm__mobile[hidden], .navm__m-body[hidden] { display: none; }
@keyframes navm-drop { from { opacity: 0; transform: translateY(-8px); } }
.navm__m-list { display: flex; flex-direction: column; margin: 0; padding: 8px; list-style: none; }
.navm__m-link, .navm__m-section {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  height: 44px;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 0 12px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg);
  font: 500 16px/24px system-ui, sans-serif;
  text-align: left;
  cursor: pointer;
}
.navm__m-link:hover, .navm__m-section:hover { background: var(--color-muted); }
.navm__m-section .navm__chevron { width: 16px; height: 16px; }
.navm__m-body { display: flex; flex-direction: column; gap: 12px; padding: 4px 4px 12px; animation: navm-drop 220ms cubic-bezier(0.16, 1, 0.3, 1); }
.navm__m-body .navm__col { padding: 0; gap: 2px; }
.navm__m-body .navm__eyebrow { padding: 0 12px 4px; }
.navm__m-card { padding: 0 4px; }
.navm__m-actions { display: grid; gap: 8px; padding: 12px; border-top: 1px solid var(--color-border); }
@container nav (min-width: 768px) {
  .navm__row { gap: 24px; padding: 0 20px; }
  .navm__bar, .navm__actions { display: flex; }
  .navm__toggle, .navm__mobile { display: none; }
}
@container nav (max-width: 767px) {
  .navm__panel { display: none; }
}
@media (min-width: 640px) { .nm-hero { padding: 40px 32px; } }
@media (prefers-reduced-motion: reduce) {
  .navm__panel { animation-name: navm-fade; animation-duration: 120ms; }
  .navm__mobile, .navm__m-body { animation: none; }
  .navm__chevron, .navm__card-arrow, .navm__top, .navm__link, .navm__link-icon, .navm__card, .navm__action, .navm__toggle { transition: none; }
}
@keyframes navm-fade { from { opacity: 0; } }`,
    js: `// Menu de navegação: painéis por mouse, clique e teclado; acordeão em telas estreitas (sem biblioteca).
(() => {
  const options = {
    current: '', // href da página atual: o link ganha aria-current="page"
    onNavigate: (href, event, nav) => {
      event.preventDefault() // tire esta linha para seguir o link de verdade
      const note = nav.closest('.nm-demo')?.querySelector('[data-nav-note]')
      if (note) note.textContent = 'Você abriu: ' + (event.currentTarget.dataset.navLabel || href)
    },
  }
  let uid = 0

  function navigationMenu(nav) {
    const base = 'navm-' + ++uid
    const hover = nav.dataset.trigger !== 'click'
    const openDelay = Number(nav.dataset.openDelay) || 0
    const closeDelay = Number(nav.dataset.closeDelay) || 250
    const tops = [...nav.querySelectorAll('[data-nav-top]')]
    const panels = new Map([...nav.querySelectorAll('[data-nav-panel]')].map((p) => [p.dataset.navPanel, p]))
    const toggle = nav.querySelector('[data-nav-toggle]')
    const mobile = nav.querySelector('[data-nav-mobile]')
    tops.forEach((t) => (t.id = base + '-trigger-' + t.dataset.navTop))
    panels.forEach((p, id) => (p.id = base + '-panel-' + id))
    mobile.id = base + '-mobile'
    let openId = null
    let pinned = false // aberto por clique ou teclado: o mouse sair não fecha
    let openTimer = 0
    let closeTimer = 0

    const clearTimers = () => {
      clearTimeout(openTimer)
      clearTimeout(closeTimer)
    }
    const triggerOf = (id) => tops.find((t) => t.dataset.navTop === id)
    function show(id, pin = false) {
      clearTimers()
      pinned = pin && id !== null
      openId = id
      panels.forEach((p, key) => {
        const on = key === id
        p.hidden = !on
        const t = triggerOf(key)
        t.setAttribute('aria-expanded', String(on))
        if (on) t.setAttribute('aria-controls', p.id)
        else t.removeAttribute('aria-controls')
      })
    }
    const close = () => show(null)
    const firstLink = (id) => panels.get(id)?.querySelector('a[href]')

    // Página atual: aria-current="page" no link e um ponto no item da barra que a contém.
    if (options.current) {
      nav.querySelectorAll('a[href="' + options.current + '"]').forEach((a) => a.setAttribute('aria-current', 'page'))
    }

    // Intenção do mouse: espera um instante para abrir e para fechar.
    nav.querySelectorAll('.navm__bar > li').forEach((li) => {
      const id = li.dataset.navItem
      li.addEventListener('pointerenter', (e) => {
        if (!hover || e.pointerType !== 'mouse') return
        clearTimers()
        if (!id) {
          if (openId && !pinned) closeTimer = setTimeout(close, closeDelay)
          return
        }
        if (openId === id) return
        if (openId) show(id, pinned) // com um painel aberto, andar pela barra troca na hora
        else openTimer = setTimeout(() => show(id), openDelay)
      })
      li.addEventListener('pointerleave', (e) => {
        if (!hover || e.pointerType !== 'mouse') return
        clearTimeout(openTimer)
        if (openId && !pinned) closeTimer = setTimeout(close, closeDelay)
      })
    })

    tops.forEach((t) => {
      const id = t.dataset.navTop
      const hasPanel = panels.has(id)
      if (hasPanel)
        t.addEventListener('click', () => {
          if (openId !== id) return show(id, true)
          if (!pinned) pinned = true // o mouse acabou de abrir: o clique fixa em vez de fechar
          else close()
        })
      t.addEventListener('keydown', (e) => {
        const i = tops.indexOf(t)
        const move = (j) => {
          const el = tops[(j + tops.length) % tops.length]
          el.focus()
          if (openId) show(panels.has(el.dataset.navTop) ? el.dataset.navTop : null, true)
        }
        if (e.key === 'ArrowRight') move(i + 1)
        else if (e.key === 'ArrowLeft') move(i - 1)
        else if (e.key === 'Home') move(0)
        else if (e.key === 'End') move(tops.length - 1)
        else if (e.key === 'ArrowDown') {
          if (!hasPanel) return
          if (openId !== id) show(id, true)
          firstLink(id)?.focus()
        } else if (e.key === 'Escape') {
          if (!openId) return
          close()
        } else return
        e.preventDefault()
      })
    })

    panels.forEach((panel, id) =>
      panel.addEventListener('keydown', (e) => {
        const links = [...panel.querySelectorAll('a[href]')]
        const i = links.indexOf(document.activeElement)
        if (e.key === 'ArrowDown') links[Math.min(i + 1, links.length - 1)]?.focus()
        else if (e.key === 'ArrowUp') {
          if (i <= 0) triggerOf(id).focus()
          else links[i - 1]?.focus()
        } else if (e.key === 'Home') links[0]?.focus()
        else if (e.key === 'End') links[links.length - 1]?.focus()
        else if (e.key === 'Escape') {
          e.stopPropagation()
          close()
          triggerOf(id).focus()
        } else return
        e.preventDefault()
      }),
    )

    // O foco sair do menu (Tab depois do último link) ou um clique fora fecham o painel.
    nav.addEventListener('focusout', (e) => {
      if (openId && e.relatedTarget && !nav.contains(e.relatedTarget)) close()
    })
    document.addEventListener('pointerdown', (e) => {
      if (openId && !nav.contains(e.target)) close()
    })

    // Telas estreitas: o botão Menu abre tudo, e cada seção é um acordeão.
    function setMobile(open) {
      mobile.hidden = !open
      toggle.setAttribute('aria-expanded', String(open))
      if (open) toggle.setAttribute('aria-controls', mobile.id)
      else toggle.removeAttribute('aria-controls')
    }
    toggle.addEventListener('click', () => setMobile(mobile.hidden))
    mobile.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return
      e.stopPropagation()
      setMobile(false)
      toggle.focus()
    })
    const sections = [...mobile.querySelectorAll('[data-nav-section]')]
    sections.forEach((b) => {
      const body = mobile.querySelector('[data-nav-section-body="' + b.dataset.navSection + '"]')
      body.id = base + '-section-' + b.dataset.navSection
      b.addEventListener('click', () => {
        const open = b.getAttribute('aria-expanded') !== 'true'
        sections.forEach((other) => {
          const ob = mobile.querySelector('[data-nav-section-body="' + other.dataset.navSection + '"]')
          const on = open && other === b
          ob.hidden = !on
          other.setAttribute('aria-expanded', String(on))
          if (on) other.setAttribute('aria-controls', ob.id)
          else other.removeAttribute('aria-controls')
        })
      })
    })

    nav.querySelectorAll('a[href]').forEach((a) =>
      a.addEventListener('click', (e) => {
        options.onNavigate(a.getAttribute('href'), e, nav)
        close()
        setMobile(false)
      }),
    )
    setMobile(nav.hasAttribute('data-mobile-open'))
  }

  document.querySelectorAll('[data-navigation-menu]').forEach(navigationMenu)
})()
`,
  }
}

export default port
