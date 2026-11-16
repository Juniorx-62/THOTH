# THOTH — Linguagem visual

A identidade está na **composição, tipografia e precisão**, não em decoração. A inspiração egípcia vive na geometria e no método: medida, grade, registro, escrita.

## Princípios

1. **Medido, não ornamentado.** Todo detalhe gráfico tem função: indica estado, estrutura ou medida.
2. **A tinta é rara.** Egyptian Blue aparece em ação, seleção e foco; Ochre só em favoritos e rubricas. O resto é carbono e papiro.
3. **Superfícies com profundidade sutil.** Borda hairline + realce interno de 1 px no topo (`--shadow-highlight`), sombras só a partir do nível 2.
4. **Densidade de ferramenta.** UI a 13 px, corpo a 14 px. Espaço respira entre seções, não dentro de controles.
5. **Movimento como feedback.** Transições curtas (140–320 ms), curva *emphasized* na entrada e *exit* na saída. Tudo respeita `prefers-reduced-motion`.

## Elementos gráficos

| Elemento | Onde | Implementação |
| --- | --- | --- |
| **Grade de construção** (pontos de 16 px) | Canvases de preview, capas de referência, painel do login | `bg-construction` (`src/styles/app.css`) |
| **Marcas de registro** (cantoneiras) | Canto dos canvases de preview | `RegistrationMarks` em `PreviewCanvas.tsx` |
| **Motivo do disco** (anéis concêntricos + horizonte) | Estados vazios, cabeçalho do dashboard | `EmptyState` (`DiscMotif`), `routes/index.tsx` |
| **Indicador estilete** | Item ativo da sidebar | barra de 3 px `bg-primary-emphasis` com `layoutId` |
| **Inscrição** | Rótulos de seção e categoria, metadados | utilitário `.inscription` |
| **Loader estilete** | Carregamentos de rota e do editor | `Spinner variant="stylus"` |

## Elevação

| Nível | Superfície | Sombra | Uso |
| --- | --- | --- | --- |
| 0 | `background` | — | Canvas do app |
| 1 | `surface` | `xs` + highlight | Cards, painéis |
| 2 | `surface-elevated` | `sm` | Cards elevados, toolbars |
| 3 | `surface-overlay` | `lg` | Menus, popovers, toasts (`surface-overlay`) |
| 4 | `surface-overlay` | `xl` | Dialogs, command palette |

## Forma

Raios: `xs 4` · `sm 6` · `md 8` (controles) · `lg 10` · `xl 14` (cards, dialogs) · `2xl 20` (cabeçalhos de página). Controles e o que eles contêm usam raios menores que o contêiner.

## Iconografia

Hugeicons, conjunto gratuito no estilo traço arredondado, com o traço padrão de 1,5 px, em 14–16 px na UI. Ícones nunca carregam sozinhos um significado essencial: todo botão só de ícone tem `aria-label` e, no desktop, tooltip.

## Movimento

| Token | Valor | Uso |
| --- | --- | --- |
| `--duration-fast` | 140 ms | Hover, cor |
| `--duration-base` | 200 ms | Entradas pequenas |
| `--duration-slow` | 320 ms | Painéis, drawers |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` | Padrão |
| `--ease-emphasized` | `cubic-bezier(0.16, 1, 0.3, 1)` | Entradas |
| `--ease-exit` | `cubic-bezier(0.4, 0, 1, 1)` | Saídas |

## O que evitar

- Gradientes chamativos, glassmorphism em todo lugar, brilhos.
- Ícones ou ilustrações egípcias literais.
- Mais de uma cor de destaque por bloco.
- Sombras grandes no tema escuro (a profundidade vem de borda e realce).
