import type { VanillaPort } from '../../types'

/**
 * Reações em HTML, CSS e JavaScript puro (porte de emoji-reactions/EmojiReactions.tsx): cada reação é um
 * botão de alternância (aria-pressed) cujo nome diz o emoji, quantas pessoas reagiram e se você é uma delas.
 * O botão de mais abre uma lista curta com os emojis ainda não usados; Esc fecha e devolve o foco a ele.
 */
const PALETTE = [
  { emoji: '👍', name: 'Joinha' },
  { emoji: '❤️', name: 'Coração' },
  { emoji: '🎉', name: 'Festa' },
  { emoji: '😂', name: 'Risada' },
  { emoji: '👀', name: 'Olhos' },
]
const INITIAL = [
  { emoji: '👍', name: 'Joinha', count: 12, mine: true },
  { emoji: '🎉', name: 'Festa', count: 4, mine: false },
]
const chipName = (r: { name: string; count: number; mine: boolean }) =>
  `${r.name}: ${r.count} ${r.count === 1 ? 'pessoa' : 'pessoas'}${r.mine ? ', inclusive você' : ''}`

const port: VanillaPort = (p) => {
  const showCounts = p.showCounts !== false
  const allowAdd = p.allowAdd !== false
  const size = p.size === 'sm' ? 'sm' : 'md'
  const disabled = p.disabled === true
  const chips = INITIAL.map(
    (r) =>
      `    <button type="button" class="reactions__chip" data-emoji="${r.emoji}" data-name="${r.name}" data-count="${r.count}" aria-pressed="${r.mine}" aria-label="${chipName(r)}"${disabled ? ' disabled' : ''}><span aria-hidden="true">${r.emoji}</span>${showCounts ? `<span class="reactions__count">${r.count}</span>` : ''}</button>`,
  ).join('\n')
  const palette = allowAdd ? ` data-palette="${PALETTE.map((e) => `${e.emoji}:${e.name}`).join('|')}"` : ''
  return {
    html: `<div class="rx-card">
  <p class="rx-card__text">A nova versão do painel já está no ar. Conta pra gente o que achou.</p>
  <div class="reactions reactions--${size}" role="group" aria-label="Reações" data-emoji-reactions${palette}${showCounts ? ' data-show-counts' : ''}${disabled ? ' data-disabled' : ''}>
${chips}
  </div>
</div>`,
    css: `.rx-card {
  display: flex;
  box-sizing: border-box;
  width: min(420px, 100%);
  flex-direction: column;
  gap: 12px;
  padding: 16px;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-surface);
  font-family: system-ui, sans-serif;
}
.rx-card__text { margin: 0; font-size: 14px; line-height: 20px; color: var(--color-fg); }
.reactions { position: relative; display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.reactions__chip {
  display: inline-flex;
  box-sizing: border-box;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: 9999px;
  background: var(--color-surface);
  color: var(--color-fg-muted);
  font-family: inherit;
  font-weight: 500;
  cursor: pointer;
  transition: border-color 150ms, background-color 150ms, color 150ms;
}
.reactions__chip:hover:not(:disabled) { border-color: var(--color-border-strong); color: var(--color-fg); }
.reactions__chip[aria-pressed='true'] {
  border-color: color-mix(in srgb, var(--color-primary) 60%, transparent);
  background: color-mix(in srgb, var(--color-primary) 12%, transparent);
  color: var(--color-primary-emphasis);
}
.reactions__count { font-variant-numeric: tabular-nums; }
.reactions--sm .reactions__chip, .reactions--sm .reactions__add { height: 28px; font-size: 12px; line-height: 16px; }
.reactions--md .reactions__chip, .reactions--md .reactions__add { height: 32px; font-size: 14px; line-height: 20px; }
.reactions__wrap { position: relative; }
.reactions__add {
  display: inline-grid;
  box-sizing: border-box;
  aspect-ratio: 1;
  place-items: center;
  padding: 0;
  border: 1px dashed var(--color-border);
  border-radius: 9999px;
  background: transparent;
  color: var(--color-fg-subtle);
  font-family: inherit;
  cursor: pointer;
  transition: border-color 150ms, color 150ms;
}
.reactions__add:hover:not(:disabled) { border-color: var(--color-border-strong); color: var(--color-fg); }
.reactions__chip:focus-visible, .reactions__add:focus-visible, .reactions__pick:focus-visible { outline: 2px solid var(--color-ring); }
.reactions__chip:disabled, .reactions__add:disabled { opacity: 0.5; cursor: not-allowed; }
@media (pointer: coarse) { .reactions__chip, .reactions__add { min-height: 44px; } }
.reactions__menu {
  position: absolute;
  top: 100%;
  left: 0;
  z-index: 20;
  display: flex;
  gap: 4px;
  margin-top: 6px;
  padding: 6px;
  border: 1px solid var(--color-border-strong);
  border-radius: 14px;
  background: var(--color-surface);
  box-shadow: 0 10px 15px -3px color-mix(in srgb, var(--color-fg) 15%, transparent);
}
.reactions__menu[hidden] { display: none; }
.reactions__pick {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  font-size: 16px;
  cursor: pointer;
  transition: background-color 150ms;
}
.reactions__pick:hover { background: var(--color-muted); }
@media (pointer: coarse) { .reactions__pick { width: 44px; height: 44px; } }
@media (prefers-reduced-motion: reduce) {
  .reactions__chip, .reactions__add, .reactions__pick { transition: none; }
}`,
    js: `// Reações: botões de alternância com contador e uma lista curta de emojis para adicionar (sem biblioteca).
(() => {
  const options = {
    onToggle: (emoji, mine, root) => {}, // o emoji e se você agora reage com ele
  }
  let uid = 0

  function emojiReactions(root) {
    const disabled = root.hasAttribute('data-disabled')
    const showCounts = root.hasAttribute('data-show-counts')
    const palette = (root.dataset.palette || '').split('|').filter(Boolean).map((s) => {
      const at = s.indexOf(':')
      return { emoji: s.slice(0, at), name: s.slice(at + 1) }
    })
    const reactions = [...root.querySelectorAll('.reactions__chip')].map((b) => ({
      emoji: b.dataset.emoji,
      name: b.dataset.name,
      count: Number(b.dataset.count),
      mine: b.getAttribute('aria-pressed') === 'true',
    }))
    const menuId = 'reactions-menu-' + ++uid
    let open = false

    const chipName = (r) => r.name + ': ' + r.count + ' ' + (r.count === 1 ? 'pessoa' : 'pessoas') + (r.mine ? ', inclusive você' : '')

    function toggle(emoji) {
      const found = reactions.find((r) => r.emoji === emoji)
      if (!found) reactions.push({ emoji, name: palette.find((p) => p.emoji === emoji)?.name ?? emoji, count: 1, mine: true })
      else {
        found.count += found.mine ? -1 : 1
        found.mine = !found.mine
      }
      options.onToggle(emoji, reactions.find((r) => r.emoji === emoji).mine, root)
    }

    function render(focus) {
      root.replaceChildren()
      reactions
        .filter((r) => r.count > 0)
        .forEach((r) => {
          const b = document.createElement('button')
          b.type = 'button'
          b.className = 'reactions__chip'
          b.dataset.emoji = r.emoji
          b.disabled = disabled
          b.setAttribute('aria-pressed', String(r.mine))
          b.setAttribute('aria-label', chipName(r))
          const e = document.createElement('span')
          e.setAttribute('aria-hidden', 'true')
          e.textContent = r.emoji
          b.append(e)
          if (showCounts) {
            const c = document.createElement('span')
            c.className = 'reactions__count'
            c.textContent = String(r.count)
            b.append(c)
          }
          b.addEventListener('click', () => {
            toggle(r.emoji)
            render({ emoji: r.emoji })
          })
          root.append(b)
        })
      const missing = palette.filter((p) => !reactions.some((r) => r.emoji === p.emoji && r.count > 0))
      if (!missing.length) open = false
      let add = null
      if (missing.length) {
        const wrap = document.createElement('div')
        wrap.className = 'reactions__wrap'
        add = document.createElement('button')
        add.type = 'button'
        add.className = 'reactions__add'
        add.disabled = disabled
        add.setAttribute('aria-haspopup', 'true')
        add.setAttribute('aria-expanded', String(open))
        add.setAttribute('aria-controls', menuId)
        add.setAttribute('aria-label', 'Adicionar reação')
        const plus = document.createElement('span')
        plus.setAttribute('aria-hidden', 'true')
        plus.textContent = '+'
        add.append(plus)
        add.addEventListener('click', () => {
          open = !open
          render({ add: true })
        })
        wrap.append(add)
        if (open) {
          const menu = document.createElement('div')
          menu.id = menuId
          menu.className = 'reactions__menu'
          menu.setAttribute('role', 'group')
          menu.setAttribute('aria-label', 'Escolher reação')
          missing.forEach((p) => {
            const pick = document.createElement('button')
            pick.type = 'button'
            pick.className = 'reactions__pick'
            pick.setAttribute('aria-label', p.name)
            const e = document.createElement('span')
            e.setAttribute('aria-hidden', 'true')
            e.textContent = p.emoji
            pick.append(e)
            pick.addEventListener('click', () => {
              toggle(p.emoji)
              open = false
              render({ emoji: p.emoji })
            })
            menu.append(pick)
          })
          menu.addEventListener('keydown', (e) => {
            if (e.key !== 'Escape') return
            e.preventDefault()
            open = false
            render({ add: true })
          })
          wrap.append(menu)
        }
        root.append(wrap)
      }
      // Recriar os botões não perde o foco: ele volta ao mesmo emoji, ou ao botão de mais.
      if (!focus) return
      const target = (focus.emoji && root.querySelector('.reactions__chip[data-emoji="' + focus.emoji + '"]')) || add || root.querySelector('.reactions__chip')
      target?.focus()
    }

    render(null)
  }

  document.querySelectorAll('[data-emoji-reactions]').forEach(emojiReactions)
})()
`,
  }
}

export default port
