import { BeachIcon, FishFoodIcon, SunsetIcon, WaterfallDown01Icon, WavesIcon } from '@hugeicons/core-free-icons'
import type { VanillaPort } from '../../types'
import { iconSvg } from '../../animations/vanilla/icon-svg'
import { escapeHtml } from '../../animations/vanilla/html-text'

/**
 * Galeria sanfona em HTML, CSS e JavaScript puro (porte de image-accordion/ImageAccordion.tsx): faixas de
 * foto lado a lado; a aberta ocupa 5 partes da largura e mostra título, texto e botão, as outras viram tiras
 * com o nome na vertical. Cada faixa é um botão com aria-expanded e aria-controls; o foco abre a faixa, as
 * setas, Home e End andam entre elas, e o mouse abre ao passar (só em aparelhos com mouse). O texto das
 * faixas fechadas fica inert. Num espaço com menos de 42rem, as faixas empilham e abrem para baixo.
 */
const PLACES = [
  {
    title: 'Fernando de Noronha',
    description: 'Mergulho com tartarugas e golfinhos no mar mais claro do Brasil, aos pés do Morro Dois Irmãos.',
    image: '/fotos/viagens/fernando-de-noronha.webp',
    alt: 'Morro Dois Irmãos no mar azul-turquesa de Fernando de Noronha',
    focus: '40% 50%',
    icon: BeachIcon,
    href: '#noronha',
  },
  {
    title: 'Chapada dos Veadeiros',
    description: 'Cachoeiras, cânions e trilhas no cerrado de Goiás, entre rochas de mais de um bilhão de anos.',
    image: '/fotos/viagens/chapada-dos-veadeiros.webp',
    alt: 'Cachoeira caindo entre rochas e mata na Chapada dos Veadeiros',
    focus: '45% 50%',
    icon: WaterfallDown01Icon,
    href: '#chapada',
  },
  {
    title: 'Lençóis Maranhenses',
    description: 'Dunas brancas a perder de vista e lagoas de água doce que se enchem com as chuvas.',
    image: '/fotos/viagens/lencois-maranhenses.webp',
    alt: 'Lagoa azul entre dunas de areia branca nos Lençóis Maranhenses',
    focus: '55% 50%',
    icon: WavesIcon,
    href: '#lencois',
  },
  {
    title: 'Bonito',
    description: 'Flutuação em rios transparentes, cheios de peixes, no Mato Grosso do Sul.',
    image: '/fotos/viagens/bonito.webp',
    alt: 'Rio de água cristalina com plantas aquáticas e mata na margem',
    focus: '50% 50%',
    icon: FishFoodIcon,
    href: '#bonito',
  },
  {
    title: 'Gramado',
    description: 'Serra gaúcha com lagos, fondue e pôr do sol entre as araucárias.',
    image: '/fotos/viagens/gramado.webp',
    alt: 'Lago com pedalinhos entre árvores ao pôr do sol em Gramado',
    focus: '45% 50%',
    icon: SunsetIcon,
    href: '#gramado',
  },
]

const port: VanillaPort = (p) => {
  const openOnHover = p.openOnHover !== false
  const grayscale = p.grayscale !== false
  const links = p.links !== false
  const height = Math.min(640, Math.max(280, Math.round(Number(p.height ?? 440)) || 440))
  const start = Math.min(PLACES.length - 1, Math.max(0, Math.round(Number(p.start ?? 0)) || 0))
  const tracks = PLACES.map((_, i) => (i === start ? '5fr' : '1fr')).join(' ')
  const items = PLACES.map((item, i) => {
    const open = i === start
    const title = escapeHtml(item.title)
    return `    <li class="accordion-img__item"${open ? ' data-active' : ''}>
      <img class="accordion-img__photo" src="${item.image}" alt="${escapeHtml(item.alt)}" loading="lazy" decoding="async" draggable="false" style="object-position: ${item.focus}">
      <span class="accordion-img__shade" aria-hidden="true"></span>
      <button type="button" class="accordion-img__button" aria-expanded="${open}"><span class="accordion-img__sr">${title}</span></button>
      <span class="accordion-img__strip" aria-hidden="true">${title}</span>
      <span class="accordion-img__stacked" aria-hidden="true">${title}</span>
      <article class="accordion-img__panel"${open ? '' : ' inert'}>
        <div class="accordion-img__icon">${iconSvg(item.icon)}</div>
        <h3 class="accordion-img__title">${title}</h3>
        <p class="accordion-img__text">${escapeHtml(item.description)}</p>${links ? `\n        <a class="accordion-img__link" href="${item.href}">Ver pacote</a>` : ''}
      </article>
    </li>`
  }).join('\n')
  return {
    html: `<div class="accordion-img-demo">
  <div class="accordion-img${grayscale ? ' accordion-img--gray' : ''}" data-image-accordion${openOnHover ? ' data-hover' : ''} style="--accordion-h: ${height}px; --accordion-h-stacked: ${Math.round(height * 1.3)}px">
    <ul class="accordion-img__list" aria-label="Destinos de viagem" style="--tracks: ${tracks}">
${items}
    </ul>
  </div>
</div>`,
    css: `.accordion-img-demo { width: min(1024px, 100%); margin: 0 auto; font-family: system-ui, sans-serif; }
.accordion-img { width: 100%; container-type: inline-size; }
.accordion-img__list {
  display: grid;
  box-sizing: border-box;
  width: 100%;
  height: var(--accordion-h-stacked);
  margin: 0;
  padding: 0;
  gap: 8px;
  list-style: none;
  grid-template-columns: 1fr;
  grid-template-rows: var(--tracks);
  transition: grid-template-columns 500ms ease-out, grid-template-rows 500ms ease-out;
}
@container (min-width: 42rem) {
  .accordion-img__list { height: var(--accordion-h); grid-template-columns: var(--tracks); grid-template-rows: 1fr; }
  .accordion-img__item { min-width: 80px; }
  .accordion-img__strip { display: block; }
  .accordion-img__stacked { display: none; }
}
.accordion-img__item {
  position: relative;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: 14px;
  background: var(--color-muted);
}
.accordion-img__photo {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  scale: 1.1;
  transition: scale 300ms ease-out, filter 300ms ease-out;
}
.accordion-img__item[data-active] .accordion-img__photo { scale: 1; }
.accordion-img--gray .accordion-img__photo { filter: grayscale(1); }
.accordion-img--gray .accordion-img__item[data-active] .accordion-img__photo { filter: none; }
.accordion-img__shade {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(to top, color-mix(in srgb, black 80%, transparent), color-mix(in srgb, black 40%, transparent), transparent);
}
.accordion-img__button {
  position: absolute;
  inset: 0;
  z-index: 1;
  padding: 0;
  border: 0;
  border-radius: 14px;
  background: transparent;
  cursor: pointer;
}
.accordion-img__button:focus-visible { outline: 2px solid var(--color-ring); outline-offset: 2px; }
.accordion-img__sr {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
}
.accordion-img__strip {
  position: absolute;
  top: 16px;
  left: 50%;
  display: none;
  pointer-events: none;
  transform-origin: top left;
  transform: translateX(10px) rotate(90deg);
  font-size: 14px;
  line-height: 20px;
  font-weight: 300;
  letter-spacing: 0.025em;
  text-transform: uppercase;
  white-space: nowrap;
  color: color-mix(in srgb, white 85%, transparent);
  transition: opacity 300ms ease-out;
}
.accordion-img__stacked {
  position: absolute;
  right: 16px;
  bottom: 12px;
  left: 16px;
  overflow: hidden;
  pointer-events: none;
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: color-mix(in srgb, white 90%, transparent);
  transition: opacity 300ms;
}
.accordion-img__item[data-active] .accordion-img__strip,
.accordion-img__item[data-active] .accordion-img__stacked { opacity: 0; }
.accordion-img__panel {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  gap: 8px;
  padding: 20px;
  pointer-events: none;
}
.accordion-img__icon, .accordion-img__title, .accordion-img__text, .accordion-img__link { opacity: 0; transition: opacity 300ms ease-out; }
.accordion-img__item[data-active] :is(.accordion-img__icon, .accordion-img__title, .accordion-img__text, .accordion-img__link) { opacity: 1; }
.accordion-img__item[data-active] .accordion-img__icon { transition-delay: 75ms; }
.accordion-img__item[data-active] .accordion-img__title { transition-delay: 150ms; }
.accordion-img__item[data-active] .accordion-img__text { transition-delay: 225ms; }
.accordion-img__item[data-active] .accordion-img__link { transition-delay: 300ms; }
.accordion-img__icon { color: color-mix(in srgb, white 90%, transparent); }
.accordion-img__icon svg { display: block; width: 24px; height: 24px; }
.accordion-img__title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; color: white; }
.accordion-img__text { width: 100%; max-width: 384px; margin: 0; font-size: 14px; line-height: 20px; color: color-mix(in srgb, white 80%, transparent); }
.accordion-img__link {
  width: fit-content;
  margin-top: 4px;
  padding: 6px 14px;
  border-radius: 999px;
  background: white;
  color: black;
  font-size: 12px;
  line-height: 16px;
  font-weight: 600;
  text-decoration: none;
  pointer-events: auto;
}
.accordion-img__item[data-active] .accordion-img__link:hover { opacity: 0.9; }
.accordion-img__link:focus-visible { outline: 2px solid white; outline-offset: 2px; }
@media (prefers-reduced-motion: reduce) {
  .accordion-img__list,
  .accordion-img__photo,
  .accordion-img__strip,
  .accordion-img__stacked,
  .accordion-img__icon,
  .accordion-img__title,
  .accordion-img__text,
  .accordion-img__link { transition: none !important; }
}`,
    js: `// Galeria sanfona: faixas de foto que abrem com foco, clique, setas ou o mouse (sem biblioteca).
(() => {
  const options = {
    onChange: (index, root) => {}, // a faixa aberta
  }
  let uid = 0

  function accordion(root) {
    const list = root.querySelector('.accordion-img__list')
    const items = [...list.querySelectorAll('.accordion-img__item')]
    const buttons = items.map((item) => item.querySelector('.accordion-img__button'))
    const panels = items.map((item) => item.querySelector('.accordion-img__panel'))
    const id = ++uid
    let active = Math.max(0, items.findIndex((item) => item.hasAttribute('data-active')))

    buttons.forEach((button, i) => {
      button.id = 'accordion-img-' + id + '-tab-' + i
      panels[i].id = 'accordion-img-' + id + '-panel-' + i
      button.setAttribute('aria-controls', panels[i].id)
      panels[i].setAttribute('aria-labelledby', button.id)
    })

    function open(i) {
      if (i === active) return
      active = i
      items.forEach((item, j) => {
        const on = j === i
        item.toggleAttribute('data-active', on)
        buttons[j].setAttribute('aria-expanded', String(on))
        panels[j].inert = !on
      })
      list.style.setProperty('--tracks', items.map((_, j) => (j === i ? '5fr' : '1fr')).join(' '))
      options.onChange(i, root)
    }

    items.forEach((item, i) => {
      if (root.hasAttribute('data-hover'))
        item.addEventListener('mouseenter', () => {
          if (matchMedia('(hover: hover)').matches) open(i)
        })
      buttons[i].addEventListener('click', () => open(i))
      buttons[i].addEventListener('focus', () => open(i))
      // As setas andam pelas faixas como abas (Home e End vão aos extremos); o foco abre a faixa.
      buttons[i].addEventListener('keydown', (e) => {
        const last = items.length - 1
        const next =
          e.key === 'ArrowRight' || e.key === 'ArrowDown' ? (i === last ? 0 : i + 1)
          : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? (i === 0 ? last : i - 1)
          : e.key === 'Home' ? 0
          : e.key === 'End' ? last
          : -1
        if (next < 0) return
        e.preventDefault()
        buttons[next].focus()
      })
    })
  }

  document.querySelectorAll('[data-image-accordion]').forEach(accordion)
})()
`,
  }
}

export default port
