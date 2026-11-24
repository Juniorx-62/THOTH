# F10 e F11: telas do GLYPHOS e do Orthos UI com Playwright (lotes L3.5 a L3.8)

Data: 23/11/2026. Driver único, Sonnet. Sem commit, push, stash, reset ou checkout.

## Escopo e método

- `@playwright/test` (`Temp\auditoria-integral\pw`), `channel: 'chrome'`, headless, um navegador por grupo. Script: `Temp\auditoria-integral\F10\audit2.js` (APP=glyphos|orthos), resumo com `sum.js`. Folhas de contato em `Temp\auditoria-integral\F10\L35..L38\*.jpg`.
- Mesmo conjunto de métricas do `F10-F11-thoth-telas.md` (7 larguras, console, requisições, rolagem horizontal, cortes, sobreposição, alvos < 24 px, Tab com foco, claro/escuro, reduced-motion, recarga).

## Diário

- FEITO (npm test 128/128, typecheck limpo; o teste falhava antes da correção; reteste em 390: input 8..59 px, botão Desfazer a partir de 67 px): GLYPHOS `src/features/editor/Editor.tsx` (input `#project-name` com `min-w-24` sobrepõe o botão Desfazer em 390/360) | trocar por `min-w-0` | `tests/unit/editor-toolbar-classes.test.ts` + `npm test`

## Grupos e resultado

| Lote | Rotas (x 7 larguras) | Status |
| --- | --- | --- |
| L3.5 GLYPHOS principais | `/`, `/about`, `/create`, `/brand-exploration`, 404 | Aprovado após F10-06 |
| L3.6 GLYPHOS biblioteca e playground | `/library` (5 abas), `/icons` (busca, vazio, filtro de categoria), `/icons/<slug>` e slug inexistente, `/collections` (+ `ecommerce`), `/categories` (+ `arrows`), `/playground` (com e sem `?icon=`) | Aprovado, com F10-07 e F10-08 abertos |
| L3.7 Orthos UI site | `index.html`, `#/padroes`, `#/button`, `#/tpl-dashboard`; menu mobile, paleta Ctrl K, tema | Aprovado, com F11-02 aberto |
| L3.8 Orthos UI demos e suíte | 20 demos (magnetic, badge, avatar, tooltip, input, form, otp, choice, slider, datepicker, palette, tabs, sidebar, menu, command, toast, dialog, table, charts) e 4 modelos (dashboard, login, checkout, pricing); suíte `tests/componentes.html` | Aprovado; suíte 301/301 a 1280 px, com F11-03 |

Console limpo e sem requisição falha em todas as rotas, exceto o 404 esperado das rotas inexistentes do GLYPHOS e `ERR_ABORTED` de prefetch. Nenhuma rolagem horizontal nem elemento cortado em nenhuma das 50 rotas. Reduced-motion: 0 animações infinitas em todas. Tab: 24 a 25 toques coerentes, sem foco fora da tela.

Interações (Playwright, `i36*.js`, `p2.js`, `p3.js`): busca "carrinho" (24 resultados, região `aria-live` anuncia "24 ícones para ..."), busca sem resultado (mensagem e "Limpar filtros"), filtro por tipo (URL `?kind=icon`), Enter no ícone abre painel (1280) ou `<dialog>` (390) com foco em "Fechar painel", Esc fecha, limpa `?icon` e devolve o foco ao ícone, favoritar (`aria-pressed`, persiste na recarga), criar coleção (diálogo), coleção `ecommerce` (45 ícones). Orthos: menu mobile (`aria-expanded`, foco em "Fechar menu", Esc devolve o foco e reativa `inert`), navegação fecha o menu e foca o `main`, Ctrl K abre a paleta e Enter navega, tema alterna e persiste na recarga.

## Achados

| Id | Projeto | Prio | Onde | Evidência | Situação |
| --- | --- | --- | --- | --- | --- |
| F10-06 | GLYPHOS | P2 | `src/features/editor/Editor.tsx` (campo `#project-name`, rota `/create` a 390 e 360 px) | `min-w-24` (96 px) num contêiner flex de 51 px: o campo estourava e cobria o botão Desfazer (input 8..104 px, botão 67..103 px); confirmado em captura | Corrigido (`min-w-0 truncate` e `title` com o nome inteiro); reteste: input 8..59 px, sem sobreposição |
| F10-07 | GLYPHOS | P3 | 404 (`/rota-inexistente`, `/icons/slug-inexistente`) | `<title>` fica "GLYPHOS · Biblioteca de ícones SVG" (o corpo diz "Página não encontrada"); mesmo caso do F2-05 do THOTH | Aberto |
| F10-08 | GLYPHOS | P3 | `/` (lista de categorias), `/brand-exploration` (índice), `/categories` (120 chips de 22 px), `/icons/*` (migalhas) | links e chips com 17 a 22 px de altura (< 24 px); o espaçamento entre eles deve satisfazer a exceção da WCAG 2.5.8, não medido | Aberto (sugestão: `min-h-6`) |
| F11-02 | Orthos UI | P3 | site, `#/tpl-dashboard` | o modelo renderiza `<main class="ac-shell__main">` dentro do `<main>` do site (2 `main`); mesmo caso do F11-01 do THOTH | Aberto (decisão do dono) |
| F11-03 | Orthos UI | P3 | `tests/componentes.html` | a suíte assume janela de computador: a 768 px falha 1 teste (balão `data-side="right"`), a 390 px falham 3 a 4 (diálogo no centro, dica `data-tip`, `Orthos.place`, e uma vez "pop dentro de diálogo"); a 1280 px passa 301/301 em claro e escuro. Não é defeito dos componentes (sem espaço o balão inverte, como previsto), mas a página não avisa a largura mínima | Aberto |
| F11-04 | Orthos UI | P3 | home (28 "Ver →"), `#/choice`, `#/table`, `#/slider`, `#/form`, `#/tpl-login` ("Esqueci a senha"), `#/tpl-checkout` ("Tem um cupom?") | alvos de 16 a 22 px (caixas e rádios nativos com rótulo; links curtos) | Aceito para controles nativos com rótulo; links curtos abertos |
| F11-05 | Orthos UI | P4 | `.ac-bars__bar` (gráfico de barras, foco de teclado) | sem anel: o foco aparece pela cor da barra e pela legenda (`:focus-visible` troca o fundo e mostra o valor) | Aceito (indicador visível e com contraste) |

Falsos positivos descartados: sobreposição campo de busca x "Limpar busca" (botão dentro do campo), chips de categoria x seta de rolagem, item do menu lateral x botão de tema (menu rolável sob o rodapé fixo), amostras da paleta 3D, `skip` links (sr-only). No Orthos UI a lista de alvos "span S1..S6" sem anel são as barras do F11-05.

## Código lido

GLYPHOS: `routes/create.tsx`, `brand-exploration.tsx`, `__root.tsx`, `components/layout/route-states.tsx` (404 e erro em português, `role=alert`), `features/exploration/QuickPanel.tsx` (aside no computador, `<dialog>` nativo no celular), parte de `Editor.tsx`, `theme.tsx`. Orthos UI: `index.html`, `site/site.js` (rotas por hash, menu com `inert`, tema), `demos-modelos.js`. Textos em português, sem travessão em texto de interface (exceto títulos de aba do Orthos, "Orthos UI — X", padrão do projeto).

## Correções

| Arquivo | Causa | Regressão |
| --- | --- | --- |
| GLYPHOS `src/features/editor/Editor.tsx` | F10-06 | `tests/unit/editor-toolbar-classes.test.ts` (novo; falhava antes); `npm test` 128/128, `npm run typecheck` limpo |

Orthos UI: nenhum arquivo alterado, `python build.py` e `dist` não precisaram ser rodados. GLYPHOS: nenhum gerador a rodar.

## Não validado

- As folhas de contato (`Temp\auditoria-integral\F10\L35..L38\*.jpg`) foram geradas, mas a leitura delas foi bloqueada por hook; só uma captura PNG de `/create` a 390 px foi vista. Cortes e sobreposições vêm das métricas do DOM.
- Contraste de cores nos dois temas; ordem de Tab além de 25 toques; os 3 `input` sem anel no `/playground` (provavelmente controles ocultos, não identificados); criação e edição de ícone no editor `/create` (cobertas por F7/F6); coleções do usuário além da criação do diálogo; as outras 62 demos e 4 modelos do Orthos; leitor de tela.
