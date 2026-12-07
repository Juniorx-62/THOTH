import type { VanillaPort } from '../../types'

const ITEMS = ['Tokens exportados', 'Prévia atualizada', 'Trecho salvo', 'Referência adicionada', 'Tema alterado']

/**
 * Lista em cascata em HTML, CSS e JavaScript puro (porte de StaggerList.tsx): cada item sobe 8 px e ganha
 * opacidade, um depois do outro, com a Web Animations API. Com movimento reduzido, os itens já estão lá.
 */
export const staggerListPort: VanillaPort = (p, t) => ({
  html: `<ul class="stagger-list" data-stagger>
${ITEMS.map((item) => `  <li><span aria-hidden="true"></span>${item}</li>`).join('\n')}
</ul>
<button type="button" class="replay" data-stagger-replay>Repetir</button>`,
  css: `.stagger-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  width: 240px;
  max-width: 100%;
  margin: 0;
  padding: 0;
  list-style: none;
  font: 14px/1.4 system-ui, sans-serif;
}
.stagger-list li {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 12px;
  border: 1px solid #2a2a2a;
  border-radius: 8px;
  background: #1c1c1c;
  color: #fafafa;
}
.stagger-list li span {
  width: 6px;
  height: 6px;
  flex-shrink: 0;
  border-radius: 50%;
  background: #e6d800;
}`,
  js: `// Lista em cascata: os itens entram um depois do outro (Web Animations API, sem biblioteca).
const options = {
  interval: ${Number(p.stagger ?? 60)}, // ms entre um item e o próximo
  delay: ${t.delay}, // ms antes do primeiro
  duration: ${t.duration}, // ms de cada item
  easing: '${t.easing}',
}

function playStagger(list, opts = options) {
  // Movimento reduzido: os itens simplesmente estão lá.
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return []
  return [...list.children].map((item, i) =>
    item.animate(
      [
        { opacity: 0, transform: 'translateY(8px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: opts.duration, delay: opts.delay + i * opts.interval, easing: opts.easing, fill: 'backwards' },
    ),
  )
}

document.querySelectorAll('[data-stagger]').forEach((list) => playStagger(list))

// Botão "Repetir" do exemplo (opcional): recomeça a cascata.
document.querySelector('[data-stagger-replay]')?.addEventListener('click', () => {
  document.querySelectorAll('[data-stagger]').forEach((list) => playStagger(list))
})
`,
})
