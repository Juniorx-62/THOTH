import type { VanillaPort } from '../../types'

const PAGES = [
  ['baloes', 'Capadócia', 'Acordamos às 5h para ver os balões subirem com o sol.', 'Balões coloridos sobre os vales da Capadócia'],
  ['canyon-estrelas', 'Noite no cânion', 'Sem lua, o céu parecia ter o dobro de estrelas.', 'Cânion sob um céu cheio de estrelas'],
  ['atitlan', 'Lago Atitlán', 'O píer de madeira leva direto para o silêncio.', 'Píer de madeira sobre o Lago Atitlán'],
  ['montanhas-neve', 'Neve em maio', 'A trilha subiu até onde o verde acaba.', 'Montanhas com neve acima de um vale verde'],
  ['casa-lago', 'Casa no lago', 'Três dias sem sinal de celular. Ninguém reclamou.', 'Casa de madeira à beira de um lago calmo'],
  ['floresta-luz', 'Floresta', 'A luz entrava em faixas entre os troncos.', 'Feixe de luz entre os troncos de uma floresta'],
  ['lago-barcos', 'Barcos', 'Barco a remo por R$ 40,00 a hora. Valeu cada minuto.', 'Barcos de madeira atracados num lago'],
  ['campo-por-do-sol', 'Último pôr do sol', 'Fim da viagem. Já pensando na próxima.', 'Campo dourado iluminado pelo pôr do sol'],
]

/**
 * Virada de página em HTML, CSS e JavaScript puro (porte de PageTurn.tsx): um livro de duas páginas. Arraste a
 * página pela borda (ela acompanha o cursor e termina de virar se passar do meio), clique nela ou use as setas do
 * teclado; com o mouse perto da borda, a ponta levanta um pouco. O ângulo da folha é uma propriedade CSS registrada
 * (--angle), animada pela Web Animations API com a duração, o atraso e a curva da página (uma mola já vem como
 * linear()); a folha gira por transform e as sombras saem do mesmo ângulo, com sin() no CSS. A ponta que levanta
 * usa uma mola (rigidez 260) integrada em subpassos fixos de 1/120 s. Depois de arrastar, a virada termina com a
 * mesma curva, num tempo proporcional ao que falta (o React, com mola, ainda herda a velocidade da mão). Com
 * movimento reduzido, a página troca sem girar.
 */
export const pageTurnPort: VanillaPort = (p, t) => ({
  html: `<div class="page-turn" data-page-turn>
  <div class="page-turn__book" role="group" aria-label="Diário de viagem">
    <div class="page-turn__half page-turn__half--left">
      <div class="page-turn__sheet" data-slot="left"></div>
      <span class="page-turn__shadow" aria-hidden="true"></span>
    </div>
    <div class="page-turn__half page-turn__half--right">
      <div class="page-turn__sheet" data-slot="right"></div>
      <span class="page-turn__shadow" aria-hidden="true"></span>
    </div>
    <div class="page-turn__leaf" aria-hidden="true" hidden>
      <div class="page-turn__face page-turn__face--front"><div class="page-turn__sheet" data-slot="front"></div><span class="page-turn__leaf-shadow"></span></div>
      <div class="page-turn__face page-turn__face--back"><div class="page-turn__sheet" data-slot="back"></div><span class="page-turn__leaf-shadow"></span></div>
    </div>
    <button type="button" class="page-turn__hit page-turn__hit--prev" data-side="prev" aria-label="Voltar uma página"></button>
    <button type="button" class="page-turn__hit page-turn__hit--next" data-side="next" aria-label="Virar para a próxima página"></button>
  </div>
  <p class="page-turn__count" aria-live="polite"></p>
</div>`,
  css: `/* O ângulo da folha: 0 deitada no seu lado do livro, 180 virada. Registrado para poder ser animado. */
@property --angle {
  syntax: '<angle>';
  inherits: true;
  initial-value: 0deg;
}
.page-turn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  width: min(300px, 86vw);
  max-width: 100%;
  font-family: system-ui, sans-serif;
}
.page-turn__book {
  --angle: 0deg;
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  aspect-ratio: 3 / 2;
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.4), 0 0 0 1px #7a7a7a;
}
.page-turn__half {
  position: relative;
  overflow: hidden;
}
.page-turn__half--left {
  border-radius: 12px 0 0 12px;
}
.page-turn__half--right {
  border-radius: 0 12px 12px 0;
}
.page-turn__sheet {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 100%;
  padding: 10px;
  box-sizing: border-box;
  background: #2a2a2a;
}
.page-turn__sheet img {
  display: block;
  aspect-ratio: 4 / 3;
  width: 100%;
  border-radius: 2px;
  object-fit: cover;
  user-select: none;
}
.page-turn__title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  line-height: 1.25;
  color: #f6f6f0;
}
.page-turn__text {
  display: -webkit-box;
  margin: 0;
  overflow: hidden;
  font-size: 11px;
  line-height: 1.375;
  color: #bdbdb6;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
}
.page-turn__number {
  margin-top: auto;
  font-family: ui-monospace, monospace;
  font-size: 10px;
  color: #9a9a94;
  font-variant-numeric: tabular-nums;
}
.page-turn__sheet[data-at='right'] .page-turn__number {
  align-self: flex-end;
}
/* A dobra: as páginas escurecem um pouco perto da lombada. */
.page-turn__sheet::after {
  content: '';
  position: absolute;
  top: 0;
  bottom: 0;
  width: 16.66%;
  pointer-events: none;
}
.page-turn__sheet[data-at='left']::after {
  right: 0;
  background: linear-gradient(to left, rgb(0 0 0 / 0.15), transparent);
}
.page-turn__sheet[data-at='right']::after {
  left: 0;
  background: linear-gradient(to right, rgb(0 0 0 / 0.15), transparent);
}
/* Sombras que partem da lombada; a força vem do ângulo. */
.page-turn__shadow {
  position: absolute;
  top: 0;
  bottom: 0;
  display: none;
  width: 75%;
  pointer-events: none;
}
.page-turn__half--left .page-turn__shadow {
  right: 0;
  background: linear-gradient(to left, rgb(0 0 0 / 0.6), transparent);
}
.page-turn__half--right .page-turn__shadow {
  left: 0;
  background: linear-gradient(to right, rgb(0 0 0 / 0.6), transparent);
}
/* Embaixo da folha que levanta: sin(ângulo) × sombra. */
[data-side='next'] .page-turn__half--right .page-turn__shadow,
[data-side='prev'] .page-turn__half--left .page-turn__shadow {
  display: block;
  opacity: calc(sin(var(--angle)) * var(--shadow));
}
/* Onde a folha vai pousar: só depois da metade do caminho. */
[data-side='next'] .page-turn__half--left .page-turn__shadow,
[data-side='prev'] .page-turn__half--right .page-turn__shadow {
  display: block;
  opacity: calc(sin(var(--angle)) * var(--shadow) * 0.8 * clamp(0, cos(var(--angle)) * -1000, 1));
}
.page-turn__leaf {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 10;
  width: 50%;
  transform-style: preserve-3d;
}
[data-side='next'] .page-turn__leaf {
  left: 50%;
  transform-origin: left center;
  transform: rotateY(calc(var(--angle) * -1));
}
[data-side='prev'] .page-turn__leaf {
  left: 0;
  transform-origin: right center;
  transform: rotateY(var(--angle));
}
.page-turn__face {
  position: absolute;
  inset: 0;
  overflow: hidden;
  backface-visibility: hidden;
}
.page-turn__face--back {
  transform: rotateY(180deg);
}
[data-side='next'] .page-turn__face--front,
[data-side='prev'] .page-turn__face--back {
  border-radius: 0 12px 12px 0;
}
[data-side='next'] .page-turn__face--back,
[data-side='prev'] .page-turn__face--front {
  border-radius: 12px 0 0 12px;
}
.page-turn__leaf-shadow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: calc(sin(var(--angle)) * var(--shadow) * 0.7);
}
[data-side='next'] .page-turn__face--front .page-turn__leaf-shadow,
[data-side='prev'] .page-turn__face--back .page-turn__leaf-shadow {
  background: linear-gradient(to right, rgb(0 0 0 / 0.6), transparent);
}
[data-side='next'] .page-turn__face--back .page-turn__leaf-shadow,
[data-side='prev'] .page-turn__face--front .page-turn__leaf-shadow {
  background: linear-gradient(to left, rgb(0 0 0 / 0.6), transparent);
}
.page-turn__hit {
  position: absolute;
  top: 0;
  bottom: 0;
  z-index: 20;
  width: 50%;
  padding: 0;
  border: 0;
  background: none;
  outline: none;
  touch-action: pan-y;
  user-select: none;
  cursor: grab;
}
.page-turn__hit:active {
  cursor: grabbing;
}
.page-turn__hit[aria-disabled='true'] {
  cursor: default;
}
.page-turn__hit--prev {
  left: 0;
  border-radius: 12px 0 0 12px;
}
.page-turn__hit--next {
  right: 0;
  border-radius: 0 12px 12px 0;
}
.page-turn__hit:focus-visible {
  box-shadow: inset 0 0 0 2px #fff21a;
}
.page-turn__count {
  margin: 0;
  font-family: ui-monospace, monospace;
  font-size: 11px;
  color: #9a9a94;
  font-variant-numeric: tabular-nums;
}`,
  js: `// Virada de página: um livro que vira por arrasto, clique ou setas, com a folha em CSS 3D (sem biblioteca).
const options = {
  perspective: ${Number(p.perspective ?? 1400)}, // px de perspectiva do livro
  shadow: ${Number(p.shadow ?? 0.5)}, // 0 a 1: força das sombras que a folha projeta
  duration: ${t.duration}, // ms de uma virada inteira
  delay: ${t.delay}, // ms antes de uma virada por clique ou tecla
  easing: '${t.easing}', // curva da virada (uma mola já vem como linear())
  pages: [
${PAGES.map(([file, title, text, alt]) => `    { image: '/kit/assets/fotos/${file}-p.jpg', title: '${title}', text: '${text}', alt: '${alt}' },`).join('\n')}
  ],
}

function pageTurn(root, opts = options) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const book = root.querySelector('.page-turn__book')
  const leaf = root.querySelector('.page-turn__leaf')
  const count = root.querySelector('.page-turn__count')
  const hits = [...root.querySelectorAll('.page-turn__hit')]
  const slot = (name) => root.querySelector('[data-slot="' + name + '"]')
  const pages = opts.pages
  const spreads = Math.ceil(pages.length / 2)
  const STEP = 1 / 120
  book.style.perspective = opts.perspective + 'px'
  book.style.setProperty('--shadow', String(opts.shadow))

  let spread = 0
  let side = null // 'next' ou 'prev': qual página está levantada
  let angle = 0
  let mode = 'idle' // 'idle', 'peek', 'drag' ou 'turn'
  let anim = null // a virada em curso (Web Animations API)
  let peekFrame = 0
  let drag = null

  const can = (s) => (s === 'next' ? spread < spreads - 1 : spread > 0)
  const setAngle = (a) => {
    angle = a
    book.style.setProperty('--angle', a.toFixed(2) + 'deg')
  }
  // Para o que estiver em curso, guardando o ângulo onde a folha está agora.
  const stop = () => {
    cancelAnimationFrame(peekFrame)
    peekFrame = 0
    if (anim) {
      const now = parseFloat(getComputedStyle(book).getPropertyValue('--angle'))
      anim.cancel()
      anim = null
      if (Number.isFinite(now)) setAngle(now)
    }
  }

  const fill = (el, index, at) => {
    const page = pages[index]
    el.dataset.at = at
    el.innerHTML = page
      ? '<img src="' + page.image + '" alt="' + page.alt + '" draggable="false"><p class="page-turn__title">' + page.title + '</p><p class="page-turn__text">' + page.text + '</p><span class="page-turn__number">' + (index + 1) + '</span>'
      : ''
  }
  // O que cada lugar mostra: com uma página levantada, o lugar embaixo dela já mostra a página seguinte.
  const render = () => {
    const base = spread * 2
    fill(slot('left'), side === 'prev' ? base - 2 : base, 'left')
    fill(slot('right'), side === 'next' ? base + 3 : base + 1, 'right')
    if (side) {
      fill(slot('front'), side === 'next' ? base + 1 : base, side === 'next' ? 'right' : 'left')
      fill(slot('back'), side === 'next' ? base + 2 : base - 1, side === 'next' ? 'left' : 'right')
      book.dataset.side = side
    } else delete book.dataset.side
    leaf.hidden = !side
    for (const hit of hits) hit.setAttribute('aria-disabled', String(!can(hit.dataset.side)))
    const first = base + 1
    const last = Math.min(base + 2, pages.length)
    count.textContent = (first === last ? 'Página ' + first : 'Páginas ' + first + ' e ' + last) + ' de ' + pages.length
    // Aquece as fotos das páginas vizinhas, para a virada nunca mostrar uma página vazia.
    for (let k = base - 2; k < base + 4; k++) if (pages[k]) new Image().src = pages[k].image
  }
  const lift = (s) => {
    if (side === s) return
    setAngle(0)
    side = s
    render()
  }
  const settle = () => {
    side = null
    setAngle(0)
    render()
  }

  // Leva a página levantada até deitada (0) ou virada (180) e acerta as páginas abertas.
  const run = (to, s, afterDrag = false) => {
    stop()
    mode = 'turn'
    const done = () => {
      mode = 'idle'
      if (to === 180) spread += s === 'next' ? 1 : -1
      settle()
    }
    if (reduce.matches) return done()
    // Depois de arrastar, o que falta da virada leva parte do tempo.
    const rest = Math.abs(to - angle) / 180
    const duration = afterDrag ? Math.max(250, opts.duration * rest) : opts.duration
    anim = book.animate([{ '--angle': angle + 'deg' }, { '--angle': to + 'deg' }], { duration, delay: afterDrag ? 0 : opts.delay, easing: opts.easing, fill: 'forwards' })
    anim.onfinish = () => {
      anim.cancel()
      anim = null
      setAngle(to)
      done()
    }
  }
  const turn = (s) => {
    if (mode === 'turn' || mode === 'drag' || !can(s)) return
    lift(s)
    run(180, s)
  }

  // A ponta que levanta: uma mola até o alvo, em subpassos fixos de 1/120 s.
  const springTo = (to, damping, onRest) => {
    stop()
    let vel = 0
    let last = 0
    let acc = 0
    const tick = (now) => {
      acc += last ? Math.min(0.1, (now - last) / 1000) : STEP
      last = now
      let a = angle
      while (acc >= STEP) {
        vel += (-260 * (a - to) - damping * vel) * STEP
        a += vel * STEP
        acc -= STEP
      }
      if (Math.abs(a - to) < 0.05 && Math.abs(vel) < 0.05) {
        setAngle(to)
        peekFrame = 0
        onRest?.()
        return
      }
      setAngle(a)
      peekFrame = requestAnimationFrame(tick)
    }
    peekFrame = requestAnimationFrame(tick)
  }
  const peek = (e, s) => {
    if (reduce.matches || mode === 'turn' || mode === 'drag') return
    const r = e.currentTarget.getBoundingClientRect()
    const fromEdge = s === 'next' ? (r.right - e.clientX) / r.width : (e.clientX - r.left) / r.width
    const near = fromEdge < 0.3 && can(s)
    if (near && mode !== 'peek') {
      mode = 'peek'
      lift(s)
      springTo(28, 22)
    } else if (!near) unpeek()
  }
  const unpeek = () => {
    if (mode !== 'peek') return
    mode = 'idle'
    springTo(0, 26, () => mode === 'idle' && settle())
  }

  for (const hit of hits) {
    const s = hit.dataset.side
    hit.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || mode === 'turn' || !can(s)) return
      stop()
      lift(s)
      mode = 'drag'
      hit.setPointerCapture(e.pointerId)
      drag = { id: e.pointerId, x: e.clientX, cos0: Math.cos((angle * Math.PI) / 180), moved: false, side: s, samples: [{ t: e.timeStamp, v: angle }] }
    })
    hit.addEventListener('pointermove', (e) => {
      if (!drag || drag.id !== e.pointerId) {
        if (e.pointerType === 'mouse' && e.buttons === 0) peek(e, s)
        return
      }
      const r = book.getBoundingClientRect()
      const dx = e.clientX - drag.x
      if (!drag.moved && Math.abs(dx) < 4 * (r.width / book.offsetWidth || 1)) return
      drag.moved = true
      // A borda livre da página fica sob o cursor: borda = lombada + meia largura × cos(ângulo).
      const travel = (drag.side === 'next' ? dx : -dx) / (r.width / 2)
      const a = (Math.acos(Math.min(1, Math.max(-1, drag.cos0 + travel))) * 180) / Math.PI
      setAngle(a)
      drag.samples.push({ t: e.timeStamp, v: a })
      if (drag.samples.length > 8) drag.samples.shift()
    })
    const release = (e) => {
      const d = drag
      if (!d || d.id !== e.pointerId) return
      drag = null
      mode = 'idle'
      if (!d.moved) {
        if (e.type === 'pointerup') turn(d.side)
        else run(0, d.side, true)
        return
      }
      const lastSample = d.samples[d.samples.length - 1]
      const firstSample = d.samples.find((q) => lastSample.t - q.t < 100) ?? d.samples[0]
      const v = lastSample.t > firstSample.t ? ((lastSample.v - firstSample.v) / (lastSample.t - firstSample.t)) * 1000 : 0
      // Passou do meio, completa, a não ser que volte com força; antes dele, só um gesto rápido vira.
      const complete = angle > 90 ? v > -250 : v > 350
      run(complete ? 180 : 0, d.side, true)
    }
    hit.addEventListener('pointerup', release)
    hit.addEventListener('pointercancel', release)
    hit.addEventListener('pointerleave', (e) => e.pointerType === 'mouse' && unpeek())
    // Enter e Espaço chegam como clique com detail 0; o clique do ponteiro é tratado no pointerup.
    hit.addEventListener('click', (e) => e.detail === 0 && turn(s))
    hit.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return
      e.preventDefault()
      turn(e.key === 'ArrowRight' ? 'next' : 'prev')
    })
  }
  render()
}

document.querySelectorAll('[data-page-turn]').forEach((el) => pageTurn(el))
`,
})
