import { ArrowDown01Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'

/**
 * Área de rolagem em HTML, CSS e JavaScript puro (porte de scroll-area/ScrollArea.tsx): a rolagem continua a
 * do navegador (roda, toque, teclado, busca na página); por cima vai uma barra fina que aparece ao passar o
 * mouse ou ao rolar e pode ser arrastada ou clicada, e sombras (ou um esmaecer) nas bordas mostram que há mais.
 * Opcional: botão de ir para o fim, que conta as novidades, como numa conversa.
 */
const notifications = [
  ['Rafael Lima', 'rafael', 'comentou em Proposta comercial', 'há 5 min'],
  ['Beatriz Santos', 'beatriz', 'aprovou o orçamento de novembro', 'há 12 min'],
  ['Carlos Pereira', 'carlos', 'enviou o arquivo contrato-final.pdf', 'há 30 min'],
  ['Juliana Ribeiro', 'eduarda', 'marcou você em Lançamento da coleção', 'há 1 h'],
  ['Marcos Oliveira', 'marcos', 'pediu acesso à pasta Financeiro', 'há 2 h'],
  ['Ana Souza', 'ana', 'concluiu a tarefa Revisar textos do site', 'há 3 h'],
  ['Fernanda Costa', 'fernanda', 'marcou uma reunião para 18/11', 'há 4 h'],
  ['Pedro Almeida', 'pedro', 'respondeu ao seu comentário', 'ontem'],
  ['Luana Martins', 'luana', 'adicionou 3 imagens a Inspirações', 'ontem'],
  ['Gabriel Rocha', 'gabriel', 'mudou o prazo do app para 05/12', 'ontem'],
  ['Camila Duarte', 'camila', 'entrou na equipe de Marketing', '13/11'],
  ['Thiago Nunes', 'thiago', 'arquivou o projeto Black Friday 2025', '12/11'],
]

const collections = [
  ['Verão 2027', 48, 'verao-2027', 'Camiseta rosa, bolsa e óculos sobre fundo branco'],
  ['Linha praia', 32, 'linha-praia', 'Chapéu de palha, bolsa de praia e chinelos'],
  ['Básicos', 120, 'basicos', 'Pilha de camisetas dobradas'],
  ['Infantil', 56, 'infantil', 'Roupinhas de bebê e sandálias'],
  ['Acessórios', 75, 'acessorios', 'Chapéus, óculos de sol e colar de pérolas'],
  ['Calçados', 41, 'calcados', 'Par de botas de camurça marrom'],
  ['Fitness', 27, 'fitness', 'Mulher de roupa de ginástica fazendo ioga'],
  ['Liquidação', 89, 'liquidacao', 'Arara com jaquetas e camisas coloridas'],
] as const

const months = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']
const products = ['Camiseta básica', 'Calça jeans', 'Tênis casual', 'Jaqueta corta-vento', 'Boné', 'Mochila', 'Vestido midi', 'Bermuda de sarja', 'Meia esportiva', 'Óculos de sol']
const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
const sales = (p: number, m: number) => 1200 + (((p + 3) * (m + 5) * 397) % 8800)

const chat: Array<['in' | 'out', string, string]> = [
  ['in', 'Oi! Meu pedido 48213 ainda não chegou.', '09:12'],
  ['out', 'Olá, Rafael! Vou verificar agora mesmo.', '09:13'],
  ['out', 'Ele saiu do centro de distribuição ontem à noite.', '09:14'],
  ['in', 'Tem previsão de entrega?', '09:15'],
  ['out', 'A transportadora prevê entrega até amanhã, às 18h.', '09:16'],
  ['in', 'Ótimo. Dá para entregar na portaria?', '09:18'],
  ['out', 'Dá sim. Já deixei a observação no pedido.', '09:19'],
  ['in', 'Perfeito, obrigado pela ajuda!', '09:20'],
  ['out', 'Por nada! Qualquer coisa, é só chamar.', '09:21'],
]

const bubble = ([side, text, time]: ['in' | 'out', string, string]) =>
  `<li class="sa-chat__msg sa-chat__msg--${side}"><p>${text}</p><span class="sa-chat__time">${time}</span></li>`

const port: VanillaPort = (p) => {
  const orientation = ['vertical', 'horizontal', 'both'].includes(String(p.orientation)) ? String(p.orientation) : 'vertical'
  const scrollbar = ['hover', 'scroll', 'always'].includes(String(p.scrollbar)) ? String(p.scrollbar) : 'hover'
  const edges = ['shadow', 'fade', 'none'].includes(String(p.edges)) ? String(p.edges) : 'shadow'
  const size = p.size === 'md' ? 'md' : 'sm'
  const jump = p.jumpToEnd === true && orientation === 'vertical'
  const area = (label: string, height: string, content: string, extra = '') =>
    `<div class="sa sa--${size}" style="height: ${height}" data-scroll-area data-orientation="${orientation}" data-scrollbar="${scrollbar}" data-edges="${edges}"${extra}>
      <div class="sa__viewport" role="region" aria-label="${label}">
        <div class="sa__content">
${content}
        </div>
      </div>${
        jump
          ? `
      <button type="button" class="sa__jump" aria-label="Ir para a mensagem mais nova" data-scroll-area-jump inert>${iconSvg(ArrowDown01Icon)}<span class="sa__badge" aria-hidden="true" hidden></span></button>`
          : ''
      }
    </div>`
  let body: string
  if (jump) {
    body = `<section class="sa-card" aria-label="Conversa com Rafael Lima">
    <header class="sa-card__head"><div><h3 class="sa-card__title">Rafael Lima</h3><p class="sa-card__meta">Pedido 48213</p></div></header>
    ${area('Mensagens da conversa', '320px', `          <ol class="sa-chat">\n${chat.map((m) => `            ${bubble(m)}`).join('\n')}\n          </ol>`, ' data-follow-end')}
    <footer class="sa-card__foot">
      <p class="sa-card__meta">Role para cima e receba uma mensagem.</p>
      <button type="button" class="sa-card__button" data-scroll-area-demo-receive>Receber mensagem</button>
    </footer>
  </section>`
  } else if (orientation === 'horizontal') {
    body = `<section class="sa-card sa-card--wide">
    <header class="sa-card__head"><h3 class="sa-card__title">Coleções</h3><span class="sa-card__meta">${collections.length} coleções</span></header>
    ${area(
      'Coleções',
      'auto',
      `          <ul class="sa-shelf">\n${collections
        .map(
          ([title, count, image, alt]) =>
            `            <li><img src="/fotos/colecoes/${image}.webp" alt="${alt}" width="320" height="240" loading="lazy" decoding="async" draggable="false"><p class="sa-shelf__title">${title}</p><p class="sa-card__meta">${count} produtos</p></li>`,
        )
        .join('\n')}\n          </ul>`,
    )}
  </section>`
  } else if (orientation === 'both') {
    body = `<section class="sa-card sa-card--table">
    <header class="sa-card__head"><h3 class="sa-card__title">Vendas por produto em 2026</h3><span class="sa-card__meta">em reais</span></header>
    ${area(
      'Tabela de vendas por produto',
      '256px',
      `          <table class="sa-table">
            <thead><tr><th class="sa-table__corner">Produto</th>${months.map((m) => `<th>${m}</th>`).join('')}</tr></thead>
            <tbody>
${products.map((name, pi) => `              <tr><th scope="row">${name}</th>${months.map((_, mi) => `<td>${brl.format(sales(pi, mi))}</td>`).join('')}</tr>`).join('\n')}
            </tbody>
          </table>`,
    )}
  </section>`
  } else {
    body = `<section class="sa-card">
    <header class="sa-card__head"><h3 class="sa-card__title">Notificações</h3><span class="sa-card__meta">${notifications.length} novas</span></header>
    ${area(
      'Lista de notificações',
      '288px',
      `          <ul class="sa-list">\n${notifications
        .map(
          ([who, photo, what, when]) =>
            `            <li><img src="/fotos/pessoas/${photo}.webp" alt="" width="32" height="32" loading="lazy" decoding="async"><p><strong>${who}</strong> ${what}<span>${when}</span></p></li>`,
        )
        .join('\n')}\n          </ul>`,
    )}
  </section>`
  }
  return {
    html: body,
    css: `/* Área de rolagem */
.sa { position: relative; display: flex; min-height: 0; flex-direction: column; overflow: hidden; }
.sa__viewport {
  min-height: 0;
  flex: 1;
  max-height: inherit;
  overflow: hidden;
  scrollbar-width: none;
}
.sa__viewport::-webkit-scrollbar { display: none; }
.sa[data-orientation='vertical'] .sa__viewport,
.sa[data-orientation='both'] .sa__viewport { overflow-y: auto; }
.sa[data-orientation='horizontal'] .sa__viewport,
.sa[data-orientation='both'] .sa__viewport { overflow-x: auto; }
.sa[data-orientation='horizontal'] .sa__content,
.sa[data-orientation='both'] .sa__content { width: max-content; min-width: 100%; }
.sa__viewport:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
/* Sombras: uma faixa logo fora de cada borda projeta a sombra para dentro; 1 px de borda fica visível. */
.sa__shade {
  position: absolute;
  z-index: 1;
  pointer-events: none;
  border: 0 solid var(--color-border-strong);
  box-shadow: 0 10px 28px -6px color-mix(in srgb, var(--color-background) 85%, transparent), 0 4px 10px -4px color-mix(in srgb, var(--color-background) 60%, transparent);
  opacity: 0;
  transition: opacity 200ms;
}
.sa__shade[data-on] { opacity: 1; }
.sa__shade--top { left: -40px; right: -40px; bottom: calc(100% - 1px); height: 40px; border-bottom-width: 1px; }
.sa__shade--bottom { left: -40px; right: -40px; top: calc(100% - 1px); height: 40px; border-bottom-width: 1px; transform: rotate(180deg); }
.sa__shade--left { top: -40px; bottom: -40px; right: calc(100% - 1px); width: 40px; border-right-width: 1px; }
.sa__shade--right { top: -40px; bottom: -40px; left: calc(100% - 1px); width: 40px; border-left-width: 1px; }
/* Barras */
.sa__track {
  position: absolute;
  z-index: 2;
  display: flex;
  border-radius: 999px;
  touch-action: none;
  user-select: none;
  opacity: 0;
  pointer-events: none;
  transition: opacity 300ms;
}
.sa[data-visible] .sa__track { opacity: 1; pointer-events: auto; }
.sa__track[hidden] { display: none; }
.sa__track--y { top: 4px; right: 2px; bottom: 4px; justify-content: center; }
.sa__track--x { left: 4px; right: 4px; bottom: 2px; flex-direction: column; justify-content: center; }
.sa[data-both] .sa__track--y { bottom: 14px; }
.sa[data-both] .sa__track--x { right: 14px; }
.sa--sm .sa__track--y { width: 10px; }
.sa--md .sa__track--y { width: 14px; }
.sa--sm .sa__track--x { height: 10px; }
.sa--md .sa__track--x { height: 14px; }
.sa__thumb {
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-fg-subtle) 45%, transparent);
  transition: width 150ms, height 150ms, background-color 150ms;
}
.sa__track--y .sa__thumb { width: 4px; }
.sa__track--x .sa__thumb { height: 4px; }
.sa__thumb:hover, .sa__thumb[data-dragging] { background: color-mix(in srgb, var(--color-fg-subtle) 75%, transparent); }
.sa__track--y .sa__thumb:hover, .sa__track--y .sa__thumb[data-dragging] { width: 100%; }
.sa__track--x .sa__thumb:hover, .sa__track--x .sa__thumb[data-dragging] { height: 100%; }
/* Ir para o fim */
.sa__jump {
  position: absolute;
  bottom: 12px;
  left: 50%;
  z-index: 3;
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--color-border-strong);
  border-radius: 999px;
  background: var(--color-surface-overlay);
  color: var(--color-fg);
  box-shadow: 0 8px 24px -8px color-mix(in srgb, var(--color-background) 80%, transparent);
  cursor: pointer;
  transform: translate(-50%, 0);
  transition: opacity 200ms cubic-bezier(0.16, 1, 0.3, 1), transform 200ms cubic-bezier(0.16, 1, 0.3, 1), visibility 200ms;
}
.sa__jump[inert] { visibility: hidden; opacity: 0; transform: translate(-50%, 8px); }
.sa__jump:hover { background: var(--color-muted); }
.sa__jump:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.sa__jump svg { width: 16px; height: 16px; }
@media (pointer: coarse) { .sa__jump { width: 44px; height: 44px; } }
.sa__badge {
  position: absolute;
  top: -6px;
  right: -6px;
  display: grid;
  min-width: 20px;
  height: 20px;
  box-sizing: border-box;
  padding: 0 4px;
  place-items: center;
  border-radius: 999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  font: 600 10px/1 system-ui, sans-serif;
  font-variant-numeric: tabular-nums;
  box-shadow: 0 0 0 2px var(--color-surface-overlay);
}
.sa__badge[hidden] { display: none; }
@media (prefers-reduced-motion: reduce) {
  .sa__shade, .sa__track, .sa__thumb, .sa__jump { transition: none; }
}

/* Exemplo em volta */
.sa-card {
  width: min(420px, 100%);
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  color: var(--color-fg);
  font-family: system-ui, sans-serif;
  overflow: hidden;
}
.sa-card--wide { width: min(520px, 100%); }
.sa-card--table { width: min(560px, 100%); }
.sa-card__head, .sa-card__foot { display: flex; align-items: baseline; justify-content: space-between; gap: 8px; padding: 12px 16px; }
.sa-card__head { border-bottom: 1px solid var(--color-border); }
.sa-card__foot { align-items: center; border-top: 1px solid var(--color-border); }
.sa-card__title { margin: 0; font-size: 14px; line-height: 20px; font-weight: 600; }
.sa-card__meta { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.sa-card__button {
  height: 28px;
  padding: 0 10px;
  border: 1px solid var(--color-border-strong);
  border-radius: 12px;
  background: var(--color-secondary);
  color: var(--color-secondary-fg);
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
}
.sa-card__button:hover { background: var(--color-secondary-hover); }
.sa-card__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.sa-list { margin: 0; padding: 0; list-style: none; }
.sa-list li { display: flex; align-items: flex-start; gap: 12px; padding: 12px 16px; }
.sa-list li + li { border-top: 1px solid var(--color-border); }
.sa-list img { width: 32px; height: 32px; flex-shrink: 0; border-radius: 999px; background: var(--color-muted); object-fit: cover; }
.sa-list p { min-width: 0; flex: 1; margin: 0; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.sa-list strong { font-weight: 500; color: var(--color-fg); }
.sa-list span { display: block; margin-top: 2px; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.sa-shelf { display: flex; gap: 12px; margin: 0; padding: 16px; list-style: none; }
.sa-shelf li { width: 144px; flex-shrink: 0; }
.sa-shelf img { display: block; width: 100%; height: auto; aspect-ratio: 4 / 3; border-radius: 14px; background: var(--color-muted); object-fit: cover; }
.sa-shelf__title { margin: 8px 0 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; line-height: 20px; font-weight: 500; }
.sa-table { border-collapse: separate; border-spacing: 0; font-size: 14px; line-height: 20px; }
.sa-table th, .sa-table td { padding: 8px 12px; border-bottom: 1px solid var(--color-border); white-space: nowrap; }
.sa-table thead th { position: sticky; top: 0; z-index: 2; background: var(--color-surface); font-size: 12px; font-weight: 500; color: var(--color-fg-subtle); text-align: right; }
.sa-table tbody th { position: sticky; left: 0; z-index: 1; background: var(--color-surface); font-weight: 500; text-align: left; }
.sa-table thead .sa-table__corner { left: 0; z-index: 3; text-align: left; }
.sa-table td { color: var(--color-fg-muted); text-align: right; font-variant-numeric: tabular-nums; }
.sa-chat { display: flex; flex-direction: column; gap: 6px; margin: 0; padding: 16px; list-style: none; }
.sa-chat__msg { max-width: 80%; padding: 8px 12px; border-radius: 16px; font-size: 14px; line-height: 20px; }
.sa-chat__msg p { margin: 0; }
.sa-chat__msg--in { align-self: flex-start; background: var(--color-muted); color: var(--color-fg); border-bottom-left-radius: 6px; }
.sa-chat__msg--out { align-self: flex-end; background: var(--color-primary); color: var(--color-primary-fg); border-bottom-right-radius: 6px; }
.sa-chat__time { display: block; margin-top: 2px; font-size: 10px; line-height: 14px; opacity: 0.7; text-align: right; }`,
    js: `// Área de rolagem: barra fina por cima da rolagem nativa, sombras nas bordas e ir para o fim (sem biblioteca).
(() => {
  const options = {
    hideAfter: 900, // ms parada até a barra sumir (scrollbar "hover" ou "scroll")
    jumpThreshold: 120, // px do fim a partir dos quais o botão de ir para o fim aparece
    fade: 28, // px do esmaecer nas bordas (data-edges="fade")
    jumpNewLabel: (n) => n + ' ' + (n === 1 ? 'mensagem nova' : 'mensagens novas'),
  }
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches

  function scrollArea(root) {
    const viewport = root.querySelector('.sa__viewport')
    const content = root.querySelector('.sa__content')
    const jump = root.querySelector('[data-scroll-area-jump]')
    const badge = jump?.querySelector('.sa__badge')
    const jumpLabel = jump?.getAttribute('aria-label')
    const allowY = root.dataset.orientation !== 'horizontal'
    const allowX = root.dataset.orientation !== 'vertical'
    const mode = root.dataset.scrollbar
    const make = (cls, parent = root) => parent.appendChild(Object.assign(document.createElement('div'), { className: cls }))
    const shades = {}
    if (root.dataset.edges === 'shadow') {
      for (const side of allowY ? ['top', 'bottom'] : []) shades[side] = make('sa__shade sa__shade--' + side)
      for (const side of allowX ? ['left', 'right'] : []) shades[side] = make('sa__shade sa__shade--' + side)
      Object.values(shades).forEach((s) => s.setAttribute('aria-hidden', 'true'))
    }
    const bar = (axis) => {
      const track = make('sa__track sa__track--' + axis)
      track.setAttribute('aria-hidden', 'true')
      track.hidden = true
      return { track, thumb: make('sa__thumb', track), axis }
    }
    const bars = [allowY && bar('y'), allowX && bar('x')].filter(Boolean)
    let hovering = false
    let dragging = false
    let hideTimer = 0
    let frame = 0
    let atEnd = true
    let fresh = 0

    function update() {
      frame = 0
      const { scrollTop, scrollHeight, clientHeight, scrollLeft, scrollWidth, clientWidth } = viewport
      const y = allowY && scrollHeight > clientHeight + 1
      const x = allowX && scrollWidth > clientWidth + 1
      const left = Math.abs(scrollLeft)
      for (const { track, thumb, axis } of bars) {
        track.hidden = axis === 'y' ? !y : !x
        if (track.hidden) continue
        const length = axis === 'y' ? track.clientHeight : track.clientWidth
        const view = axis === 'y' ? clientHeight : clientWidth
        const full = axis === 'y' ? scrollHeight : scrollWidth
        const pos = axis === 'y' ? scrollTop : left
        const size = Math.max(20, (view / full) * length)
        const max = full - view
        const offset = max > 0 ? (pos / max) * (length - size) : 0
        thumb.style[axis === 'y' ? 'height' : 'width'] = size + 'px'
        thumb.style.transform = axis === 'y' ? 'translate3d(0, ' + offset + 'px, 0)' : 'translate3d(' + offset + 'px, 0, 0)'
      }
      if (x && y) root.dataset.both = ''
      else delete root.dataset.both
      // Um teclado precisa alcançar a caixa para rolar com as setas.
      if (x || y) viewport.tabIndex = 0
      else viewport.removeAttribute('tabindex')
      const edge = {
        top: y && scrollTop > 1,
        bottom: y && scrollTop < scrollHeight - clientHeight - 1,
        left: x && left > 1,
        right: x && left < scrollWidth - clientWidth - 1,
      }
      for (const [side, el] of Object.entries(shades)) el.toggleAttribute('data-on', edge[side])
      if (root.dataset.edges === 'fade') {
        const f = options.fade
        const v = 'linear-gradient(to bottom, transparent, black ' + (edge.top ? f : 0) + 'px, black calc(100% - ' + (edge.bottom ? f : 0) + 'px), transparent)'
        const h = 'linear-gradient(to right, transparent, black ' + (edge.left ? f : 0) + 'px, black calc(100% - ' + (edge.right ? f : 0) + 'px), transparent)'
        const image = allowX && allowY ? v + ', ' + h : allowX ? h : v
        viewport.style.maskImage = viewport.style.webkitMaskImage = image
        viewport.style.maskComposite = 'intersect'
        viewport.style.webkitMaskComposite = 'source-in'
      }
      const away = y && scrollHeight - scrollTop - clientHeight > options.jumpThreshold
      atEnd = !away
      if (jump) {
        jump.inert = !away
        if (!away && fresh) setFresh(0)
      }
    }
    const schedule = () => (frame ||= requestAnimationFrame(update))

    function setFresh(n) {
      fresh = n
      jump.setAttribute('aria-label', n > 0 ? jumpLabel + ', ' + options.jumpNewLabel(n) : jumpLabel)
      badge.hidden = n === 0
      badge.textContent = n > 99 ? '99+' : String(n)
    }

    /* Quando a barra aparece */
    const show = (on) => root.toggleAttribute('data-visible', on)
    show(mode === 'always')
    function hideLater() {
      clearTimeout(hideTimer)
      if (mode === 'always') return
      hideTimer = setTimeout(() => {
        if (dragging || (mode === 'hover' && hovering)) return
        show(false)
      }, options.hideAfter)
    }
    const reveal = () => {
      show(true)
      hideLater()
    }
    root.addEventListener('pointerenter', (e) => {
      if (e.pointerType !== 'mouse') return
      hovering = true
      if (mode === 'hover') {
        clearTimeout(hideTimer)
        show(true)
      }
    })
    root.addEventListener('pointerleave', (e) => {
      if (e.pointerType !== 'mouse') return
      hovering = false
      hideLater()
    })
    viewport.addEventListener('scroll', () => {
      schedule()
      reveal()
    })
    viewport.addEventListener('focus', reveal)

    /* Arrastar o polegar e clicar no trilho */
    for (const { track, thumb, axis } of bars) {
      thumb.addEventListener('pointerdown', (e) => {
        if (e.button !== 0) return
        e.preventDefault()
        e.stopPropagation()
        const t = track.getBoundingClientRect()
        const h = thumb.getBoundingClientRect()
        const start = axis === 'y' ? e.clientY : e.clientX
        const startScroll = axis === 'y' ? viewport.scrollTop : viewport.scrollLeft
        const max = axis === 'y' ? viewport.scrollHeight - viewport.clientHeight : viewport.scrollWidth - viewport.clientWidth
        const ratio = max / Math.max(1, axis === 'y' ? t.height - h.height : t.width - h.width)
        thumb.setPointerCapture(e.pointerId)
        thumb.dataset.dragging = ''
        dragging = true
        show(true)
        const move = (ev) => {
          const d = ((axis === 'y' ? ev.clientY : ev.clientX) - start) * ratio
          if (axis === 'y') viewport.scrollTop = startScroll + d
          else viewport.scrollLeft = startScroll + d
        }
        const up = () => {
          dragging = false
          delete thumb.dataset.dragging
          thumb.removeEventListener('pointermove', move)
          thumb.removeEventListener('pointerup', up)
          thumb.removeEventListener('pointercancel', up)
          hideLater()
        }
        thumb.addEventListener('pointermove', move)
        thumb.addEventListener('pointerup', up)
        thumb.addEventListener('pointercancel', up)
      })
      track.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 || e.target !== track) return
        const r = thumb.getBoundingClientRect()
        const before = axis === 'y' ? e.clientY < r.top : e.clientX < r.left
        const page = (axis === 'y' ? viewport.clientHeight : viewport.clientWidth) * 0.9 * (before ? -1 : 1)
        viewport.scrollBy({ [axis === 'y' ? 'top' : 'left']: page, behavior: reduce() ? 'auto' : 'smooth' })
      })
    }

    /* Ir para o fim */
    jump?.addEventListener('click', () => {
      viewport.scrollTo({ top: viewport.scrollHeight, behavior: reduce() ? 'auto' : 'smooth' })
      viewport.focus({ preventScroll: true }) // o botão some no fim: o foco fica na área
    })
    // Conteúdo novo (data-follow-end): segue o fim se a pessoa estava nele; senão, conta a novidade.
    root.addEventListener('scroll-area:added', () => {
      if (root.hasAttribute('data-follow-end') && atEnd) viewport.scrollTop = viewport.scrollHeight
      else if (jump) setFresh(fresh + 1)
    })

    if (root.hasAttribute('data-follow-end')) viewport.scrollTop = viewport.scrollHeight
    new ResizeObserver(schedule).observe(viewport)
    new ResizeObserver(schedule).observe(content)
    update()
  }

  document.querySelectorAll('[data-scroll-area]').forEach(scrollArea)

  // Só do exemplo: "Receber mensagem" acrescenta uma mensagem e avisa a área.
  const arrivals = ['Chegou! Muito obrigado.', 'Mais uma dúvida: posso trocar o tamanho?', 'Vou avaliar a loja agora.']
  let received = 0
  document.querySelectorAll('[data-scroll-area-demo-receive]').forEach((button) =>
    button.addEventListener('click', () => {
      const root = button.closest('section').querySelector('[data-scroll-area]')
      const list = root.querySelector('.sa-chat')
      const li = document.createElement('li')
      li.className = 'sa-chat__msg sa-chat__msg--in'
      li.innerHTML = '<p></p><span class="sa-chat__time">agora</span>'
      li.firstChild.textContent = arrivals[received++ % arrivals.length]
      list.appendChild(li)
      root.dispatchEvent(new Event('scroll-area:added'))
    }),
  )
})()
`,
  }
}

export default port
