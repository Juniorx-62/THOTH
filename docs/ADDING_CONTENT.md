# Adicionando conteúdo

O catálogo é código versionado. Cada tipo de item tem um *registry*; adicionar algo é criar o arquivo e listá-lo. Busca global, contagens, dashboard, favoritos e histórico passam a reconhecer o item automaticamente.

## Novo componente

1. Crie a pasta `src/catalog/components/<nome>/`.
2. **`Nome.tsx`**: a implementação real. Regras:
   - importe só `react`, `lucide-react`, `motion/react` (e `../_shared/floating` se for flutuante);
   - use tokens (`bg-surface`, `text-fg-muted`, `border-border`…), nunca cores fixas;
   - declare um `cx` local em vez de importar helpers do app, para o arquivo continuar copiável;
   - siga o padrão WAI-ARIA correspondente.
3. **`definition.tsx`**:

```tsx
import { defineComponent, options, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Badge } from './Badge'
import source from './Badge.tsx?raw'

interface DemoProps {
  label: string
  tone: 'neutral' | 'primary'
}

export const badgeDefinition = defineComponent<DemoProps>({
  id: 'badge',                                 // usado na URL
  name: 'Badge',
  description: 'Rótulo compacto de status.',
  category: 'buttons',                         // id de componentCategories
  tags: ['status', 'label'],
  addedAt: '2026-11-20T10:00:00Z',             // ordena “Recently added”
  files: [{ name: 'Badge.tsx', source }],      // fonte REAL via ?raw
  reference: { label: 'Origem do padrão', url: 'https://…' },
  defaultProps: { label: 'New', tone: 'primary' },
  controls: {                                  // gera o painel de propriedades
    label: { type: 'text', label: 'Label' },
    tone: { type: 'segmented', label: 'Tone', options: options('neutral', 'primary') },
  },
  variants: [{ name: 'Neutral', props: { tone: 'neutral' } }],
  states: [{ name: 'Long text', props: { label: 'Waiting for review' } }],
  Preview: ({ label, tone }) => <Badge tone={tone}>{label}</Badge>,
  usage: (p) => `import { Badge } from './Badge'\n\n` + jsx('Badge', { tone: p.tone }, { defaults: { tone: 'neutral' }, children: p.label }),
  a11y: ['Não use cor como único indicador de status.'],
})
```

4. Registre em `src/catalog/components/registry.ts`.
5. *(Opcional)* Adicione um `App.tsx` executável em `src/catalog/components/sandbox-apps.ts` para o botão **Open in Code Playground**.
6. Se o componente também for usado pelo app, reexporte-o em `src/components/ui/index.ts`.

Tipos de controle: `text`, `number` (`min`/`max`/`step`/`unit`), `boolean`, `select`, `segmented` e `color` (opções de token renderizadas como amostras).

> Use `useSyncedState(prop)` dentro de `Preview` para estados internos da demo (ex.: `checked`) que devem reiniciar quando o controle muda.

## Nova categoria

Adicione em `componentCategories` (ou `animationCategories`) em `src/catalog/categories.ts`, com `id`, `name`, `description` e um ícone Lucide. Os filtros, o dashboard e a busca já a incluem.

## Nova animação

Crie ou edite um arquivo em `src/catalog/animations/definitions/` e registre em `src/catalog/animations/registry.ts`.

```tsx
function Pop({ params, playing, iteration, loop }: AnimationDemoProps) {
  const scope = useTimeline(
    (animate) => animate('[data-subject]', { scale: [0.8, 1], opacity: [0, 1] }, { ...toTransition(params), ...loopOptions(loop) }),
    { playing, iteration, loop, params },
  )
  return <div ref={scope}><Specimen data-subject /></div>
}

export const pop = defineAnimation({
  id: 'pop',
  name: 'Pop',
  description: '…',
  category: 'entrance',
  tags: ['scale'],
  addedAt: '2026-11-20T10:00:00Z',
  engine: 'motion',              // ou 'css'
  trigger: 'timeline',           // 'hover' | 'press' | 'scroll' para demos interativas
  supportsSpring: true,
  defaults: { duration: 300, delay: 0, easing: 'emphasized', bounce: 0.3 },
  controls: { bounce: { type: 'number', label: 'Spring bounce', min: 0, max: 0.8, step: 0.05 } },
  Demo: Pop,
  code: (p) => `<motion.div animate={{ scale: 1 }} transition={${transitionCode(p)}} />`,
})
```

- `useTimeline` liga a demo ao Play/Pause/Restart/Loop do laboratório.
- Para CSS, use `cssAnimation(name, params, loop, playing)` e `key={iteration}`.
- `code(params)` precisa refletir os parâmetros atuais, porque é isso que o usuário copia.

## Novo layout

1. Crie `src/catalog/layouts/screens/Nome.tsx` com `export default`. Use `@container` e as variantes `@md:` / `@3xl:` (não `md:`) para responder à largura do frame. Peças compartilhadas estão em `layouts/parts.tsx`.
2. Registre em `src/catalog/layouts/registry.ts` com `defineLayout({ …, structure, grid, Component, files })`, importando a fonte com `?raw`.

## Exemplo do Code Playground

Adicione um objeto em `src/catalog/examples/registry.ts`:

```ts
{ id: 'meu-exemplo', title: '…', description: '…', mode: 'react' | 'html', tags: [], files: [{ name: 'App.tsx', content: '…' }] }
```

No modo React, `App.tsx` precisa ter `export default`. Imports bare são resolvidos no esm.sh.

## Referências

- **Pela UI:** Inspiration → **New reference** (ou `n`). Aceita upload, colagem (Ctrl/⌘ V) e URL de imagem.
- **Como conteúdo inicial:** edite `src/data/seed/references.ts`. Ele só é usado em instalações novas ou após um reset. Os itens recebem `seeded: true` e podem ser removidos em Settings.

## Fontes de referência

- **Nova capacidade observada numa fonte:** adicione um item em `src/catalog/sources/capabilities.ts`, com `sources` (o nome e o caminho em cada projeto), `status`, `priority`, `strategy` e, se já existir algo equivalente no THOTH, `thoth: [c('id')]`.
- **Componente novo reconstruído a partir de uma fonte:** depois de registrar o componente, aponte a capacidade para ele (`thoth`) e mude o `status` para `covered`. O detalhe do componente passa a mostrar "In the source projects".
- **Nova ficha de tela:** adicione em `src/catalog/sources/screens.ts`. Uma captura só entra se a fonte rodar sem ser alterada e sem dados reais. Salve-a em `public/sources/<fonte>/`.
- **Nunca** importe código, CSS ou arquivos dos diretórios de origem em tempo de execução, e nunca copie código literal sem a autorização registrada (ver `docs/reference-ecosystem/integration-strategy.md`).

## Marca e tokens

Edite `brand/tokens/source.ts` ou `brand/geometry.ts` e rode:

```bash
bun run brand
```
