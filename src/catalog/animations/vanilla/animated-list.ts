import type { VanillaPort } from '../../types'

const DOCS = [
  { name: 'Relatório mensal', kind: 'PDF', by: 'Ana Duarte', when: 'há 2 h', size: '1,2 MB', tone: 1 },
  { name: 'Proposta comercial', kind: 'DOC', by: 'Rafael Lima', when: 'há 3 h', size: '340 KB', tone: 2 },
  { name: 'Contrato de serviço', kind: 'PDF', by: 'Beatriz Alves', when: 'ontem', size: '218 KB', tone: 1 },
  { name: 'Plano de lançamento', kind: 'XLS', by: 'Diego Prado', when: 'ontem', size: '96 KB', tone: 4 },
  { name: 'Notas da reunião', kind: 'DOC', by: 'Camila Rocha', when: 'ter', size: '42 KB', tone: 2 },
  { name: 'Briefing de campanha', kind: 'PDF', by: 'Lucas Matos', when: 'ter', size: '2,4 MB', tone: 1 },
  { name: 'Orçamento 2027', kind: 'XLS', by: 'Carla Nunes', when: 'seg', size: '180 KB', tone: 4 },
  { name: 'Roteiro do vídeo', kind: 'DOC', by: 'Marcos Reis', when: 'seg', size: '58 KB', tone: 2 },
  { name: 'Pauta da semana', kind: 'DOC', by: 'Ana Duarte', when: 'dom', size: '22 KB', tone: 2 },
  { name: 'Checklist de entrega', kind: 'XLS', by: 'Rafael Lima', when: 'dom', size: '34 KB', tone: 4 },
  { name: 'Mapa de metas', kind: 'PDF', by: 'Beatriz Alves', when: 'sáb', size: '860 KB', tone: 1 },
  { name: 'Retrospectiva', kind: 'PDF', by: 'Diego Prado', when: 'sáb', size: '1,8 MB', tone: 1 },
]

/** As cores das séries do tema escuro do THOTH (--color-chart-1, 2 e 4). */
const TONES: Record<number, string> = { 1: '#fff21a', 2: '#a668ff', 4: '#ff8ab3' }

/**
 * Lista animada em HTML, CSS e JavaScript puro (porte de AnimatedList.tsx): as linhas deslizam para dentro ao
 * aparecer na área com rolagem, uma logo depois da outra (de seis em seis), e voltam ao estado inicial quando
 * saem, como o whileInView do Motion. É uma lista de seleção (listbox): setas, Home e End movem a escolha e a
 * linha ativa rola para a vista. Com movimento reduzido, as linhas simplesmente estão lá.
 */
export const animatedListPort: VanillaPort = (p) => {
  const count = Math.max(3, Math.min(DOCS.length, Number(p.count ?? 12)))
  const height = Number(p.height ?? 280)
  const items = DOCS.slice(0, count)
  return {
    html: `<div class="animated-list" data-animated-list>
  <ul class="animated-list__list" role="listbox" aria-label="Documentos" aria-activedescendant="animated-list-0" tabindex="0" style="height: ${height}px">
${items
  .map(
    (d, i) => `    <li class="animated-list__item" id="animated-list-${i}" role="option" aria-selected="${i === 0}">
      <span class="animated-list__kind" style="--tone: ${TONES[d.tone]}" aria-hidden="true">${d.kind}</span>
      <span class="animated-list__text">
        <span class="animated-list__name">${d.name}</span>
        <span class="animated-list__meta">${d.by} · ${d.when}</span>
      </span>
      <span class="animated-list__size">${d.size}</span>
    </li>`,
  )
  .join('\n')}
  </ul>
  <span class="animated-list__fade animated-list__fade--top" aria-hidden="true"></span>
  <span class="animated-list__fade animated-list__fade--bottom" aria-hidden="true"></span>
</div>
<button type="button" class="replay" data-animated-list-replay>Repetir</button>`,
    css: `.animated-list {
  position: relative;
  width: 440px;
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.animated-list__list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  box-sizing: border-box;
  margin: 0;
  padding: 12px;
  overflow-y: auto;
  list-style: none;
  border: 1px solid #3a3a3a;
  border-radius: 24px;
  background: #212121;
}
.animated-list__list:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.animated-list__item {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  padding: 10px 12px;
  border: 1px solid #3a3a3a;
  border-radius: 18px;
  background: #2a2a2a;
  cursor: pointer;
}
.animated-list__item:hover {
  border-color: #7a7a7a;
}
.animated-list__item[aria-selected="true"] {
  border-color: #fff21a;
  background: rgb(255 242 26 / 0.1);
}
/* Estado de antes de entrar: só quando o script está ligado e o movimento não é reduzido. */
.animated-list--ready .animated-list__item {
  opacity: 0;
  transform: translateY(14px) scale(0.94);
  transition:
    opacity 350ms cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0ms),
    transform 350ms cubic-bezier(0.16, 1, 0.3, 1) var(--delay, 0ms),
    border-color 150ms,
    background-color 150ms;
}
.animated-list--ready .animated-list__item.is-in {
  opacity: 1;
  transform: none;
}
.animated-list__kind {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  flex-shrink: 0;
  border-radius: 14px;
  background: linear-gradient(150deg, var(--tone), color-mix(in oklab, var(--tone) 60%, black));
  color: #fff;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.025em;
}
.animated-list__text {
  display: flex;
  flex: 1;
  min-width: 0;
  flex-direction: column;
}
.animated-list__name,
.animated-list__meta {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.animated-list__name {
  color: #f6f6f0;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
}
.animated-list__meta {
  color: #bdbdb6;
  font-size: 12px;
  line-height: 16px;
}
.animated-list__size {
  flex-shrink: 0;
  color: #bdbdb6;
  font: 12px/16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
.animated-list__fade {
  position: absolute;
  left: 1px;
  right: 1px;
  height: 32px;
  pointer-events: none;
}
.animated-list__fade--top {
  top: 1px;
  border-radius: 24px 24px 0 0;
  background: linear-gradient(to bottom, #212121, transparent);
}
.animated-list__fade--bottom {
  bottom: 1px;
  border-radius: 0 0 24px 24px;
  background: linear-gradient(to top, #212121, transparent);
}`,
    js: `// Lista animada: as linhas entram ao aparecer na área com rolagem; setas, Home e End movem a escolha (sem biblioteca).
const options = {
  stagger: ${Number(p.stagger ?? 0.05) * 1000}, // ms entre uma linha e a próxima (a cada seis linhas recomeça)
  height: ${height}, // px da área com rolagem
  amount: 0.6, // quanto da linha precisa estar à vista para entrar
}

function animatedList(root, opts = options) {
  const list = root.querySelector('[role="listbox"]')
  const items = [...list.querySelectorAll('[role="option"]')]
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  let active = items.findIndex((el) => el.getAttribute('aria-selected') === 'true')
  list.style.height = opts.height + 'px'

  const select = (i, scroll) => {
    active = Math.max(0, Math.min(items.length - 1, i))
    items.forEach((el, j) => el.setAttribute('aria-selected', String(j === active)))
    list.setAttribute('aria-activedescendant', items[active].id)
    if (scroll) items[active].scrollIntoView({ block: 'nearest' })
  }
  items.forEach((el, i) => el.addEventListener('click', () => select(i, false)))
  list.addEventListener('keydown', (e) => {
    const map = { ArrowDown: active + 1, ArrowUp: active - 1, Home: 0, End: items.length - 1 }
    if (!(e.key in map)) return
    e.preventDefault()
    select(map[e.key], true)
  })

  // Movimento reduzido: as linhas simplesmente estão lá.
  if (reduce) return
  items.forEach((el, i) => el.style.setProperty('--delay', (i % 6) * opts.stagger + 'ms'))
  root.classList.add('animated-list--ready')
  // Entra quando aparece na área e volta ao estado inicial quando sai, como o whileInView do Motion.
  const io = new IntersectionObserver(
    (entries) => entries.forEach((entry) => entry.target.classList.toggle('is-in', entry.isIntersecting)),
    { root: list, threshold: opts.amount },
  )
  items.forEach((el) => io.observe(el))
  root._replay = () => {
    io.disconnect()
    items.forEach((el) => el.classList.remove('is-in'))
    list.scrollTop = 0
    void list.offsetHeight // aplica o estado inicial antes de observar de novo
    items.forEach((el) => io.observe(el))
  }
}

document.querySelectorAll('[data-animated-list]').forEach((root) => animatedList(root))

// Botão "Repetir" do exemplo (opcional): volta ao topo e as linhas entram de novo.
document.querySelector('[data-animated-list-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-animated-list]').forEach((root) => root._replay?.())
})
`,
  }
}
