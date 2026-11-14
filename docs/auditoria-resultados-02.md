# THOTH — Segunda Auditoria Geral · Resultados (Etapa 3)

O diagnóstico completo, com a causa de cada item, está em [`auditoria-geral-02.md`](./auditoria-geral-02.md).

## 1. Resumo

A auditoria encontrou **8 problemas reais** e corrigiu os 8. Todas as correções atacam a causa e foram comprovadas no navegador, com medições do DOM e interação real por mouse e teclado.

O relato principal (conteúdo do Playground passando da área visível, cortes à direita, código que não se adapta e conflito entre sidebar e conteúdo) tinha **uma causa comum**: as páginas de trabalho decidiam entre uma e duas colunas pela largura da janela (`lg:`), sem considerar a sidebar de 248px. Agora decidem pelo espaço realmente disponível (container query).

Além disso:

- a moldura dos layouts não se cortava mais depois de corrigida a medição;
- uma tabela acessível invisível parou de gerar rolagem;
- uma grade sem coluna explícita parou de causar rolagem horizontal no celular;
- dois defeitos funcionais foram encontrados e corrigidos (editor de código preso no carregamento e foco errado em formulário).

Não mudei a identidade visual, a paleta, a marca, regras de negócio nem a persistência. Não acrescentei dependências.

## 2. Quantidade de problemas

| Encontrados | Corrigidos | Pendentes |
|------------|-----------|-----------|
| 8 | 8 | 0 |

## 3. Prioridades

| Prioridade | Quantidade | IDs |
|-----------|-----------|-----|
| P0 | 0 | — |
| P1 | 2 | A01, A02 |
| P2 | 5 | A03, A04, A05, A06, A07 |
| P3 | 1 | A08 |

## 4. Problemas corrigidos

| ID | Correção (causa atacada) | Comprovação no navegador |
|----|--------------------------|--------------------------|
| A01 | `LayoutFrame`: altura do contêiner por CSS (`aspect-ratio` + `max-height`), medição síncrona em `useLayoutEffect` antes da primeira pintura, `ResizeObserver` para mudanças, e moldura oculta até medir. | 1440: contêiner com 1068×601 e moldura com 1068px, sem nenhum px cortado (`scale 0.834`). 1280: 908 = 908. Botões tablet e mobile por clique real: 768 e 375px, com `scale 1`, sem corte. |
| A02 | Playground com `@container`. Duas colunas só quando o conteúdo tem ≥ 896px (`@4xl`). `grid-cols-[minmax(0,1fr)]` explícito em uma coluna. A lógica do código (embaixo ou na lateral) mede o mesmo contêiner (`useElementWidth`), não a viewport. | 1024 com sidebar expandida: uma coluna de 766px, tabela inteira e nenhum contêiner rolando. 1024 com sidebar recolhida: uma coluna de 889px. 1280: `682px + 340px`. Aba Code (clique real) e botão de posição do código (clique real) funcionando. |
| A03 | Tabela de dados dos gráficos dentro de `<div className="sr-only">`. | Line Chart a 1280: canvas com 418/418 de altura (antes 418/599). Sem barra de rolagem. |
| A04 | `grid-cols-[minmax(0,1fr)]` na lista de tokens de cor. | 360: documento com 360px (antes 376). O `truncate` passa a funcionar (`--color-background-…`). Abas Colors, Typography, Spacing e Appearance trocadas por clique real, todas sem estouro. |
| A05 | Detalhe de animação com `@container` e `@4xl:grid-cols-[minmax(0,1fr)_320px]`, painel `sticky` só em duas colunas. | 1024 expandida: uma coluna de 702px e o código inteiro visível. 1280: `614px + 320px`. 1920: `912px + 320px`. |
| A06 | `CodePlayground`: `initialized` marcado só depois de carregar o projeto, dentro do `then`. | Com o código original: preso em “Loading editor” por acesso direto e por clique na sidebar (reproduzido). Com a correção: editor e prévia carregam nos dois caminhos, e o botão Run aparece. |
| A07 | `data-autofocus` no campo Name do formulário de referência. | Clique real em “New reference” e digitação real: o foco vai para o campo Name e o texto entra. Escape fecha, o foco volta ao botão e nenhum dado é salvo. |
| A08 | `max-w-full` em 14 wrappers de prévia com largura fixa. | Em 360, nenhum elemento passa do canvas nas prévias de Select e Checkbox. Em 390, Card sem estouro. A largura em telas grandes não muda. |

## 5. Pendências

Nenhuma pendência de correção. Observações registradas como **não defeito**, com justificativa no diagnóstico:

- rolagem horizontal dentro de blocos de código;
- Data Table rolando dentro do próprio contêiner abaixo de 500px;
- faixas de abas e chips com rolagem no celular;
- moldura de layout oculta no instante anterior à hidratação.

## 6. Arquivos alterados

| Arquivo | Item |
|---------|------|
| `src/features/layouts/LayoutFrame.tsx` | A01 |
| `src/routes/playground/$componentId.tsx` | A02 |
| `src/lib/use-element-width.ts` (novo) | A02 |
| `src/catalog/components/line-chart/LineChart.tsx` | A03 |
| `src/catalog/components/bar-chart/BarChart.tsx` | A03 |
| `src/features/design-system/editors.tsx` | A04 |
| `src/routes/animations/$animationId.tsx` | A05 |
| `src/features/code-playground/CodePlayground.tsx` | A06 |
| `src/features/inspiration/ReferenceForm.tsx` | A07 |
| `src/catalog/components/{card,select,spinner,button,checkbox}/definition.tsx` | A08 |
| `src/catalog/animations/definitions/{entrance-exit,interaction,sequences}.tsx` | A08 |
| `docs/auditoria-geral-02.md`, `docs/auditoria-resultados-02.md`, `docs/auditoria-02/` | Documentação |

## 7. Capturas antes e depois

| ID | Antes | Depois |
|----|-------|--------|
| A01 | `auditoria-02/before/A01-layout-frame-cortado-1440.jpg` | `auditoria-02/after/A01-layout-frame-encaixado-1440.jpg` |
| A02 | `auditoria-02/before/A02-playground-espremido-1024.jpg` | `auditoria-02/after/A02-playground-uma-coluna-1024.jpg`, `A02b-playground-codigo-1024-sidebar-recolhida.jpg`, `A02c-playground-codigo-lateral-1280.jpg` |
| A03 | `auditoria-02/before/A03-scroll-fantasma-grafico-1280.jpg` | `auditoria-02/after/A03-grafico-sem-scroll-1280.jpg` |
| A04 | `auditoria-02/before/A04-design-system-estouro-360.jpg` | `auditoria-02/after/A04-design-system-360.jpg` |
| A05 | `auditoria-02/before/A05-animacao-codigo-cortado-1024.jpg` | `auditoria-02/after/A05-animacao-1024.jpg` |
| A06 | `auditoria-02/before/A06-code-playground-preso-carregando.jpg` | `auditoria-02/after/A06-code-playground-carregado.jpg` |
| A07 | (sem captura, medido pelo foco ativo) | `auditoria-02/after/A07-formulario-referencia-foco.jpg` |

## 8. Resoluções testadas

Varredura com o detector depois das correções. “Limpo” significa: sem rolagem horizontal da página, nenhum elemento fora da viewport, moldura de layout sem corte e canvas sem rolagem fantasma. Os únicos contêineres rolando são os esperados (blocos de código e o Data Table abaixo de 500px).

| Resolução | Páginas verificadas | Resultado |
|-----------|---------------------|-----------|
| 1920×1080 | Playground, detalhe de animação, detalhe de layout, Design System, galeria de layouts, Components | Limpo |
| 1600×900 | Playground, animação, layout | Limpo |
| 1440×900 | Detalhe de layout (desktop, tablet e mobile) | Limpo |
| 1366×768 | Playground, animação, layout, Design System, sidebar recolhida e expandida | Limpo |
| 1280×720 | Playground (código embaixo e na lateral), animação, layout, Design System | Limpo |
| 1024×768 | Playground (sidebar expandida e recolhida), animação, layout, Design System, galeria, Components | Limpo |
| 768×1024 | Playground, animação, layout, Design System | Limpo |
| 430×932 | Playground, animação, Design System | Limpo |
| 390×844 | Playground, animação, galeria de layouts, Design System | Limpo |
| 360×800 | Dashboard, Components, detalhe de componente, Layouts, Design System (4 abas), Code, Inspiration, Settings, Favorites, animação, detalhe de layout, Playground (Card, Select, Checkbox) | Limpo |

## 9. Testes funcionais (interação real)

| Fluxo | Resultado |
|-------|-----------|
| Recolher e expandir a sidebar pelo botão do rodapé (1366 e 1024) | OK. O layout do Playground reage à largura disponível. |
| Menu móvel (360): abrir pelo ícone, navegar para Animation Lab pelo link | OK. O drawer fecha e nenhum `<dialog>` fica aberto. |
| Busca (360): abrir, digitar “toast”, Enter | OK. Foco no campo, resultados, navegação para `/components/toast` e diálogo fechado. |
| Design System: trocar as 4 abas | OK. A URL acompanha (`?tab=`). |
| Playground: aba Code, trocar a posição do código | OK. |
| Layout: alternar desktop, tablet e mobile | OK. |
| Inspiration: abrir “New reference”, digitar, Escape | OK depois da correção A07, sem salvar dados. |
| Settings: tema claro e de volta ao escuro | OK. `data-theme` muda nos dois sentidos. |
| Favoritos: marcar e desmarcar Button | OK. O contador na sidebar vai de 1 → 2 → 1 e `aria-pressed` acompanha. |
| Code Playground: acesso direto e pela sidebar | OK depois da correção A06. Editor, prévia e botão Run presentes. |

## 10. Regressões

- `bun run typecheck`: sem erros, executado num worktree limpo com o commit base e apenas as alterações desta auditoria.
- `bun run build`: concluído. CSS gerado: `app-DDdy-JoV.css`.
- Nenhuma regressão visual nas resoluções da seção 8. Fluxos que já funcionavam (diálogos, drawer, busca, tema, favoritos) seguem funcionando com interação real.
- O console não mostrou erros novos.
  - Os erros de HMR registrados durante a sessão eram estados intermediários de edição do servidor de desenvolvimento e não se repetiram depois.
  - Os 404 vieram de um slug digitado errado de propósito no teste.

## 11. Limitações

- A imagem de referência citada no pedido não chegou a esta sessão. O diagnóstico seguiu o relato em texto.
- Os testes rodaram no Chromium do navegador integrado, com viewport emulado. Safari e Firefox não foram testados.
- A medição do LayoutFrame depende de JavaScript: sem JS, a moldura fica oculta, em vez de aparecer cortada como antes.
- O limite de duas colunas (896px de conteúdo) foi escolhido para manter a prévia com pelo menos ~550px ao lado de um painel de 320–340px. Com a sidebar recolhida a 1024, o conteúdo tem 889px e continua em uma coluna.
- Outra sessão trabalhava ao mesmo tempo no repositório: `src/routes/sources`, `src/features/sources`, `src/catalog/sources`, `public/sources`, a navegação e `routeTree.gen.ts`. Esses arquivos **não** fazem parte desta auditoria nem deste commit. O typecheck do diretório compartilhado acusa um erro em `src/catalog/sources/index.ts`, que pertence a esse trabalho em andamento.
