import type { VanillaPort } from '../../types'
import { TONES } from './tones'

/* As mesmas notificações do React: pessoas com foto; eventos do sistema com as iniciais. */
const FEED = [
  { who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', what: 'aprovou o orçamento', when: 'agora', tone: 'chart-1' },
  { who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', what: 'comentou no projeto Vitrine', when: '2 min', tone: 'chart-2' },
  { who: 'Pagamento', what: 'de R$ 1.234,56 recebido', when: '8 min', tone: 'chart-4' },
  { who: 'Marina Costa', photo: '/fotos/pessoas/marina.webp', what: 'entrou na equipe', when: '15 min', tone: 'chart-3' },
  { who: 'Bruno Alves', photo: '/fotos/pessoas/bruno.webp', what: 'enviou 3 arquivos', when: '32 min', tone: 'chart-1' },
  { who: 'Pedido 4821', what: 'saiu para entrega', when: '1 h', tone: 'chart-4' },
  { who: 'Juliana Rocha', photo: '/fotos/pessoas/eduarda.webp', what: 'marcou você numa tarefa', when: '2 h', tone: 'chart-2' },
  { who: 'Relatório', what: 'de outubro está pronto', when: '3 h', tone: 'chart-3' },
  { who: 'Carlos Mendes', photo: '/fotos/pessoas/carlos.webp', what: 'agendou uma reunião', when: 'ontem', tone: 'chart-1' },
  { who: 'Fatura', what: 'de novembro disponível', when: 'ontem', tone: 'chart-2' },
  { who: 'Patrícia Gomes', photo: '/fotos/pessoas/patricia.webp', what: 'deixou uma avaliação', when: '13/11', tone: 'chart-4' },
  { who: 'Cópia de segurança', what: 'semanal concluída', when: '12/11', tone: 'chart-3' },
]

/** Raio interno da caixa da lista (20 px menos a borda de 1 px). */
const RADIUS = 19

const initials = (name: string) =>
  name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase()

/** Camadas de desfoque crescente, cada uma visível só na sua faixa (máscara): somadas, um degradê de desfoque. */
function blurLayers(strength: number, steps = 6) {
  const s = 100 / (steps + 1)
  const pct = (v: number) => `${+Math.min(100, v).toFixed(1)}%`
  return Array.from({ length: steps }, (_, k) => ({
    blur: +(strength / 2 ** (steps - 1 - k)).toFixed(3),
    stops:
      k === steps - 1
        ? `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}`
        : `transparent ${pct(k * s)}, #000 ${pct((k + 1) * s)}, #000 ${pct((k + 2) * s)}, transparent ${pct((k + 3) * s)}`,
  }))
}

function edgeHtml(side: 'top' | 'bottom', strength: number) {
  const dir = side === 'bottom' ? 'to bottom' : 'to top'
  const layers = blurLayers(strength)
    .map(
      (l) =>
        `    <div class="progressive-blur__layer" style="backdrop-filter: blur(${l.blur}px); -webkit-backdrop-filter: blur(${l.blur}px); mask: linear-gradient(${dir}, ${l.stops}); -webkit-mask: linear-gradient(${dir}, ${l.stops})"></div>`,
    )
    .join('\n')
  return `  <div class="progressive-blur__edge progressive-blur__edge--${side}" aria-hidden="true" data-edge="${side}"${side === 'bottom' ? ' data-visible' : ''}>
${layers}
    <div class="progressive-blur__layer" style="background: linear-gradient(${dir}, transparent 45%, #212121)"></div>
  </div>`
}

/**
 * Desfoque progressivo em HTML, CSS e JavaScript puro (porte de ProgressiveBlur.tsx): os itens ficam cada vez
 * mais desfocados perto da borda da lista, sinal de que há mais para rolar. Seis camadas de backdrop-filter,
 * cada uma visível numa faixa, somam um degradê de desfoque. Cada borda só aparece enquanto ainda há itens
 * escondidos daquele lado (o script mede a rolagem); a lista rola pelo teclado também. Com movimento reduzido,
 * as bordas aparecem e somem sem esmaecer.
 */
export const progressiveBlurPort: VanillaPort = (p, t) => {
  const strength = Number(p.strength ?? 12)
  const both = p.edges !== 'bottom'
  return {
    html: `<div class="progressive-blur" data-progressive-blur style="--edge-height: ${Number(p.height ?? 72)}px">
  <ul class="progressive-blur__list" tabindex="0" aria-label="Notificações, role para ver mais">
${FEED.map(
  (n) => `    <li>
      ${
        n.photo
          ? `<img src="${n.photo}" alt="" width="32" height="32" loading="lazy" decoding="async">`
          : `<span class="progressive-blur__initials" aria-hidden="true" style="background: color-mix(in oklab, ${TONES[n.tone]} 22%, transparent); color: ${TONES[n.tone]}">${initials(n.who)}</span>`
      }
      <span class="progressive-blur__text"><strong>${n.who}</strong> ${n.what}</span>
      <span class="progressive-blur__when">${n.when}</span>
    </li>`,
).join('\n')}
  </ul>
${both ? `${edgeHtml('top', strength)}\n` : ''}${edgeHtml('bottom', strength)}
</div>`,
    css: `.progressive-blur {
  position: relative;
  width: 340px;
  max-width: 100%;
  height: 224px;
  overflow: hidden;
  border: 1px solid #7a7a7a;
  border-radius: 20px;
  background: #212121;
  box-shadow: 0 6px 16px -4px rgb(0 0 0 / 0.55), 0 2px 4px -2px rgb(0 0 0 / 0.4);
  font-family: system-ui, sans-serif;
}
.progressive-blur__list {
  height: 100%;
  margin: 0;
  padding: 6px 0;
  box-sizing: border-box;
  overflow-y: auto;
  list-style: none;
  outline: none;
}
.progressive-blur__list:focus-visible {
  box-shadow: inset 0 0 0 2px #fff21a;
}
.progressive-blur__list li {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
}
.progressive-blur__list img,
.progressive-blur__initials {
  width: 32px;
  height: 32px;
  flex-shrink: 0;
  border-radius: 50%;
}
.progressive-blur__list img {
  background: #2a2a2a;
  object-fit: cover;
}
.progressive-blur__initials {
  display: grid;
  place-items: center;
  font-size: 11px;
  font-weight: 600;
}
.progressive-blur__text {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  color: #bdbdb6;
  font-size: 14px;
  line-height: 20px;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.progressive-blur__text strong {
  color: #f6f6f0;
  font-weight: 500;
}
.progressive-blur__when {
  flex-shrink: 0;
  color: #9a9a94;
  font: 11px/16px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
}
.progressive-blur__edge {
  position: absolute;
  inset-inline: 0;
  height: var(--edge-height);
  pointer-events: none;
}
.progressive-blur__edge--top {
  top: 0;
}
.progressive-blur__edge--bottom {
  bottom: 0;
}
/* A opacidade fica em cada camada: um ancestral com opacidade abaixo de 1 cortaria o desfoque da lista atrás.
   Cada camada leva também o raio da caixa: o Chrome não recorta o backdrop-filter num ancestral arredondado. */
.progressive-blur__layer {
  position: absolute;
  inset: 0;
  opacity: 0;
  transition: opacity var(--fade-duration, ${t.duration}ms) var(--fade-easing, ${t.easing}) var(--fade-delay, ${t.delay}ms);
}
.progressive-blur__edge--top .progressive-blur__layer {
  border-radius: ${RADIUS}px ${RADIUS}px 0 0;
}
.progressive-blur__edge--bottom .progressive-blur__layer {
  border-radius: 0 0 ${RADIUS}px ${RADIUS}px;
}
.progressive-blur__edge[data-visible] .progressive-blur__layer {
  opacity: 1;
}
@media (prefers-reduced-motion: reduce) {
  .progressive-blur__layer {
    transition: none;
  }
}`,
    js: `// Desfoque progressivo: cada borda aparece enquanto há itens escondidos daquele lado (sem biblioteca).
const options = {
  duration: ${t.duration}, // ms do esmaecer de uma borda
  delay: ${t.delay}, // ms antes de esmaecer
  easing: '${t.easing}',
}

function progressiveBlur(root, opts = options) {
  const list = root.querySelector('.progressive-blur__list')
  const top = root.querySelector('[data-edge="top"]')
  const bottom = root.querySelector('[data-edge="bottom"]')
  // O tempo e a curva entram na transition do CSS por variáveis.
  root.style.setProperty('--fade-duration', opts.duration + 'ms')
  root.style.setProperty('--fade-delay', opts.delay + 'ms')
  root.style.setProperty('--fade-easing', opts.easing)
  const measure = () => {
    top?.toggleAttribute('data-visible', list.scrollTop > 1)
    bottom?.toggleAttribute('data-visible', list.scrollTop + list.clientHeight < list.scrollHeight - 1)
  }
  list.addEventListener('scroll', measure, { passive: true })
  new ResizeObserver(measure).observe(list)
  measure()
}

document.querySelectorAll('[data-progressive-blur]').forEach((root) => progressiveBlur(root))
`,
  }
}
