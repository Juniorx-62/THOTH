import type { VanillaPort } from '../../types'

/**
 * Seletor em roda em HTML, CSS e JavaScript puro (porte de wheel-picker/WheelPicker.tsx): data e hora em
 * rodas que giram como no celular. Cada roda é uma lista de opções (listbox) com a linha escolhida em
 * aria-activedescendant; arrastar segue o impulso do dedo e assenta com mola, a roda do mouse anda uma linha
 * por clique, um toque escolhe a linha e o teclado usa setas, Page Up e Page Down (cinco) e Home e End.
 * Os dias acompanham o mês e os anos bissextos. Com movimento reduzido, a roda vai direto para a linha.
 */
const SIZES = { sm: { row: 32 }, md: { row: 40 }, lg: { row: 48 } } as const
type Size = keyof typeof SIZES
const MIN_YEAR = 1920
const MAX_YEAR = 2026
const START = { year: 1990, month: 5, day: 15 }
const START_TIME = '09:30'

const pad = (n: number) => String(n).padStart(2, '0')
const daysIn = (year: number, month: number) => new Date(year, month + 1, 0).getDate()
const monthFmt = new Intl.DateTimeFormat('pt-BR', { month: 'long' })
const longDate = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

interface Opt {
  value: number
  label: string
}

const port: VanillaPort = (p) => {
  const mode = p.mode === 'time' || p.mode === 'both' ? p.mode : 'date'
  const size: Size = p.size === 'sm' || p.size === 'lg' ? p.size : 'md'
  const step = ['1', '5', '15'].includes(String(p.minuteStep)) ? Number(p.minuteStep) : 5
  const disabled = p.disabled === true
  const { row } = SIZES[size]
  const withDate = mode !== 'time'
  const withTime = mode !== 'date'

  const column = (label: string, kind: string, options: Opt[], value: number) => {
    const index = Math.max(0, options.findIndex((o) => o.value === value))
    const rows = options
      .map((o, i) => `<div class="wheel__row" role="option" aria-selected="${i === index}" data-value="${o.value}"><span>${o.label}</span></div>`)
      .join('')
    return `<div class="wheel__column wheel__column--${kind}" role="listbox" aria-label="${label}" tabindex="${disabled ? -1 : 0}"${disabled ? ' aria-disabled="true"' : ''} data-wheel-column="${kind}">
        <div class="wheel__window"><div class="wheel__track" style="transform: translateY(${-index * row}px)">${rows}</div></div>
      </div>`
  }

  const months = Array.from({ length: 12 }, (_, m) => ({ value: m, label: monthFmt.format(new Date(2000, m, 1)) }))
  const years = Array.from({ length: MAX_YEAR - MIN_YEAR + 1 }, (_, i) => ({ value: MAX_YEAR - i, label: String(MAX_YEAR - i) }))
  const days = Array.from({ length: daysIn(START.year, START.month) }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
  const [h, m] = START_TIME.split(':').map(Number) as [number, number]
  const minute = Math.round(m / step) * step
  const hours = Array.from({ length: 24 }, (_, i) => ({ value: i, label: pad(i) }))
  const minutes = Array.from({ length: Math.ceil(60 / step) }, (_, i) => ({ value: i * step, label: pad(i * step) }))
  const groupAttrs = `class="wheel wheel--${size}${disabled ? ' wheel--disabled' : ''}" role="group"`

  const dateGroup = `<div ${groupAttrs} aria-label="Data de nascimento" data-wheel-picker="date" data-value="${START.year}-${pad(START.month + 1)}-${pad(START.day)}" data-min-year="${MIN_YEAR}" data-max-year="${MAX_YEAR}">
      <div class="wheel__band" aria-hidden="true"></div>
      ${column('Dia', 'day', days, START.day)}
      ${column('Mês', 'month', months, START.month)}
      ${column('Ano', 'year', years, START.year)}
    </div>`
  const timeGroup = `<div ${groupAttrs} aria-label="Horário" data-wheel-picker="time" data-value="${pad(h)}:${pad(minute)}" data-step="${step}">
      <div class="wheel__band" aria-hidden="true"></div>
      ${column('Horas', 'hours', hours, h)}
      <span class="wheel__colon" aria-hidden="true">:</span>
      ${column('Minutos', 'minutes', minutes, minute)}
    </div>`
  const readout = [
    withDate ? `<span class="wp-demo__strong" data-wheel-readout="date">${longDate.format(new Date(START.year, START.month, START.day))}</span>` : '',
    withDate && withTime ? ', às ' : '',
    withTime ? `<span class="wp-demo__strong" data-wheel-readout="time">${pad(h)}:${pad(minute)}</span>` : '',
  ].join('')

  return {
    html: `<div class="wp-demo" data-wheel-demo>
  <div class="wp-demo__wheels">
    ${[withDate ? dateGroup : '', withTime ? timeGroup : ''].filter(Boolean).join('\n    ')}
  </div>
  <p class="wp-demo__readout" aria-live="polite">${readout}</p>
</div>`,
    css: `.wp-demo {
  display: flex;
  box-sizing: border-box;
  width: min(448px, 100%);
  flex-direction: column;
  align-items: center;
  gap: 16px;
  padding: 20px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  font-family: system-ui, sans-serif;
}
.wp-demo__wheels { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 16px 32px; }
.wp-demo__readout { margin: 0; text-align: center; font-size: 14px; line-height: 20px; color: var(--color-fg-muted); }
.wp-demo__strong { color: var(--color-fg); }
.wheel { position: relative; display: flex; align-items: center; justify-content: center; perspective: 1000px; }
.wheel--sm { gap: 8px; font-size: 14px; line-height: 20px; --wheel-row: 32px; }
.wheel--md { gap: 16px; font-size: 16px; line-height: 24px; --wheel-row: 40px; }
.wheel--lg { gap: 24px; font-size: 18px; line-height: 28px; --wheel-row: 48px; }
.wheel--disabled { pointer-events: none; opacity: 0.5; }
.wheel__band {
  position: absolute;
  inset: 50% 0 auto;
  box-sizing: border-box;
  height: var(--wheel-row);
  border-block: 1px solid var(--color-border);
  border-radius: 14px;
  background: color-mix(in srgb, var(--color-muted) 40%, transparent);
  transform: translateY(-50%);
  pointer-events: none;
}
.wheel__colon { font-weight: 500; color: var(--color-fg-muted); }
.wheel__column { position: relative; height: calc(var(--wheel-row) * 5); border-radius: 14px; outline: none; }
.wheel__column:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.wheel__column--day, .wheel__column--hours, .wheel__column--minutes { width: 64px; }
.wheel__column--month { width: 112px; }
.wheel__column--year { width: 80px; }
.wheel__window {
  width: 100%;
  height: 100%;
  overflow: hidden;
  -webkit-mask-image: linear-gradient(to bottom, transparent, black 40%, black 60%, transparent);
  mask-image: linear-gradient(to bottom, transparent, black 40%, black 60%, transparent);
  cursor: grab;
  touch-action: none;
  user-select: none;
}
.wheel__window:active { cursor: grabbing; }
.wheel--disabled .wheel__window { cursor: default; }
.wheel__track { padding: calc(var(--wheel-row) * 2) 0; will-change: transform; }
.wheel__row {
  display: flex;
  height: var(--wheel-row);
  align-items: center;
  justify-content: center;
  transform-style: preserve-3d;
  transform-origin: center center -80px;
  user-select: none;
}
.wheel__row span { font-weight: 500; font-variant-numeric: tabular-nums; color: var(--color-fg-muted); transition: color 150ms; }
.wheel__row[aria-selected='true'] span { color: var(--color-fg); }
@media (prefers-reduced-motion: reduce) {
  .wheel__row span { transition: none; }
}`,
    js: `// Seletor em roda: listas de opções que giram com impulso, roda do mouse, toque e teclado (sem biblioteca).
(() => {
  const options = {
    locale: 'pt-BR',
    stiffness: 300, // a mola que assenta a roda na linha
    damping: 30,
    onChange: (value, root) => {}, // AAAA-MM-DD na data, HH:MM na hora
  }
  const VISIBLE = 5
  const ROWS = { sm: 32, md: 40, lg: 48 }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)')
  const pad = (n) => String(n).padStart(2, '0')
  const daysIn = (year, month) => new Date(year, month + 1, 0).getDate()
  const lerp = (v, stops, outs) => {
    if (v <= stops[0]) return outs[0]
    for (let i = 1; i < stops.length; i++)
      if (v <= stops[i]) return outs[i - 1] + ((v - stops[i - 1]) / (stops[i] - stops[i - 1])) * (outs[i] - outs[i - 1])
    return outs[outs.length - 1]
  }
  let uid = 0

  // Uma roda: o estado (linha escolhida e deslocamento) fica no fechamento, então várias convivem.
  function wheelColumn(box, row, onPick) {
    const win = box.querySelector('.wheel__window')
    const track = box.querySelector('.wheel__track')
    const id = 'wheel-' + ++uid
    const center = Math.floor(VISIBLE / 2) * row
    const span = row * VISIBLE
    let rows = [...track.children]
    let index = Math.max(0, rows.findIndex((r) => r.getAttribute('aria-selected') === 'true'))
    let y = -index * row
    let target = y
    let velocity = 0
    let frame = 0
    let last = 0
    const disabled = () => box.getAttribute('aria-disabled') === 'true'

    function render() {
      track.style.transform = 'translateY(' + y + 'px)'
      rows.forEach((r, i) => {
        const at = i * row + y + center
        if (at < -row || at > span + row) return
        const rotate = lerp(at, [0, center, span], [45, 0, -45])
        const scale = lerp(at, [0, center, span], [0.8, 1, 0.8])
        r.style.transform = 'rotateX(' + rotate + 'deg) scale(' + scale + ')'
        r.style.opacity = String(lerp(at, [0, center * 0.5, center, center * 1.5, span], [0.3, 0.6, 1, 0.6, 0.3]))
      })
    }
    function mark() {
      rows.forEach((r, i) => {
        r.id = id + '-' + i
        r.setAttribute('aria-selected', String(i === index))
      })
      box.setAttribute('aria-activedescendant', id + '-' + index)
    }
    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
    }
    // A mola leva y até a linha; com movimento reduzido, vai direto.
    function settle() {
      target = -index * row
      stop()
      if (reduce.matches) {
        y = target
        velocity = 0
        render()
        return
      }
      last = performance.now()
      const tick = (now) => {
        const dt = Math.min(0.032, (now - last) / 1000)
        last = now
        velocity += (-options.stiffness * (y - target) - options.damping * velocity) * dt
        y += velocity * dt
        if (Math.abs(y - target) < 0.1 && Math.abs(velocity) < 1) {
          y = target
          velocity = 0
          frame = 0
        } else frame = requestAnimationFrame(tick)
        render()
      }
      frame = requestAnimationFrame(tick)
    }
    function pick(to) {
      const next = Math.max(0, Math.min(rows.length - 1, to))
      if (next !== index) onPick(Number(rows[next].dataset.value))
      else settle()
    }

    // Arrastar: segue o dedo (com folga de 10% nas pontas); ao soltar, a linha é onde estaria em 0,2 s.
    let drag = null
    win.addEventListener('pointerdown', (e) => {
      if (disabled() || e.button !== 0) return
      stop()
      drag = { start: e.clientY, from: y, moved: false, samples: [[performance.now(), e.clientY]] }
      win.setPointerCapture(e.pointerId)
    })
    win.addEventListener('pointermove', (e) => {
      if (!drag || !win.hasPointerCapture(e.pointerId)) return
      const dy = e.clientY - drag.start
      if (Math.abs(dy) > 3) drag.moved = true
      if (!drag.moved) return
      const min = -(rows.length - 1) * row
      let next = drag.from + dy
      if (next > 0) next *= 0.1
      else if (next < min) next = min + (next - min) * 0.1
      y = next
      const now = performance.now()
      drag.samples.push([now, e.clientY])
      while (drag.samples.length > 2 && now - drag.samples[0][0] > 100) drag.samples.shift()
      render()
    })
    const end = (e) => {
      if (!drag) return
      const d = drag
      drag = null
      if (!d.moved) {
        // Um toque escolhe a linha desenhada mais perto do ponteiro (as vizinhas giram para longe).
        let best = -1
        let distance = Infinity
        for (let i = Math.max(0, index - 3); i <= Math.min(rows.length - 1, index + 3); i++) {
          const r = rows[i].getBoundingClientRect()
          const dist = Math.abs(r.top + r.height / 2 - e.clientY)
          if (dist < distance) {
            distance = dist
            best = i
          }
        }
        if (best >= 0) pick(best)
        return
      }
      const [t0, y0] = d.samples[0]
      const dt = (performance.now() - t0) / 1000
      velocity = dt > 0 ? (e.clientY - y0) / dt : 0
      pick(Math.round(-(y + velocity * 0.2) / row))
    }
    win.addEventListener('pointerup', end)
    win.addEventListener('pointercancel', (e) => {
      if (drag) drag.moved = true
      end(e)
    })

    // Roda do mouse: um clique anda uma linha; no trackpad, uma linha por altura de linha. Nas pontas, a página rola.
    let acc = 0
    let lastWheel = 0
    box.addEventListener(
      'wheel',
      (e) => {
        if (disabled()) return
        const dir = Math.sign(e.deltaY)
        if (!dir || (dir < 0 && index === 0) || (dir > 0 && index === rows.length - 1)) return
        e.preventDefault()
        const now = performance.now()
        if (now - lastWheel > 250) acc = 0
        lastWheel = now
        let steps = 0
        if (e.deltaMode !== 0 || Math.abs(e.deltaY) >= 50) steps = dir
        else {
          acc += e.deltaY
          steps = Math.trunc(acc / row)
          acc -= steps * row
        }
        if (steps) pick(index + steps)
      },
      { passive: false },
    )

    box.addEventListener('keydown', (e) => {
      if (disabled()) return
      const lastRow = rows.length - 1
      const to =
        e.key === 'ArrowUp' ? index - 1
        : e.key === 'ArrowDown' ? index + 1
        : e.key === 'PageUp' ? index - 5
        : e.key === 'PageDown' ? index + 5
        : e.key === 'Home' ? 0
        : e.key === 'End' ? lastRow
        : null
      if (to === null) return
      e.preventDefault()
      pick(to)
    })

    mark()
    render()
    return {
      // Mostra o valor escolhido (a roda assenta nele).
      select(value) {
        const next = Math.max(0, rows.findIndex((r) => Number(r.dataset.value) === value))
        if (next === index) return
        index = next
        mark()
        settle()
      },
      // Troca as linhas (os dias quando o mês muda) e mantém a escolhida.
      setOptions(list, value) {
        if (list.length === rows.length) return
        track.replaceChildren(
          ...list.map((o) => {
            const r = document.createElement('div')
            r.className = 'wheel__row'
            r.setAttribute('role', 'option')
            r.dataset.value = String(o.value)
            const span = document.createElement('span')
            span.textContent = o.label
            r.append(span)
            return r
          }),
        )
        rows = [...track.children]
        index = Math.max(0, list.findIndex((o) => o.value === value))
        y = Math.max(-(rows.length - 1) * row, Math.min(0, y))
        mark()
        render()
        settle()
      },
    }
  }

  function datePicker(root, row, report) {
    const [y0, m0, d0] = root.dataset.value.split('-').map(Number)
    let year = y0
    let month = m0 - 1
    let day = d0
    const cols = {}
    const days = () => Array.from({ length: daysIn(year, month) }, (_, i) => ({ value: i + 1, label: String(i + 1) }))
    function set(next) {
      year = next.year ?? year
      month = next.month ?? month
      day = Math.min(next.day ?? day, daysIn(year, month))
      cols.day.setOptions(days(), day)
      cols.day.select(day)
      cols.month.select(month)
      cols.year.select(year)
      const value = year + '-' + pad(month + 1) + '-' + pad(day)
      root.dataset.value = value
      report(new Date(year, month, day))
      options.onChange(value, root)
    }
    const box = (kind) => root.querySelector('[data-wheel-column="' + kind + '"]')
    cols.day = wheelColumn(box('day'), row, (v) => set({ day: v }))
    cols.month = wheelColumn(box('month'), row, (v) => set({ month: v }))
    cols.year = wheelColumn(box('year'), row, (v) => set({ year: v }))
  }

  function timePicker(root, row, report) {
    let [h, m] = root.dataset.value.split(':').map(Number)
    const cols = {}
    function set(next) {
      h = next.h ?? h
      m = next.m ?? m
      cols.hours.select(h)
      cols.minutes.select(m)
      const value = pad(h) + ':' + pad(m)
      root.dataset.value = value
      report(value)
      options.onChange(value, root)
    }
    cols.hours = wheelColumn(root.querySelector('[data-wheel-column="hours"]'), row, (v) => set({ h: v }))
    cols.minutes = wheelColumn(root.querySelector('[data-wheel-column="minutes"]'), row, (v) => set({ m: v }))
  }

  function wheelPicker(root) {
    const size = Object.keys(ROWS).find((s) => root.classList.contains('wheel--' + s)) || 'md'
    const row = ROWS[size]
    // O texto de aviso da demonstração, quando existe ao redor.
    const demo = root.closest('[data-wheel-demo]')
    const longDate = new Intl.DateTimeFormat(options.locale, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
    const out = (kind) => demo && demo.querySelector('[data-wheel-readout="' + kind + '"]')
    if (root.dataset.wheelPicker === 'time')
      timePicker(root, row, (value) => {
        const el = out('time')
        if (el) el.textContent = value
      })
    else
      datePicker(root, row, (date) => {
        const el = out('date')
        if (el) el.textContent = longDate.format(date)
      })
  }

  document.querySelectorAll('[data-wheel-picker]').forEach(wheelPicker)
})()
`,
  }
}

export default port
