import { FloppyDiskIcon, LoaderCircleIcon, Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from './icon-svg'

/**
 * Botão com estados em HTML, CSS e JavaScript puro (porte de StatefulButton.tsx): Salvar → Salvando… → Salvo →
 * pronto de novo. A largura do botão vai até a do texto de cada etapa e o texto novo sobe enquanto o antigo sai
 * por cima, desfocando (Web Animations API, com a curva da página; a mola chega como linear()). Leitores de tela
 * ouvem cada etapa. Com movimento reduzido, as etapas trocam sem se mover e o ícone de carregando não gira.
 */
export const statefulButtonPort: VanillaPort = (p, t) => ({
  html: `<div class="stateful" data-stateful>
  <button type="button" class="stateful__button" aria-disabled="false">
    <span class="stateful__inner"><span class="stateful__label">${iconSvg(FloppyDiskIcon, 'stateful__icon')}Salvar alterações</span></span>
  </button>
  <span class="stateful__sr" role="status"></span>
  <template data-step="idle">${iconSvg(FloppyDiskIcon, 'stateful__icon')}Salvar alterações</template>
  <template data-step="loading">${iconSvg(LoaderCircleIcon, 'stateful__icon stateful__icon--spin')}Salvando…</template>
  <template data-step="success">${iconSvg(Tick02Icon, 'stateful__icon')}Salvo</template>
</div>`,
  css: `.stateful {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.stateful__button {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  box-sizing: border-box;
  height: 40px;
  padding: 0 20px;
  overflow: hidden;
  border: 0;
  border-radius: 999px;
  background: #fff21a;
  color: #171717;
  font: 500 14px/20px system-ui, sans-serif;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  cursor: pointer;
  transition: background-color 300ms, color 300ms, box-shadow 300ms;
}
.stateful__button[data-state='idle']:hover {
  background: #fff75c;
}
.stateful__button[data-state='loading'] {
  cursor: progress;
}
.stateful__button[data-state='success'] {
  background: color-mix(in oklab, #5cc48f 15%, transparent);
  color: #5cc48f;
  box-shadow: inset 0 0 0 1px color-mix(in oklab, #5cc48f 40%, transparent), 0 4px 6px -1px rgb(0 0 0 / 0.3);
}
.stateful__button:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: 2px;
}
.stateful__inner {
  position: relative;
  display: inline-flex;
  align-items: center;
  white-space: nowrap;
}
.stateful__label {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.stateful__label--out {
  position: absolute;
  left: 50%;
  top: 0;
  translate: -50% 0;
}
.stateful__icon {
  width: 16px;
  height: 16px;
}
.stateful__icon--spin {
  animation: stateful-spin 1s linear infinite;
}
@keyframes stateful-spin {
  to {
    transform: rotate(360deg);
  }
}
.stateful__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (prefers-reduced-motion: reduce) {
  .stateful__icon--spin {
    animation: none;
  }
}`,
  js: `// Botão com estados: carregando e depois sucesso, com a largura indo até o texto de cada etapa (sem biblioteca).
const options = {
  wait: ${Number(p.wait ?? 1600)}, // ms carregando (no lugar do trabalho de verdade: troque por uma Promise em save)
  successFor: 1800, // ms que "Salvo" fica antes de o botão voltar
  duration: ${t.duration}, // ms da troca de largura e de texto
  delay: ${t.delay},
  easing: '${t.easing}',
  save: null, // () => fetch(...): sem ela, o botão só espera wait ms
}

const SAID = { idle: '', loading: 'Salvando as alterações', success: 'Alterações salvas' }

function statefulButton(root, opts = options) {
  const button = root.querySelector('button')
  const inner = root.querySelector('.stateful__inner')
  const status = root.querySelector('[role="status"]')
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches
  const timing = () => ({ duration: reduce() ? 0 : opts.duration, delay: reduce() ? 0 : opts.delay, easing: opts.easing })
  let state = 'idle'
  button.dataset.state = state

  // Largura do botão = a do texto + 20 px de cada lado.
  const fit = () => inner.offsetWidth + 40
  button.style.width = fit() + 'px'

  function show(next) {
    state = next
    button.dataset.state = next
    button.setAttribute('aria-disabled', String(next !== 'idle'))
    status.textContent = SAID[next]
    const from = button.offsetWidth
    // O texto que sai vai para cima e some; o novo entra de baixo (como o popLayout do AnimatePresence).
    const old = inner.querySelector('.stateful__label:not(.stateful__label--out)')
    const label = document.createElement('span')
    label.className = 'stateful__label'
    label.append(root.querySelector('[data-step="' + next + '"]').content.cloneNode(true))
    old.classList.add('stateful__label--out')
    inner.append(label)
    const to = fit()
    button.style.width = to + 'px'
    button.animate([{ width: from + 'px' }, { width: to + 'px' }], timing())
    label.animate(
      [
        { opacity: 0, transform: 'translateY(10px)', filter: 'blur(4px)' },
        { opacity: 1, transform: 'none', filter: 'blur(0px)' },
      ],
      { ...timing(), fill: 'backwards' },
    )
    old
      .animate([{ opacity: 1, transform: 'none', filter: 'blur(0px)' }, { opacity: 0, transform: 'translateY(-10px)', filter: 'blur(4px)' }], { ...timing(), fill: 'forwards' })
      .finished.then(() => old.remove(), () => old.remove())
  }

  button.addEventListener('click', () => {
    if (state !== 'idle') return
    show('loading')
    const work = opts.save ? opts.save() : new Promise((resolve) => setTimeout(resolve, opts.wait))
    Promise.resolve(work).then(
      () => {
        show('success')
        setTimeout(() => show('idle'), opts.successFor)
      },
      () => show('idle'), // falhou: o botão volta a ficar pronto
    )
  })
}

document.querySelectorAll('[data-stateful]').forEach((root) => statefulButton(root))
`,
})
