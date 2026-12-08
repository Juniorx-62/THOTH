import { AiBrain01Icon, AiMagicIcon, ArrowUp02Icon, Cancel01Icon, FlashIcon, Image01Icon, Mic01Icon, PlusSignIcon, SourceCodeIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, jsString, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Campo de prompt em HTML, CSS e JavaScript puro (porte de prompt-input/PromptInput.tsx): parado, é uma
 * pílula; aberto, tem o texto que cresce, o menu do modelo (role="menu" com menuitemradio e destaque que
 * desliza), o esforço que troca a cada clique, imagens anexadas (que abrem num <dialog> nativo) e o botão
 * redondo que envia, dita por voz (reconhecimento de fala do navegador) ou para. Enter envia, Shift+Enter
 * quebra a linha, Esc fecha quando vazio e devolve o foco à pílula. A demonstração lista o que foi enviado e
 * simula uma resposta por alguns segundos.
 */
const MODELS = [
  { id: 'equilibrado', name: 'Equilibrado', icon: AiBrain01Icon },
  { id: 'rapido', name: 'Rápido', icon: FlashIcon },
  { id: 'criativo', name: 'Criativo', icon: AiMagicIcon },
  { id: 'codigo', name: 'Código', icon: SourceCodeIcon },
]
const EFFORTS = ['Baixo', 'Médio', 'Máximo']

const bars = (level: number, total: number) => {
  const lit = Math.max(1, Math.round(((level + 1) / Math.max(1, total)) * 3))
  return `<svg class="prompt__bars" width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">${[
    [1.5, 8, 4.5],
    [5.75, 5, 7.5],
    [10, 2, 10.5],
  ]
    .map(([x, y, h], i) => `<rect x="${x}" y="${y}" width="2.5" height="${h}" rx="1" fill="currentColor" opacity="${i < lit ? 1 : 0.3}"/>`)
    .join('')}</svg>`
}

const port: VanillaPort = (p) => {
  const placeholder = typeof p.placeholder === 'string' && p.placeholder.trim() ? p.placeholder.trim() : 'Pergunte qualquer coisa'
  const models = p.modelPicker === false ? MODELS.slice(0, 1) : MODELS
  const efforts = p.effort === false ? [] : EFFORTS
  const maxAttachments = Math.min(10, Math.max(0, Math.round(Number(p.maxAttachments ?? 6)) || 0))
  const voice = p.voice !== false
  const answerTime = Math.min(8000, Math.max(0, Number(p.answerTime ?? 2000) || 0))
  const expanded = p.startExpanded === true
  const busy = p.busy === true
  const ph = escapeHtml(placeholder)
  const model = models[0]
  const menu =
    models.length > 1
      ? `
          <div class="prompt__model">
            <button type="button" class="prompt__tool prompt__model-button" aria-haspopup="menu" aria-expanded="false" aria-label="Modelo: ${model.name}">
              <span class="prompt__model-icon">${iconSvg(model.icon, 'prompt__icon-sm')}</span><span class="prompt__tool-text" data-prompt-model-name>${model.name}</span>
            </button>
            <div class="prompt__menu" role="menu" aria-label="Modelo" inert>
              <span class="prompt__highlight" aria-hidden="true"></span>${models
                .map(
                  (m, i) => `
              <button type="button" class="prompt__item" role="menuitemradio" aria-checked="${i === 0}" tabindex="-1" data-model="${m.id}" data-name="${m.name}">
                <span class="prompt__item-main">${iconSvg(m.icon, 'prompt__icon-sm')}${m.name}</span><span class="prompt__dot" aria-hidden="true"></span>
              </button>`,
                )
                .join('')}
            </div>
          </div>`
      : ''
  const effort = efforts.length
    ? `
          <button type="button" class="prompt__tool" data-prompt-effort data-level="1" aria-label="Esforço de raciocínio: ${efforts[1]}. Clique para trocar">
            ${bars(1, efforts.length)}<span class="prompt__tool-text" data-prompt-effort-name>${efforts[1]}</span>
          </button>`
    : ''
  const attach = maxAttachments
    ? `
          <button type="button" class="prompt__attach" aria-label="Anexar imagens" data-prompt-attach>${iconSvg(PlusSignIcon, 'prompt__icon')}</button>`
    : ''
  return {
    html: `<div class="prompt-demo">
  <ol class="prompt-demo__sent" aria-label="Mensagens enviadas (dados de exemplo)" hidden></ol>
  <div class="prompt-demo__stage">
    <div class="prompt" data-prompt${expanded ? ' data-expanded' : ''}${busy ? ' data-busy' : ''}${voice ? ' data-voice' : ''} data-max="${maxAttachments}" data-answer="${answerTime}" data-efforts="${efforts.join('|')}" data-placeholder="${ph}">
      <input type="file" class="prompt__file" accept="image/*" multiple tabindex="-1" aria-hidden="true">
      <div class="prompt__tray" aria-hidden="true" inert>
        <ul class="prompt__thumbs" aria-label="Imagens anexadas"></ul>
      </div>
      <div class="prompt__box">
        <label class="prompt__sr">Mensagem para o assistente</label>
        <textarea class="prompt__text" rows="2" placeholder="${ph}"${expanded ? '' : ' tabindex="-1" aria-hidden="true"'}></textarea>
        <div class="prompt__fade prompt__fade--top" aria-hidden="true"></div>
        <div class="prompt__fade prompt__fade--bottom" aria-hidden="true"></div>
        <button type="button" class="prompt__pill" aria-label="Escrever uma mensagem: ${ph}"${expanded ? ' tabindex="-1" aria-hidden="true"' : ''}>${ph}</button>
        <div class="prompt__toolbar"${expanded ? '' : ' inert'}>${menu}${effort}${attach}
        </div>
        <div class="prompt__meter" aria-hidden="true"><span></span><span></span><span></span><span></span><span></span></div>
        <button type="button" class="prompt__action" aria-label="Enviar" data-action="send" disabled>
          <span class="prompt__swap prompt__swap--send">${iconSvg(ArrowUp02Icon, 'prompt__icon', 2)}</span>
          <span class="prompt__swap prompt__swap--voice">${iconSvg(Mic01Icon, 'prompt__icon')}</span>
          <span class="prompt__swap prompt__swap--stop"><svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" fill="currentColor"/></svg></span>
        </button>
      </div>
      <p class="prompt__status" aria-live="polite"></p>
    </div>
    <p class="prompt-demo__answer" aria-live="polite" data-prompt-answer></p>
  </div>
</div>`,
    css: `.prompt-demo { display: flex; width: min(576px, 100%); flex-direction: column; align-items: center; gap: 16px; font-family: system-ui, sans-serif; --springy: cubic-bezier(0.175, 0.885, 0.32, 1.275); --pop: cubic-bezier(0.34, 1.56, 0.64, 1); }
.prompt-demo__stage { display: flex; width: 100%; flex-direction: column; align-items: center; padding: 24px 0; }
.prompt-demo__sent:not([hidden]) + .prompt-demo__stage { padding: 0; }
.prompt-demo__sent { display: flex; width: 100%; margin: 0; padding: 0; flex-direction: column; align-items: flex-end; gap: 8px; list-style: none; }
.prompt-demo__sent[hidden] { display: none; }
.prompt-demo__msg { display: flex; max-width: 85%; flex-direction: column; align-items: flex-end; gap: 4px; }
.prompt-demo__pics { display: flex; gap: 4px; }
.prompt-demo__pics img { width: 48px; height: 48px; border: 1px solid var(--color-border); border-radius: 14px; object-fit: cover; }
.prompt-demo__bubble { display: -webkit-box; margin: 0; padding: 8px 12px; overflow: hidden; border-radius: 16px 16px 6px 16px; background: var(--color-primary); color: var(--color-primary-fg); font-size: 14px; line-height: 20px; white-space: pre-wrap; -webkit-line-clamp: 6; -webkit-box-orient: vertical; }
.prompt-demo__meta { display: flex; margin: 0; align-items: center; gap: 6px; font-size: 10px; line-height: 14px; color: var(--color-fg-subtle); }
.prompt-demo__meta svg { width: 12px; height: 12px; }
.prompt-demo__answer { height: 16px; margin: 4px 0 0; font-size: 10px; line-height: 16px; color: var(--color-fg-subtle); }
.prompt { position: relative; display: flex; width: 100%; max-width: 320px; flex-direction: column; transition: max-width 0.4s var(--springy); }
.prompt[data-expanded] { max-width: 480px; }
.prompt[data-quick] { transition-duration: 0.15s; transition-timing-function: ease-out; }
.prompt__file { display: none; }
${srOnlyCss('.prompt__sr')}
.prompt__tray { position: relative; z-index: 0; width: 100%; height: 0; overflow: hidden; transition: height 0.4s var(--springy); }
.prompt[data-tray] .prompt__tray { height: 68px; }
.prompt__thumbs {
  position: absolute;
  right: 20px;
  bottom: -8px;
  left: 20px;
  display: flex;
  height: 68px;
  box-sizing: border-box;
  margin: 0;
  padding: 8px 8px 4px;
  align-items: flex-start;
  gap: 8px;
  overflow-x: auto;
  border: 1px solid var(--color-border);
  border-bottom: 0;
  border-radius: 16px 16px 0 0;
  background: var(--color-muted);
  list-style: none;
  scrollbar-width: none;
  opacity: 0;
  transform: translateY(100%);
  transition: transform 0.4s var(--springy), opacity 0.3s ease-out;
}
.prompt[data-tray] .prompt__thumbs { opacity: 1; transform: none; }
.prompt__thumb { position: relative; width: 48px; height: 48px; flex-shrink: 0; }
.prompt__view {
  display: block;
  box-sizing: border-box;
  width: 48px;
  height: 48px;
  padding: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 12px;
  background: var(--color-surface);
  cursor: zoom-in;
  outline-offset: 2px;
  transition: transform 200ms var(--springy);
}
.prompt__view:hover { transform: scale(1.04); }
.prompt__view:active { transform: scale(0.96); }
.prompt__view:focus-visible { outline: 2px solid var(--color-ring); }
.prompt__view img { display: block; width: 100%; height: 100%; object-fit: cover; }
.prompt__remove {
  position: absolute;
  top: 4px;
  right: 4px;
  display: grid;
  width: 16px;
  height: 16px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-surface) 90%, transparent);
  color: var(--color-fg-muted);
  box-shadow: 0 1px 2px color-mix(in srgb, black 20%, transparent);
  cursor: pointer;
  opacity: 0;
  transform: scale(0.5);
  outline-offset: 1px;
  transition: transform 200ms var(--springy), opacity 200ms var(--springy), color 200ms;
}
.prompt__remove svg { width: 10px; height: 10px; }
.prompt__thumb:hover .prompt__remove, .prompt__remove:focus-visible { opacity: 1; transform: scale(1); }
.prompt__remove:hover { color: var(--color-fg); transform: scale(1.1); }
.prompt__remove:focus-visible { outline: 2px solid var(--color-ring); }
@media (pointer: coarse) { .prompt__remove { top: -4px; right: -4px; width: 24px; height: 24px; opacity: 1; transform: none; } }
.prompt__box {
  position: relative;
  z-index: 10;
  box-sizing: border-box;
  width: 100%;
  height: 48px;
  overflow: hidden;
  border: 1px solid var(--color-border-strong);
  border-radius: 24px;
  background: var(--color-surface);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--color-fg) 8%, transparent);
  cursor: default;
  transition: height 0.4s var(--springy), border-color 150ms, box-shadow 150ms;
}
.prompt[data-expanded] .prompt__box { overflow: visible; cursor: text; }
.prompt[data-quick] .prompt__box { transition: height 0.15s ease-out, border-color 150ms, box-shadow 150ms; }
.prompt__box:hover { border-color: color-mix(in srgb, var(--color-fg-subtle) 60%, transparent); }
.prompt__box:focus-within { border-color: var(--color-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-primary) 20%, transparent); }
.prompt__text {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 1;
  box-sizing: border-box;
  width: 100%;
  height: 68px;
  margin: 0;
  padding: 14px 48px 14px 16px;
  overflow-y: hidden;
  border: 0;
  border-radius: 24px;
  background: transparent;
  color: var(--color-fg);
  font: inherit;
  font-size: 14px;
  line-height: 1.625;
  resize: none;
  outline: none;
  opacity: 0;
  pointer-events: none;
  transform: translateY(-4px) scale(0.95);
  transition: opacity 0.3s ease-out, transform 0.3s ease-out, height 0.4s var(--springy);
}
.prompt[data-quick] .prompt__text { transition: height 0.15s ease-out; }
.prompt[data-expanded] .prompt__text { opacity: 1; pointer-events: auto; transform: none; }
.prompt[data-recording] .prompt__text { pointer-events: none; }
.prompt__text[data-scroll] { overflow-y: auto; scrollbar-width: thin; scrollbar-color: transparent transparent; }
.prompt__text[data-scroll]:hover { scrollbar-color: var(--color-border-strong) transparent; }
.prompt__text::placeholder { font-weight: 500; color: var(--color-fg-subtle); }
@media (pointer: coarse) { .prompt__text { font-size: 16px; } }
.prompt__fade { position: absolute; right: 48px; left: 16px; z-index: 2; height: 32px; pointer-events: none; opacity: 0; }
.prompt__fade--top { top: 0; background: linear-gradient(to bottom, var(--color-surface), color-mix(in srgb, var(--color-surface) 90%, transparent), transparent); }
.prompt__fade--bottom { top: 36px; background: linear-gradient(to top, var(--color-surface), color-mix(in srgb, var(--color-surface) 90%, transparent), transparent); transition: top 0.4s var(--springy); }
.prompt__pill {
  position: absolute;
  top: 0;
  right: 0;
  left: 0;
  z-index: 1;
  box-sizing: border-box;
  height: 48px;
  padding: 14px 48px 14px 16px;
  overflow: hidden;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-fg-subtle);
  font: 500 14px/20px system-ui, sans-serif;
  text-align: left;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: text;
  outline: none;
  transition: all 0.4s var(--springy);
}
.prompt[data-expanded] .prompt__pill { opacity: 0; pointer-events: none; transform: translateY(4px) scale(1.05); }
.prompt__toolbar {
  position: absolute;
  right: 48px;
  bottom: 8px;
  left: 12px;
  z-index: 10;
  display: flex;
  align-items: center;
  opacity: 0;
  pointer-events: none;
  transform: translateY(8px);
  filter: blur(4px);
  transition: opacity 0.3s var(--springy), transform 0.3s var(--springy), filter 0.3s var(--springy);
}
.prompt[data-expanded]:not([data-recording]) .prompt__toolbar { opacity: 1; pointer-events: auto; transform: none; filter: none; }
.prompt__tool {
  display: flex;
  height: 32px;
  align-items: center;
  gap: 4px;
  padding: 0 8px;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-fg-muted);
  font: 600 12px/16px system-ui, sans-serif;
  cursor: pointer;
  outline-offset: 1px;
  transition: background-color 200ms, color 200ms;
}
.prompt__tool:hover, .prompt__model-button[aria-expanded='true'] { background: var(--color-muted); color: var(--color-fg); }
.prompt__tool:focus-visible, .prompt__attach:focus-visible { outline: 2px solid var(--color-ring); }
.prompt__tool-text { padding: 0 4px; white-space: nowrap; user-select: none; }
.prompt__bars rect { transition: opacity 300ms; }
.prompt__icon { width: 16px; height: 16px; }
.prompt__icon-sm { width: 14px; height: 14px; flex-shrink: 0; }
.prompt__model { position: relative; }
.prompt__model-icon { display: inline-flex; opacity: 0.8; }
.prompt__model-button:hover .prompt__model-icon { opacity: 1; }
.prompt__menu {
  position: absolute;
  bottom: 100%;
  left: 0;
  z-index: 50;
  display: flex;
  box-sizing: border-box;
  width: 176px;
  margin-bottom: 10px;
  padding: 4px;
  flex-direction: column;
  gap: 2px;
  isolation: isolate;
  border: 1px solid var(--color-border-strong);
  border-radius: 16px;
  background: var(--color-surface-overlay);
  box-shadow: var(--shadow-lg);
  backdrop-filter: blur(12px);
  opacity: 0;
  pointer-events: none;
  transform: translateY(12px) scale(0.95);
  transform-origin: bottom left;
  transition: opacity 0.4s var(--springy), transform 0.4s var(--springy);
}
.prompt__menu[data-open] { opacity: 1; pointer-events: auto; transform: none; transition-timing-function: var(--pop); }
.prompt__highlight {
  position: absolute;
  top: 4px;
  right: 4px;
  left: 4px;
  z-index: -1;
  height: 32px;
  border-radius: 12px;
  background: var(--color-muted);
  opacity: 0;
  pointer-events: none;
  transform: translateY(var(--row, 0px)) scale(0.95);
  transition: opacity 0.15s ease-out;
}
.prompt__highlight[data-visible] { opacity: 1; transform: translateY(var(--row, 0px)); }
.prompt__highlight[data-moved] { transition: transform 0.3s var(--springy), opacity 0.15s ease; }
.prompt__item {
  position: relative;
  display: flex;
  width: 100%;
  height: 32px;
  align-items: center;
  justify-content: space-between;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: color-mix(in srgb, var(--color-fg) 80%, transparent);
  font: 500 12px/16px system-ui, sans-serif;
  text-align: left;
  cursor: pointer;
  outline: none;
}
.prompt__item:active { transform: scale(0.98); }
.prompt__item-main { display: flex; align-items: center; gap: 8px; }
.prompt__dot { width: 6px; height: 6px; border-radius: 999px; background: var(--color-primary); visibility: hidden; }
.prompt__item[aria-checked='true'] .prompt__dot { visibility: visible; }
.prompt__attach {
  display: grid;
  width: 28px;
  height: 28px;
  margin-left: auto;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--color-fg-muted);
  cursor: pointer;
  outline-offset: 1px;
  transition: background-color 200ms, color 200ms;
}
.prompt__attach:hover { background: var(--color-muted); color: var(--color-fg); }
.prompt__attach:disabled { pointer-events: none; opacity: 0.4; }
.prompt__meter {
  position: absolute;
  right: 48px;
  bottom: 8px;
  z-index: 10;
  display: flex;
  width: 0;
  height: 32px;
  align-items: center;
  justify-content: flex-end;
  gap: 3px;
  opacity: 0;
  pointer-events: none;
  transform: translateX(16px);
  transition: all 0.4s var(--springy);
}
.prompt[data-recording] .prompt__meter { width: 64px; opacity: 1; transform: none; }
.prompt__meter span { width: 4px; height: 4px; border-radius: 999px; background: var(--color-primary); transition: height 75ms ease-out; }
.prompt__action {
  position: absolute;
  right: 8px;
  bottom: 8px;
  z-index: 10;
  display: grid;
  width: 32px;
  height: 32px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: var(--color-primary);
  color: var(--color-primary-fg);
  cursor: pointer;
  outline-offset: 2px;
  transition: opacity 300ms;
}
.prompt__action:hover { opacity: 0.9; }
.prompt__action:disabled { cursor: default; opacity: 0.4; }
.prompt__action:focus-visible { outline: 2px solid var(--color-ring); }
.prompt__swap {
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  opacity: 0;
  transform: scale(0.5) rotate(45deg);
  filter: blur(1px);
  transition: opacity 0.3s var(--springy), transform 0.3s var(--springy), filter 0.3s var(--springy);
}
.prompt__swap--voice { transform: scale(0.5) rotate(-45deg); }
.prompt__action[data-action='send'] .prompt__swap--send,
.prompt__action[data-action='voice'] .prompt__swap--voice,
.prompt__action[data-action='stop-voice'] .prompt__swap--stop,
.prompt__action[data-action='stop-answer'] .prompt__swap--stop { opacity: 1; transform: none; filter: none; }
.prompt__status { margin: 0; padding: 8px 16px 0; font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.prompt__status:not([data-visible]) {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}
.prompt__dialog { position: fixed; inset: 0; width: 100%; max-width: none; height: 100%; max-height: none; margin: 0; padding: 0; overflow: hidden; border: 0; background: transparent; }
.prompt__dialog::backdrop { background: transparent; }
.prompt__veil { position: absolute; inset: 0; background: color-mix(in srgb, var(--color-background) 70%, transparent); backdrop-filter: blur(12px); opacity: 0; transition: opacity 0.35s ease-out; }
.prompt__frame { position: fixed; overflow: hidden; background: var(--color-muted); }
.prompt__frame img { display: block; width: 100%; height: 100%; object-fit: cover; }
.prompt__dialog[data-open] .prompt__veil { opacity: 1; }
.prompt__dialog[data-open] .prompt__frame { box-shadow: 0 24px 60px -12px color-mix(in srgb, black 45%, transparent); }
.prompt__close {
  position: fixed;
  top: 16px;
  right: 16px;
  display: grid;
  width: 36px;
  height: 36px;
  padding: 0;
  place-items: center;
  border: 0;
  border-radius: 999px;
  background: color-mix(in srgb, var(--color-surface) 90%, transparent);
  color: var(--color-fg-muted);
  box-shadow: var(--shadow-lg);
  cursor: pointer;
  opacity: 0;
  transform: scale(0.7);
  outline-offset: 2px;
  transition: opacity 0.3s var(--springy), transform 0.3s var(--springy);
}
.prompt__close svg { width: 20px; height: 20px; }
.prompt__close:hover { background: var(--color-surface); color: var(--color-fg); }
.prompt__close:focus-visible { outline: 2px solid var(--color-ring); }
.prompt__dialog[data-open] .prompt__close { opacity: 1; transform: none; }
/* Com movimento reduzido, nada pula nem desliza: o campo abre e fecha de uma vez. */
@media (prefers-reduced-motion: reduce) {
  .prompt, .prompt *, .prompt__dialog, .prompt__dialog * { transition: none !important; animation: none !important; }
}`,
    js: `// Campo de prompt: pílula que abre, modelo, esforço, imagens, voz e envio (sem biblioteca).
(() => {
  const options = {
    textMin: 68, // altura do texto, de duas linhas...
    textMax: 160, // ...até esta; depois ele rola
    toolbar: 48,
    menuRow: 34, // item do menu (32 px) mais o espaço (2 px): o destaque anda isto
    lang: 'pt-BR', // idioma do ditado
    onSubmit: (prompt, root) => {}, // { text, model, effort, attachments: File[] }
    onStop: (root) => {}, // Parar a resposta
  }
  const SPRINGY = 'cubic-bezier(0.175, 0.885, 0.32, 1.275)'
  const VOICE_ERRORS = {
    'not-allowed': 'O navegador não deixou usar o microfone.',
    'service-not-allowed': 'O ditado por voz está bloqueado neste navegador.',
    'no-speech': 'Nenhuma fala foi ouvida. Tente de novo.',
    'audio-capture': 'Nenhum microfone foi encontrado.',
    network: 'O ditado por voz precisa de internet.',
  }
  const cancelIcon = ${jsString(iconSvg(Cancel01Icon, '', 2.5))}
  const closeIcon = ${jsString(iconSvg(Cancel01Icon))}
  const imageIcon = ${jsString(iconSvg(Image01Icon))}
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition
  const el = (tag, cls, text) => {
    const e = document.createElement(tag)
    if (cls) e.className = cls
    if (text !== undefined) e.textContent = text
    return e
  }
  let uid = 0

  function prompt(root) {
    const id = ++uid
    const box = root.querySelector('.prompt__box')
    const ta = root.querySelector('.prompt__text')
    const pill = root.querySelector('.prompt__pill')
    const toolbar = root.querySelector('.prompt__toolbar')
    const tray = root.querySelector('.prompt__tray')
    const thumbs = root.querySelector('.prompt__thumbs')
    const file = root.querySelector('.prompt__file')
    const attach = root.querySelector('[data-prompt-attach]')
    const action = root.querySelector('.prompt__action')
    const status = root.querySelector('.prompt__status')
    const topFade = root.querySelector('.prompt__fade--top')
    const bottomFade = root.querySelector('.prompt__fade--bottom')
    const meter = [...root.querySelectorAll('.prompt__meter span')]
    const menuButton = root.querySelector('.prompt__model-button')
    const menu = root.querySelector('.prompt__menu')
    const items = menu ? [...menu.querySelectorAll('[role="menuitemradio"]')] : []
    const highlight = menu?.querySelector('.prompt__highlight')
    const effortButton = root.querySelector('[data-prompt-effort]')
    const efforts = root.dataset.efforts ? root.dataset.efforts.split('|') : []
    const max = Number(root.dataset.max)
    const answerTime = Number(root.dataset.answer)
    const alwaysBusy = root.hasAttribute('data-busy')
    const canDictate = root.hasAttribute('data-voice') && !!Recognition
    const demo = root.closest('.prompt-demo')
    const sent = demo?.querySelector('.prompt-demo__sent')
    const answer = demo?.querySelector('[data-prompt-answer]')
    let expanded = root.hasAttribute('data-expanded')
    let model = items[0]?.dataset.model ?? 'equilibrado'
    let modelName = items[0]?.dataset.name ?? 'Equilibrado'
    let effort = Math.min(1, efforts.length - 1)
    let attachments = []
    let answering = false
    let answerTimer = 0
    let session = null
    let textHeight = options.textMin
    let previewOpen = false

    ta.id = 'prompt-' + id + '-text'
    root.querySelector('.prompt__sr').htmlFor = ta.id
    status.id = 'prompt-' + id + '-status'
    ta.setAttribute('aria-describedby', status.id)
    if (menu) menu.id = 'prompt-' + id + '-menu'

    const hasContent = () => ta.value.trim() !== '' || attachments.length > 0
    const busy = () => alwaysBusy || answering
    function setStatus(text, visible) {
      status.textContent = text
      status.toggleAttribute('data-visible', !!visible)
    }
    // Digitando, os tamanhos seguem o texto rápido, sem o quique.
    const quick = (on) => root.toggleAttribute('data-quick', on)

    function paintAction() {
      const kind = session ? 'stop-voice' : busy() ? 'stop-answer' : hasContent() || !canDictate ? 'send' : 'voice'
      action.dataset.action = kind
      action.setAttribute('aria-label', { 'stop-voice': 'Parar o ditado', 'stop-answer': 'Parar a resposta', send: 'Enviar', voice: 'Ditar por voz' }[kind])
      action.disabled = kind === 'send' && !hasContent()
    }
    function paintBox() {
      box.style.height = (expanded ? Math.max(options.textMin, textHeight) + options.toolbar : 48) + 'px'
      root.toggleAttribute('data-expanded', expanded)
      ta.tabIndex = expanded ? 0 : -1
      if (expanded) ta.removeAttribute('aria-hidden')
      else ta.setAttribute('aria-hidden', 'true')
      pill.tabIndex = expanded ? -1 : 0
      if (expanded) pill.setAttribute('aria-hidden', 'true')
      else pill.removeAttribute('aria-hidden')
      toolbar.inert = !expanded || !!session
      const trayOpen = attachments.length > 0 && expanded
      root.toggleAttribute('data-tray', trayOpen)
      tray.inert = !trayOpen
      tray.setAttribute('aria-hidden', String(!trayOpen))
      if (attach) {
        attach.disabled = attachments.length >= max
        attach.setAttribute('aria-label', attachments.length >= max ? 'Limite de ' + max + ' imagens' : 'Anexar imagens')
      }
      paintAction()
    }
    function updateFades() {
      const { scrollTop, scrollHeight, clientHeight } = ta
      topFade.style.opacity = String(Math.min(scrollTop / 20, 1))
      bottomFade.style.opacity = String(Math.min(Math.max(scrollHeight - clientHeight - scrollTop - 16, 0) / 10, 1))
    }
    // O texto cresce com o conteúdo, de duas linhas até textMax; depois rola.
    function grow() {
      const transition = ta.style.transition
      const height = ta.style.height
      ta.style.transition = 'none'
      ta.style.height = '0px'
      const full = ta.scrollHeight
      ta.style.height = height
      void ta.offsetHeight
      ta.style.transition = transition
      textHeight = Math.max(options.textMin, Math.min(full, options.textMax))
      ta.style.height = textHeight + 'px'
      ta.toggleAttribute('data-scroll', full > options.textMax)
      bottomFade.style.top = textHeight - 32 + 'px'
      paintBox()
      setTimeout(updateFades, 0)
    }
    function focusText() {
      setTimeout(() => {
        ta.focus({ preventScroll: true })
        ta.setSelectionRange(ta.value.length, ta.value.length)
      }, 50)
    }
    function expand(focus) {
      quick(false)
      expanded = true
      grow()
      if (focus) focusText()
    }
    function collapse(refocus) {
      quick(false)
      expanded = false
      closeMenu(false)
      paintBox()
      // O foco do teclado fica na peça: na pílula, pronta para abrir de novo.
      if (refocus) setTimeout(() => pill.focus({ preventScroll: true }), 0)
    }

    /* Menu do modelo */
    let highlightIndex = 0
    function moveHighlight(index, visible) {
      if (!highlight) return
      highlight.toggleAttribute('data-moved', visible && highlight.hasAttribute('data-visible'))
      highlight.toggleAttribute('data-visible', visible)
      highlight.style.setProperty('--row', index * options.menuRow + 'px')
      highlightIndex = index
    }
    function openMenu(fromKeyboard) {
      const index = Math.max(0, items.findIndex((i) => i.dataset.model === model))
      menu.dataset.open = ''
      menu.inert = false
      menuButton.setAttribute('aria-expanded', 'true')
      menuButton.setAttribute('aria-controls', menu.id)
      moveHighlight(index, fromKeyboard)
      if (fromKeyboard) setTimeout(() => items[index].focus(), 0)
      document.addEventListener('pointerdown', outside, true)
    }
    function closeMenu(refocus) {
      if (!menu || !menu.hasAttribute('data-open')) return
      delete menu.dataset.open
      menu.inert = true
      menuButton.setAttribute('aria-expanded', 'false')
      menuButton.removeAttribute('aria-controls')
      moveHighlight(highlightIndex, false)
      document.removeEventListener('pointerdown', outside, true)
      if (refocus) menuButton.focus()
    }
    function outside(e) {
      if (!menu.contains(e.target) && !menuButton.contains(e.target)) closeMenu(false)
    }
    function pickModel(item, refocus) {
      model = item.dataset.model
      modelName = item.dataset.name
      items.forEach((i) => i.setAttribute('aria-checked', String(i === item)))
      menuButton.setAttribute('aria-label', 'Modelo: ' + modelName)
      menuButton.querySelector('.prompt__model-icon').innerHTML = item.querySelector('svg').outerHTML
      morph(menuButton.querySelector('[data-prompt-model-name]'), modelName)
      closeMenu(refocus)
    }
    // O rótulo novo entra com um esmaecer curto.
    function morph(node, text) {
      node.textContent = text
      if (!reduced.matches) node.animate?.([{ opacity: 0, transform: 'scale(0.95)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: SPRINGY })
    }
    if (menu) {
      const keep = (e) => e.preventDefault()
      menuButton.addEventListener('mousedown', keep)
      menuButton.addEventListener('click', (e) => (menu.hasAttribute('data-open') ? closeMenu(false) : openMenu(e.detail === 0)))
      menuButton.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault()
          openMenu(true)
        }
      })
      menu.addEventListener('keydown', (e) => {
        const count = items.length
        const current = items.indexOf(document.activeElement)
        let next = -1
        if (e.key === 'ArrowDown') next = (current + 1) % count
        else if (e.key === 'ArrowUp') next = (current - 1 + count) % count
        else if (e.key === 'Home') next = 0
        else if (e.key === 'End') next = count - 1
        else if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          closeMenu(true)
          return
        } else if (e.key === 'Tab') {
          closeMenu(false)
          return
        } else return
        e.preventDefault()
        items[next].focus()
      })
      menu.addEventListener('mouseleave', () => moveHighlight(highlightIndex, false))
      items.forEach((item, i) => {
        item.addEventListener('mousedown', keep)
        item.addEventListener('mouseenter', () => moveHighlight(i, true))
        item.addEventListener('focus', () => moveHighlight(i, true))
        item.addEventListener('click', (e) => pickModel(item, e.detail === 0))
      })
    }

    /* Esforço */
    if (effortButton) {
      effortButton.addEventListener('mousedown', (e) => e.preventDefault())
      effortButton.addEventListener('click', () => {
        effort = (effort + 1) % efforts.length
        const lit = Math.max(1, Math.round(((effort + 1) / efforts.length) * 3))
        effortButton.querySelectorAll('rect').forEach((r, i) => r.setAttribute('opacity', i < lit ? '1' : '0.3'))
        effortButton.setAttribute('aria-label', 'Esforço de raciocínio: ' + efforts[effort] + '. Clique para trocar')
        morph(effortButton.querySelector('[data-prompt-effort-name]'), efforts[effort])
      })
    }

    /* Imagens anexadas */
    function addThumb(a, i) {
      const li = el('li', 'prompt__thumb')
      const view = el('button', 'prompt__view')
      view.type = 'button'
      view.setAttribute('aria-label', 'Ver ' + a.name)
      const img = el('img')
      img.src = a.url
      img.alt = ''
      img.draggable = false
      view.append(img)
      const remove = el('button', 'prompt__remove')
      remove.type = 'button'
      remove.setAttribute('aria-label', 'Remover ' + a.name)
      remove.innerHTML = cancelIcon
      ;[view, remove].forEach((b) => b.addEventListener('mousedown', (e) => e.preventDefault()))
      view.addEventListener('click', () => openPreview(a, view))
      remove.addEventListener('click', () => {
        quick(true)
        URL.revokeObjectURL(a.url)
        attachments = attachments.filter((x) => x !== a)
        li.remove()
        setStatus(a.name + ' removida.', false)
        paintBox()
        focusText()
      })
      li.append(view, remove)
      thumbs.append(li)
      if (!reduced.matches) li.animate?.([{ opacity: 0, transform: 'translateY(-12px) scale(0.9)' }, { opacity: 1, transform: 'none' }], { duration: 400, delay: i * 35, easing: SPRINGY, fill: 'backwards' })
    }
    file.addEventListener('change', () => {
      const files = [...(file.files || [])].filter((f) => f.type.startsWith('image/'))
      file.value = ''
      const room = Math.max(0, max - attachments.length)
      const picked = files.slice(0, room)
      if (files.length > room) setStatus('Dá para anexar até ' + max + ' imagens por vez.', true)
      if (!picked.length) return
      if (expanded) quick(true)
      else expand(false)
      picked.forEach((f, i) => {
        const url = URL.createObjectURL(f)
        const probe = new Image()
        const add = (width, height) => {
          const a = { file: f, url, name: f.name, width, height }
          attachments.push(a)
          addThumb(a, i)
          paintBox()
        }
        probe.onload = () => add(probe.naturalWidth || 800, probe.naturalHeight || 600)
        probe.onerror = () => add(800, 600)
        probe.src = url
      })
      focusText()
    })
    if (attach) {
      attach.addEventListener('mousedown', (e) => e.preventDefault())
      attach.addEventListener('click', () => file.click())
    }

    // A imagem em tamanho grande: cresce a partir da miniatura e volta para ela (um <dialog> nativo prende o foco).
    function openPreview(a, thumb) {
      previewOpen = true
      const origin = thumb.getBoundingClientRect()
      const dialog = el('dialog', 'prompt__dialog')
      dialog.setAttribute('aria-label', 'Imagem anexada: ' + a.name)
      const veil = el('div', 'prompt__veil')
      veil.setAttribute('aria-hidden', 'true')
      const frame = el('div', 'prompt__frame')
      const img = el('img')
      img.src = a.url
      img.alt = a.name
      img.draggable = false
      frame.append(img)
      const close = el('button', 'prompt__close')
      close.type = 'button'
      close.setAttribute('aria-label', 'Fechar')
      close.innerHTML = closeIcon
      dialog.append(veil, frame, close)
      document.body.append(dialog)
      const place = (r, radius) => Object.assign(frame.style, { top: r.top + 'px', left: r.left + 'px', width: r.width + 'px', height: r.height + 'px', borderRadius: radius + 'px' })
      const k = Math.min(Math.min(innerWidth * 0.86, 560) / a.width, Math.min(innerHeight * 0.78, 720) / a.height, 1.6)
      const target = { width: a.width * k, height: a.height * k }
      target.top = (innerHeight - target.height) / 2
      target.left = (innerWidth - target.width) / 2
      const move = (t) => ['top', 'left', 'width', 'height', 'border-radius'].map((p) => p + ' ' + t).join(', ')
      place(origin, 12)
      dialog.showModal()
      if (reduced.matches) {
        place(target, 20)
        dialog.dataset.open = ''
      } else
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            frame.style.transition = move('0.4s ' + SPRINGY)
            place(target, 20)
            dialog.dataset.open = ''
          }),
        )
      let closing = false
      function finish() {
        dialog.close() // devolve o foco à miniatura
        dialog.remove()
        previewOpen = false
      }
      function shut() {
        if (closing) return
        closing = true
        if (reduced.matches) return finish()
        delete dialog.dataset.open
        frame.style.transition = move('0.3s ease-out')
        place(thumb.isConnected ? thumb.getBoundingClientRect() : origin, 12)
        frame.addEventListener('transitionend', (e) => e.propertyName === 'width' && finish())
        setTimeout(finish, 450)
      }
      dialog.addEventListener('cancel', (e) => {
        e.preventDefault()
        shut()
      })
      veil.addEventListener('click', shut)
      close.addEventListener('click', shut)
    }

    /* Voz */
    function stopVoice() {
      const s = session
      if (!s) return
      session = null
      try {
        s.rec && s.rec.stop()
      } catch (e) {}
      s.stream && s.stream.getTracks().forEach((t) => t.stop())
      cancelAnimationFrame(s.frame)
      s.audio && s.audio.close().catch(() => {})
      meter.forEach((b) => (b.style.height = '4px'))
      root.removeAttribute('data-recording')
      ta.disabled = false
      paintBox()
    }
    async function startVoice() {
      if (!Recognition) return
      expand(false)
      const s = { frame: 0 }
      session = s
      root.setAttribute('data-recording', '')
      ta.disabled = true
      paintBox()
      setStatus('Ouvindo. Fale e depois toque em parar.', false)
      const rec = new Recognition()
      rec.lang = options.lang
      rec.continuous = true
      rec.interimResults = true
      let spoken = ta.value.trim()
      rec.onresult = (event) => {
        let interim = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const r = event.results[i]
          if (r.isFinal) spoken = (spoken + ' ' + r[0].transcript.trim()).trim()
          else interim += r[0].transcript
        }
        ta.value = (spoken + ' ' + interim.trim()).trim()
        quick(true)
        grow()
      }
      rec.onerror = (event) => {
        if (event.error !== 'aborted') setStatus(VOICE_ERRORS[event.error] || 'O ditado parou por um erro.', true)
        if (session === s) stopVoice()
      }
      rec.onend = () => {
        if (session === s) stopVoice()
      }
      s.rec = rec
      try {
        rec.start()
      } catch (e) {
        setStatus('Não foi possível começar o ditado.', true)
        stopVoice()
        return
      }
      // As barras seguem o nível do microfone, lido de um segundo fluxo por um analisador.
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        if (session !== s) return stream.getTracks().forEach((t) => t.stop())
        const audio = new AudioContext()
        const analyser = audio.createAnalyser()
        analyser.fftSize = 64
        audio.createMediaStreamSource(stream).connect(analyser)
        s.stream = stream
        s.audio = audio
        const bins = new Uint8Array(analyser.frequencyBinCount)
        const per = Math.floor(bins.length / 5)
        const draw = () => {
          analyser.getByteFrequencyData(bins)
          for (let b = 0; b < 5; b++) {
            let sum = 0
            for (let i = 0; i < per; i++) sum += bins[b * per + i]
            meter[b].style.height = Math.max(4, (sum / per / 255) * 24) + 'px'
          }
          s.frame = requestAnimationFrame(draw)
        }
        draw()
      } catch (e) {}
    }

    /* Envio */
    function showSent(message) {
      if (!sent) return
      const li = el('li', 'prompt-demo__msg')
      if (message.attachments.length) {
        const pics = el('div', 'prompt-demo__pics')
        message.attachments.forEach((f, i) => {
          const img = el('img')
          img.src = URL.createObjectURL(f)
          img.alt = 'Imagem ' + (i + 1) + ' enviada'
          pics.append(img)
        })
        li.append(pics)
      }
      if (message.text) li.append(el('p', 'prompt-demo__bubble', message.text))
      const meta = el('p', 'prompt-demo__meta')
      if (items.length) meta.append(el('span', '', modelName))
      if (items.length && efforts.length) meta.append(el('span', '', '·'))
      if (efforts.length) meta.append(el('span', '', 'esforço ' + message.effort.toLowerCase()))
      if (message.attachments.length) {
        const n = el('span')
        n.innerHTML = imageIcon
        n.append(String(message.attachments.length))
        meta.append(n)
      }
      li.append(meta)
      sent.append(li)
      while (sent.children.length > 3) sent.firstElementChild.remove()
      sent.hidden = false
    }
    function setAnswering(on) {
      answering = on
      if (answer) answer.textContent = on ? 'Escrevendo a resposta (simulada)…' : ''
      paintAction()
    }
    function submit() {
      if (!hasContent() || busy() || session) return
      const message = { text: ta.value.trim(), model, effort: efforts[effort] || '', attachments: attachments.map((a) => a.file) }
      options.onSubmit(message, root)
      showSent(message)
      ta.value = ''
      attachments.forEach((a) => URL.revokeObjectURL(a.url))
      attachments = []
      thumbs.replaceChildren()
      setStatus('Mensagem enviada.', false)
      if (answerTime > 0) {
        setAnswering(true)
        clearTimeout(answerTimer)
        answerTimer = setTimeout(() => setAnswering(false), answerTime)
      }
      grow()
      collapse(true)
    }

    pill.addEventListener('click', () => expand(true))
    box.addEventListener('mousedown', (e) => {
      // Um clique nas partes vazias do campo vai para o texto.
      if (expanded && !session && e.target === box) {
        e.preventDefault()
        ta.focus()
      }
    })
    ta.addEventListener('input', () => {
      quick(true)
      if (hasContent() && !expanded) expanded = true
      grow()
    })
    ta.addEventListener('scroll', updateFades)
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) {
        e.preventDefault()
        submit()
      } else if (e.key === 'Escape') {
        if (menu && menu.hasAttribute('data-open')) closeMenu(false)
        else if (!hasContent()) collapse(true)
      }
    })
    action.addEventListener('mousedown', (e) => e.preventDefault())
    action.addEventListener('click', () => {
      const kind = action.dataset.action
      if (kind === 'stop-voice') stopVoice()
      else if (kind === 'stop-answer') {
        clearTimeout(answerTimer)
        setAnswering(false)
        options.onStop(root)
      } else if (kind === 'send') submit()
      else startVoice()
    })
    // Sair da peça a fecha quando não há nada nela. Perder o foco da janela (o seletor de arquivos) não conta.
    root.addEventListener('focusout', (e) => {
      if (root.contains(e.relatedTarget)) return
      setTimeout(() => {
        if (!document.hasFocus() || previewOpen) return
        if (root.contains(document.activeElement)) return
        if (!hasContent() && !session && expanded) {
          quick(false)
          expanded = false
          closeMenu(false)
          paintBox()
        }
      }, 0)
    })
    grow()
  }

  document.querySelectorAll('[data-prompt]').forEach(prompt)
})()
`,
  }
}

export default port
