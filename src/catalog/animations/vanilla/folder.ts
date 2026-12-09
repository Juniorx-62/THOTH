import type { VanillaPort } from '../../types'

const SHEETS = [
  { kind: 'PDF', title: 'Contrato de aluguel', lines: [100, 92, 100, 75] },
  { kind: 'PDF', title: 'Proposta comercial', lines: [100, 83, 100, 67] },
  { kind: 'PDF', title: 'Termo de sigilo', lines: [92, 100, 75, 100] },
]

/** A cor da pasta (--color-chart-1 do tema escuro). */
const FOLDER = '#fff21a'

/**
 * Pasta em HTML, CSS e JavaScript puro (porte de Folder.tsx): a frente da pasta inclina e as folhas sobem em leque
 * ao passar o mouse, receber o foco ou ser clicada, e ela fecha de novo. As poses são CSS (transições de transform,
 * perspectiva na frente); o JavaScript só alterna aria-expanded no clique, que deixa a pasta aberta. Com movimento
 * reduzido, a pasta só troca entre fechada e aberta, sem percurso.
 */
export const folderPort: VanillaPort = (p) => {
  const n = Math.max(1, Math.min(3, Number(p.sheets ?? 3)))
  const open = Number(p.open ?? 55)
  return {
    html: `<button type="button" class="folder" aria-expanded="false" aria-label="Contratos 2026" data-folder style="--folder-open: ${open}">
  <span class="folder__shadow" aria-hidden="true"></span>
  <span class="folder__back" aria-hidden="true"></span>
  <span class="folder__tab" aria-hidden="true"></span>
${SHEETS.slice(0, n)
  .map(
    (s, i) => `  <span class="folder__sheet" aria-hidden="true" style="--i: ${i}; --o: ${i - (n - 1) / 2}; z-index: ${i}">
    <span class="folder__head"><span class="folder__title">${s.title}</span><span class="folder__kind">${s.kind}</span></span>
    <span class="folder__rule"></span>
${s.lines.map((w) => `    <span class="folder__line" style="width: ${w}%"></span>`).join('\n')}
    <span class="folder__sign"></span>
  </span>`,
  )
  .join('\n')}
  <span class="folder__front" aria-hidden="true">
    <span class="folder__name">Contratos 2026</span>
    <span class="folder__meta">12 arquivos · 4,8 MB</span>
  </span>
</button>`,
    css: `.folder {
  --folder: ${FOLDER};
  --folder-move: transform 520ms cubic-bezier(0.16, 1, 0.3, 1);
  position: relative;
  display: block;
  width: 240px;
  max-width: 100%;
  height: 192px;
  padding: 0;
  border: 0;
  border-radius: 16px;
  background: none;
  font-family: system-ui, sans-serif;
  cursor: pointer;
  perspective: 1200px;
  outline-offset: 8px;
}
.folder:focus-visible {
  outline: 2px solid #fff21a;
}
.folder > span {
  position: absolute;
}
.folder__shadow {
  inset: auto 24px -12px;
  height: 20px;
  border-radius: 999px;
  background: rgb(0 0 0 / 0.45);
  filter: blur(16px);
}
.folder__back {
  inset: 32px 0 0;
  border-radius: 16px;
  background: linear-gradient(180deg, color-mix(in oklab, var(--folder) 70%, black), color-mix(in oklab, var(--folder) 85%, black));
  box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.3);
}
.folder__tab {
  top: 8px;
  left: 0;
  width: 96px;
  height: 36px;
  border-radius: 12px 12px 0 0;
  background: color-mix(in oklab, var(--folder) 72%, black);
}
.folder__sheet {
  inset: 48px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  overflow: hidden;
  padding: 12px;
  border-radius: 6px;
  background: #fff;
  color: #262626;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.2), 0 0 0 1px rgb(0 0 0 / 0.1);
  text-align: left;
  transform: translateY(calc(var(--i) * -2px));
  transition: var(--folder-move);
}
.folder__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.folder__title {
  overflow: hidden;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  text-overflow: ellipsis;
}
.folder__kind {
  padding: 0 4px;
  border-radius: 2px;
  background: rgb(239 68 68 / 0.9);
  color: #fff;
  font-size: 10px;
  font-weight: 700;
}
.folder__rule {
  height: 1px;
  background: #e5e5e5;
}
.folder__line {
  height: 4px;
  border-radius: 999px;
  background: #d4d4d4;
}
.folder__sign {
  width: 48px;
  height: 12px;
  margin-top: auto;
  border-bottom: 1px solid #a3a3a3;
  border-radius: 0 0 60% 40%;
}
.folder__front {
  inset: 68px 0 0;
  z-index: 10;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  padding: 16px;
  border-radius: 16px;
  text-align: left;
  background: linear-gradient(165deg, color-mix(in oklab, var(--folder) 82%, white), var(--folder) 55%, color-mix(in oklab, var(--folder) 85%, black));
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.4), 0 18px 30px -12px rgb(0 0 0 / 0.5), 0 0 0 1px rgb(255 255 255 / 0.2);
  transform-origin: bottom;
  transform: rotateX(0deg);
  transition: var(--folder-move);
}
.folder__name {
  font-size: 18px;
  line-height: 26px;
  font-weight: 600;
  color: #fff;
  text-shadow: 0 1px 1px rgb(0 0 0 / 0.15);
}
.folder__meta {
  font-size: 12px;
  line-height: 16px;
  color: rgb(255 255 255 / 0.75);
}
/* Aberta: com o mouse em cima, com o foco ou fixada pelo clique (aria-expanded). */
.folder:not([data-shut]):hover .folder__sheet,
.folder:not([data-shut]):focus-visible .folder__sheet,
.folder[aria-expanded='true'] .folder__sheet {
  transform: translate(calc(var(--o) * 12px), calc(-52px - var(--i) * 6px)) rotate(calc(var(--o) * 5deg));
}
.folder:not([data-shut]):hover .folder__front,
.folder:not([data-shut]):focus-visible .folder__front,
.folder[aria-expanded='true'] .folder__front {
  transform: rotateX(calc(var(--folder-open) * -0.42deg));
}
@media (prefers-reduced-motion: reduce) {
  .folder {
    --folder-move: none;
  }
}`,
    js: `// Pasta: o clique deixa a pasta aberta (aria-expanded); passar o mouse e o foco abrem pelo CSS (sem biblioteca).
const options = {
  open: ${open}, // graus de abertura da frente
}

document.querySelectorAll('[data-folder]').forEach((folder) => {
  folder.style.setProperty('--folder-open', String(options.open))
  // O clique decide mesmo com o mouse em cima: abre e fixa, ou fecha até o mouse sair.
  folder.addEventListener('click', () => {
    const open = folder.getAttribute('aria-expanded') !== 'true' && !folder.hasAttribute('data-shut') && (folder.matches(':hover') || folder.matches(':focus-visible'))
    const next = folder.getAttribute('aria-expanded') === 'true' || open ? false : true
    folder.setAttribute('aria-expanded', String(next))
    folder.toggleAttribute('data-shut', !next)
  })
  const reopen = () => folder.removeAttribute('data-shut')
  folder.addEventListener('pointerleave', reopen)
  folder.addEventListener('blur', reopen)
})
`,
  }
}
