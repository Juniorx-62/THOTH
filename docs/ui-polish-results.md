# THOTH — Resultados do polimento visual (Fase 2)

Este documento complementa a [auditoria](./ui-polish-audit.md). Os screenshots estão em [`docs/ui-polish/before/`](./ui-polish/before/) e [`docs/ui-polish/after/`](./ui-polish/after/), com o mesmo número para a mesma tela.

## Resumo

| Prioridade | Encontrados | Corrigidos | Mantidos (com justificativa) |
| --- | --- | --- | --- |
| P0 | 1 | 1 | 0 |
| P1 | 8 | 8 | 0 |
| P2 | 11 | 9 | 2 |
| P3 | 4 | 0 | 4 |

Identidade preservada: mesmo logotipo, paleta, fontes e componentes. Nenhuma funcionalidade removida e nenhuma dependência nova.

## Antes / depois

| Tela | Antes | Depois |
| --- | --- | --- |
| Dashboard 1440 | ![](./ui-polish/before/01-dashboard-1440.jpg) | ![](./ui-polish/after/01-dashboard-1440.jpg) |
| Detalhe de componente 1440 | ![](./ui-polish/before/03-component-detail-1440.jpg) | ![](./ui-polish/after/03-component-detail-1440.jpg) |
| Animation Lab 1440 | ![](./ui-polish/before/05-animation-lab-1440.jpg) | ![](./ui-polish/after/05-animation-lab-1440.jpg) |
| Inspiration 1440 | ![](./ui-polish/before/08-inspiration-1440.jpg) | ![](./ui-polish/after/08-inspiration-1440.jpg) |
| Detalhe de componente 390 | ![](./ui-polish/before/11-component-detail-390.jpg) | ![](./ui-polish/after/11-component-detail-390.jpg) |
| Inspiration 390 | ![](./ui-polish/before/12-inspiration-390.jpg) | ![](./ui-polish/after/12-inspiration-390.jpg) |

Também capturados depois: `13-dashboard-1920.jpg` e `14-library-768.jpg`.

---

## Problemas corrigidos

### P0

**0.1 Cards do Animation Lab vazios.** As demos de entrada ficavam pausadas no primeiro quadro (`opacity: 0`).
- **Causa:** a primeira tentativa (pular para o último quadro com `complete()`) não funcionava com `repeat: Infinity`. A pausa do Motion também não segura animações WAAPI que ainda estão no `delay`: elas correm até o fim e congelam invisíveis.
- **Correção** (`useTimeline` em `src/catalog/animations/runtime.ts`): enquanto a demo está em repouso, **nenhuma animação é criada**. O markup natural de cada sujeito já é o quadro de repouso visível (fim de uma entrada, início de uma saída). Ao voltar ao repouso, os estilos inline originais são restaurados.
- **Também ajustados:** os cards só usam loop durante o hover; Typewriter e Counter mostram o texto e o valor completos em repouso.
- **Verificado:** 26/26 cards com o sujeito visível (opacity 1, sem animações ativas em repouso).

### P1

| # | Correção | Arquivos |
| --- | --- | --- |
| 1.1 | Novo token `text-3xs` (10/14 px) para kbd e micro-contadores. `text-[11px]` ×25 → `text-2xs`; `text-[10px]` ×12 → `text-3xs`; 4 trackings arbitrários → `tracking-inscription`. **Hoje há 0 valores tipográficos arbitrários no código.** | `brand/tokens/source.ts`, 27 arquivos |
| 1.2 | O Dashboard passou a usar o mesmo `PageHeader` das outras páginas: título de 22 px (antes 28), data como eyebrow, ações rápidas numa linha, sem card. O conteúdo útil subiu cerca de 200 px. | `src/routes/index.tsx` |
| 1.3 | `SectionHeader` agora tem um só nível (título `text-md`, alinhado ao centro com a ação); a eyebrow saiu de 9 seções. A inscrição volta a marcar só o nível de página e os metadados. | `PageHeader.tsx` e 3 rotas |
| 1.4 | No detalhe, preview e código começam e terminam na mesma linha: no `xl`, o painel de código é posicionado em absoluto e preenche a altura do palco, com rolagem interna. As variantes vão para baixo das duas colunas. | `routes/components/$componentId.tsx`, `CodePanel.tsx` |
| 1.5 | Toolbar do Inspiration no mobile: busca em largura total; categoria e favoritos numa linha; ordenação e visualização em outra. Todos os controles com `h-control-md` (antes o Sort usava `sm`, mais baixo que os vizinhos). | `routes/inspiration.tsx` |
| 1.6 | Tags: no máximo 10 com "+N more" no desktop (uma linha), faixa com rolagem horizontal no mobile (antes 5 linhas, ~200 px). | `routes/inspiration.tsx` |
| 1.7 | Cards da Library, do Animation Lab, de Layouts e do Inspiration com `p-4` e descrição em `text-sm` (13 px, `line-clamp-2`). | 4 arquivos |
| 1.8 | Canvas responsivo: `clamp(240px, 30vw + 120px, 360px)` no detalhe (Playground e Animation Lab com equivalentes). No mobile, os rótulos VARIANTS/STATES ficam acima dos chips, e a ordem é preview → variantes → código (via `order`). | `ComponentParts.tsx`, 3 rotas |

### P2

| # | Correção |
| --- | --- |
| 2.1 | O host deixou de aparecer duas vezes nos cards de referência sem screenshot. |
| 2.2 | Removido o `Kbd` de dentro do botão primário "New reference"; o atalho aparece no tooltip. |
| 2.3 | As dicas de teclado do Animation Lab só aparecem a partir de `lg`, para não deixar linha solta em 1024. |
| 2.4 | Engine e duração juntos num único badge ("Motion · 420ms"). |
| 2.5 | Tokens de altura de controle `--spacing-control-sm/md/lg` (28/32/40 px), usados por Button, CopyButton, Input, Select, Tabs, Combobox, Pagination, SectionHeader e o grupo de visualização. |
| 2.6 | O header ganha `shadow-sm` só depois de rolar, separando-se do conteúdo sem pesar em repouso. |
| 2.7 | Contagens da sidebar com `text-2xs leading-none tabular-nums`, centradas na linha do rótulo. |
| 2.8 | A demo do Copy Button usa um comando curto e não quebra mais no card. |
| 2.9 | Cabeçalhos de tabela (DataTable, Permissions) usam `tracking-inscription`, igual ao resto (coberto por 1.1). |
| 2.11 | Botão de fechar do Dialog alinhado à primeira linha do título (`-mt-0.5`). |

## Alterações tipográficas (resumo)

| Papel | Antes | Depois |
| --- | --- | --- |
| Título do Dashboard | 28 px, em card | 22 px (`text-xl`), igual às outras páginas |
| Títulos de seção | eyebrow 11 px + título 16 px | título 16 px (`text-md`) |
| Descrição de card | 12 px | 13 px (`text-sm`) |
| Rótulos técnicos | 11 px com tracking 0,06 / 0,08 / 0,1 / 0,12em | `text-2xs` + `tracking-inscription` (0,12em) |
| Kbd e micro-contadores | `text-[10px]` | `text-3xs` (token) |

## Alterações de espaçamento e dimensões

- Padding de card unificado em 16 px.
- Alturas de controle centralizadas em tokens; `SectionHeader` com altura mínima de controle, para alinhar ações.
- Canvas de preview com altura fluida.
- Detalhe de componente: `gap-x-6 gap-y-4` no grid; seções inferiores com `mt-12` e `gap-10` (antes `mt-10`/`gap-8`, apertado depois do bloco principal, que ficou maior).

## Responsividade (validação)

Verificação automatizada de overflow horizontal em **13 rotas × 5 larguras** (390, 768, 1024, 1366, 1920): **65/65 sem overflow**. Revisão visual feita a 1920, 1440, 1366, 1024, 768 e 390.

## Validação técnica

- `bun run typecheck`: sem erros.
- `bun run build`: client e SSR OK.
- Console: 0 erros numa aba limpa, navegando por Dashboard, Design System, Layout, Playground, Settings e Library.

## Problemas que permaneceram (com justificativa)

| # | Item | Por quê |
| --- | --- | --- |
| 2.10 | Ícones de 32 px no histórico × 16 px nos atalhos de categoria | Papéis diferentes (item de lista × atalho de filtro); unificar perderia hierarquia. |
| P2 extra | Thumbnails da Layout Gallery com área vazia em telas curtas | Representam a página real a 1280×640; recortar seria enganoso. |
| 3.1–3.4 | Itens opcionais (Settings em 3 colunas, carregamento do editor só em dev, quebra do botão Favorite a 1024, proporção dos thumbnails) | Baixo impacto; ficam registrados para uma próxima rodada. |

## Limitação da validação

A reprodução de **tempo** das animações (play, pause, restart) não pôde ser revalidada visualmente nesta sessão: o painel do navegador estava oculto e o `requestAnimationFrame` entregava 0 quadros, então nenhum relógio de animação avançava. A estrutura foi verificada (a animação é criada ao dar play, retirada no repouso, e o restart recria). Vale conferir com o painel visível, ou no navegador, abrindo um card e uma página de detalhe.
