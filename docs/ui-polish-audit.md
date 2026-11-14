# THOTH — Auditoria de polimento visual (Fase 1)

**Data:** 14/11/2026 · **Escopo:** todos os módulos, sidebar, header e componentes compartilhados · **Resoluções:** 1920×1080, 1440×900, 1366×768, 1024×768, 768×1024, 390×844 · **Temas:** escuro (padrão) e claro

Screenshots de referência ("antes") estão em [`docs/ui-polish/before/`](./ui-polish/before/).

## Método

1. Naveguei por todas as rotas, interagindo com os estados (hover, foco, aberto/fechado, vazio, erro, carregando).
2. Capturei telas a 1440×900 em todos os módulos, e a 1366, 1024 e 390 nas telas mais densas.
3. Varri o código-fonte procurando valores arbitrários (`text-[11px]`, `tracking-[…]`, paddings fora da escala), para medir a consistência de forma objetiva, sem depender só do olhar.
4. Comparei hierarquia, densidade e ritmo com Linear, Vercel e Raycast.

## Resumo

| Prioridade | Qtd. | Tema dominante |
| --- | --- | --- |
| P0 | 1 | Módulo que parece quebrado (cards do Animation Lab vazios) |
| P1 | 8 | Hierarquia inconsistente entre páginas, tipografia fora da escala, alinhamento de colunas, toolbars mobile |
| P2 | 11 | Redundâncias, densidade, proporções de canvas, pequenos desalinhamentos |
| P3 | 4 | Refinamentos opcionais |

O sistema base é sólido: alturas de controle (28/32/40 px), raios e cores são coerentes entre os componentes compartilhados. **Os problemas estão na composição das páginas e nos rótulos técnicos**, que fugiram dos tokens.

### Achado transversal: tipografia fora da escala

A escala de tokens define `text-2xs` (11 px) para inscrições e metadados, mas o código usa valores arbitrários:

| Valor | Ocorrências | Deveria ser |
| --- | --- | --- |
| `text-[11px]` | 25 | `text-2xs` |
| `text-[10px]` | 12 | um token `text-3xs` (10 px), reservado a kbd e badges internos |
| `tracking-[0.06/0.08/0.1/0.12em]` | 9 (4 valores diferentes) | `tracking-inscription` (0,12em), um só valor |

Resultado: o mesmo papel (rótulo técnico em maiúsculas) aparece com quatro espaçamentos de letra diferentes entre cabeçalhos de tabela, menus, cards e layouts.

---

## Achados

### P0 — Crítico

| # | Onde | Problema | Evidência | Impacto | Correção |
| --- | --- | --- | --- | --- | --- |
| 0.1 | Animation Lab · grade de cards | Cards de animações de **entrada** aparecem **vazios** até o hover: a demo fica pausada no primeiro quadro, que tem `opacity: 0`. Em 9 de 26 cards não se vê nada. | `05-animation-lab-1440.jpg` (Fade Up, Scale & Blur In, Directional Slide, Staggered List) | O módulo parece quebrado na primeira impressão; com movimento reduzido, os cards ficam vazios para sempre. | Mostrar um **quadro de pôster** quando a demo está pausada: o estado final para entradas, o inicial para saídas. Também na página de detalhe com movimento reduzido. |

### P1 — Importante

| # | Onde | Problema | Evidência | Impacto | Correção |
| --- | --- | --- | --- | --- | --- |
| 1.1 | Global · tipografia | 37 tamanhos arbitrários e 4 trackings diferentes para o mesmo papel (ver acima). | grep no código | Rótulos técnicos levemente diferentes de página para página; a escala perde autoridade. | Criar o token `text-3xs`; trocar `text-[11px]` por `text-2xs`; unificar rótulos em `inscription`. |
| 1.2 | Dashboard · cabeçalho | Único módulo com cabeçalho em card grande (`rounded-2xl`, 28 px de título, ~260 px de altura). A metade direita fica vazia e o motivo decorativo é quase invisível. | `01-dashboard-1440.jpg` | Inconsistente com as outras páginas (PageHeader de 22 px); empurra o conteúdo útil para baixo da dobra em 1366×768. | Usar o mesmo `PageHeader` das outras páginas (eyebrow com a data, título no tamanho padrão) com as ações rápidas abaixo, sem o card. |
| 1.3 | Seções (Dashboard, detalhe de componente) | Todo `SectionHeader` repete eyebrow e título ("HISTORY / Continue where you left off", "INSTALL / Dependencies"). | `01`, `03` | Ruído: dois níveis tipográficos dizendo a mesma coisa; a inscrição perde valor como marca da página. | Seções mostram só o título (`text-md`); a inscrição fica reservada para o nível de página e para metadados. |
| 1.4 | Detalhe de componente · preview × código | A coluna de código começa na altura da toolbar (não do canvas) e termina em ~190 px, enquanto o preview tem 360 px. | `03-component-detail-1440.jpg` | Colunas desalinhadas no topo e na base; a dupla preview/código, que é o "momento laboratório", parece desequilibrada. | A coluna de código passa a preencher a altura da coluna do preview (`self-stretch` + painel flexível com rolagem interna). |
| 1.5 | Inspiration · toolbar mobile | A 390 px, o campo de busca é espremido para cerca de 80 px ("Sea…"), e ordenação e visualização quebram para uma segunda linha desalinhada. | `12-inspiration-390.jpg` | A busca, ação principal da página, fica inutilizável no celular. | Busca em largura total no mobile; os filtros ficam numa linha própria. |
| 1.6 | Inspiration · nuvem de tags | Até 18 tags quebram em 2 linhas no desktop e em 5 no mobile (~200 px). | `08`, `12` | Empurra as referências para baixo da dobra no mobile. | Faixa com rolagem horizontal no mobile; no desktop, no máximo uma linha com "+N". |
| 1.7 | Cards (Library, Animation Lab, Layouts, Inspiration) | Padding interno variável: `p-3.5` (14 px) na Library e no Animation Lab, `p-4` em Layouts e Inspiration; descrições a 12 px (`text-xs`). | `02`, `05`, `07`, `08` | Cards de módulos irmãos com densidades diferentes; descrições pequenas cansam a leitura em listas longas. | Padronizar `p-4` e descrição em `text-sm` (13 px), com `line-clamp-2`. |
| 1.8 | Detalhe de componente e animação · mobile | O canvas mantém 360–380 px de altura mínima mesmo com conteúdo pequeno, e o rótulo "VARIANTS / STATES" com largura fixa faz os chips quebrarem com recuo. | `11-component-detail-390.jpg` | Rolagem extra sem informação; ritmo irregular. | Altura mínima responsiva (260 px no mobile); rótulo acima dos chips no mobile. |

### P2 — Refinamento visual

| # | Onde | Problema | Correção |
| --- | --- | --- | --- |
| 2.1 | Inspiration · card | O host aparece duas vezes (capa tipográfica e abaixo do título). | Manter o host só na capa quando ela for tipográfica; com screenshot, manter abaixo do título. |
| 2.2 | Inspiration · botão "New reference" | O `Kbd` claro dentro do botão azul primário fica com contraste e estilo deslocados. | Mostrar o atalho no tooltip, não dentro do botão. |
| 2.3 | Animation detail · linha de metadados | A 1024 px, as dicas "space / R" quebram para uma linha solta, sem alinhamento. | Metadados com `flex-wrap` e dicas de teclado só a partir de `lg`. |
| 2.4 | Animation Lab · badges dos cards | Três badges (gatilho, engine, duração) mais a categoria = 4 metadados numa linha de 11 px. | Juntar engine e duração num único badge mono ("Motion · 420ms"). |
| 2.5 | Controles · alturas | As alturas de 28/32/40 px são coerentes, mas estão espalhadas como `h-7/h-8/h-10` sem token próprio. | Tokens `--spacing-control-sm/md/lg`, com utilitários `h-control-*` nos controles do catálogo. |
| 2.6 | Header | O header de 52 px usa `bg-background/85` com blur. Na rolagem, o conteúdo passa por trás com contraste baixo e sem sombra de separação. | Mostrar a borda inferior (já existe) e uma sombra `xs` sutil só depois de rolar. |
| 2.7 | Sidebar · contagens | As contagens usam `text-[11px]` mono, desalinhadas da linha de base do rótulo de 13 px. | `text-2xs` + `tabular-nums` + `leading-none`, centralizado. |
| 2.8 | Copy Button · thumbnail | O comando quebra em duas linhas no card da Library. | Comando curto na demo padrão. |
| 2.9 | Tabelas (DataTable, Permissions) | Cabeçalho com `tracking-[0.06em]` em uma e `0.08em` na outra. | `inscription`. |
| 2.10 | Dashboard · listas | Ícones de 32 px nas linhas de histórico contra 16 px soltos nos atalhos de categoria: dois tratamentos para o mesmo tipo de item. | Manter os dois (são papéis diferentes), mas igualar o raio (`rounded-lg`) e a cor do ícone. |
| 2.11 | Dialog · cabeçalho | O botão de fechar usa `-mt-1 -mr-1.5` (compensação manual) e fica 2 px acima da linha do título. | Alinhar pelo centro da primeira linha do título (`items-start` + altura igual à line-height). |

### P3 — Opcional

| # | Onde | Sugestão |
| --- | --- | --- |
| 3.1 | Settings | O cartão "System" encosta na borda direita da coluna; daria para usar 3 colunas iguais com `max-w`. |
| 3.2 | Code Playground | No primeiro carregamento em dev o editor leva ~4 s (chunk lazy). Em produção é instantâneo. Sem ação. |
| 3.3 | Animation detail · 1024 | O botão Favorite quebra para baixo das tags; aceitável. |
| 3.4 | Layout Gallery | Os thumbnails têm proporção fixa de 1280×640, e telas curtas (Settings) deixam área vazia. Aceitável, porque representa a página real. |

## O que está bom (e não deve mudar)

- Alturas de controle coerentes (28/32/40) e raios por nível (controles `md`, cards `xl`).
- Ritmo de página: `PageHeader` → conteúdo, com `gap` consistente.
- Estados de foco visíveis em todos os controles, e estados vazios com o motivo do disco.
- Contraste AA em todos os pares de texto (verificado no Design System Studio).
- Sem overflow horizontal em nenhuma rota a 375/390 px (verificado por script).

## Plano da Fase 2 (ordem)

1. P0 0.1: pôster das animações.
2. P1 1.1: tokens tipográficos (`text-3xs`, inscrição única) e substituição global.
3. P1 1.2 / 1.3: cabeçalho do Dashboard e `SectionHeader` sem eyebrow.
4. P1 1.4 / 1.8: composição do detalhe (alinhamento das colunas, canvas responsivo).
5. P1 1.5 / 1.6 / 1.7: Inspiration mobile, tags e padronização de cards.
6. P2: tokens de altura de controle, header com sombra na rolagem, redundâncias e alinhamentos.
7. Validação nas seis resoluções, com screenshots "depois".
