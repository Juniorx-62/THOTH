import {
  Archive02Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  Download04Icon,
  Notification01Icon,
  Settings01Icon,
  TickDouble02Icon,
} from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml, jsString, srOnlyCss } from '../../animations/vanilla/html-text'

/**
 * Central de notificações em HTML, CSS e JavaScript puro (porte de notification-center/NotificationCenter.tsx):
 * abas com contagem no padrão WAI-ARIA (setas, Home e End), cada notificação é um botão nomeado pelo próprio
 * texto e abrir marca como lida, convites com Aceitar e Recusar, arquivo com link de download, marcar tudo como
 * lido e arquivar com Desfazer por alguns segundos, avisos numa região aria-live. O sino mostra as não lidas e
 * abre o balão (role="dialog") com o foco dentro; Esc e clique fora fecham e devolvem o foco ao sino. Abaixo de
 * 640 px o balão vira uma folha na parte de baixo da tela.
 */
type Kind = 'comment' | 'mention' | 'follow' | 'invite' | 'file' | 'like'
interface Item {
  id: string
  kind: Kind
  name: string
  avatar: string
  action: string
  target?: string
  content?: string
  file?: { name: string; type: string; size: string; href: string }
  minutes: number
  read: boolean
  invite?: 'pending'
}

const NOW = Date.parse('2026-11-20T17:12:00-03:00')
const SAMPLE: Item[] = [
  {
    id: 'comentario',
    kind: 'comment',
    name: 'Juliana Ribeiro',
    avatar: '/fotos/pessoas/eduarda.webp',
    action: 'comentou em',
    target: 'Painel de vendas 2.0',
    content: 'Gostei muito dessa abordagem. Acho que é a melhor saída para a sincronização dos documentos.',
    minutes: 120,
    read: false,
  },
  { id: 'seguiu', kind: 'follow', name: 'Rafael Lima', avatar: '/fotos/pessoas/rafael.webp', action: 'começou a seguir você', minutes: 128, read: false },
  {
    id: 'convite',
    kind: 'invite',
    name: 'Camila Rocha',
    avatar: '/fotos/pessoas/camila.webp',
    action: 'convidou você para',
    target: 'Redesenho do blog',
    minutes: 170,
    read: true,
    invite: 'pending',
  },
  {
    id: 'arquivo',
    kind: 'file',
    name: 'Carlos Pereira',
    avatar: '/fotos/pessoas/carlos.webp',
    action: 'compartilhou um arquivo em',
    target: 'Painel de vendas 2.0',
    file: { name: 'foto-do-cardapio.webp', type: 'WEBP', size: '71 KB', href: '/fotos/cafe/cafe-coado.webp' },
    minutes: 212,
    read: true,
  },
  {
    id: 'mencao',
    kind: 'mention',
    name: 'Lucas Martins',
    avatar: '/fotos/pessoas/lucas.webp',
    action: 'mencionou você em',
    target: 'Projeto Alfa',
    content: 'Oi, @você! Consegue revisar as telas novas quando tiver um tempinho?',
    minutes: 60 * 26,
    read: true,
  },
  {
    id: 'curtida',
    kind: 'like',
    name: 'Fernanda Alves',
    avatar: '/fotos/pessoas/fernanda.webp',
    action: 'curtiu seu comentário em',
    target: 'Notas da reunião de equipe',
    minutes: 60 * 28,
    read: true,
  },
]

const TABS = [
  { id: 'all', label: 'Todas', empty: 'Nenhuma notificação por aqui.' },
  { id: 'unread', label: 'Não lidas', empty: 'Você leu tudo. Nada novo por enquanto.' },
  { id: 'mentions', label: 'Menções', empty: 'Ninguém mencionou você ainda.' },
] as const

const relativeFormat = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })
const dayAndTime = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' })
function relativeTime(minutes: number) {
  const seconds = -minutes * 60
  const abs = Math.abs(seconds)
  if (abs < 60) return 'agora'
  if (abs < 3600) return relativeFormat.format(Math.round(seconds / 60), 'minute')
  if (abs < 86400) return relativeFormat.format(Math.round(seconds / 3600), 'hour')
  return relativeFormat.format(Math.round(seconds / 86400), 'day')
}
const absoluteTime = (date: Date) => {
  const s = dayAndTime.format(date)
  return s.charAt(0).toUpperCase() + s.slice(1)
}

const fileGlyph = (type: string) =>
  `<svg class="nc__glyph" width="34" height="34" viewBox="0 0 40 40" fill="none" aria-hidden="true"><path class="nc__glyph-page" d="M30 39.25H10C7.1 39.25 4.75 36.9 4.75 34V6C4.75 3.1 7.1 0.75 10 0.75H20.51C21.91 0.75 23.24 1.3 24.23 2.29L33.71 11.77C34.7 12.76 35.25 14.09 35.25 15.49V34C35.25 36.9 32.9 39.25 30 39.25Z" stroke-width="1.5"/><path class="nc__glyph-fold" d="M23 1V9C23 11.21 24.79 13 27 13H35" stroke-width="1.5"/><rect class="nc__glyph-tag" x="0" y="24" width="${Math.max(18, type.length * 6.4 + 6)}" height="13" rx="3"/><text class="nc__glyph-type" x="3" y="33.5" font-size="9" font-weight="700">${escapeHtml(type)}</text></svg>`

function itemHtml(n: Item) {
  const date = new Date(NOW - n.minutes * 60_000)
  const parts = [
    n.content ? `<p class="nc__quote">${escapeHtml(n.content)}</p>` : '',
    n.file
      ? `<div class="nc__file">${fileGlyph(n.file.type)}<div class="nc__file-info"><p class="nc__file-name">${escapeHtml(n.file.name)}</p><p class="nc__file-meta">${escapeHtml(n.file.type)} · ${escapeHtml(n.file.size)}</p></div><a class="nc__download" href="${n.file.href}" download="${escapeHtml(n.file.name)}" aria-label="${escapeHtml(`Baixar ${n.file.name}`)}">${iconSvg(Download04Icon)}</a></div>`
      : '',
    n.kind === 'invite' && n.invite === 'pending'
      ? `<div class="nc__invite"><button type="button" class="nc__decline" data-nc-answer="declined">Recusar</button><button type="button" class="nc__accept" data-nc-answer="accepted">Aceitar</button></div>`
      : '',
  ].filter(Boolean)
  return `          <li class="nc__item" data-nc-item data-kind="${n.kind}" data-read="${n.read}">
            <div class="nc__row">
              <button type="button" class="nc__open"></button>
              <img class="nc__avatar" src="${n.avatar}" alt="" width="44" height="44" loading="lazy" decoding="async">
              <div class="nc__body">
                <div>
                  <div class="nc__line">
                    <p class="nc__text"><span class="nc__strong" data-nc-name>${escapeHtml(n.name)}</span> <span class="nc__action">${escapeHtml(n.action)}</span>${n.target ? `<span class="nc__strong"> ${escapeHtml(n.target)}</span>` : ''}</p>
                    <span class="nc__dot"><span class="nc__sr nc__unread">Não lida</span></span>
                  </div>
                  <div class="nc__meta"><time datetime="${date.toISOString()}">${absoluteTime(date)}</time><span class="nc__when">${relativeTime(n.minutes)}</span></div>
                </div>${parts.length ? `\n                ${parts.join('\n                ')}` : ''}
              </div>
              <button type="button" class="nc__archive" data-nc-archive aria-label="${escapeHtml(`Arquivar notificação de ${n.name}`)}">${iconSvg(Archive02Icon)}</button>
            </div>
          </li>`
}

const port: VanillaPort = (p) => {
  const bell = p.presentation !== 'card'
  const data = p.data === 'read' || p.data === 'empty' ? p.data : 'sample'
  const settings = p.settings !== false
  const items = data === 'empty' ? [] : data === 'read' ? SAMPLE.map((n) => ({ ...n, read: true })) : SAMPLE
  const count = (tab: string) => items.filter((n) => tab === 'all' || (tab === 'unread' ? !n.read : n.kind === 'mention')).length
  const unread = count('unread')
  const visible = items.length
  const center = `<section class="nc${bell ? ' nc--plain' : ' nc--card'}" data-notification-center>
      <header class="nc__header">
        <div class="nc__top">
          <h3 class="nc__title">Suas notificações</h3>
          <div class="nc__tools">
            <button type="button" class="nc__tool" data-nc-read-all aria-label="Marcar todas como lidas" data-tip="${unread ? 'Marcar todas como lidas' : 'Nada para marcar: tudo lido'}"${unread ? '' : ' aria-disabled="true"'}>${iconSvg(TickDouble02Icon)}</button>${
              settings ? `\n            <button type="button" class="nc__tool" data-nc-settings aria-label="Configurações de notificação" data-tip="Configurações de notificação">${iconSvg(Settings01Icon)}</button>` : ''
            }
          </div>
        </div>
        <div class="nc__tabs" role="tablist" aria-label="Filtrar notificações">
${TABS.map(
  (t, i) =>
    `          <button type="button" class="nc__tab" role="tab" data-tab="${t.id}" data-empty="${t.empty}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}"><span class="nc__tab-label">${t.label}</span><span class="nc__count">${count(t.id)}</span></button>`,
).join('\n')}
        </div>
      </header>
      <div class="nc__panel" role="tabpanel" tabindex="-1">
        <div class="nc__empty"${visible ? ' hidden' : ''}>
          <span class="nc__empty-icon">${iconSvg(Notification01Icon)}</span>
          <p class="nc__empty-text">${TABS[0].empty}</p>
        </div>
        <ul class="nc__list" aria-label="Todas: ${visible}"${visible ? '' : ' hidden'}>
${items.map(itemHtml).join('\n')}
        </ul>
      </div>
      <div class="nc__undo" hidden>
        <span>Notificação arquivada.</span>
        <button type="button" class="nc__undo-btn" data-nc-undo>Desfazer</button>
      </div>
      <p class="nc__sr" aria-live="polite" data-nc-status></p>
    </section>`
  const bellLabel = unread ? `Notificações: ${unread} não ${unread === 1 ? 'lida' : 'lidas'}` : 'Notificações'
  const body = bell
    ? `<div class="nc-demo__bar">
    <span class="nc-demo__name">Painel de vendas</span>
    <div class="nc-bell" data-notification-bell>
      <button type="button" class="nc-bell__btn" aria-haspopup="dialog" aria-expanded="false" aria-label="${bellLabel}">${iconSvg(Notification01Icon)}<span class="nc-bell__badge" aria-hidden="true"${unread ? '' : ' hidden'}>${unread > 9 ? '9+' : unread}</span></button>
      <div class="nc-bell__backdrop" aria-hidden="true" hidden></div>
      <div class="nc-bell__panel" role="dialog" aria-label="Notificações" tabindex="-1" hidden>
        <span class="nc-bell__handle" aria-hidden="true"></span>
    ${center}
      </div>
    </div>
  </div>`
    : center
  return {
    html: `<div class="nc-demo" data-nc-demo>
  ${body}
  <p class="nc-demo__log" aria-live="polite" data-nc-log></p>
</div>`,
    css: `.nc-demo {
  display: flex;
  width: min(576px, 100%);
  flex-direction: column;
  align-items: center;
  gap: 12px;
  font-family: system-ui, sans-serif;
}
.nc-demo__bar {
  display: flex;
  box-sizing: border-box;
  width: 100%;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
}
.nc-demo__name { font-size: 14px; font-weight: 500; color: var(--color-fg); }
.nc-demo__log { min-height: 16px; margin: 0; font-size: 11px; line-height: 16px; color: var(--color-fg-subtle); }
.nc-bell { position: relative; }
.nc-bell__btn {
  position: relative;
  display: grid;
  width: 40px;
  height: 40px;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-fg-muted);
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.nc-bell__btn svg { width: 20px; height: 20px; }
.nc-bell__btn:hover,
.nc-bell__btn[aria-expanded='true'] { background: var(--color-muted); color: var(--color-fg); }
.nc-bell__btn:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.nc-bell__badge {
  position: absolute;
  top: -4px;
  right: -4px;
  display: grid;
  box-sizing: border-box;
  min-width: 18px;
  height: 18px;
  place-items: center;
  padding: 0 4px;
  border-radius: 999px;
  background: var(--color-primary);
  box-shadow: 0 0 0 2px var(--color-background);
  color: var(--color-primary-fg);
  font-size: 10px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.nc-bell__badge[hidden] { display: none; }
.nc-bell__panel {
  position: absolute;
  top: calc(100% + 8px);
  right: 0;
  z-index: 60;
  box-sizing: border-box;
  width: min(384px, calc(100vw - 32px));
  padding: 16px;
  border: 1px solid var(--color-border-strong);
  border-radius: 16px;
  background: var(--color-surface-overlay);
  box-shadow: var(--shadow-lg);
  outline: none;
  animation: nc-scale-in 150ms ease-out;
  transform-origin: top right;
}
.nc-bell__panel[hidden],
.nc-bell__backdrop[hidden] { display: none; }
.nc-bell__handle { display: none; }
.nc-bell__backdrop { position: fixed; inset: 0; z-index: 60; background: color-mix(in srgb, var(--color-background) 70%, transparent); animation: nc-fade 150ms ease-out; }
@media (max-width: 639.98px) {
  .nc-bell__panel {
    position: fixed;
    inset: auto 0 0;
    width: auto;
    max-height: 85dvh;
    overflow-y: auto;
    padding: 20px 20px max(20px, env(safe-area-inset-bottom));
    border-radius: 20px 20px 0 0;
    animation-name: nc-fade-up;
  }
  .nc-bell__handle { display: block; width: 40px; height: 4px; margin: -8px auto 12px; border-radius: 999px; background: var(--color-border-strong); }
}
@media (min-width: 640px) {
  .nc--plain .nc__panel { max-height: min(60vh, 28rem); margin: 0 -4px; padding: 0 4px; overflow-y: auto; }
}
@keyframes nc-scale-in { from { opacity: 0; transform: scale(0.96); } }
@keyframes nc-fade { from { opacity: 0; } }
@keyframes nc-fade-up { from { opacity: 0; transform: translateY(16px); } }
@keyframes nc-enter { from { opacity: 0; transform: translateY(-4px); } }

.nc { display: flex; box-sizing: border-box; width: 100%; flex-direction: column; gap: 20px; color: var(--color-fg); }
.nc--card {
  max-width: 576px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 16px;
  background: var(--color-surface);
  box-shadow: var(--shadow-xs);
}
@media (min-width: 640px) { .nc--card { padding: 24px; } }
.nc__header { display: flex; flex-direction: column; gap: 16px; }
.nc__top { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.nc__title { margin: 0; font-size: 16px; line-height: 24px; font-weight: 600; color: var(--color-fg); }
.nc__tools { display: flex; align-items: center; gap: 4px; }
.nc__tool {
  position: relative;
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: none;
  color: var(--color-fg-muted);
  cursor: pointer;
  transition: background-color 150ms, color 150ms;
}
.nc__tool svg { width: 18px; height: 18px; }
.nc__tool:hover { background: var(--color-muted); color: var(--color-fg); }
.nc__tool[aria-disabled='true'] { opacity: 0.4; }
.nc__tool[aria-disabled='true']:hover { background: none; }
.nc__tool:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.nc__tool::after {
  content: attr(data-tip);
  position: absolute;
  top: calc(100% + 6px);
  right: 0;
  z-index: 2;
  padding: 4px 8px;
  border-radius: 8px;
  background: var(--color-fg);
  color: var(--color-background);
  font-size: 12px;
  line-height: 16px;
  white-space: nowrap;
  pointer-events: none;
  opacity: 0;
  transition: opacity 150ms;
}
.nc__tool:hover::after,
.nc__tool:focus-visible::after { opacity: 1; transition-delay: 300ms; }
.nc__tabs { display: flex; width: fit-content; max-width: 100%; align-items: center; padding: 4px; border-radius: 14px; background: var(--color-muted); }
.nc__tab {
  display: flex;
  height: 28px;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: var(--color-fg-muted);
  font: inherit;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color 200ms, color 200ms, box-shadow 200ms;
}
.nc__tab:hover { color: var(--color-fg); }
.nc__tab[aria-selected='true'] { background: var(--color-surface); color: var(--color-fg); box-shadow: var(--shadow-sm); }
.nc__tab:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 1px; }
.nc__count { min-width: 20px; padding: 0 4px; border-radius: 6px; font-size: 12px; text-align: center; color: var(--color-fg-subtle); font-variant-numeric: tabular-nums; }
.nc__tab[aria-selected='true'] .nc__count { background: var(--color-muted); color: var(--color-fg-muted); }
.nc__panel { outline: none; }
.nc__empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 32px 0; text-align: center; }
.nc__empty[hidden], .nc__list[hidden] { display: none; }
.nc__empty-icon { display: grid; width: 40px; height: 40px; place-items: center; border-radius: 999px; background: var(--color-muted); color: var(--color-fg-muted); }
.nc__empty-icon svg { width: 20px; height: 20px; }
.nc__empty-text { margin: 0; font-size: 14px; color: var(--color-fg-muted); }
.nc__list { display: flex; flex-direction: column; margin: 0; padding: 0; list-style: none; }
.nc__item { position: relative; overflow: hidden; border-bottom: 1px dashed var(--color-border); }
.nc__item:last-child { border-bottom: 0; }
.nc__item[hidden] { display: none; }
.nc__item--enter { animation: nc-enter 220ms cubic-bezier(0.2, 0, 0, 1); }
.nc__row { position: relative; display: flex; gap: 12px; padding: 16px 0; }
.nc__open {
  position: absolute;
  inset: 8px 0;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: transparent;
  cursor: pointer;
  transition: background-color 150ms;
}
.nc__open:hover { background: color-mix(in srgb, var(--color-muted) 40%, transparent); }
.nc__open:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 0; }
.nc__avatar { position: relative; width: 44px; height: 44px; flex-shrink: 0; border-radius: 999px; object-fit: cover; box-shadow: 0 0 0 1px var(--color-border); pointer-events: none; }
.nc__body { position: relative; display: flex; min-width: 0; flex: 1; flex-direction: column; gap: 8px; pointer-events: none; }
.nc__line { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
@media (pointer: coarse) { .nc__line { padding-right: 32px; } }
.nc__text { margin: 0; font-size: 14px; line-height: 20px; color: var(--color-fg); }
.nc__strong { font-weight: 500; }
.nc__action { color: var(--color-fg-muted); }
.nc__dot { width: 6px; height: 6px; flex-shrink: 0; margin-top: 6px; border-radius: 999px; background: var(--color-primary); }
.nc__item[data-read='true'] .nc__dot { display: none; }
@media (pointer: fine) { .nc__item:hover .nc__dot, .nc__item:focus-within .nc__dot { opacity: 0; } }
.nc__meta { display: flex; align-items: center; justify-content: space-between; gap: 8px; margin-top: 2px; font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.nc__when { flex-shrink: 0; }
.nc__quote { margin: 0; padding: 10px; border-radius: 14px; background: var(--color-muted); font-size: 14px; line-height: 20px; color: var(--color-fg); }
.nc__file { display: flex; align-items: center; gap: 8px; padding: 8px; border-radius: 14px; background: var(--color-muted); }
.nc__glyph { flex-shrink: 0; }
.nc__glyph-page { fill: var(--color-surface); stroke: var(--color-border-strong); }
.nc__glyph-fold { stroke: var(--color-border-strong); }
.nc__glyph-tag { fill: var(--color-primary); }
.nc__glyph-type { fill: var(--color-primary-fg); font-family: system-ui, sans-serif; }
.nc__file-info { min-width: 0; flex: 1; }
.nc__file-name { margin: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 14px; line-height: 20px; font-weight: 500; color: var(--color-fg); }
.nc__file-meta { margin: 0; font-size: 12px; line-height: 16px; color: var(--color-fg-muted); }
.nc__download,
.nc__archive {
  display: grid;
  place-items: center;
  border-radius: 12px;
  color: var(--color-fg-muted);
  pointer-events: auto;
  transition: background-color 150ms, color 150ms, opacity 150ms;
}
.nc__download { width: 32px; height: 32px; }
.nc__download svg { width: 16px; height: 16px; }
.nc__download:hover { background: var(--color-surface); color: var(--color-fg); }
.nc__download:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.nc__invite { display: flex; gap: 8px; pointer-events: auto; }
.nc__decline,
.nc__accept {
  height: 28px;
  padding: 0 10px;
  border-radius: 12px;
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 150ms;
}
.nc__decline { border: 1px solid var(--color-border-strong); background: var(--color-surface); color: var(--color-fg); }
.nc__decline:hover { background: var(--color-muted); }
.nc__accept { border: 0; background: var(--color-primary); color: var(--color-primary-fg); }
.nc__accept:hover { background: var(--color-primary-hover); }
.nc__decline:focus-visible,
.nc__accept:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.nc__answer { display: flex; align-items: center; gap: 6px; margin: 0; font-size: 12px; font-weight: 500; color: var(--color-fg-muted); }
.nc__answer--accepted { color: var(--color-success); }
.nc__answer svg { width: 14px; height: 14px; }
.nc__archive {
  position: absolute;
  top: 14px;
  right: 0;
  width: 24px;
  height: 24px;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
  opacity: 0;
}
.nc__archive svg { width: 16px; height: 16px; }
.nc__item:hover .nc__archive,
.nc__item:focus-within .nc__archive { opacity: 1; }
@media (pointer: coarse) { .nc__archive { opacity: 1; } }
.nc__archive:hover { background: var(--color-muted); color: var(--color-fg); }
.nc__archive:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 1px; }
.nc__undo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-top: -8px;
  padding: 8px 12px;
  border-radius: 14px;
  background: var(--color-muted);
  font-size: 14px;
  color: var(--color-fg-muted);
}
.nc__undo[hidden] { display: none; }
.nc__undo-btn { padding: 0 4px; border: 0; border-radius: 6px; background: none; color: var(--color-fg); font: inherit; font-weight: 500; text-underline-offset: 2px; cursor: pointer; }
.nc__undo-btn:hover { text-decoration: underline; }
.nc__undo-btn:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
${srOnlyCss('.nc__sr')}
@media (prefers-reduced-motion: reduce) {
  .nc-bell__panel,
  .nc-bell__backdrop,
  .nc__item--enter { animation: none; }
  .nc-bell__btn,
  .nc__tool,
  .nc__tool::after,
  .nc__tab,
  .nc__open,
  .nc__download,
  .nc__archive,
  .nc__decline,
  .nc__accept { transition: none; }
}`,
    js: `// Central de notificações: abas com contagem, convites, arquivar com Desfazer e o sino com o balão (sem biblioteca).
(() => {
  const options = {
    undoMs: 6000, // quanto tempo o Desfazer fica disponível
    sheetBelow: 640, // abaixo desta largura o balão vira uma folha na parte de baixo
    onOpen: (item, root) => {}, // a notificação aberta (o <li>)
    onSettings: (root) => {},
  }
  const ICONS = { accepted: ${jsString(iconSvg(CheckmarkCircle02Icon))}, declined: ${jsString(iconSvg(CancelCircleIcon))} }
  const FOCUSABLE = 'button:not(:disabled), [href], input:not(:disabled), select, textarea, [tabindex]:not([tabindex="-1"])'
  let uid = 0

  function center(root) {
    const id = 'nc-' + ++uid
    const title = root.querySelector('.nc__title')
    const tabs = [...root.querySelectorAll('[role="tab"]')]
    const panel = root.querySelector('[role="tabpanel"]')
    const list = root.querySelector('.nc__list')
    const items = [...root.querySelectorAll('[data-nc-item]')]
    const empty = root.querySelector('.nc__empty')
    const emptyText = root.querySelector('.nc__empty-text')
    const readAll = root.querySelector('[data-nc-read-all]')
    const settings = root.querySelector('[data-nc-settings]')
    const undoBar = root.querySelector('.nc__undo')
    const undoBtn = root.querySelector('[data-nc-undo]')
    const status = root.querySelector('[data-nc-status]')
    const log = root.closest('[data-nc-demo]')?.querySelector('[data-nc-log]')
    let tab = 'all'
    let archived = null // { li, read }
    let timer = 0

    title.id = id + '-title'
    root.setAttribute('aria-labelledby', title.id)
    panel.id = id + '-panel'
    tabs.forEach((t) => {
      t.id = id + '-tab-' + t.dataset.tab
      t.setAttribute('aria-controls', panel.id)
    })
    items.forEach((li, k) => {
      const base = id + '-' + k
      li.querySelector('.nc__text').id = base + '-text'
      li.querySelector('.nc__when').id = base + '-when'
      li.querySelector('.nc__unread').id = base + '-unread'
    })

    const isRead = (li) => li.dataset.read === 'true'
    const inTab = (li, t) => !li.hasAttribute('data-archived') && (t === 'all' || (t === 'unread' ? !isRead(li) : li.dataset.kind === 'mention'))
    const say = (text) => (status.textContent = status.textContent === text ? text + ' ' : text)

    function render() {
      tabs.forEach((t) => (t.querySelector('.nc__count').textContent = String(items.filter((li) => inTab(li, t.dataset.tab)).length)))
      const current = tabs.find((t) => t.dataset.tab === tab)
      let shown = 0
      items.forEach((li) => {
        const show = inTab(li, tab)
        if (show && li.hidden) {
          li.classList.add('nc__item--enter')
          li.addEventListener('animationend', () => li.classList.remove('nc__item--enter'), { once: true })
        }
        li.hidden = !show
        if (show) shown++
        const base = li.querySelector('.nc__text').id.replace(/-text$/, '')
        li.querySelector('.nc__open').setAttribute('aria-labelledby', [base + '-text', base + '-when', isRead(li) ? '' : base + '-unread'].filter(Boolean).join(' '))
      })
      list.hidden = shown === 0
      list.setAttribute('aria-label', current.querySelector('.nc__tab-label').textContent + ': ' + shown)
      empty.hidden = shown > 0
      emptyText.textContent = current.dataset.empty
      panel.setAttribute('aria-labelledby', current.id)
      const unread = items.filter((li) => inTab(li, 'unread')).length
      if (unread === 0) readAll.setAttribute('aria-disabled', 'true')
      else readAll.removeAttribute('aria-disabled')
      readAll.dataset.tip = unread ? 'Marcar todas como lidas' : 'Nada para marcar: tudo lido'
      if (root.contains(document.activeElement) && document.activeElement.closest('[hidden]')) panel.focus()
      root.dispatchEvent(new CustomEvent('notifications:change', { bubbles: true, detail: { unread } }))
    }

    function select(i, focus) {
      tab = tabs[i].dataset.tab
      tabs.forEach((t, k) => {
        t.setAttribute('aria-selected', String(k === i))
        t.tabIndex = k === i ? 0 : -1
      })
      if (focus) tabs[i].focus()
      render()
    }
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(i, false))
      t.addEventListener('keydown', (e) => {
        const last = tabs.length - 1
        const next = e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : -1
        if (next < 0) return
        e.preventDefault()
        select(next, true)
      })
    })

    readAll.addEventListener('click', () => {
      if (readAll.hasAttribute('aria-disabled')) return
      items.forEach((li) => (li.dataset.read = 'true'))
      render()
      say('Todas as notificações foram marcadas como lidas.')
    })
    settings?.addEventListener('click', () => {
      if (log) log.textContent = 'Abriu as configurações de notificação'
      options.onSettings(root)
    })

    items.forEach((li) => {
      const name = li.querySelector('[data-nc-name]').textContent
      li.querySelector('.nc__open').addEventListener('click', () => {
        li.dataset.read = 'true'
        if (log) log.textContent = 'Abriu: ' + li.querySelector('.nc__text').textContent
        render()
        options.onOpen(li, root)
      })
      li.querySelectorAll('[data-nc-answer]').forEach((b) =>
        b.addEventListener('click', () => {
          const accepted = b.dataset.ncAnswer === 'accepted'
          const result = document.createElement('p')
          result.className = 'nc__answer' + (accepted ? ' nc__answer--accepted' : '')
          result.innerHTML = ICONS[b.dataset.ncAnswer] // ícone fixo do porte, sem texto de quem usa
          result.append(accepted ? 'Convite aceito' : 'Convite recusado')
          b.parentElement.replaceWith(result)
          li.dataset.read = 'true'
          li.querySelector('.nc__open').focus() // os botões somem: o foco fica na notificação
          render()
          say(accepted ? 'Convite de ' + name + ' aceito.' : 'Convite de ' + name + ' recusado.')
        }),
      )
      li.querySelector('[data-nc-archive]').addEventListener('click', () => {
        archived = { li, read: isRead(li) }
        li.setAttribute('data-archived', '')
        li.dataset.read = 'true'
        undoBar.hidden = false
        render()
        say('Notificação arquivada.')
        clearTimeout(timer)
        timer = setTimeout(() => {
          archived = null
          if (undoBar.contains(document.activeElement)) panel.focus()
          undoBar.hidden = true
        }, options.undoMs)
      })
    })

    undoBtn.addEventListener('click', () => {
      if (!archived) return
      const { li, read } = archived
      li.removeAttribute('data-archived')
      li.dataset.read = String(read)
      archived = null
      clearTimeout(timer)
      undoBar.hidden = true
      render()
      if (!li.hidden) li.querySelector('.nc__open').focus()
      else panel.focus()
      say('Notificação de volta à lista.')
    })

    render()
  }

  function bell(wrap) {
    const btn = wrap.querySelector('.nc-bell__btn')
    const panel = wrap.querySelector('.nc-bell__panel')
    const backdrop = wrap.querySelector('.nc-bell__backdrop')
    const badge = wrap.querySelector('.nc-bell__badge')
    const narrow = matchMedia('(max-width: ' + (options.sheetBelow - 0.02) + 'px)')
    panel.id = 'nc-bell-' + ++uid
    let open = false

    function set(on, focusBack) {
      open = on
      btn.setAttribute('aria-expanded', String(on))
      if (on) btn.setAttribute('aria-controls', panel.id)
      else btn.removeAttribute('aria-controls')
      panel.hidden = !on
      backdrop.hidden = !(on && narrow.matches)
      if (on && narrow.matches) panel.setAttribute('aria-modal', 'true')
      else panel.removeAttribute('aria-modal')
      if (on) requestAnimationFrame(() => (panel.querySelector(FOCUSABLE) || panel).focus({ preventScroll: true }))
      else if (focusBack) btn.focus()
    }
    btn.addEventListener('click', () => set(!open, true))
    document.addEventListener('pointerdown', (e) => {
      if (open && (e.target === backdrop || !wrap.contains(e.target))) set(false, true)
    })
    document.addEventListener('keydown', (e) => {
      if (open && e.key === 'Escape') {
        e.preventDefault()
        set(false, true)
      }
    })
    narrow.addEventListener('change', () => {
      backdrop.hidden = !(open && narrow.matches)
      if (open && narrow.matches) panel.setAttribute('aria-modal', 'true')
      else panel.removeAttribute('aria-modal')
    })
    wrap.addEventListener('notifications:change', (e) => {
      const n = e.detail.unread
      btn.setAttribute('aria-label', n ? 'Notificações: ' + n + ' não ' + (n === 1 ? 'lida' : 'lidas') : 'Notificações')
      badge.hidden = n === 0
      badge.textContent = n > 9 ? '9+' : String(n)
    })
  }

  document.querySelectorAll('[data-notification-bell]').forEach(bell)
  document.querySelectorAll('[data-notification-center]').forEach(center)
})()
`,
  }
}

export default port
