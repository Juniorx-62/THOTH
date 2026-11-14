# THOTH — Segunda Auditoria Geral · Diagnóstico (Etapa 1)

Data: 14/11/2026 · Base auditada: commit `293e317` · Ambiente: servidor de desenvolvimento local (TanStack Start + Vite) e produção em https://thoth-lab.vercel.app, no navegador integrado (Chromium), com viewport emulado.

## Método

- **Resoluções:** 1920×1080, 1600×900, 1440×900, 1366×768, 1280×720, 1024×768, 768×1024, 430×932, 390×844 e 360×800, com a sidebar expandida e recolhida (a recolhida foi testada em 1366 e em 1024).
- **Detector injetado em cada página,** com três verificações:
  - elementos de `main` que ultrapassam a viewport sem um ancestral que os recorte;
  - contêineres com rolagem (`overflow: auto|scroll`) cujo `scrollWidth`/`scrollHeight` excede a área visível;
  - largura do documento maior que a da viewport, que indica rolagem horizontal da página.
- **Testes funcionais só com interação real.** Usei cliques com o mouse (`left_click`) e o teclado (`type` e `key`, incluindo Enter e Escape), nunca `element.click()`.
- **Causas confirmadas sempre** medindo o DOM (`getBoundingClientRect`, `gridTemplateColumns`, `scrollHeight`). Em dois casos (A06 e A07) também reverti a correção para reproduzir o defeito.

Sobre a imagem de referência citada no pedido: ela não chegou a esta sessão. O relato em texto foi usado como guia: conteúdo do Playground passando da área visível, cortes do lado direito, área de código que não se adapta, relação entre sidebar e conteúdo, e rodapé.

## Resumo

| ID | Página | Problema | Prioridade |
|----|--------|----------|-----------|
| A01 | Layouts (detalhe e galeria) | Moldura do layout renderizada em 1280px sem escala e cortada dos dois lados | **P1** |
| A02 | Playground | Duas colunas decididas pela viewport: com a sidebar aberta, prévia e código ficam espremidos em ~425px | **P1** |
| A03 | Playground / Componentes (Line e Bar Chart) | Barra de rolagem vertical fantasma no canvas da prévia | P2 |
| A04 | Design System | Rolagem horizontal da página em 360–390px (linhas de cor 16px maiores que a tela) | P2 |
| A05 | Animation Lab (detalhe) | Mesmo problema do A02: código cortado à direita entre 1024 e 1279px | P2 |
| A06 | Code Playground | Editor preso em “Loading editor” quando o efeito inicial roda duas vezes | P2 |
| A07 | Inspiration (formulário) | Ao abrir “Save a reference”, o foco vai para o botão fechar e o texto digitado se perde | P2 |
| A08 | Prévias do catálogo | Larguras fixas (`w-60`…`w-80`) sem limite máximo em 14 prévias | P3 |

Totais: 8 problemas (P0: 0 · P1: 2 · P2: 5 · P3: 1).

---

## A01 — Moldura de layout cortada (P1)

- **Página:** `/layouts/:id` e a galeria `/layouts`.
- **Resoluções:** confirmado em 1440, 1366, 1280, 1024 e 768. Ocorre em qualquer largura em que o espaço disponível seja menor que a largura do dispositivo simulado (1280, 768 ou 375px).
- **Descrição:** a prévia do layout aparece em tamanho real (1280px) dentro de um contêiner de 1068px (em 1440), cortada à esquerda e à direita. Só depois de algum tempo a escala muda para 0,834.
- **Evidência:** `docs/auditoria-02/before/A01-layout-frame-cortado-1440.jpg`. Medição: contêiner com 1068px e moldura com `transform: scale(1)` e 1280px.
- **Causa:** `LayoutFrame` calculava a escala só em `useEffect` + `ResizeObserver`, que rodam depois da hidratação.
  - No SSR e até a primeira medição, a escala era `1`.
  - A altura do contêiner também vinha do JavaScript (`height * scale`).
  - Por isso, até a medição chegar, a moldura ficava em 1280px. Com a aba em segundo plano, ou com a hidratação lenta, isso durava indefinidamente.
- **Impacto:** o recurso principal da página (ver o layout inteiro) aparece cortado, e o usuário não vê as bordas da tela simulada.
- **Correção recomendada:**
  - altura do contêiner por CSS: `aspect-ratio: largura / altura` com `max-height`;
  - medir com `getBoundingClientRect` em `useLayoutEffect`, antes da primeira pintura no cliente, mantendo o `ResizeObserver` para mudanças;
  - deixar a moldura `visibility: hidden` até existir uma medição.
  - Não usar `overflow: hidden` como solução: o contêiner já tinha e era justamente ele que cortava.

## A02 — Playground espremido entre 1024 e 1279px (P1)

- **Página:** `/playground/:id`.
- **Resoluções:** 1024×768 com a sidebar expandida (a pior), e a faixa de 1024 a ~1150px em geral.
- **Descrição:** o layout de duas colunas (prévia + painel de 340px) entra a partir de `lg` (viewport ≥ 1024px), sem considerar a sidebar de 248px.
  - Em 1024 sobram ~425px para a prévia.
  - A tabela do Data Table rola internamente (326/483px) e o bloco de código também (376/449px).
  - É o “conteúdo ultrapassando a área visível” e o “código que não se adapta” do relato.
- **Evidência:** `docs/auditoria-02/before/A02-playground-espremido-1024.jpg`. Medição: `gridTemplateColumns` = `425px 340px`.
- **Causa:**
  - O breakpoint usa a largura da janela, não a largura realmente disponível para o conteúdo, que depende de a sidebar estar expandida ou recolhida.
  - Abaixo de `lg`, o grid não tinha coluna explícita: a trilha implícita `auto` se dimensiona pelo conteúdo.
- **Impacto:** a área de trabalho principal do produto fica apertada em notebooks comuns. Prévia e código ganham barras de rolagem e cortes.
- **Correção recomendada:**
  - container query no próprio Playground (`@container` com `@4xl` = 896px de largura disponível) para decidir entre uma e duas colunas;
  - `grid-cols-[minmax(0,1fr)]` explícito no modo de uma coluna;
  - para a lógica em JS (o código fica embaixo ou na lateral), medir o mesmo contêiner em vez de usar `matchMedia`.

## A03 — Barra de rolagem fantasma nos gráficos (P2)

- **Página:** prévia de Line & Area Chart e de Bar Chart (Playground e documentação).
- **Resoluções:** todas. Evidência em 1280×720.
- **Descrição:** o canvas da prévia mostra uma barra de rolagem vertical sem conteúdo visível para rolar (canvas com 418px de altura visível e 599px de altura de rolagem).
- **Evidência:** `docs/auditoria-02/before/A03-scroll-fantasma-grafico-1280.jpg`. O elemento que estende a área é `table.sr-only`, com borda inferior em 778px.
- **Causa:** a tabela de dados acessível usa `sr-only` direto em `<table>`. Tabelas crescem até o conteúdo e ignoram a altura de 1px do `sr-only`, então a tabela invisível aumenta a área de rolagem do canvas.
- **Impacto:** barra de rolagem falsa e rolagem para um espaço vazio.
- **Correção recomendada:** envolver a tabela em `<div className="sr-only">`, mantendo a tabela acessível para leitores de tela.

## A04 — Rolagem horizontal no Design System em celulares (P2)

- **Página:** `/design-system`, aba Colors.
- **Resoluções:** 360×800 (documento com 376px numa viewport de 360px) e 390×844.
- **Descrição:** as linhas de token de cor (amostra, nome, hex e copiar) ficam 16px maiores que a tela, e a página inteira passa a rolar na horizontal.
- **Evidência:** `docs/auditoria-02/before/A04-design-system-estouro-360.jpg`. A linha tem 360px dentro de um grid de 328px.
- **Causa:**
  - O contêiner da lista (`grid gap-1.5`) não define colunas, então a coluna implícita usa o tamanho mínimo do conteúdo.
  - Esse mínimo inclui a largura total do texto com `truncate` (`--color-background-subtle`).
  - O `truncate` nunca chega a agir, porque a coluna cresce primeiro.
- **Impacto:** a página “balança” na horizontal no celular, e o botão copiar fica colado na borda.
- **Correção recomendada:** `grid-cols-[minmax(0,1fr)]` na lista, para que a coluna possa encolher e o `truncate` funcione.

## A05 — Detalhe de animação com código cortado (P2)

- **Página:** `/animations/:id`.
- **Resoluções:** 1024×768 com a sidebar expandida (prévia de 357px + painel de 320px).
- **Descrição:** o bloco de código de exemplo fica cortado à direita e exige rolagem horizontal mesmo com linhas curtas.
- **Evidência:** `docs/auditoria-02/before/A05-animacao-codigo-cortado-1024.jpg`.
- **Causa:** a mesma do A02. A grade de duas colunas usa `lg:` (viewport), não o espaço disponível.
- **Impacto:** leitura do código prejudicada em notebooks.
- **Correção recomendada:** `@container` em volta da grade, com `@4xl:grid-cols-[minmax(0,1fr)_320px]` e o painel `sticky` só no modo de duas colunas.

## A06 — Code Playground preso em “Loading editor” (P2)

- **Página:** `/code`.
- **Resoluções:** todas. Ocorre por acesso direto e por navegação na sidebar.
- **Descrição:** a página mostra o carregador indefinidamente, sem editor e sem prévia.
- **Evidência:** `docs/auditoria-02/before/A06-code-playground-preso-carregando.jpg`. Reproduzido duas vezes com o código original (acesso direto e clique real na sidebar) e resolvido com a correção.
- **Causa:**
  - O efeito de inicialização fazia `initialized.current = true` antes de `snippetsStore.ready()` resolver.
  - Se o efeito é limpo e reexecutado antes disso, a primeira execução é cancelada e a segunda sai cedo pelo guard. O rascunho nunca é carregado.
  - Isso acontece com o StrictMode, que a entrada padrão do TanStack Start aplica e que reexecuta efeitos em desenvolvimento, e em qualquer remontagem rápida.
- **Impacto:** em produção o problema não se manifestou nesta verificação, porque o React não duplica efeitos em produção. Mas o recurso fica inutilizável em desenvolvimento e frágil a remontagens. Por isso a prioridade é P2, e não P1.
- **Correção recomendada:** marcar `initialized` só depois de o projeto ser carregado, dentro do `then` e após a checagem de cancelamento.

## A07 — Foco errado no formulário “Save a reference” (P2)

- **Página:** `/inspiration`, botão “New reference”.
- **Resolução:** 1366×768.
- **Descrição:** ao abrir o diálogo, o foco vai para o botão “Close dialog”. O usuário começa a digitar o nome e o texto se perde.
- **Evidência:** o teste com teclado real deixou `document.activeElement` = `BUTTON Close dialog` e o campo vazio após digitar.
- **Causa:** `showModal()` foca o primeiro elemento focável do diálogo, que é o botão fechar no cabeçalho. O `Dialog` já aceita `data-autofocus`, mas o formulário não usava.
- **Impacto:** atrito em todo cadastro de referência e pior experiência com teclado.
- **Correção recomendada:** `data-autofocus` no campo Name.

## A08 — Larguras fixas nas prévias do catálogo (P3)

- **Arquivos:** definições de Card, Select (2), Spinner, Button, Checkbox (2) e animações Entrance/Exit (2), Interaction (1) e Sequences (5).
- **Resoluções:** 360–390px, onde o canvas útil fica abaixo de 320px.
- **Descrição:** wrappers como `w-80` (320px) ou `w-72` (288px) não têm limite e podem passar da área do canvas em telas estreitas. A varredura da sessão anterior apontou esses casos.
- **Causa:** largura fixa sem `max-w-full`.
- **Impacto:** baixo, porque o canvas recorta. Mas a prévia pode aparecer cortada em celulares.
- **Correção recomendada:** acrescentar `max-w-full` (o Input já fazia isso), sem mudar a largura em telas maiores.

---

## Itens verificados que não são defeitos

| Observação | Conclusão |
|-----------|-----------|
| Rolagem horizontal dentro de blocos de código com linhas longas | Comportamento esperado de visualizador de código. Existe botão de quebra de linha. |
| Data Table rolando na horizontal dentro do próprio contêiner em < 500px | Padrão responsivo da tabela (largura mínima de 483px), com borda e rolagem próprias. |
| Abas e chips com rolagem horizontal no celular (Animation Lab, Components, Favorites, Inspiration) | Intencional (`overflow-x-auto` com `-mx-4`). Não gera rolagem da página. |
| Título de card em `/components` a 1024 (“corte de 3px” anotado na sessão anterior) | Remedido: o link fica dentro dos limites do `h3`. Os únicos recortes são do conteúdo das miniaturas, de propósito. |
| Rodapé da sidebar (Settings, “Saved locally · IndexedDB”, tema, recolher) | Sem estouro, expandida e recolhida, em 1366 e 1024. Botões respondem a clique real. |
| Captura de tela ampliada em 360px no menu móvel | Artefato da ferramenta de captura. A medição do DOM mostra o drawer com 320px, sem estouro. |
