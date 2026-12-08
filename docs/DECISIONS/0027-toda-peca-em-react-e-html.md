# 0027. Toda peça em React e em HTML

Data: 2026-12-07. Status: aceita (implementação em etapas).

## Contexto
O dono do projeto quer que toda peça atenda quem usa HTML puro e quem usa React. A camada de exportação (`src/features/export`) já modela os dois formatos por peça, com as relações `native`, `wrapper` e `counterpart`. A cobertura medida no `report.json` em 06/12 era:

| Tipo | React | HTML |
|---|---|---|
| Componentes (112) | 112 | 52, pela peça equivalente do Orthos UI (`counterparts.ts`) |
| Orthos UI (85) | 85, por invólucro | 85 |
| Animações (112) | 112 | 14, as de `fromCss` |
| Modelos de tela (57) | 57 | 5 |

O Orthos UI é outro projeto e não pode ser alterado: o HTML que falta tem de nascer no THOTH. Das animações sem HTML, só 5 são declarativas (`fromSpec`); as outras 93 são componentes TSX (`fromFile`), que não se convertem automaticamente.

## Decisão
1. **Cinco relações, ditas com honestidade na interface e no relatório:**
   - `native`: escrito para a tecnologia, inclusive os portes à mão do THOTH;
   - `generated`: derivado da mesma fonte declarativa, igual por construção;
   - `wrapper`: Orthos UI montado pelo React;
   - `counterpart`: a peça equivalente do Orthos UI;
   - `static`: estrutura e visual no estado inicial, sem comportamento.

   A cobertura conta "HTML completo" (native, generated, counterpart) separado de "HTML estático".
2. **Animações:**
   - **Ordem de preferência:** CSS (`@keyframes`, `transition`, `:hover`, `:active`), depois Web Animations API, por último o `animate()` do motion embutido como arquivo (nunca CDN: o check de isolamento reprova).
   - **Molas:** viram curva `linear()` calculada na exportação pelo próprio motion, então o arquivo exportado não leva biblioteca.
   - **`fromSpec`:** gera HTML automaticamente.
   - **Fonte declarativa nova `fromTimeline`:** opcional, cobre sequências simples.
   - **As demais:** ganham porte à mão em `src/catalog/animations/vanilla/`, com as opções acompanhando os controles da página.
   - **Exceção:** 3D pesado, como `thoth-mascot`, fica só em React, com o motivo dito.
3. **Modelos de tela e componentes sem equivalente:**
   - **HTML estático gerado num script de build** (`scripts/export-static.mjs`), não no navegador: só o build dá um resultado validável.
   - **Captura:** uma rota isolada renderiza a peça com as animações instantâneas. O script lê o HTML num Chrome com movimento reduzido e compila só as classes usadas com o `compile()` do Tailwind, mais os tokens dos dois temas.
   - **O que é gravado:** `src/features/export/static/<tipo>-<id>.json`, com o hash da fonte (aviso quando a peça mudou depois) e a lista de comportamentos a ligar.
   - **Política dos componentes:** fica numa tabela à mão (`static-policy.ts`). Componentes em que o comportamento é a peça (assinatura, recorte de foto, kanban…) não ganham estático: entram numa fila de HTML nativo escrito no THOTH.
4. **Peças novas:** as skills de criação passam a exigir o lado HTML, ou o motivo de não ter:
   - `animation-creator`: `fromCss` > `fromSpec` > `fromTimeline` > `fromFile` mais o porte em `vanilla/`;
   - `component-creator`: equivalente do Orthos UI, senão HTML nativo ou estático com motivo;
   - `layout-creator`: equivalente, senão estático.

## Etapas
| # | Etapa | Risco |
|---|---|---|
| 0 | Script de cobertura por tipo e relação (`npm run export:coverage`) | Baixo |
| 1 | Relações novas no tipo, selo e aviso no painel, `relation` no `report.json`, sem exportação nova | Baixo |
| 2 | Check de movimento reduzido no `check-exports` (nenhuma animação de transform rodando após 500 ms com a preferência ligada) | Médio |
| 3 | Gerador `fromSpec` → HTML, com testes da mola, dos quadros-chave e do `@media` | Baixo a médio |
| 4 | Infraestrutura de porte (`vanilla` em `fromFile`, opções, prévia HTML lado a lado) e três pilotos: stagger-list, magnetic-button, scroll-progress | Médio |
| 5 | Portes em lotes: cerca de 40 fáceis, depois cerca de 45 médios; os difíceis caso a caso | Médio (volume) |
| 6 | Estático em piloto: 3 telas de seções e 2 de aplicação | Médio a alto |
| 7 | Estático nas telas restantes e nos componentes permitidos | Médio |
| 8 | Skills e filtro da galeria por relação | Baixo |

As etapas 1 e 2 vêm antes de qualquer gerador, para que o HTML novo já nasça com a relação certa e validado no movimento reduzido. Cada etapa passa no `verify` e no `check-exports` da parte que mudou.

## Andamento
- 07/12: etapas 1 a 4 feitas. Relação no tipo, no painel e no relatório; check de movimento reduzido (111 de 112 animações em React passaram de primeira; a Lupa foi corrigida); `fromSpec` → CSS nas 5 animações; portes de stagger-list, magnetic-button e scroll-progress. A "prévia HTML lado a lado" da etapa 4 ficou para depois: a defesa contra divergência hoje é o `check-exports` por peça (render, interação, console e movimento reduzido) e a conferência em Chrome sem janela. Cobertura de animações com HTML: 14 → 22.
- 07/12: etapa 6 (piloto do estático) feita. Rota `/estatico/<tipo>/<id>` (noindex, fora do sitemap) com `MotionGlobalConfig.instantAnimations`; `scripts/export-static.mjs` (`npm run export:static`) captura num Chrome com movimento reduzido, numa janela da altura da página (o que espera entrar na tela entra), e compila só as classes usadas com o `compile()` do Tailwind, sobre os tokens dos dois temas. A exportação HTML (`static.ts`, ligada em `layoutHtml`) sai com `relation: 'static'`, `portability: 'adaptable'`, a lista de comportamentos que ficam por conta de quem usa e o aviso quando a fonte mudou depois da captura; o `check-exports` marca a interação como "não se aplica" no estático. Piloto: `faq-sections`, `cta-sections`, `stats-sections`, `settings` e `order-history`, todos aprovados no `check-exports`. Tamanho dos JSON: 36 a 115 KB (média 57 KB, 286 KB ao todo; 8 a 16 KB com gzip). O CSS pesa de 25 a 36 KB por tela, quase tudo base do Tailwind e tokens repetidos em cada arquivo. Limite conhecido: telas de seções mostram uma variação por vez, e o estático guarda só a primeira (o aviso diz isso).
- 07/12: etapa 7 feita.
  - **CSS comum uma vez só:** a parte que o `compile()` entrega em toda peça (cabeçalho, preflight, tokens dos dois temas, `catalog.css`: 15,1 KB) fica em `static/_base.css`; o JSON guarda só o CSS da peça, com marcas `/*@base:<hash>*/` que `static-css.ts` troca de volta (a exportação continua entregando o CSS completo, conferido linha a linha na captura e pelo `static-css.test.ts`). Se a base mudar, a montagem falha com mensagem em vez de entregar CSS pela metade. Só essa mudança, nas 5 telas do piloto: 285,7 KB → 224,0 KB (50,3 → 37,4 KB com gzip), já contando a base. A parte comum real é 15 KB, não 20 a 25: o resto do CSS de cada tela (10 a 30 KB) são as classes dela.
  - **Variações:** as telas de seções saem com todas as variações, uma depois da outra, cada uma com uma faixa com o nome; o seletor sai (cabe com folga: o limite de 400 KB de HTML não foi atingido). SVGs grandes repetidos (logos de faixas que rolam, estrelas) vão uma vez só num `<symbol>` com `<use>`: Prova social caiu de 393 KB para 115 KB de HTML.
  - **Telas:** as 48 restantes capturadas em lotes; nenhuma ficou sem. Avisos honestos onde cabem: um canvas em `bento-tiles` (o desenho por script não vem) e estados fechados com opacidade zero em `feature-sections` e `bento-tiles`.
  - **Componentes:** `static-policy.ts` é a tabela à mão e a fonte de verdade (o `componentHtml` só usa o JSON se ela liberar; o script se recusa a capturar os outros). Liberados (15): device-frame, aspect-frame, chat-bubble, donut-chart, radar-chart, activity-heatmap, news-stack, soft-surface, code-block, data-list, context-meter, action-node, button-group, mesh-gradient e qr-code. Fila de HTML nativo (46), cada um com o motivo na tabela e no aviso da exportação; globe entra por desenhar em canvas.
  - **Medidas:** pasta `static/` com 69 arquivos, 3,9 MB (616 KB com gzip); sem a base repartida seriam cerca de 1 MB a mais. Cobertura de HTML: modelos de tela 5 completos + 5 estáticos → 5 + 53 (nenhum sem HTML); componentes 53 completos + 0 estáticos → 53 + 15 (sem HTML: 61 → 46). `check-exports` aprovou as 58 telas e os 15 componentes estáticos.
- 07/12: infraestrutura do HTML nativo dos componentes e lote 1.
  - **Desenho:** cada porte é `src/catalog/components/<id>/html.ts`, com `export default` no contrato `VanillaPort` das animações (`(props, timing) => { html, css, js }`); a pasta leva o id do componente, mesmo quando a definição mora em outra (`copy-button/` ao lado de `button/`). `html-ports.ts` acha os portes por `import.meta.glob` carregado sob demanda, sem registro central. `componentHtml` usa o porte antes do equivalente e do estático, com `relation: 'native'` e `portability: 'portable'`, e passa as props da página. A fila deixa de listar quem tem porte sem editar `static-policy.ts` (`pendingNativeQueue()`, regras puras em `html-port-policy.ts`).
  - **Regras:** cores só pelos tokens `--color-*` (a exportação põe no topo os dois temas, por `[data-theme]` e, sem ele, por `prefers-color-scheme`); JS num escopo próprio, ligado por atributos `data-`, ids gerados pelo script (vários exemplares e vários portes na mesma página); papéis, teclado, foco e avisos iguais aos do React; `prefers-reduced-motion` em todo porte. O padrão está em `.claude/skills/component-creator/references/html-port.md`.
  - **Lote 1 (8):** copy-button, split-button, rating, checkbox-group, mask-input, editable, scroll-area e resizable. `html-port-policy.test.ts` (13 testes) confere o glob, a ordem dos caminhos, a fila e o contrato de cada porte (sem hexadecimal, com movimento reduzido, JS que compila). `check-exports` aprovou os 8 (render, isolamento, acessibilidade, interação, 375 px e console); um roteiro em Chrome sem janela, com dois exemplares por página, passou 29 de 29 conferências pelo teclado (menu do botão dividido, notas, selecionar todos, máscara de CPF, edição no lugar, divisórias, rolagem), mais transições zeradas com movimento reduzido nos 8 e os dois temas.
  - **Cobertura de componentes:** HTML completo 53 → 61, estático 15, sem HTML 46 → 38.

- 08/12: fila de HTML nativo zerada (46 portes em `src/catalog/components/<id>/html.ts`). Cobertura: componentes 99 completos e 15 estáticos de 114; animações 104 de 112 (as 8 de 3D pesado ficam só em React); modelos de tela 5 completos e 53 estáticos de 58.

## Consequências
- O número de peças com HTML cresce sem prometer o que não entrega: "estático" e "gerado" aparecem como tais.
- Os portes à mão das animações são o maior volume de trabalho e podem divergir do React. A defesa é a prévia lado a lado e o `check-exports` por peça.
- O HTML estático vai para o repositório (JSON por peça). O tamanho precisa ser medido no piloto da etapa 6 antes de estender.
