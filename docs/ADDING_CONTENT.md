# Adicionando conteúdo

O catálogo é código versionado. Cada tipo de item tem um *registry*: adicionar algo é criar o arquivo e listá-lo. Depois, `npm run catalog:index` atualiza o índice leve, e a busca global, as contagens, a tela inicial, os favoritos e o histórico passam a reconhecer o item. `npm run verify` confere tudo (ids, categorias, arquivos, pares com o Kit).

Todo texto que aparece na tela (nome, descrição, rótulos dos controles, conteúdo das demonstrações) é escrito em português do Brasil, para quem não é da área. Siga o guia [TEXTOS.md](TEXTOS.md) antes de escrever.

## Novo componente

1. Crie a pasta `src/catalog/components/<id>/`, com a implementação e o seu `definition.tsx` (nos primeiros lotes, componentes parecidos dividiam um `definition.tsx`; não faça mais assim).
2. **`Nome.tsx`**: a implementação real, que é o código que as pessoas copiam. Regras:
   - importe só `react`, `react-dom` (portais), `@hugeicons/react` + `@hugeicons/core-free-icons` (ícones: `<HugeiconsIcon icon={Search01Icon} className="size-4" aria-hidden />`), `motion/react` e outros arquivos do catálogo por caminho relativo (`../_shared/floating`, `../button/Button`). Nunca `~/…`: a exportação segue os imports relativos e leva os arquivos junto, nas mesmas pastas;
   - use tokens (`bg-surface`, `text-fg-muted`, `border-border`…), nunca cores fixas. Um utilitário, variante ou animação nova que o componente use vai em `src/styles/catalog.css`, que entra no `thoth-theme.css` exportado (a validação aponta classes que o THOTH gera e o projeto exportado não);
   - declare um `cx` local em vez de importar helpers do app, para o arquivo continuar copiável;
   - siga o padrão WAI-ARIA correspondente e escreva os textos padrão em português (`aria-label="Fechar"`, "Carregando…").
3. **`definition.tsx`**:

```tsx
import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Badge } from './Badge'

interface DemoProps {
  label: string
  tone: 'neutral' | 'primary'
}

export const badgeDefinition = defineComponent<DemoProps>({
  id: 'badge',                                 // usado na URL
  name: 'Selo',                                // nome em português; o nome no código vem do arquivo
  description: 'Rótulo curto de situação.',
  category: 'badges',                          // id de componentCategories
  tags: ['situação', 'rótulo', 'badge'],
  addedAt: '2026-11-20T10:00:00Z',             // ordena "Adicionados recentemente"
  files: [{ name: 'Badge.tsx', path: 'components/badge/Badge.tsx' }], // caminho em src/catalog; o texto carrega sob demanda
  reference: { label: 'Origem do padrão', url: 'https://…' },
  defaultProps: { label: 'Novo', tone: 'primary' },
  controls: {                                  // gera o painel de propriedades
    label: { type: 'text', label: 'Texto' },
    tone: { type: 'segmented', label: 'Cor', options: options('neutral', 'primary') },
  },
  variants: [{ name: 'Neutro', props: { tone: 'neutral' } }],
  states: [{ name: 'Texto longo', props: { label: 'Aguardando revisão' } }],
  Preview: ({ label, tone }) => <Badge tone={tone}>{label}</Badge>,
  usage: (p) => `import { Badge } from './Badge'\n\n` + jsx('Badge', { tone: p.tone }, { defaults: { tone: 'neutral' }, children: p.label }),
  a11y: ['Não use a cor como único indicador da situação.'],
})
```

   `files` lista o arquivo de entrada primeiro e **todos** os arquivos do catálogo que ele importa (`../dialog/Dialog`, `../_shared/focus`…): o Editor de código só recebe os listados, e `check:catalog` acusa o que faltar.
4. Registre em `src/catalog/components/registry.ts`. Os arquivos de lote (`registry-extra-*.ts`) continuam valendo para as peças que já estão neles; não crie novos. A ordem dentro de cada categoria não vem do registry: é a lista `order` da categoria em `src/catalog/categories.ts` (ADR 0024). Ponha o id da peça nova no lugar certo dessa lista; quem não está nela vai para o fim da categoria e o `check:catalog` avisa.
5. Adicione um `App.tsx` executável em `sandbox-apps.ts` (ou no `…Sandbox` do lote). Ele abre no **editor de código** e é o exemplo da exportação React (e o que a validação compila): precisa passar no TypeScript estrito (`useState<Date | null>(null)`, não `useState(null)`) e caber em 375 px (`max-w-full` junto de larguras fixas). Sem ele, o exemplo é montado a partir de `usage`.
6. Se o componente também for usado pelo app, reexporte-o em `src/components/ui/index.ts`.
7. Se o Orthos UI tiver o mesmo padrão, ligue os dois em `src/features/export/counterparts.ts` (veja [Exportação](#exportação-react-html-e-markdown-para-ia)).
8. Rode `npm run catalog:index` e `npm run verify`.

Tipos de controle: `text`, `number` (`min`/`max`/`step`/`unit`), `boolean`, `select`, `segmented` e `color` (opções de token mostradas como amostras).

- `options('sm', 'md')` gera os rótulos em português a partir de um dicionário em `src/catalog/define.ts` ("Pequeno", "Médio"). Para um valor fora do dicionário, passe `{ value, label }` direto.
- Use `useSyncedState(prop)` dentro de `Preview` para estados internos da demo (ex.: `checked`) que devem reiniciar quando o controle muda.
- Cada página de componente roda uma **verificação automática de acessibilidade** na prévia (nomes de botões, rótulos de campos, `alt`, foco, ids repetidos). Um componente novo deve sair sem pontos para revisar.
- **Fotos reais:** quando a demo mostra uma pessoa, um produto, um lugar ou uma capa, use uma foto de verdade em `public/fotos/<categoria>/` (WebP, no dobro do tamanho em que aparece) e anote fotógrafo e link em `public/fotos/CREDITOS.md`. A URL vai nos dados ou nas propriedades da demo (nunca importada no JS), com `width`, `height`, `loading="lazy"`, `decoding="async"` e `alt` em português.

## Nova categoria

Adicione em `componentCategories` (ou `animationCategories`) em `src/catalog/categories.ts`, com `id`, `name`, `description`, um ícone do Hugeicons (`icon: Search01Icon`, importado de `@hugeicons/core-free-icons`) e `order`, a lista dos ids das peças na ordem em que aparecem. A posição na lista de categorias é a ordem em que elas aparecem, e a de "Todos" a segue. Os filtros, a tela inicial e a busca já a incluem. Evite categoria com uma peça só: o `check:catalog` avisa. Categorias de modelos de tela são as de `layoutCategories`, com o nome como `id` (é o texto que o modelo guarda em `category`). Ao juntar ou renomear uma categoria, mantenha o id que sobrar e troque os usos do que sumiu: um `?category=` antigo cai em "Todos".

## Nova animação

Crie ou edite um arquivo em `src/catalog/animations/definitions/` e registre em `src/catalog/animations/registry.ts`. Declare em `settings` os ajustes básicos que o código usa (duração, atraso, curva): o painel, o código e o Markdown para IA mostram só esses.

**A prévia executa o código que a pessoa copia.** A definição não escreve uma demo e um código lado a lado: ela recebe uma fonte de `src/catalog/animations/source.tsx`, que gera os dois ([DECISIONS/0010](DECISIONS/0010-animacoes-de-uma-fonte-so.md)).

```tsx
export const pop = defineAnimation({
  id: 'pop',
  name: 'Surgir com pulo',
  description: '…',
  category: 'entrance',
  tags: ['escala', 'scale'],
  addedAt: '2026-11-20T10:00:00Z',
  engine: 'motion',              // ou 'css'
  trigger: 'timeline',           // 'hover' | 'press' | 'drag' | 'scroll' para demos interativas
  // gestures: ['hover'],        // só se a demo toca sozinha e também reage ao mouse (regra abaixo)
  supportsSpring: true,
  defaults: { duration: 300, delay: 0, easing: 'emphasized', bounce: 0.3 },
  controls: { bounce: { type: 'number', label: 'Elasticidade da mola', min: 0, max: 0.8, step: 0.05 } },
  ...fromSpec((p) => ({ keyframes: { scale: [0.8, 1], opacity: [0, 1] }, transition: toTransition(p) })),
})
```

| Fonte | Quando | O que a prévia faz | O que o código mostra |
| --- | --- | --- | --- |
| `fromSpec(p => spec, stage?)` | valores do Motion num elemento: entrada (`keyframes`), `whileHover`, `whileTap` | toca o spec com Reproduzir, Pausar, Reiniciar e Repetir | o mesmo `<motion.x … />`, que a exportação React transforma em componente |
| `fromCss({ css, html })` | keyframes e transições em CSS | renderiza esse HTML com esse CSS, restrito à prévia; o laboratório só pausa e reinicia | o CSS; a exportação HTML é uma página pronta e a React ganha o exemplo em JSX |
| `fromFile({ source, Component, props, … })` | estado, ponteiro, tempo, cascatas, saídas | renderiza o componente de `interactive/<Nome>.tsx` com `props(p)` | o arquivo do componente com `props(p)` escrito como valores padrão |

- `stage` (e `Frame`, no `fromFile`) põem só o palco da prévia: conteúdo, classes de layout, moldura. Valor animado sempre entra na fonte.
- No `fromFile`, cada propriedade de `props(p)` precisa de uma linha `  nome = valor,` nos parâmetros do componente (o `check:catalog` falha se faltar), e o arquivo só importa pacotes. O texto vem de `lazySource(() => import('../interactive/Efeito.tsx?raw'))`: só é baixado quando a página do efeito abre. Componente que toca sem parar recebe `paused` (o Pausar do laboratório).
- No `fromCss`, cores por token com reserva (`var(--color-primary-emphasis, #3f63e6)`): a prévia segue o tema e o arquivo exportado funciona sozinho. O bloco `@media (prefers-reduced-motion: reduce)` fica no CSS.
- Duração, Atraso e Curva entram pela fonte: `toTransition(p)` no Motion (o código imprime o mesmo objeto) e `cssEasing(p.easing)`, `p.duration` e `p.delay` no CSS.
- Na lista de animações, cada cartão toca a demo uma vez quando aparece na tela e repete enquanto o mouse estiver em cima. Se uma execução dura mais que `delay + duration` (listas em cascata, digitação), informe `cycle: (p) => …` em milissegundos. Se a animação é contínua por natureza (fundos, carregamento), use `continuous: true`.

### Regra: se a demo reage ao mouse, ela reage também no cartão da lista

Na lista de animações, o cartão inteiro é um link para a página da animação. Ele só entrega o mouse à demo quando a definição declara um gesto; sem isso, a demo fica inerte embaixo do link: passar o mouse, clicar ou arrastar nela não faz nada, e o clique abre a página. Toda animação nova segue isto:

- **Demo que só se move com um gesto:** use o gesto como `trigger` (`'hover'`, `'press'`, `'drag'` ou `'scroll'`). O cartão mostra a dica ("Passe o mouse no exemplo", "Arraste no exemplo"…).
- **Demo que toca sozinha (`trigger: 'timeline'`) e também reage ao ponteiro** (desacelera ou pausa com o mouse em cima, se arrasta, tem itens que crescem ou que se clicam): declare em `gestures` tudo o que ela aceita. O primeiro gesto da lista dá a dica do cartão, e a demo continua tocando sozinha. Exemplos: `gestures: ['drag', 'hover']` no letreiro em curva (`path-marquee`) e `gestures: ['hover']` no letreiro rolante (`marquee`), que pausa com o mouse em cima.
- **O gesto precisa funcionar de verdade na demo**, e não só no código exportado. Duas armadilhas já vistas:
  - `cssAnimation` grava `animation-play-state` no próprio elemento, e esse estilo vence classes: uma pausa por classe só vale com `!` no fim (`group-hover:[animation-play-state:paused]!`).
  - Cópias repetidas de conteúdo (letreiros) ficam fora do leitor de tela com `aria-hidden` e fora do Tab com `tabIndex={-1}` nos elementos focáveis, nunca com `inert`: `inert` também faz a cópia ignorar o mouse e o clique.
- **Confira no navegador:** em `/animations?category=<categoria>`, pare o mouse sobre o cartão e use o gesto na demo. Ela precisa responder como na página dela, sem abrir a página. O inspetor da skill `thoth-standards` (`node .claude/skills/thoth-standards/scripts/inspect-element.mjs animation:<id>`) avisa em "Gestos no cartão" quando uma demo automática parece reagir ao ponteiro e não declara `gestures`.
- **No Orthos UI** a regra é a mesma, com a lista `GESTURES` (seção [Orthos UI](#kit-html-componentes-em-html-css-e-js-puro)). Nos Componentes, não: o cartão mostra a peça parada e o lugar de testar é a página dela e a Área de testes.

## Novo modelo de tela

1. Crie `src/catalog/layouts/screens/Nome.tsx` com `export default`. Use `@container` e as variantes `@md:` / `@3xl:` (não `md:`) para responder à largura da moldura. Peças compartilhadas estão em `layouts/parts.tsx`.
2. Registre em `src/catalog/layouts/registry.ts` com `defineLayout({ …, structure, grid, Component, files })`, com `files: [{ name: 'Nome.tsx', path: 'layouts/screens/Nome.tsx' }]` (e `parts.tsx`, quando a tela usa, via `withParts`).

## Exemplo do Editor de código

Adicione um objeto em `src/catalog/examples/registry.ts`:

```ts
{ id: 'meu-exemplo', title: '…', description: '…', mode: 'react' | 'html', tags: [], files: [{ name: 'App.tsx', content: '…' }] }
```

No modo React, `App.tsx` precisa ter `export default`. Imports sem caminho (`motion/react`) são resolvidos no esm.sh.

## Orthos UI (componentes em HTML, CSS e JS puro)

O Orthos UI vem da biblioteca Orthos UI e é importado, não escrito à mão: peças novas e correções são feitas no projeto Orthos UI, com as regras de lá (skill `html-kit-creator`). Para trazer uma versão nova:

```bash
npm run kit:import -- C:/caminho/para/orthos-ui
```

```bash
npm run kit:thumbs
```

- `kit:import` abre o site de documentação do Orthos UI num Chrome sem janela e grava `public/kit/orthos.{css,js}`, as fotos usadas pelas demos, `src/catalog/kit/items.json` (lista) e `src/catalog/kit/data/<id>.json` (detalhe de cada componente). A pasta de origem só é lida.
- `kit:thumbs` gera as miniaturas da lista nos temas claro e escuro, em dobro da resolução para ficarem nítidas em telas retina. Passe ids para gerar só alguns (`npm run kit:thumbs -- menu dialog`).
- **Peça animada que reage ao mouse:** a regra das animações vale aqui ([se a demo reage ao mouse, ela reage também no cartão](#regra-se-a-demo-reage-ao-mouse-ela-reage-também-no-cartão-da-lista)). O cartão mostra a demo ao vivo das peças animadas (grupo Movimento e o conjunto `ANIMATED` de `src/features/kit/KitParts.tsx`), mas só entrega o mouse a ela se o id estiver em `GESTURES`, no mesmo arquivo, com os gestos que a demo aceita (`'hover'`, `'press'`, `'drag'`; o primeiro dá a dica do cartão). Conta o efeito reagir ao ponteiro (um botão que segue o cursor, um cartão que vira no clique, uma esfera que gira ao arrastar); botões de apoio da página de demonstração (enviar um logo, tela cheia) não contam. Rolagem fica de fora: dentro do iframe do cartão, a roda do mouse continua rolando a página.
- O vídeo da demo do player não vem do Orthos UI (o de lá tem 81 MB). O THOTH usa *Floresta no outono*, montagem de 31 s em 4K com cinco vídeos do Pexels, e a capa dela, em `public/kit/assets/video/`. O `kit:import` não mexe nesses arquivos e ajusta a demo para usá-los; o `CREDITOS.md` dessa pasta diz de onde vem cada cena e como refazer a montagem.
- Os scripts usam o Chrome (ou o Edge) instalado; se ele estiver em outro lugar, defina `CHROME_PATH`.

## Exportação (React, HTML e Markdown para IA)

A exportação é montada a partir do que o item já tem, então um item novo já sai em React (ou HTML, no Kit) sem passo extra. O que você pode acrescentar:

- **Implementação HTML de um componente React:** quando um item do Orthos UI implementa o mesmo padrão, ligue os dois em `componentToKit` (ou `layoutToKit`, para telas) em `src/features/export/counterparts.ts`. Só ligue quando o item do kit cobre o comportamento principal; escreva em `note` o que muda além do visual. A página mostra o código como **equivalente, não idêntico**.
- **Implementação HTML de uma animação em CSS:** o campo `html` da definição (acima).
- **Dependências:** os pacotes vêm dos imports. A versão sai de `KNOWN_VERSIONS` (`src/lib/code/dependencies.ts`, também usada pelo editor) e a explicação de `PACKAGE_REASON` (`src/features/export/build.ts`): um pacote novo precisa entrar nos dois.
- **Markdown para IA:** cada categoria cai num perfil (formulário, sobreposição, gráfico…) em `src/features/export/markdown.ts` (`COMPONENT_PROFILE`, `KIT_GROUP_PROFILE`, `KIT_ID_PROFILE`). Categoria nova: diga qual perfil ela usa.
- **Validação:** rode `npm run check:exports` (ou só o que mudou: `node scripts/check-exports.mjs --only=component:meu-id,kit:outro`) e faça commit do `src/features/export/report.json`. A primeira execução instala os pacotes numa pasta temporária (precisa de internet); as seguintes reaproveitam.

## Referências

- **Pela interface:** Inspirações → **Nova referência** (ou a tecla `n`). Aceita envio de arquivo, colagem (Ctrl/⌘ V) e URL de imagem.
- **Como conteúdo inicial:** edite `src/data/seed/references.ts`. Ele só é usado em instalações novas ou depois de voltar o THOTH ao padrão. Os itens recebem `seeded: true` e podem ser removidos em Configurações.

## Marca e tokens

Edite `brand/tokens/source.ts` ou `brand/geometry.ts` e rode:

```bash
npm run brand
```

## Conferir antes de publicar

```bash
npm run verify
```

Depois, conforme a mudança: `npm run check:pages` (no build de produção) para o que aparece nas páginas e `npm run check:exports` para o que sai na exportação. O que cada um cobre e quanto tempo leva está em [TESTING.md](TESTING.md).
