import { Tick02Icon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'
import { schemes } from './schemes'

/**
 * Seletor de tema em HTML, CSS e JavaScript puro (porte de theme-picker/ThemePicker.tsx): cada opção é a
 * miniatura de um painel pintada com os tokens do tema (por data-theme) ou com as cores de um esquema de
 * exemplo. São botões de opção de verdade num fieldset com legenda, então as setas trocam a escolha, o Tab
 * entra e sai do grupo e o leitor de tela diz qual está escolhida, sem script para o teclado. O script dá a
 * cada grupo um name e ids próprios e escreve a opção escolhida abaixo.
 */
interface Choice {
  value: string
  label: string
  description?: string
  theme: 'dark' | 'light' | 'system'
  colors?: Record<string, string>
}

const THEMES: Choice[] = [
  { value: 'dark', label: 'Escuro', theme: 'dark', description: 'Fundo carvão, limão na ação e lavanda no que está escolhido.' },
  { value: 'light', label: 'Claro', theme: 'light', description: 'Fundo de papel, para ler com muita luz.' },
  { value: 'system', label: 'Do sistema', theme: 'system', description: 'Troca sozinho com o escuro e o claro do aparelho.' },
]
const SCHEMES: Choice[] = schemes.map((s) => ({
  value: s.value,
  label: s.label,
  description: String(s.description ?? ''),
  theme: s.theme === 'light' ? 'light' : 'dark',
  colors: s.colors as Record<string, string>,
}))

/** As cores do esquema de exemplo (dados da demonstração, não do THOTH) em hsl(), para a folha da peça. */
function hsl(hex: string): string {
  const n = parseInt(hex.replace('#', ''), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => v / 255)
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  const d = max - min
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1))
  const h = d === 0 ? 0 : max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return `hsl(${Math.round(((h * 60) + 360) % 360)} ${(s * 100).toFixed(1)}% ${(l * 100).toFixed(1)}%)`
}
const VAR: Record<string, string> = { background: 'bg', sidebar: 'side', card: 'card', line: 'line', text: 'text', muted: 'muted', accent: 'accent', select: 'select' }

const mini = (theme: 'dark' | 'light', scheme?: string) => `<span class="theme-pick__mini${scheme ? ` theme-pick__mini--${scheme}` : ''}" data-theme="${theme}">
            <span class="theme-pick__top"><span class="theme-pick__logo"></span><span class="theme-pick__brand"></span></span>
            <span class="theme-pick__body">
              <span class="theme-pick__side"><span class="theme-pick__item theme-pick__item--on"></span><span class="theme-pick__item" style="width: 80%"></span><span class="theme-pick__item" style="width: 60%"></span></span>
              <span class="theme-pick__main"><span class="theme-pick__title"></span><span class="theme-pick__card"><span class="theme-pick__lines"><span class="theme-pick__line"></span><span class="theme-pick__line" style="width: 75%"></span></span><span class="theme-pick__button"></span></span></span>
            </span>
          </span>`

const port: VanillaPort = (p) => {
  const set = p.set === 'themes' || p.set === 'schemes' ? p.set : 'all'
  const list = set === 'themes' ? THEMES : set === 'schemes' ? SCHEMES : [...THEMES, ...SCHEMES]
  const value = list.some((o) => o.value === p.value) ? String(p.value) : list[0].value
  const reel = p.layout === 'reel'
  const descriptions = p.descriptions !== false
  const hideLabel = p.hideLabel === true
  const disabled = p.disabled === true
  const chosen = list.find((o) => o.value === value)
  const cards = list
    .map((o) => {
      const checked = o.value === value
      const art =
        o.theme === 'system'
          ? `<span class="theme-pick__layer">${mini('dark')}</span><span class="theme-pick__layer theme-pick__layer--cut">${mini('light')}</span>`
          : mini(o.theme, o.colors ? o.value : undefined)
      return `      <label class="theme-pick__option">
        <input type="radio" class="theme-pick__input" name="tema" value="${o.value}"${checked ? ' checked' : ''}>
        <span class="theme-pick__art" aria-hidden="true">${art}</span>
        <span class="theme-pick__info">
          <span class="theme-pick__head"><span class="theme-pick__name" data-theme-pick-name>${escapeHtml(o.label)}</span><span class="theme-pick__mark" aria-hidden="true">${iconSvg(Tick02Icon)}</span></span>${
            descriptions && o.description ? `\n          <span class="theme-pick__desc" data-theme-pick-desc>${escapeHtml(o.description)}</span>` : ''
          }
        </span>
      </label>`
    })
    .join('\n')
  const schemeCss = SCHEMES.map(
    (s) => `.theme-pick__mini--${s.value} { ${Object.entries(s.colors ?? {}).map(([k, v]) => `--tp-${VAR[k]}: ${hsl(v)};`).join(' ')} }`,
  ).join('\n')
  return {
    html: `<div class="theme-pick-demo">
  <fieldset class="theme-pick${reel ? ' theme-pick--reel' : ''}" data-theme-picker${disabled ? ' disabled' : ''}>
    <legend class="theme-pick__legend${hideLabel ? ' theme-pick__sr' : ''}">Aparência do painel</legend>
    <div class="theme-pick__list">
${cards}
    </div>
  </fieldset>
  <p class="theme-pick-demo__note" data-theme-picker-note>${chosen ? `Escolhido: ${escapeHtml(chosen.label)}` : 'Nenhuma opção escolhida'}</p>
</div>`,
    css: `.theme-pick-demo { display: flex; width: min(768px, 100%); margin: 0 auto; flex-direction: column; gap: 12px; font-family: system-ui, sans-serif; }
.theme-pick-demo__note { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-subtle); }
.theme-pick { min-width: 0; margin: 0; padding: 0; border: 0; }
.theme-pick__legend { margin-bottom: 8px; padding: 0; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.theme-pick__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.theme-pick__list { display: grid; grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr)); gap: 12px; }
.theme-pick--reel .theme-pick__list {
  display: flex;
  margin: 0 -4px;
  padding: 6px 4px;
  gap: 12px;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scroll-padding: 0 4px;
}
.theme-pick__option {
  position: relative;
  display: flex;
  box-sizing: border-box;
  min-width: 0;
  flex-direction: column;
  gap: 8px;
  padding: 8px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  cursor: pointer;
  transition: border-color 150ms, background-color 150ms, box-shadow 150ms;
}
.theme-pick--reel .theme-pick__option { width: 160px; flex-shrink: 0; scroll-snap-align: start; }
.theme-pick__option:hover { border-color: var(--color-border-strong); }
.theme-pick__option:has(:checked) {
  border-color: var(--color-accent);
  background: color-mix(in srgb, var(--color-accent) 10%, transparent);
  box-shadow: 0 0 0 1px var(--color-accent);
}
.theme-pick__option:has(:focus-visible) { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.theme-pick__option:has(:disabled) { cursor: not-allowed; opacity: 0.55; }
.theme-pick__option:has(:disabled):not(:has(:checked)):hover { border-color: var(--color-border); }
.theme-pick__input {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
.theme-pick__art {
  position: relative;
  display: block;
  aspect-ratio: 4 / 3;
  overflow: hidden;
  border-radius: 14px;
  box-shadow: 0 0 0 1px var(--color-border);
}
.theme-pick__layer { position: absolute; inset: 0; }
.theme-pick__layer--cut { clip-path: polygon(100% 0, 100% 100%, 0 100%); }
/* A miniatura lê os tokens do tema em que está (data-theme); um esquema de exemplo troca as cores. */
.theme-pick__mini {
  --tp-bg: var(--color-background);
  --tp-side: var(--color-background-subtle);
  --tp-card: var(--color-surface);
  --tp-line: var(--color-border-strong);
  --tp-text: var(--color-fg);
  --tp-muted: var(--color-fg-subtle);
  --tp-accent: var(--color-primary);
  --tp-select: var(--color-accent);
  display: flex;
  width: 100%;
  height: 100%;
  flex-direction: column;
  background: var(--tp-bg);
}
${schemeCss}
.theme-pick__top { display: flex; height: 16px; flex-shrink: 0; align-items: center; gap: 6px; padding: 0 8px; background: var(--tp-side); box-shadow: 0 1px 0 0 var(--tp-line); }
.theme-pick__logo { width: 8px; height: 8px; border-radius: 2px; background: var(--tp-select); }
.theme-pick__brand { width: 32px; height: 4px; border-radius: 999px; background: var(--tp-text); }
.theme-pick__body { display: flex; min-height: 0; flex: 1; }
.theme-pick__side { display: flex; width: 25%; flex-shrink: 0; flex-direction: column; gap: 6px; padding: 6px; background: var(--tp-side); box-shadow: 1px 0 0 0 var(--tp-line); }
.theme-pick__item { height: 6px; border-radius: 999px; background: var(--tp-muted); opacity: 0.6; }
.theme-pick__item--on { background: var(--tp-select); opacity: 1; }
.theme-pick__main { display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8px; padding: 8px; }
.theme-pick__title { width: 50%; height: 6px; flex-shrink: 0; border-radius: 999px; background: var(--tp-text); }
.theme-pick__card { display: flex; min-height: 0; flex: 1; flex-direction: column; justify-content: space-between; gap: 4px; padding: 6px; border-radius: 2px; background: var(--tp-card); box-shadow: 0 0 0 1px var(--tp-line); }
.theme-pick__lines { display: flex; flex-direction: column; gap: 4px; }
.theme-pick__line { width: 100%; height: 4px; border-radius: 999px; background: var(--tp-muted); opacity: 0.6; }
.theme-pick__button { width: 40%; height: 10px; border-radius: 2px; background: var(--tp-accent); }
.theme-pick__info { display: flex; min-width: 0; flex-direction: column; gap: 2px; padding: 0 4px 4px; }
.theme-pick__head { display: flex; align-items: center; justify-content: space-between; gap: 8px; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.theme-pick__name { min-width: 0; overflow-wrap: break-word; }
.theme-pick__mark {
  display: grid;
  box-sizing: border-box;
  width: 16px;
  height: 16px;
  flex-shrink: 0;
  place-items: center;
  border: 1px solid var(--color-border-strong);
  border-radius: 999px;
  color: var(--color-accent-fg);
}
.theme-pick__mark svg { width: 12px; height: 12px; visibility: hidden; }
.theme-pick__option:has(:checked) .theme-pick__mark { border-color: var(--color-accent); background: var(--color-accent); }
.theme-pick__option:has(:checked) .theme-pick__mark svg { visibility: visible; }
.theme-pick__desc { font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
@media (prefers-reduced-motion: reduce) {
  .theme-pick__option { transition: none; }
  .theme-pick--reel .theme-pick__list { scroll-behavior: auto; }
}`,
    js: `// Seletor de tema: botões de opção nativos com miniaturas; dá name e ids a cada grupo (sem biblioteca).
(() => {
  const options = {
    onChange: (value, root) => {}, // o valor da opção escolhida
  }
  let uid = 0

  function picker(root) {
    const id = ++uid
    const note = root.parentElement.querySelector('[data-theme-picker-note]')
    root.querySelectorAll('.theme-pick__option').forEach((option) => {
      const input = option.querySelector('input[type="radio"]')
      const name = option.querySelector('[data-theme-pick-name]')
      const desc = option.querySelector('[data-theme-pick-desc]')
      // Um name por grupo, para dois seletores na mesma página não se misturarem.
      input.name = 'theme-picker-' + id
      name.id = 'theme-picker-' + id + '-' + input.value + '-label'
      input.setAttribute('aria-labelledby', name.id)
      if (desc) {
        desc.id = 'theme-picker-' + id + '-' + input.value + '-desc'
        input.setAttribute('aria-describedby', desc.id)
      }
    })
    root.addEventListener('change', (e) => {
      const input = e.target
      if (!input.matches('input[type="radio"]') || !input.checked) return
      const label = input.closest('.theme-pick__option').querySelector('[data-theme-pick-name]').textContent
      if (note) note.textContent = 'Escolhido: ' + label
      options.onChange(input.value, root)
    })
  }

  document.querySelectorAll('[data-theme-picker]').forEach(picker)
})()
`,
  }
}

export default port
