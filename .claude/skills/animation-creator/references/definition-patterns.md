# Modelos de definição de animação

Contrato: `AnimationDefinition` e `AnimationDemoProps` em `src/catalog/types.ts`. Auxiliares: `src/catalog/animations/runtime.ts` (`useTimeline`, `toTransition`, `transitionCode`, `loopOptions`, `cssAnimation`, `cssEasing`, `easings`) e `src/catalog/animations/definitions/code-defaults.ts` (`lazySource`, `withDefaults`). Cada modelo aponta a animação real em que se baseia; caminhos abreviados (`definitions/…`, `interactive/…`) ficam em `src/catalog/animations/`.

## A. Entrada em Motion com linha do tempo (`fade-up`, `definitions/entrance-exit.tsx`)

Código do tipo `element`: um `<motion.div … />` só com literais vira componente com `children` na exportação.

```tsx
function Surgir({ params, playing, iteration, loop }: AnimationDemoProps) {
  const d = Number(params.distance)
  const scope = useTimeline(
    (animate) => animate('[data-subject]', { opacity: [0, 1], y: [d, 0] }, { ...toTransition(params), ...loopOptions(loop, 0.8) }),
    { playing, iteration, loop, params },
  )
  return (
    <div ref={scope}>
      <Specimen data-subject />
    </div>
  )
}

export const surgir = defineAnimation({
  id: 'surgir',
  name: 'Nome em português',
  description: 'O que faz e quando usar, em uma ou duas frases.',
  category: 'entrance',
  tags: ['opacidade', 'deslocamento'],
  addedAt: '2026-11-18T10:00:00Z',
  engine: 'motion',
  trigger: 'timeline',
  supportsSpring: true,
  defaults: { duration: 420, delay: 0, easing: 'emphasized', distance: 12, bounce: 0.2 },
  controls: {
    distance: { type: 'number', label: 'Distância', min: 0, max: 48, unit: 'px' },
    bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05, description: 'Só vale com a curva Mola.' },
  },
  Demo: Surgir,
  code: (p) => `<motion.div
  initial={{ opacity: 0, y: ${p.distance} }}
  animate={{ opacity: 1, y: 0 }}
  transition={${transitionCode(p)}}
/>`,
})
```

`transitionCode(p)` escreve duração, curva (ou mola com `bounce`) e atraso como estão na página.

## B. Resposta ao mouse em Motion (`hover-lift`, `definitions/interaction.tsx`)

```tsx
function Elevar({ params }: AnimationDemoProps) {
  return (
    <motion.div whileHover={{ y: -Number(params.lift) }} transition={toTransition({ ...params, delay: 0 })} className="rounded-xl">
      <Specimen />
    </motion.div>
  )
}
// defineAnimation({ …, engine: 'motion', trigger: 'hover', supportsSpring: true,
//   defaults: { duration: 300, delay: 0, easing: 'spring', lift: 4, bounce: 0.3 }, … })
// code: (p) => `<motion.div\n  whileHover={{ y: -${p.lift} }}\n  transition={${transitionCode({ ...p, delay: 0 })}}\n/>`
```

Interação que também deve funcionar pelo teclado (um botão, um cartão clicável): use `whileFocus` ou o estado `:focus-visible` junto do mouse.

## C. CSS com marcação de exemplo (`marquee`, `definitions/ambient.tsx`)

Código do tipo `css`: sai em HTML e React. A demo usa `cssAnimation` (longhands, respeita Pausar) e keyframes com nome próprio.

```tsx
function Letreiro({ params, playing }: AnimationDemoProps) {
  return (
    <div className="w-[min(520px,90vw)] overflow-hidden">
      <style>{`@keyframes thoth-letreiro { to { transform: translateX(-50%); } }`}</style>
      <div className="flex w-max" style={cssAnimation('thoth-letreiro', { ...params, easing: 'linear' }, true, playing)}>…</div>
    </div>
  )
}
// defineAnimation({ …, engine: 'css', trigger: 'timeline',
//   html: (p) => `<div class="letreiro">…</div>`,
//   code: (p) => `@keyframes letreiro { to { transform: translateX(-50%); } }
// .letreiro__faixa { animation: letreiro ${Number(p.duration) / 1000}s linear infinite; }
// @media (prefers-reduced-motion: reduce) { .letreiro__faixa { animation: none; } }` })
```

- O CSS do `code` não pode ter `=>`, `function`, `const` nem `import` (senão vira "trecho").
- A marcação de `html(params)` usa as classes do `code`; sem ela, a exportação fica "adaptável" e sem exemplo.
- Valores fixos de cor no `html` ficam visíveis em quem copia: prefira `var(--color-…)`, que a exportação resolve com `tokenBlock` (vem um bloco com os dois temas no topo do CSS).
- A página sempre oferece Duração, Atraso e Curva para CSS. Use os três no código (`${p.duration / 1000}s`, `${cssEasing(p.easing)}`, `${p.delay / 1000}s`). Se o efeito precisa fixar um deles (letreiro linear), diga na descrição e num comentário do CSS; o inspetor vai acusar "código não muda" e o aviso fica justificado.

## D. Efeito com arquivo próprio (`holo-card`, `definitions/depth-3d.tsx` + `interactive/HoloCard.tsx`)

Código do tipo `module`: o arquivo inteiro é o componente exportado.

```tsx
// src/catalog/animations/interactive/Efeito.tsx (copiável: imports permitidos, tokens, comentários em inglês)
export function Efeito({
  intensity = 14,
  label = 'Texto em português',
  className = '',
}: EfeitoProps) {
  const reduce = useReducedMotionConfig() ?? false
  // …
}
```

```tsx
// definitions/<tema>.tsx
const efeitoSource = lazySource(() => import('../interactive/Efeito.tsx?raw'))

export const efeito = defineAnimation({
  // …
  engine: 'motion',
  trigger: 'hover',
  defaults: { duration: 0, delay: 0, easing: 'spring', intensity: 14 },
  controls: { intensity: { type: 'number', label: 'Intensidade', min: 0, max: 30 } },
  Demo: ({ params }) => <Efeito intensity={Number(params.intensity)} />,
  code: (p) => withDefaults(efeitoSource, { intensity: Number(p.intensity) }),
})
```

- `withDefaults` reescreve a primeira linha `  nome = valor,` de cada propriedade: mantenha um padrão por linha na desestruturação.
- O texto só é baixado quando a página do efeito abre (`lazySources.loadAll()`); até lá a página mostra "// Carregando o código…".
- Propriedades obrigatórias no componente? Informe `example: (p) => '<Efeito itens={…} />'` para a exportação montar o `App.tsx`.

## E. Automática que também responde ao ponteiro (`path-marquee`, `definitions/from-21st.tsx`)

Toca sozinha (`trigger: 'timeline'`, com Reproduzir e Pausar na página) e também reage ao mouse: desacelera com o mouse em cima e se arrasta. Declare o que ela aceita em `gestures`, senão o cartão da lista a deixa inerte sob o link e o mouse nunca chega nela.

```tsx
export const letreiro = defineAnimation({
  // …
  trigger: 'timeline',
  continuous: true,
  // Runs by itself, but slows under the mouse and can be pushed: the gallery card hands it the mouse.
  gestures: ['drag', 'hover'],
  // …
})
```

- O primeiro gesto dá a dica do cartão ("Arraste no exemplo"); a demo continua tocando sozinha enquanto recebe o mouse.
- Uma pausa só por CSS (o `marquee` pausa com o mouse em cima) também conta como gesto: `gestures: ['hover']`. Como `cssAnimation` grava `animation-play-state` no elemento, a classe de pausa precisa de `!`: `group-hover:[animation-play-state:paused]!`.
- Conteúdo repetido para fechar a volta: `aria-hidden` nas cópias e `tabIndex={-1}` nos focáveis delas, nunca `inert` (que também tira o mouse e o clique das cópias).

## F. Clique com estado (`press`)

Demo com `useState` na própria demo, e `code` como módulo completo quando o efeito precisa do estado (um botão que confirma, um coração que pulsa). Se o código depender de variáveis do componente onde entra, ele vira "trecho" e fica sem exportação: prefira um módulo com `export function` e propriedades.

## G. Porte em HTML, CSS e JavaScript puro (`vanilla/badge-bump.ts`, `vanilla/dock-magnify.ts`)

Obrigatório para toda animação nova em `fromFile` (a exceção, 3D ou WebGL pesado, fica na SKILL.md, seção 2). O porte é um `VanillaPort` (`src/catalog/types.ts`): recebe os parâmetros da página e o tempo já calculado (`duration` e `delay` em ms, `easing` em CSS, a mola já como `linear()`) e devolve os três arquivos da exportação HTML. A exportação monta a página de exemplo e marca a relação como **Nativo** (`animationHtmlFromPort` em `src/features/export/build.ts`).

```ts
// src/catalog/animations/vanilla/<id>.ts
import type { VanillaPort } from '../../types'
import { TONES } from './tones' // só se houver controle de cor: a página exportada não carrega os tokens

/** O que faz, em português, de qual arquivo é porte e o que acontece com movimento reduzido. */
export const efeitoPort: VanillaPort = (p, t) => ({
  html: `<div class="efeito" data-efeito>…</div>`, // só o que vai dentro de <body>
  css: `.efeito { … }`, // valores literais: cores do tema escuro, sem var(--…) do THOTH
  js: `// Efeito: o que faz (Web Animations API, sem biblioteca).
const options = {
  intensity: ${Number(p.intensity)}, // o que o ajuste muda
  duration: ${t.duration}, // ms
  easing: '${t.easing}', // uma mola já vem como linear()
}

function efeito(el, opts = options) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return // nada se move sozinho
  // …
}

document.querySelectorAll('[data-efeito]').forEach((el) => efeito(el))
`,
})
```

```tsx
// definitions/<tema>.tsx
...fromFile({ source: efeitoSource, Component: Efeito, vanilla: efeitoPort, props: (p) => ({ intensity: Number(p.intensity) }) }),
```

- **Cada controle da página vira uma opção** no objeto `options`, no topo do `.js`, com o mesmo efeito que tem no React. Ajuste que o porte não consegue seguir é divergência: resolva ou diga no comentário do porte e na entrega.
- **Ordem dentro do porte**: CSS (`@keyframes`, `transition`, `:hover`, `:focus-visible`) quando basta; depois a Web Animations API (`el.animate`, `getAnimations().forEach((a) => a.cancel())` antes de tocar de novo); por último o `animate()` do motion embutido como arquivo. Nunca CDN nem recurso externo: o check `isolation` reprova.
- **Mesmo comportamento, não o mesmo código**: teclado, foco visível, `aria-*` e textos em português iguais aos da versão React. O elemento é achado por atributo `data-<id>`, para várias cópias na mesma página funcionarem.
- **Movimento reduzido**: `matchMedia('(prefers-reduced-motion: reduce)')` antes de tudo o que se move sozinho, e `@media (prefers-reduced-motion: reduce)` no CSS. O `check-exports` reprova a página que ainda move `transform` 500 ms depois de carregar com a preferência ligada.
- **Fotos** por caminho literal (`/fotos/…`): a exportação as leva no `.zip`, com caminho relativo.

## Tipos de código e exportação

A ordem das fontes (SKILL.md, seção 2) decide o HTML: `fromCss` > `fromSpec` > `fromTimeline` (se existir) > `fromFile` com porte.

| Fonte e `code(params)` | Detectado por (`animationCodeKind`) | React | HTML (relação) |
| --- | --- | --- | --- |
| `fromCss`: CSS | começa como CSS, sem sintaxe de JS | CSS + exemplo em JSX | página que funciona sozinha (`native`) |
| `fromSpec`: elemento | um único `<motion.x … />`, só literais | componente com `children` | CSS gerado do spec (`generated`) |
| `fromFile` com `vanilla`: módulo | `export function Maiuscula` + import de `react` ou `motion/react` | componente pronto | o porte (`native`) |
| `fromFile` sem `vanilla`: módulo | idem | componente pronto | indisponível: só a exceção de 3D ou WebGL pesado, com o motivo na definição |
| Trecho | qualquer outra coisa | indisponível ("Trecho, não um componente pronto") | indisponível |

## Parâmetros e controles

- `defaults.easing` aceita `standard`, `emphasized`, `exit`, `in-out`, `back-out`, `linear`, `spring`. Mola sem `supportsSpring` só aparece se já for o padrão.
- Controles de tipo `number`, `boolean`, `select`, `segmented`, `text` e `color`, como nos componentes; cada um precisa de uma chave em `defaults`.
- Rótulos em português ("Distância", "Elasticidade da mola", "Direção"), unidades com espaço (`unit: 'px'`).
- Duração da página: 50 a 3000 ms, passo 10. Atraso: 0 a 2000 ms.
