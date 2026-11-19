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

## Tipos de código e exportação

| `code(params)` | Detectado por (`animationCodeKind`) | React | HTML |
| --- | --- | --- | --- |
| Módulo | `export function Maiuscula` + import de `react` ou `motion/react` | componente pronto | indisponível |
| Elemento | um único `<motion.x … />`, só literais | componente com `children` | indisponível |
| CSS | começa como CSS, sem sintaxe de JS | CSS + exemplo em JSX | página que funciona sozinha |
| Trecho | qualquer outra coisa | indisponível ("Trecho, não um componente pronto") | indisponível |

## Parâmetros e controles

- `defaults.easing` aceita `standard`, `emphasized`, `exit`, `in-out`, `back-out`, `linear`, `spring`. Mola sem `supportsSpring` só aparece se já for o padrão.
- Controles de tipo `number`, `boolean`, `select`, `segmented`, `text` e `color`, como nos componentes; cada um precisa de uma chave em `defaults`.
- Rótulos em português ("Distância", "Elasticidade da mola", "Direção"), unidades com espaço (`unit: 'px'`).
- Duração da página: 50 a 3000 ms, passo 10. Atraso: 0 a 2000 ms.
