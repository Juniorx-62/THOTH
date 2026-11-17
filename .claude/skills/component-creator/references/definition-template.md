# Modelo de `definition.tsx`

Baseado no contrato real (`ComponentDefinition<P>` em `src/catalog/types.ts`, auxiliares em `src/catalog/define.ts`) e nas definições recentes. Modelos para abrir e imitar: `rating/definition.tsx` (campo com estado na demo), `compare-slider/definition.tsx` (mídia, demo com SVG por tokens), `image-accordion/definition.tsx` (dados com fotos e ícones).

```tsx
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'          // a definição pode usar ~/: ela não é copiada nem exportada
import { Nome } from './Nome'

/** Propriedades do PAINEL: o que a pessoa ajusta na prévia (não precisam ser as do componente). */
interface NomeDemoProps {
  size: 'sm' | 'md' | 'lg'
  tone: 'neutral' | 'primary'
  label: string
  disabled: boolean
  max: number
  start: number
}

/**
 * Demo com estado próprio: o valor muda com a interação e volta a `start` quando
 * esse controle muda (useSyncedState compara por conteúdo; veja rating/definition.tsx).
 */
function NomeDemo({ start, ...props }: NomeDemoProps) {
  const [value, setValue] = useSyncedState(start)
  return <Nome {...props} value={value} onValueChange={setValue} />
}

export const nomeDefinition = defineComponent<NomeDemoProps>({
  id: 'nome-em-kebab',                       // URL e chave de dados guardados: não muda depois de publicado
  name: 'Nome em português',                 // docs/TEXTOS.md; o nome técnico vem do arquivo de entrada
  description: 'Primeira frase completa que diz o que é e quando usar. Ela vira a meta description (160 caracteres).',
  category: 'inputs',                        // id de componentCategories
  tags: ['termo em português', 'sinônimo', 'english term'],  // a busca usa as tags
  addedAt: '2026-11-18T10:00:00Z',           // ISO; ordena "Adicionados recentemente"
  files: [
    { name: 'Nome.tsx', path: 'components/nome-em-kebab/Nome.tsx' },  // entrada primeiro
    // + todo arquivo do catálogo importado (../_shared/floating, ../button/Button…)
  ],
  reference: { label: 'WAI-ARIA APG: <padrão>', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/…' },
  defaultProps: { size: 'md', tone: 'primary', label: 'Rótulo', disabled: false, max: 5, start: 0 },  // só primitivos
  controls: {
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    tone: { type: 'segmented', label: 'Cor', options: options('neutral', 'primary') },
    label: { type: 'text', label: 'Texto' },
    disabled: { type: 'boolean', label: 'Desativado', description: 'Frase curta que explica o efeito' },
    max: { type: 'number', label: 'Máximo', min: 3, max: 10, step: 1 },
    start: { type: 'number', label: 'Valor inicial', min: 0, max: 10, step: 1 },
  },
  variants: [
    { name: 'Neutro', props: { tone: 'neutral' } },
    { name: 'Grande', description: 'Para áreas de destaque', props: { size: 'lg' } },
  ],
  states: [
    { name: 'Desativado', props: { disabled: true } },
    { name: 'Texto longo', props: { label: 'Um rótulo bem mais longo que o normal para ver a quebra' } },
  ],
  layout: 'center',
  Preview: (props) => <NomeDemo {...props} />,
  usage: (p) =>
    `import { useState } from 'react'\nimport { Nome } from './Nome'\n\nconst [valor, setValor] = useState(${p.start})\n\n` +
    jsx('Nome', { size: p.size, tone: p.tone, label: p.label, disabled: p.disabled, max: p.max, value: raw('valor'), onValueChange: raw('setValor') }, {
      defaults: { size: 'md', tone: 'neutral', disabled: false, max: 5 },   // os padrões DO COMPONENTE: somem do trecho
    }),
  a11y: [
    'O que o Tab alcança e o que as setas, Home, End, Enter, Espaço e Esc fazem.',
    'O que o leitor de tela anuncia (papel, nome, estado) e quando.',
    'O que muda com movimento reduzido.',
  ],
})
```

## Controles

| `type` | Campos | Valor em `defaultProps` |
| --- | --- | --- |
| `text` | `label`, `placeholder?`, `description?` | string |
| `number` | `label`, `min`, `max`, `step?`, `unit?` (`'px'`, `'%'`, `'ms'`), `description?` | número dentro de `min`…`max` |
| `boolean` | `label`, `description?` | boolean |
| `select` | `label`, `options`, `description?` | um dos `value` |
| `segmented` | `label`, `options` (poucas e curtas), `description?` | um dos `value` |
| `color` | `label`, `options` (tons de token, mostrados como amostras) | um dos `value` |

- `options('sm', 'md')` gera rótulos em português pelo dicionário de `define.ts` ("Pequeno", "Médio"). Valor fora do dicionário: passe `{ value, label }`. `toneOptions(...)` faz o mesmo para tons.
- Rótulos e descrições em português, sem travessão. A descrição explica o efeito quando o rótulo não basta ("Só vale com a curva Mola").
- Controle sem efeito visível na prévia é proibido: ou ele muda algo, ou sai.
- Propriedade sem controle é aceita (aparece só em variações e estados), mas cada controle precisa de uma chave em `defaultProps`.

## `Preview`

- Recebe as propriedades do painel. Dados e peças só da demonstração ficam na definição (o arquivo do componente continua limpo).
- Estado interno que deve reiniciar quando um controle muda: `useSyncedState(prop)`. Comportamento que só roda ao montar (passeio de introdução, posição inicial): troque a `key` do componente quando os controles relevantes mudarem (veja `compare-slider/definition.tsx`).
- `useId()` para ids: a mesma prévia aparece no cartão, na página, nas variações e na Área de testes.
- Nada de `Date.now()` ou `Math.random()` na renderização (SSR): datas fixas ou calculadas em efeito.
- Fotos com o caminho absoluto de `public/` (`'/fotos/pessoas/ana.webp'`), `alt` em português, `width`, `height`, `loading="lazy"`, `decoding="async"`.
- A prévia padrão também aparece reduzida e inerte no cartão da lista: ela precisa se explicar sem interação.

## `usage` e `jsx()`

`jsx(tag, props, { defaults, children, multiline })` (`src/lib/code/jsx.ts`) omite propriedades iguais aos padrões e `false` sem padrão. `raw('expressão')` escreve a expressão sem aspas (`value={valor}`). As linhas de import do topo viram o cabeçalho do "Como usar" e, sem `App.tsx` no mapa de exemplos, também o exemplo da exportação: importe só da entrada (`./Nome`).

## Exemplo executável (`App.tsx` do mapa `…Sandbox`)

```ts
'nome-em-kebab': wrap(
  `import { useState } from 'react'\nimport { Nome } from './Nome'`,
  `      <div className="w-full max-w-md">
        <Nome label="Rótulo" value={valor} onValueChange={setValor} />
      </div>`,
  `  const [valor, setValor] = useState<number>(0)`,
),
```

Regras: `export default function App` (o `wrap` já faz), estados tipados, imports só de arquivos listados em `files` e de pacotes permitidos, cabe em 375 px, ações de demonstração com `console.log('…')` em português, sem chamadas de rede.
