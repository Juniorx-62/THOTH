import type { VanillaPort } from '../../types'

/**
 * Painel de letras em HTML, CSS e JavaScript puro (porte de SplitFlap.tsx): cada placa tem duas metades; a de cima
 * dobra para baixo e a de baixo cai com o caractere seguinte, em CSS 3D só com transform. Com a hora ligada, mostra
 * a hora de Brasília com segundos e só viram os dígitos que mudam, na virada de cada segundo; o relógio pausa fora
 * da tela. Desligada, as placas correm letras até pousar na frase seguinte, uma depois da outra a partir da
 * esquerda. O leitor de tela recebe a hora uma vez por minuto (ou a frase), nunca a cada segundo. Com movimento
 * reduzido, os caracteres trocam sem virar.
 */
export const splitFlapPort: VanillaPort = (p) => {
  const words = String(p.words ?? '')
    .split(',')
    .map((w) => w.trim())
    .filter(Boolean)
  return {
    html: `<div class="split-flap" data-split-flap>
  <p class="split-flap__sr" aria-live="polite"></p>
  <div class="split-flap__board" aria-hidden="true"></div>
  <p class="split-flap__date" aria-hidden="true"></p>
</div>`,
    css: `.split-flap {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.split-flap__board {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 4px;
}
.split-flap__group {
  display: flex;
  gap: 4px;
}
.split-flap__colon {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 0 6px;
}
.split-flap__colon::before,
.split-flap__colon::after {
  content: '';
  width: 6px;
  height: 6px;
  border-radius: 9999px;
  background: #9a9a94;
}
.split-flap__tile {
  position: relative;
  display: block;
  width: 40px;
  height: 56px;
  border-radius: 6px;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 0 0 1px #7a7a7a;
  font-family: ui-monospace, 'SFMono-Regular', Menlo, Consolas, monospace;
  font-size: 30px;
  font-weight: 600;
  color: #f6f6f0;
  perspective: 320px;
}
.split-flap__face {
  position: absolute;
  left: 0;
  right: 0;
  height: 50%;
  overflow: hidden;
  background: #2a2a2a;
}
.split-flap__face--top {
  top: 0;
  border-radius: 6px 6px 0 0;
  transform-origin: bottom;
}
.split-flap__face--bottom {
  bottom: 0;
  border-radius: 0 0 6px 6px;
  transform-origin: top;
}
.split-flap__glyph {
  position: absolute;
  left: 0;
  right: 0;
  display: grid;
  place-items: center;
  height: 200%;
}
.split-flap__face--top .split-flap__glyph {
  top: 0;
}
.split-flap__face--bottom .split-flap__glyph {
  bottom: 0;
}
.split-flap__flap {
  backface-visibility: hidden;
}
.split-flap__flap.split-flap__face--top {
  animation: split-flap-top var(--half) cubic-bezier(0.5, 0, 0.9, 0.6) both;
}
.split-flap__flap.split-flap__face--top::after {
  content: '';
  position: absolute;
  inset: 0;
  background: linear-gradient(to bottom, transparent, rgb(0 0 0 / 0.25));
}
.split-flap__flap.split-flap__face--bottom {
  animation: split-flap-bottom var(--half) cubic-bezier(0.1, 0.5, 0.4, 1) var(--half) both;
}
/* A linha do meio e os pinos das laterais. */
.split-flap__tile::before {
  content: '';
  position: absolute;
  top: 50%;
  left: 0;
  right: 0;
  z-index: 2;
  height: 1px;
  background: rgb(23 23 23 / 0.7);
}
.split-flap__tile::after {
  content: '';
  position: absolute;
  top: calc(50% - 4px);
  left: -1px;
  right: -1px;
  z-index: 2;
  height: 8px;
  border-left: 1px solid #171717;
  border-right: 1px solid #171717;
}
.split-flap__date {
  margin: 0;
  font-family: ui-monospace, monospace;
  font-size: 12px;
  letter-spacing: 0.025em;
  text-align: center;
  color: #9a9a94;
}
.split-flap__zone {
  text-transform: uppercase;
}
.split-flap__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
@keyframes split-flap-top {
  from { transform: rotateX(0); }
  to { transform: rotateX(-90deg); }
}
@keyframes split-flap-bottom {
  from { transform: rotateX(90deg); }
  to { transform: rotateX(0); }
}
@media (prefers-reduced-motion: reduce) {
  .split-flap__flap {
    display: none;
  }
}`,
    js: `// Painel de letras: placas de duas metades que viram para mostrar a hora ou frases (CSS 3D, sem biblioteca).
const options = {
  clock: ${Boolean(p.clock ?? true)}, // hora de Brasília ao vivo, com segundos
  timeZone: 'America/Sao_Paulo',
  words: ${JSON.stringify(words)}, // frases, se a hora estiver desligada
  hold: ${Number(p.hold ?? 2600)}, // ms de cada frase
  speed: ${Number(p.speed ?? 50)}, // ms por letra intermediária
  tiles: 13, // placas das frases: mantém a largura do painel
}

const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'

// Uma placa: a metade de cima mostra o caractere novo, a de baixo o antigo até a aba cair por cima dele.
function makeTile() {
  const el = document.createElement('span')
  el.className = 'split-flap__tile'
  const face = (side, ch, flap) => {
    const f = document.createElement('span')
    f.className = 'split-flap__face split-flap__face--' + side + (flap ? ' split-flap__flap' : '')
    const g = document.createElement('span')
    g.className = 'split-flap__glyph'
    g.textContent = ch
    f.append(g)
    return f
  }
  const top = face('top', ' ')
  const bottom = face('bottom', ' ')
  el.append(top, bottom)
  let cur = ' '
  return {
    el,
    set(ch, animate) {
      if (ch === cur) return
      const prev = cur
      cur = ch
      top.firstChild.textContent = ch
      el.querySelectorAll('.split-flap__flap').forEach((f) => f.remove())
      if (!animate) {
        bottom.firstChild.textContent = ch
        return
      }
      bottom.firstChild.textContent = prev
      const upper = face('top', prev, true)
      const lower = face('bottom', ch, true)
      el.append(upper, lower)
      // Quando a aba de baixo pousa, a metade de baixo passa a mostrar o caractere novo.
      lower.addEventListener('animationend', () => {
        bottom.firstChild.textContent = ch
        upper.remove()
        lower.remove()
      })
    },
  }
}

function readClock(timeZone) {
  const now = new Date()
  const parts = new Intl.DateTimeFormat('pt-BR', { timeZone, hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' }).formatToParts(now)
  const pick = (type) => parts.find((p) => p.type === type)?.value ?? '00'
  const date = new Intl.DateTimeFormat('pt-BR', { timeZone, weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  return { h: pick('hour'), m: pick('minute'), s: pick('second'), date }
}

function splitFlap(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const board = root.querySelector('.split-flap__board')
  const sr = root.querySelector('.split-flap__sr')
  const dateLine = root.querySelector('.split-flap__date')

  if (opts.clock) {
    // As viradas do relógio são lentas o bastante para acompanhar.
    root.style.setProperty('--half', '230ms')
    const tiles = []
    ;['h', 'm', 's'].forEach((key, g) => {
      if (g > 0) {
        const colon = document.createElement('span')
        colon.className = 'split-flap__colon'
        board.append(colon)
      }
      const group = document.createElement('div')
      group.className = 'split-flap__group'
      for (let i = 0; i < 2; i++) {
        const t = makeTile()
        tiles.push(t)
        group.append(t.el)
      }
      board.append(group)
    })
    // A linha da data é montada uma vez; só o texto do dia muda.
    dateLine.innerHTML = '<span class="split-flap__zone">Horário de Brasília</span> · <span></span>'
    const dateText = dateLine.lastElementChild
    let live = false
    let visible = true
    let minute = ''
    const show = () => {
      const now = readClock(opts.timeZone)
      ;[...(now.h + now.m + now.s)].forEach((d, i) => tiles[i].set(d, live && !reduce.matches))
      const date = now.date.charAt(0).toUpperCase() + now.date.slice(1)
      if (dateText.textContent !== date) dateText.textContent = date
      // Uma vez por minuto para o leitor de tela, não a cada segundo.
      if (now.h + now.m !== minute) {
        minute = now.h + now.m
        sr.textContent = 'Horário de Brasília: ' + now.h + ':' + now.m
      }
    }
    const tick = () => {
      if (visible) show()
      // Acorda na virada do segundo seguinte, para os segundos virarem na hora certa.
      setTimeout(tick, 1000 - (Date.now() % 1000) + 5)
    }
    // A primeira leitura põe os dígitos no lugar sem virar; as mudanças depois dela viram.
    tick()
    requestAnimationFrame(() => (live = true))
    new IntersectionObserver(([e]) => {
      visible = e.isIntersecting
      if (visible) show()
    }).observe(root)
    return
  }

  // As viradas das frases são rápidas, porque muitas placas correm ao mesmo tempo.
  root.style.setProperty('--half', Math.max(40, opts.speed * 0.9) + 'ms')
  dateLine.remove()
  const pad = (s) => s.toUpperCase().slice(0, opts.tiles).padEnd(opts.tiles, ' ')
  const tiles = Array.from({ length: opts.tiles }, () => makeTile())
  tiles.forEach((t) => board.append(t.el))
  const words = opts.words.length ? opts.words : ['']
  let shown = pad(words[0])
  let index = 0
  let timer = 0
  tiles.forEach((t, i) => t.set(shown[i], false))
  sr.textContent = words[0]

  // Vira em direção à frase seguinte, um passo por vez.
  const flipTo = (phrase) => {
    clearTimeout(timer)
    const target = pad(phrase)
    sr.textContent = phrase
    if (reduce.matches) {
      shown = target
      tiles.forEach((t, i) => t.set(shown[i], false))
      return
    }
    let step = 0
    const tick = () => {
      step++
      let done = true
      shown = [...shown]
        .map((ch, i) => {
          if (ch === target[i]) return ch
          // A placa i começa depois de i passos e pousa depois de algumas letras.
          if (step < i + 4) {
            done = false
            return step < i ? ch : GLYPHS[(step * 7 + i * 3) % GLYPHS.length]
          }
          return target[i]
        })
        .join('')
      tiles.forEach((t, i) => t.set(shown[i], true))
      if (!done) timer = setTimeout(tick, opts.speed)
    }
    tick()
  }
  if (words.length > 1)
    setInterval(() => {
      index = (index + 1) % words.length
      flipTo(words[index])
    }, opts.hold)
}

document.querySelectorAll('[data-split-flap]').forEach((el) => splitFlap(el))
`,
  }
}
