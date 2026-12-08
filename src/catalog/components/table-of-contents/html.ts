import { ArrowDown01Icon, TableOfContentsIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Sumário em HTML, CSS e JavaScript puro (porte de table-of-contents/TableOfContents.tsx, com o artigo da
 * demonstração): destaca a seção que está sendo lida enquanto o artigo rola (aria-current="location"), e
 * um clique rola até o título (suave, menos com movimento reduzido) e põe o foco nele. Subtítulos em listas
 * dentro de listas. No modo recolhido, um botão diz a seção atual e abre a lista. Os ids dos títulos são
 * gerados pelo script, então dois exemplares na mesma página não colidem.
 */
const ARTICLE: Array<{ slug: string; title: string; level: 2 | 3; body: string[] }> = [
  { slug: 'visao-geral', title: 'Visão geral', level: 2, body: ['O Pix cai na conta em poucos segundos, a qualquer hora, inclusive em fins de semana e feriados. Este guia mostra como criar cobranças, acompanhar os pagamentos e devolver valores quando for preciso.', 'Tudo o que você faz aqui também funciona pelo aplicativo no celular, com as mesmas regras e os mesmos limites.'] },
  { slug: 'antes-de-comecar', title: 'Antes de começar', level: 2, body: ['Para receber, sua conta precisa estar verificada e ter pelo menos uma chave Pix cadastrada. A verificação leva até um dia útil.'] },
  { slug: 'cadastre-uma-chave', title: 'Cadastre uma chave Pix', level: 3, body: ['A chave pode ser o CNPJ, um e-mail, um número de celular ou uma chave aleatória. Para empresas, o CNPJ é a opção que os clientes reconhecem com mais facilidade.', 'Você pode ter até 20 chaves por conta e trocar a chave principal quando quiser.'] },
  { slug: 'ative-os-avisos', title: 'Ative os avisos', level: 3, body: ['Ligue os avisos por e-mail ou no celular para saber de cada pagamento assim que ele for confirmado, sem precisar abrir o painel.'] },
  { slug: 'criar-uma-cobranca', title: 'Criar uma cobrança', level: 2, body: ['Existem dois tipos de cobrança. Escolha de acordo com o momento em que o cliente vai pagar.'] },
  { slug: 'cobranca-imediata', title: 'Cobrança imediata', level: 3, body: ['Gera um QR Code que vale por 24 horas. É a melhor opção para vendas no balcão, entregas e pedidos feitos por mensagem.', 'O valor pode ser fixo ou deixado em aberto, para o cliente digitar na hora de pagar.'] },
  { slug: 'cobranca-com-vencimento', title: 'Cobrança com vencimento', level: 3, body: ['Funciona como um boleto: tem data de vencimento, multa e juros. O cliente paga pelo QR Code ou pelo código copia e cola, e você recebe na hora.', 'Use para mensalidades, aluguéis e serviços cobrados depois da entrega.'] },
  { slug: 'acompanhar-os-pagamentos', title: 'Acompanhar os pagamentos', level: 2, body: ['Na tela Pagamentos, filtre por período e por situação: pago, aguardando ou vencido. Cada linha mostra quem pagou, o valor e o horário da confirmação.', 'Para conferir o mês, baixe o extrato em planilha. Ele já vem separado por dia, com as taxas de cada operação.'] },
  { slug: 'devolucoes', title: 'Devoluções', level: 2, body: ['Você pode devolver o valor total ou só uma parte em até 90 dias depois do pagamento. A devolução sai da sua conta na hora, e o cliente recebe um aviso do banco dele.'] },
  { slug: 'perguntas-frequentes', title: 'Perguntas frequentes', level: 2, body: ['Existe limite de valor? O limite é definido pelo seu plano e pode ser ajustado no painel, em Configurações.', 'Posso receber de outra empresa? Sim. O Pix funciona entre pessoas e empresas de qualquer banco.'] },
]

const port: VanillaPort = (p) => {
  const variant = p.variant === 'highlight' ? 'highlight' : 'rail'
  const nested = p.nested !== false
  const offset = Math.min(80, Math.max(0, Math.round(Number(p.offset ?? 48)) || 0))
  const title = escapeHtml(typeof p.title === 'string' && p.title.trim() ? p.title : 'Nesta página')
  const compact = p.compact === true
  const sections = ARTICLE.filter((s) => nested || s.level === 2)

  // Títulos em sequência viram listas aninhadas: um nível 3 entra no nível 2 de antes.
  const link = (s: (typeof sections)[number], depth: number) =>
    `<a class="toc__link${depth ? ' toc__link--sub' : ''}" href="#${s.slug}" data-toc-link="${s.slug}" style="padding-left: ${12 + depth * 12}px">${s.title}</a>`
  const tree = (indent: string) => {
    const out: string[] = [`${indent}<ul class="toc__list">`]
    sections.forEach((s, i) => {
      if (s.level === 2) {
        const kids: string[] = []
        for (let k = i + 1; k < sections.length && sections[k].level === 3; k++) kids.push(`${indent}      <li>${link(sections[k], 1)}</li>`)
        out.push(`${indent}  <li>${link(s, 0)}${kids.length ? `\n${indent}    <ul class="toc__list">\n${kids.join('\n')}\n${indent}    </ul>\n${indent}  ` : ''}</li>`)
      }
    })
    out.push(`${indent}</ul>`)
    return out.join('\n')
  }
  const listBox = (indent: string) => `${indent}<div class="toc__box">${variant === 'rail' ? `\n${indent}  <span class="toc__line" aria-hidden="true"></span>\n${indent}  <span class="toc__marker" aria-hidden="true"></span>` : ''}
${tree(indent + '  ')}
${indent}</div>`
  const full = `<nav class="toc toc--${variant}" data-toc>
        <p class="toc__title">${iconSvg(TableOfContentsIcon, 'toc__title-icon')}${title}</p>
${listBox('        ')}
      </nav>`
  const collapsible = `<nav class="toc toc--${variant} toc--collapsible" aria-label="${title}" data-toc data-collapsible>
        <button type="button" class="toc__toggle" aria-expanded="false">
          ${iconSvg(TableOfContentsIcon, 'toc__toggle-icon')}<span class="toc__toggle-title">${title}<span class="toc__sr">:</span></span>
          <span class="toc__current" data-toc-current>${sections[0].title}</span>${iconSvg(ArrowDown01Icon, 'toc__chevron')}
        </button>
        <div class="toc__panel" hidden>
${listBox('          ')}
        </div>
      </nav>`
  const body = sections
    .map((s) => {
      const h = s.level === 2 ? 'h3' : 'h4'
      return `        <section class="${s.level === 2 ? 'toc-art__section' : 'toc-art__sub'}">
          <${h} class="toc-art__h${s.level}" data-toc-heading="${s.slug}">${s.title}</${h}>
${s.body.map((t) => `          <p class="toc-art__p">${t}</p>`).join('\n')}
        </section>`
    })
    .join('\n')
  return {
    html: `<div class="toc-demo${compact ? ' toc-demo--compact' : ''}" data-toc-demo data-offset="${offset}">
  <div class="toc-demo__grid">
    <div class="toc-demo__top">
      ${collapsible}
    </div>
    <div class="toc-art" tabindex="0" role="region" aria-label="Artigo: Como receber pagamentos por Pix" data-toc-scroll>${
      offset > 0
        ? `
      <div class="toc-art__bar" style="height: ${offset}px"><span>Central de ajuda</span><span aria-hidden="true">/</span><span class="toc-art__here">Pix</span></div>`
        : ''
    }
      <article class="toc-art__body">
        <h2 class="toc-art__title">Como receber pagamentos por Pix</h2>
        <p class="toc-art__meta">Atualizado em 12/11/2026 · 4 min de leitura</p>
${body}
      </article>
    </div>${
      compact
        ? ''
        : `
    <aside class="toc-demo__side">
      ${full}
    </aside>`
    }
  </div>
</div>`,
    css: `.toc-demo { container-type: inline-size; width: 100%; font-family: system-ui, sans-serif; }
.toc-demo__grid { display: grid; gap: 12px; }
.toc-demo__side { display: none; padding-top: 4px; }
@container (min-width: 672px) {
  .toc-demo:not(.toc-demo--compact) .toc-demo__grid { grid-template-columns: minmax(0, 1fr) 208px; gap: 24px; }
  .toc-demo:not(.toc-demo--compact) .toc-demo__top { display: none; }
  .toc-demo__side { display: block; }
  .toc-art__body, .toc-art__bar { padding-left: 32px; padding-right: 32px; }
}
.toc-art {
  position: relative;
  height: 400px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
}
.toc-art:focus-visible { outline: 2px solid var(--color-ring); }
.toc-art__bar {
  position: sticky;
  top: 0;
  z-index: 10;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 20px;
  border-bottom: 1px solid var(--color-border);
  background: color-mix(in srgb, var(--color-surface) 95%, transparent);
  backdrop-filter: blur(4px);
  color: var(--color-fg-subtle);
  font-size: 12px;
}
.toc-art__here { font-weight: 500; color: var(--color-fg); }
.toc-art__body { padding: 24px 20px 64px; }
.toc-art__title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -0.01em; color: var(--color-fg); }
.toc-art__meta { margin: 4px 0 0; font-size: 12px; color: var(--color-fg-subtle); }
.toc-art__section { margin-top: 32px; }
.toc-art__sub { margin-top: 20px; }
.toc-art__h2 { margin: 0; font-size: 18px; line-height: 28px; font-weight: 600; letter-spacing: -0.01em; color: var(--color-fg); }
.toc-art__h3 { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; color: var(--color-fg); }
.toc-art [data-toc-heading]:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; border-radius: 4px; }
.toc-art__p { max-width: 65ch; margin: 8px 0 0; font-size: 14px; line-height: 24px; color: var(--color-fg-muted); }
.toc__title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 0 10px;
  font: 500 11px/16px ui-monospace, SFMono-Regular, Menlo, monospace;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--color-fg-subtle);
}
.toc__title-icon { width: 14px; height: 14px; }
.toc__box { position: relative; }
.toc__line { position: absolute; top: 0; bottom: 0; left: 0; width: 1px; background: var(--color-border); }
.toc__marker {
  position: absolute;
  left: 0;
  width: 2px;
  transform: translateX(-0.5px);
  border-radius: 9999px;
  background: var(--color-primary);
  transition: top 200ms ease-out, height 200ms ease-out;
}
.toc__marker[hidden] { display: none; }
.toc__list { display: flex; flex-direction: column; gap: 1px; margin: 0; padding: 0; list-style: none; }
.toc__link {
  display: block;
  padding: 4px 8px 4px 12px;
  border-radius: 12px;
  color: var(--color-fg-muted);
  font-size: 14px;
  line-height: 20px;
  text-decoration: none;
  transition: color 150ms, background-color 150ms;
}
.toc__link--sub { font-size: 12px; }
.toc__link:hover, .toc__link[data-trail] { color: var(--color-fg); }
.toc__link[aria-current] { font-weight: 500; color: var(--color-fg); }
.toc__link:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.toc--highlight .toc__link:hover { background: color-mix(in srgb, var(--color-muted) 50%, transparent); }
.toc--highlight .toc__link[aria-current] { background: var(--color-muted); }
.toc--collapsible { border: 1px solid var(--color-border); border-radius: 14px; background: var(--color-surface); }
.toc__toggle {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border: 0;
  border-radius: 14px;
  background: transparent;
  font: 400 14px/20px system-ui, sans-serif;
  text-align: left;
  cursor: pointer;
}
.toc__toggle:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.toc__toggle-icon, .toc__chevron { width: 16px; height: 16px; flex-shrink: 0; color: var(--color-fg-subtle); }
.toc__chevron { transition: transform 200ms; }
.toc__toggle[aria-expanded='true'] .toc__chevron { transform: rotate(180deg); }
.toc__toggle-title { flex-shrink: 0; color: var(--color-fg-subtle); }
.toc__current { min-width: 0; flex: 1; overflow: hidden; font-weight: 500; color: var(--color-fg); text-overflow: ellipsis; white-space: nowrap; }
.toc__panel { max-height: 288px; overflow-y: auto; padding: 8px; border-top: 1px solid var(--color-border); }
.toc__panel[hidden] { display: none; }
${srOnlyCss('.toc__sr')}
@media (prefers-reduced-motion: reduce) {
  .toc__marker, .toc__link, .toc__chevron { transition: none; }
}`,
    js: `// Sumário: destaca a seção lida enquanto o artigo rola e leva até o título com um clique (sem biblioteca).
(() => {
  const options = {
    updateHash: false, // põe #id na barra de endereço depois do clique
    onActiveChange: (id, nav) => {},
  }
  let uid = 0
  const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function demo(root) {
    const scroller = root.querySelector('[data-toc-scroll]')
    const offset = Number(root.dataset.offset) || 0
    const prefix = 'toc-' + ++uid + '-'
    // Ids dos títulos gerados aqui: copiar a marcação duas vezes não duplica id.
    const headings = [...scroller.querySelectorAll('[data-toc-heading]')]
    headings.forEach((h) => (h.id = prefix + h.dataset.tocHeading))
    const items = headings.map((h) => h.id)
    root.querySelectorAll('[data-toc]').forEach((nav) => toc(nav, scroller, items, offset, prefix))
  }

  function toc(nav, scroller, items, offset, prefix) {
    const links = [...nav.querySelectorAll('[data-toc-link]')]
    links.forEach((a) => (a.href = '#' + prefix + a.dataset.tocLink))
    const linkOf = (id) => links.find((a) => prefix + a.dataset.tocLink === id)
    const box = nav.querySelector('.toc__box')
    const marker = nav.querySelector('.toc__marker')
    const collapsible = nav.hasAttribute('data-collapsible')
    const toggle = nav.querySelector('.toc__toggle')
    const panel = nav.querySelector('.toc__panel')
    const current = nav.querySelector('[data-toc-current]')
    const title = nav.querySelector('.toc__title')
    if (title) {
      title.id = prefix + 'title-' + (collapsible ? 'c' : 'f')
      nav.setAttribute('aria-labelledby', title.id)
    }
    if (panel) panel.id = prefix + 'panel'
    let active = ''
    let lock = null
    let unlockTimer = 0
    let frame = 0

    function armUnlock() {
      clearTimeout(unlockTimer)
      unlockTimer = setTimeout(() => (lock = null), 160)
    }
    function placeMarker() {
      if (!marker) return
      const a = linkOf(active)
      if (!a || !a.offsetParent) return void (marker.hidden = true)
      marker.hidden = false
      const top = a.getBoundingClientRect().top - box.getBoundingClientRect().top
      marker.style.top = top + 'px'
      marker.style.height = a.offsetHeight + 'px'
    }
    function setActive(id) {
      if (id === active) return
      active = id
      links.forEach((a) => {
        const on = prefix + a.dataset.tocLink === id
        if (on) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
        delete a.dataset.trail
      })
      // Os títulos acima do atual (o pai de um subtítulo) ficam um pouco mais fortes.
      let li = linkOf(id)?.closest('li')?.parentElement?.closest('li')
      while (li) {
        li.querySelector(':scope > a').dataset.trail = ''
        li = li.parentElement?.closest('li')
      }
      const a = linkOf(id)
      if (current && a) current.textContent = a.textContent
      placeMarker()
      options.onActiveChange(id, nav)
    }

    function compute() {
      frame = 0
      if (lock || !items.length) return
      const r = scroller.getBoundingClientRect()
      const scale = r.height / scroller.offsetHeight || 1
      const height = scroller.clientHeight
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2
      const y = (id) => {
        const el = document.getElementById(id)
        return el ? (el.getBoundingClientRect().top - r.top) / scale : null
      }
      // Um título vira o atual quando passa de uma linha perto do topo da área visível.
      const line = offset + Math.min(height * 0.3, 160)
      let now = items[0]
      for (const id of items) {
        const pos = y(id)
        if (pos === null) continue
        if (pos <= line) now = id
        else break
      }
      // Seções curtas no fim nunca chegam à linha: no fim, vale o último título visível.
      if (atEnd) {
        for (let k = items.length - 1; k >= 0; k--) {
          const pos = y(items[k])
          if (pos !== null && pos < height) {
            now = items[k]
            break
          }
        }
      }
      setActive(now)
    }
    function onScroll() {
      if (lock) return armUnlock()
      if (!frame) frame = requestAnimationFrame(compute)
    }

    links.forEach((a) =>
      a.addEventListener('click', (e) => {
        const id = prefix + a.dataset.tocLink
        const el = document.getElementById(id)
        if (!el) return
        e.preventDefault()
        lock = id
        armUnlock()
        setActive(id)
        const r = scroller.getBoundingClientRect()
        const scale = r.height / scroller.offsetHeight || 1
        scroller.scrollTo({ top: scroller.scrollTop + (el.getBoundingClientRect().top - r.top) / scale - offset, behavior: reduced() ? 'auto' : 'smooth' })
        // Quem usa teclado ou leitor de tela continua a leitura do título.
        if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '-1')
        el.focus({ preventScroll: true })
        if (options.updateHash) history.replaceState(null, '', '#' + id)
        if (collapsible) setOpen(false)
      }),
    )

    function setOpen(open) {
      panel.hidden = !open
      toggle.setAttribute('aria-expanded', String(open))
      if (open) toggle.setAttribute('aria-controls', panel.id)
      else toggle.removeAttribute('aria-controls')
      if (open) placeMarker()
    }
    toggle?.addEventListener('click', () => setOpen(panel.hidden))

    scroller.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    new ResizeObserver(placeMarker).observe(box)
    compute()
    if (!active) setActive(items[0])
  }

  document.querySelectorAll('[data-toc-demo]').forEach(demo)
})()
`,
  }
}

export default port
