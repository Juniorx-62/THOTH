# Convenções de código

Base: `docs/CONVENTIONS.md`. Aqui está o que o código do catálogo realmente faz, com os motivos.

## TypeScript

- Estrito (`tsconfig.json`: `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch`, `isolatedModules`). Variável ou parâmetro sem uso quebra o `typecheck`: prefixe com `_` só quando a assinatura exige.
- Sem `any`. A exceção são os registros heterogêneos (`ComponentDefinition<any>[]`), sempre com `// eslint-disable-next-line @typescript-eslint/no-explicit-any` na linha de cima.
- Tipos públicos exportados ao lado do componente (`export interface ButtonProps`, `export type ButtonVariant`), para quem copia o arquivo.
- O exemplo `App.tsx` de cada componente é compilado com TypeScript estrito na validação: `useState<Date | null>(null)`, não `useState(null)`.

## Idioma

Identificadores e comentários de código em inglês. Tudo o que aparece na tela (nomes, descrições, rótulos, mensagens, `aria-label`, conteúdo das demos) em português do Brasil, segundo `docs/TEXTOS.md`. Valores de propriedades continuam em inglês (`variant="primary"`); o rótulo em português vem de `options()` em `src/catalog/define.ts`.

## Nomes

| Item | Padrão | Exemplo real |
| --- | --- | --- |
| Arquivo de componente | PascalCase, export nomeado | `compare-slider/CompareSlider.tsx` → `export function CompareSlider` |
| Tela | PascalCase, `export default` | `layouts/screens/Booking.tsx` |
| Hook ou utilitário | arquivo kebab-case, export camelCase | `save-bar/use-dirty.ts` → `useDirty` |
| Id do catálogo | kebab-case, estável (vira URL) | `compare-slider`, `fade-up`, `helpdesk-inbox` |
| Pasta de componente nova | igual ao id | `src/catalog/components/image-accordion/` |
| Definição | `<camelCase>Definition` | `imageAccordionDefinition` |
| Token | namespace do Tailwind | `--color-fg-muted`, `--radius-lg` |

Peças antigas agrupam várias definições num arquivo e têm id diferente da pasta (`input/` → `text-field`, `segmented/` → `segmented-control`, `tour` registrado em `context-menu/definition.tsx` como `guided-tour`). Não "conserte" isso: ids publicados não mudam. Peças novas seguem o padrão dos lotes recentes (uma pasta por componente, pasta = id).

## Arquivos de implementação do catálogo (copiáveis)

São os arquivos que `src/catalog/sources.ts` expõe: tudo em `components/**/*.{ts,tsx}` e `layouts/**/*.tsx`, menos `definition*.tsx`, `registry*.ts` e `sandbox-apps.ts`. Eles aparecem nas abas de código, vão para a exportação e abrem no editor. Por isso:

- **Imports permitidos:** `react`, `react-dom` (só `createPortal`), `@hugeicons/react`, `@hugeicons/core-free-icons`, `motion/react` e arquivos do catálogo por caminho relativo (`../_shared/floating`, `../button/Button`). Nunca `~/…`, `@brand/…`, nada de `src/lib` ou `src/components`, nenhum CSS importado.
- **`cx` local** em vez de helpers do app: `const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')`.
- **Sem estado global do app**: nada de stores, preferências, rotas ou contexto do THOTH. Preferência de movimento vem do Motion: no THOTH, `useReducedMotionConfig()` segue o `MotionConfig` que o app monta. Atenção: sem um `MotionConfig`, o padrão do Motion é `reducedMotion: "never"` e esse hook devolve `false`. Detalhes e a consequência na exportação em `.claude/skills/thoth-standards/references/accessibility.md`.
- **Classes que existem fora do THOTH**: utilitário, variante, keyframes ou token novo vai em `src/styles/catalog.css` (entra no `thoth-theme.css` exportado). Regra só do app vai em `src/styles/app.css` e não pode ser usada por componente do catálogo.

Já a `definition.tsx` não é copiada nem exportada: pode importar `~/lib/code/jsx`, `../../define`, ícones e o próprio componente, e é onde ficam os dados e as peças só da demonstração (veja `PhotoSide` e `ScreenSide` em `compare-slider/definition.tsx`).

## `files` da definição

Liste **todos** os arquivos do catálogo de que o código precisa, com a entrada primeiro:

```ts
// src/catalog/components/dialog/definition.tsx
files: [
  { name: 'Dialog.tsx', path: 'components/dialog/Dialog.tsx' },   // entrada: dá o nome técnico (techName)
  { name: 'focus.ts', path: 'components/_shared/focus.ts' },      // auxiliar que Dialog.tsx importa
],
```

Se o componente importa outro componente do catálogo, liste também esse arquivo e os auxiliares que ele importa (o fecho completo).

`path` é relativo a `src/catalog` e precisa existir no glob de `sources.ts`. A exportação acharia os arquivos sozinha (segue os imports), mas o editor de código e as abas de código usam só esta lista. O inspetor desta skill (`node .claude/skills/thoth-standards/scripts/inspect-element.mjs component:<id>`) aponta imports relativos fora da lista.

## API dos componentes

- **Controlado e não controlado**: `value` + `defaultValue` + `onValueChange`; `checked` + `onCheckedChange`; `open` + `onOpenChange`. Veja `CompareSlider.tsx` e `ImageAccordion.tsx`.
- **`className` sempre aceito e aplicado por último**, depois das classes do componente.
- **Elementos nativos** sempre que possível: `<button>`, `<dialog>`, `<input type="checkbox">`, `<fieldset>`. Botão fora de formulário com `type="button"`.
- **`ref`** como propriedade comum (React 19), como em `Button.tsx`. Componentes antigos com `forwardRef` continuam como estão.
- **Textos padrão em português** e substituíveis por propriedade (`aria-label`, rótulos), como `labels` em `CompareSlider`.
- **Sem botão sem ação e sem controle decorativo.**

## Auxiliares compartilhados (reaproveite antes de escrever outro)

| Arquivo | O que oferece |
| --- | --- |
| `components/_shared/floating.ts` | `useFloating` (posiciona, vira de lado, fica na tela), `useDismiss` (clique fora e Esc), `portalTarget` (dentro do `<dialog>` aberto ou no `<body>`; `null` no servidor) |
| `components/_shared/focus.ts` | `isTouchOnly`, `opensKeyboard`, `firstFocusable`, `initialFocus`, `openDialog` (abre `<dialog>` sem chamar o teclado virtual no toque) |
| `components/dialog/Dialog.tsx`, `button/Button.tsx`, `input/Input.tsx`… | componentes que outros componentes e telas importam por caminho relativo |

Mudou um destes? Ele é usado pelo app inteiro e por outras peças: procure os usos (`rg "_shared/floating" src`) e verifique cada um.

## Rotas, features e dados

- Páginas finas em `src/routes`; lógica e partes de cada área em `src/features/<área>`; UI genérica do app em `src/components`.
- Formato persistido mudou: incremente `version` e trate em `migrate` (`createPersistentStore`). Valores lidos do armazenamento são dados do usuário: valide antes de usar.
- Nada de dados de demonstração apresentados como métricas do usuário.
