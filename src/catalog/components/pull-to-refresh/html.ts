import type { VanillaPort } from '../../types'
import { srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Puxar para atualizar em HTML, CSS e JavaScript puro (porte de pull-to-refresh/PullToRefresh.tsx): a área
 * rolável desce quando a pessoa a puxa do topo e, solta depois do limite, atualiza. O gesto é só um atalho:
 * o botão "Atualizar" faz o mesmo pelo teclado, a área recebe foco para rolar com as setas e o andamento é
 * anunciado numa região de aviso.
 */
const ITEMS = [
  'Entrega 4821 saiu para a rota',
  'Pagamento de #3310 confirmado',
  'Estoque de “Camiseta básica” abaixo de 10',
  'Nova avaliação de 5 estrelas',
  'Reembolso de #3277 concluído',
  'Cliente respondeu ao chamado',
  'Relatório semanal pronto',
  'Cupom VERÃO usado 12 vezes',
]
const ARROW = '<path d="M12 5v14m0 0l-5-5m5 5l5-5" />'

const clamp = (v: unknown, min: number, max: number, fallback: number) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback
}

const port: VanillaPort = (p) => {
  const threshold = clamp(p.threshold ?? 64, 40, 120, 64)
  const height = clamp(p.height ?? 280, 180, 400, 280)
  const delay = clamp(p.delay ?? 1200, 200, 4000, 1200)
  const showButton = p.showButton !== false
  return {
    html: `<div class="ptr-demo">
  <div class="ptr" data-pull-to-refresh data-threshold="${threshold}" data-delay="${delay}">${
    showButton
      ? `
    <div class="ptr__bar">
      <button type="button" class="ptr__button" data-ptr-button>Atualizar</button>
    </div>`
      : ''
  }
    <div class="ptr__frame" style="height: ${height}px">
      <div class="ptr__indicator" aria-hidden="true" style="height: ${Math.round(threshold * 0.75)}px">
        <span class="ptr__indicator-row">
          <svg class="ptr__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ARROW}</svg>
          <span class="ptr__text">Puxe para atualizar</span>
        </span>
      </div>
      <div class="ptr__scroller" tabindex="0" aria-label="Conteúdo que pode ser atualizado">
        <ul class="ptr-list">
${ITEMS.map((t) => `          <li class="ptr-list__item">${t}</li>`).join('\n')}
        </ul>
      </div>
    </div>
    <p class="ptr__sr" aria-live="polite"></p>
  </div>
</div>`,
    css: `.ptr-demo { width: min(384px, 100%); font-family: system-ui, sans-serif; }
.ptr { display: flex; width: 100%; flex-direction: column; gap: 8px; }
.ptr__bar { display: flex; justify-content: flex-end; }
.ptr__button {
  padding: 4px 8px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-subtle);
  font: 500 12px/16px system-ui, sans-serif;
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.ptr__button:hover:not(:disabled) { background: var(--color-muted); color: var(--color-fg); }
.ptr__button:focus-visible { outline: 2px solid var(--color-ring); }
.ptr__button:disabled { opacity: 0.5; cursor: default; }
@media (pointer: coarse) { .ptr__button { min-height: 44px; } }
.ptr__frame {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
}
.ptr__indicator {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  display: grid;
  place-items: center;
  font-size: 12px;
  line-height: 16px;
  color: var(--color-fg-subtle);
  opacity: 0;
}
.ptr[data-showing] .ptr__indicator { opacity: 1; }
.ptr__indicator-row { display: inline-flex; align-items: center; gap: 8px; }
.ptr__icon { width: 16px; height: 16px; }
.ptr[data-ready] .ptr__icon { rotate: 180deg; }
.ptr[data-busy] .ptr__icon { rotate: none; animation: ptr-spin 1s linear infinite; }
@keyframes ptr-spin { to { transform: rotate(360deg); } }
.ptr__scroller {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow-y: auto;
  touch-action: pan-y;
  transition: transform 200ms ease;
}
.ptr[data-pulling] .ptr__scroller { transition: none; }
.ptr[data-pulled] .ptr__scroller { touch-action: none; }
.ptr__scroller:focus-visible { outline: 2px solid var(--color-ring); outline-offset: -2px; }
.ptr-list { margin: 0; padding: 0; list-style: none; }
.ptr-list__item { padding: 12px 16px; border-bottom: 1px solid var(--color-border); font-size: 14px; line-height: 20px; color: var(--color-fg); }
.ptr-list__item:last-child { border-bottom: 0; }
.ptr-list__new {
  margin-left: 8px;
  padding: 2px 6px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-primary) 12%, transparent);
  font-size: 12px;
  line-height: 16px;
  color: var(--color-primary-emphasis);
}
${srOnlyCss('.ptr__sr')}
@media (prefers-reduced-motion: reduce) {
  .ptr__button { transition: none; }
  .ptr[data-busy] .ptr__icon { animation: none; }
}`,
    js: `// Puxar para atualizar: puxe a área do topo e solte, ou use o botão Atualizar (sem biblioteca).
(() => {
  const options = {
    texts: { pull: 'Puxe para atualizar', release: 'Solte para atualizar', busy: 'Atualizando…', done: 'Atualizado.', failed: 'Não foi possível atualizar.', button: 'Atualizar', fresh: 'novo' },
    // Troque pelo seu carregamento: devolva uma Promise que resolve quando terminar.
    onRefresh: (root) => new Promise((done) => setTimeout(done, Number(root.dataset.delay) || 1200)),
  }
  const arrow = '<path d="M12 5v14m0 0l-5-5m5 5l5-5" />'
  const spinner = '<path d="M21 12a9 9 0 1 1-6.2-8.55" />'

  function pullToRefresh(root) {
    const scroller = root.querySelector('.ptr__scroller')
    const icon = root.querySelector('.ptr__icon')
    const text = root.querySelector('.ptr__text')
    const button = root.querySelector('[data-ptr-button]')
    const live = root.querySelector('[aria-live]')
    const list = scroller.querySelector('ul')
    const threshold = Number(root.dataset.threshold) || 64
    let start = null
    let pull = 0
    let busy = false

    function flag(name, on) {
      if (on) root.dataset[name] = ''
      else delete root.dataset[name]
    }
    function paint() {
      const shown = busy ? threshold * 0.75 : pull
      const ready = pull >= threshold
      scroller.style.transform = 'translateY(' + shown + 'px)'
      flag('showing', shown > 8)
      flag('ready', !busy && ready)
      flag('busy', busy)
      flag('pulled', pull > 0)
      icon.innerHTML = busy ? spinner : arrow
      text.textContent = busy ? options.texts.busy : ready ? options.texts.release : options.texts.pull
      if (button) {
        button.disabled = busy
        button.textContent = busy ? options.texts.busy : options.texts.button
      }
    }
    // A lista do exemplo: o primeiro item vai para o fim e o novo primeiro ganha a etiqueta "novo".
    function rotate() {
      if (!list) return
      list.querySelector('.ptr-list__new')?.remove()
      list.append(list.firstElementChild)
      const badge = document.createElement('span')
      badge.className = 'ptr-list__new'
      badge.textContent = options.texts.fresh
      list.firstElementChild.append(badge)
    }
    async function run() {
      if (busy) return
      busy = true
      live.textContent = options.texts.busy
      paint()
      try {
        await options.onRefresh(root)
        rotate()
        live.textContent = options.texts.done
      } catch {
        live.textContent = options.texts.failed
      } finally {
        busy = false
        pull = 0
        paint()
      }
    }
    function up() {
      if (start === null) return
      start = null
      flag('pulling', false)
      if (pull >= threshold) void run()
      else {
        pull = 0
        paint()
      }
    }

    scroller.addEventListener('pointerdown', (e) => {
      if (busy || scroller.scrollTop > 0) return
      start = e.clientY
      flag('pulling', true)
    })
    scroller.addEventListener('pointermove', (e) => {
      if (start === null) return
      const dy = e.clientY - start
      pull = dy <= 0 ? 0 : Math.min(threshold * 1.6, dy * 0.5)
      if (pull > 0 && !scroller.hasPointerCapture(e.pointerId)) scroller.setPointerCapture(e.pointerId)
      paint()
    })
    scroller.addEventListener('pointerup', up)
    scroller.addEventListener('pointercancel', up)
    button?.addEventListener('click', () => void run())
    paint()
  }

  document.querySelectorAll('[data-pull-to-refresh]').forEach(pullToRefresh)
})()
`,
  }
}

export default port
