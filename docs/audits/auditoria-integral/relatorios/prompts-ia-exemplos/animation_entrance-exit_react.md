# Implementar animação: Efeitos de entrada e saída

> Especificação gerada pelo THOTH em 25/11/2026, a partir do código-fonte do recurso. Tecnologia de destino: React (TSX).

## Objetivo

Elementos que aparecem e que saem da tela: listas em sequência, mosaicos, subir, escalar, remover e dispensar. Escolha, ajuste a duração e a curva e copie o código.

Categoria “Entrada” do THOTH. Feita com Motion para React; o resultado esperado é o mesmo movimento, com os mesmos tempos e a mesma curva.

## Contexto visual

Movimento discreto, pensado para interfaces: distâncias pequenas, durações curtas e curvas que freiam no fim.

## Tecnologia de destino

React (TSX).

Há uma implementação pronta nesta tecnologia (abaixo). Portabilidade: Portátil com dependências.

## Comportamento esperado

- Gatilho: ao aparecer (toca sozinha; pode repetir).
- Além de tocar sozinha, responde a: passar o mouse.
- Propriedades animadas: opacity, y.

Requisitos de animação:

- Anime transform e opacity (e filter, com moderação): não anime width, height, top ou left.
- Respeite prefers-reduced-motion: desligue ou troque por um fade curto.
- A animação não pode esconder conteúdo de quem não a vê (o estado final é o estado normal).

## Propriedades

| Propriedade | Tipo | Padrão | Descrição |
|---|---|---|---|
| `efeito` | 'stagger-list' \| 'masonry' \| 'fade-up' \| 'slide-in' \| 'scale-in' \| 'collapse-remove' \| 'swipe-dismiss' \| 'fade-out' | `"stagger-list"` | Efeito |

## Responsividade

A animação funciona em qualquer largura; distâncias em px pequenas (4 a 12 px) para não parecer exagerada no celular.

## Acessibilidade

- Com prefers-reduced-motion, a animação não toca sozinha (ou vira um fade curto); o conteúdo fica visível no estado final.

## Dependências

- `react` 19.3.1: Biblioteca de interface.
- `react-dom` 19.3.1: Renderização no navegador (e portais, nos componentes flutuantes).
- `motion` 14.14.0: Animações (Motion para React).
- `tailwindcss` 4: As classes do código são do Tailwind CSS 4.
- `@tailwindcss/vite` 4: Plugin do Tailwind para o Vite (ou use @tailwindcss/postcss em outro bundler).
- `thoth-theme.css`: Tokens, utilitários e animações do THOTH (incluído na exportação).

Instalação: `npm install motion`

## Referência de implementação

Código pronto em React (TSX). Os caminhos indicam a estrutura de pastas esperada.

As classes de cor e tamanho (bg-surface, text-fg, h-control-md…) vêm do tema do THOTH (`thoth-theme.css`, Tailwind CSS 4). Mapeie-as para os tokens do projeto; a tabela de cores acima traz os valores.

### `src/animations/StaggerList.tsx`

```tsx
import { useEffect, useLayoutEffect, useRef } from 'react'
import { stagger, useAnimate, useReducedMotionConfig, type AnimationPlaybackControls, type Transition } from 'motion/react'

export interface StaggerListProps {
  items?: string[]
  /** Time between one item and the next, in seconds. */
  interval?: number
  /** Wait before the first item, in seconds. */
  delay?: number
  /** Curve and length of each item's entrance. */
  transition?: Transition
  /** Holds the cascade. Until it first plays, the list rests fully shown. */
  paused?: boolean
}

const ITEMS = ['Tokens exportados', 'Prévia atualizada', 'Trecho salvo', 'Referência adicionada', 'Tema alterado']

/**
 * The items come in one after the other: each one fades in while rising 8 px.
 * The total time grows with the list; for long lists, keep it near 300 ms.
 */
export function StaggerList({
  items = ITEMS,
  interval = 0.06,
  delay = 0,
  transition = { duration: 0.36, ease: [0.16, 1, 0.3, 1] },
  paused = false,
}: StaggerListProps) {
  const [scope, animate] = useAnimate<HTMLUListElement>()
  const reduce = useReducedMotionConfig()
  const controls = useRef<AnimationPlaybackControls | undefined>(undefined)

  // Before paint, so the list never flashes in its final state first.
  useLayoutEffect(() => {
    if (paused) return controls.current?.pause()
    if (controls.current) return controls.current.play()
    // Reduced motion: the items are simply there.
    if (reduce) return
    controls.current = animate('li', { opacity: [0, 1], y: [8, 0] }, { ...transition, delay: stagger(interval, { startDelay: delay }) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [paused])
  useEffect(
    () => () => {
      controls.current?.stop()
      controls.current = undefined
    },
    [],
  )

  return (
    <ul ref={scope} className="flex w-60 max-w-full flex-col gap-1.5">
      {items.map((item) => (
        <li key={item} className="flex items-center gap-2.5 rounded-lg border border-border bg-surface-elevated px-3 py-2 text-sm text-fg">
          <span aria-hidden className="size-1.5 shrink-0 rounded-full bg-primary-emphasis" />
          {item}
        </li>
      ))}
    </ul>
  )
}
```

### `src/App.tsx` (Exemplo (App.tsx))

```tsx
import { StaggerList } from './animations/StaggerList'

export default function App() {
  return (
    <main style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 32 }}>
      
    </main>
  )
}
```

## Instruções de implementação

Implemente esse recurso no projeto atual, respeitando sua arquitetura, identidade visual, tecnologias e convenções existentes.

1. Antes de implementar, analise a estrutura do projeto de destino: framework, pasta de componentes, sistema de estilos (Tailwind, CSS Modules, CSS puro…), tokens de cor e tipografia, ícones e convenções de nome.
2. Crie o componente como componente React com TypeScript, tipando as propriedades. Use os tokens e utilitários do projeto no lugar das classes de token do THOTH (a tabela de tokens acima mostra os valores originais).
3. Reproduza o comportamento, os estados e a acessibilidade descritos acima. Quando algo não for possível na tecnologia de destino, diga o que ficou diferente.
4. Não faça refatorações desnecessárias e não altere funcionalidades que não estejam relacionadas à tarefa.
5. Valide a implementação em execução real: teclado, leitor de tela (nomes e anúncios), 375 px e 1280 px de largura, tema claro e escuro (se o projeto tiver) e o console sem erros.

## Critérios de aceite

- Funciona com as variações e os estados descritos, com os dados reais do projeto.
- Anime transform e opacity (e filter, com moderação): não anime width, height, top ou left.
- Respeite prefers-reduced-motion: desligue ou troque por um fade curto.
- Sem erros no console; sem rolagem lateral em 375 px.
- Usa as convenções, os tokens e as dependências que o projeto já tem.
