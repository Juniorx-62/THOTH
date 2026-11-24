# F10: itens não validados que dependem de navegador (lote L3.10)

## Escopo e método

- `@playwright/test` (`Temp\auditoria-integral\pw`), `channel: 'chrome'`, headless, perfil descartável, um navegador por script, sempre fechado no `finally`. Cliques, toques e teclas reais (`page.mouse`, `page.keyboard`, `locator.click/tap`), sem `.click()` por script. Scripts em `Temp\auditoria-integral\F10b\`.
- THOTH em `localhost:3000` (Área de testes) e em um vite próprio na porta 9404 com `cacheDir` em `Temp` (o 3000 serve `/code` com 504 "Outdated Optimize Dep"); o config temporário foi apagado e o processo encerrado.
- Orthos UI em 8124: site (`index.html`) e uma página de teste em 9410 (servidor Node em `Temp`, encerrado) com o `dist/` do 8124, um vídeo com `<track>` e as demos de menu, diálogo, painel e paleta.
- GLYPHOS em 3110.
- Árvore de acessibilidade = `locator.ariaSnapshot()` do Playwright (não é leitor de tela real).

## Testes

| Item | Cenário | Status | Evidência |
|---|---|---|---|
| T1 | Inspetor (`/playground/button`, 1440 px): ativar, clicar no botão da prévia, editar fonte, espaço interno, cantos e cor digitando e Enter | Aprovado | estilo computado mudou (14 para 22 px, 12 para 30 px, 8 para 20 px, cor); lista "Alterações" com 4 linhas |
| T2 | Copiar CSS | Aprovado | área de transferência com `div > button { font-size: 22px; ... }`; aviso "CSS copiado" |
| T3 | Desfazer e Desfazer tudo | Aprovado | Desfazer reverteu só a última mudança; Desfazer tudo voltou a 14 px, 12 px e 8 px |
| T4 | Desfazer ao mudar propriedade (aba Propriedades, "Grande") | Aprovado | lista foi a 0, estilo inline sumiu, botão foi a 40 px, URL ganhou `props` (repetido depois de Desfazer tudo e novo ajuste) |
| T5 | Folha do inspetor a 390 px (toque): abrir, tocar no elemento, editar, Copiar CSS, Desfazer, Recolher, Abrir, Fechar | Aprovado | folha 390x490 px, sem rolagem horizontal nem elemento fora da tela, fonte 26 px, CSS copiado, console limpo (Copiar CSS com 28 px de altura, acima do mínimo de 24) |
| T6 | Abas por teclado (Tamanho, Ícone, formato do código, arquivos): setas, Home, End, Enter, Espaço | Aprovado | seta ativa e move o foco; Home e End; Enter e Espaço ativam; roving tabindex (`[0,-1,-1,-1,-1]`) |
| T7 | Interruptores (Carregando, Desativado, Largura total) e botões "pressed" por teclado | Aprovado | Espaço liga e Enter alterna de volta; `aria-checked` e `aria-pressed` coerentes |
| T8 | `/code` (9404): menu Exemplos por teclado (Enter abre, foco no menu, Esc devolve o foco) e carregar os 6 exemplos | Aprovado | 6 itens, os 6 carregam com título certo e console limpo; a prévia renderiza |
| T9 | `/code`: salvar (botão e Ctrl S), persistir depois da recarga, carregar, excluir por teclado (Enter e Espaço), estado vazio | Aprovado | contador 1 e depois 2, lista depois da recarga, aviso "Trecho excluído", volta a "Nenhum trecho salvo"; salvar projeto aberto de um trecho atualiza o mesmo trecho (por desenho) |
| T10 | F10-04: Tab preso no editor | Reprovado (confirmado) | Tab insere 2 caracteres e o foco fica no editor nas 4 tentativas; Esc e depois Tab sai; sem dica na tela |
| O1 | Player de vídeo: tela cheia por clique, tecla F, duplo clique e Enter no botão | Aprovado | `fullscreenElement` é o player (1280x800), rótulo vira "Sair da tela cheia", foco permanece no botão |
| O2 | Tela cheia: sair com Esc | Parcial | em headless o Esc não chega ao navegador (saída pela tecla F e pelo duplo clique funciona); Esc nativo e rotação em celular não validados |
| O3 | Legendas: botão, tecla C, `aria-pressed`, rótulo | Parcial | `textTracks[0].mode` vai a `showing` com `aria-pressed=true` e "Esconder legendas"; 1 cue ativa tocando. O desenho da legenda na tela não foi conferido (leitura de imagem bloqueada) |
| O4 | Menu suspenso (árvore, foco, setas, Home e End, Esc, Tab) | Aprovado | `menu "Opções"`, foco no primeiro item, setas, Home e End, Esc devolve ao gatilho, Tab fecha |
| O5 | Diálogo de edição, confirmação destrutiva e painel lateral: nome, descrição, foco inicial, Tab, Shift+Tab, Esc | Aprovado | `dialog "Editar perfil"` com campo em foco; confirmação com foco em Cancelar; painel com foco em Fechar; Esc fecha e devolve o foco ao gatilho; `:modal` verdadeiro. O Tab passa pelo `body` antes de voltar (nativo, já aceito na F5) |
| O6 | Paleta de comandos (`Orthos.command`): árvore, filtro, `aria-activedescendant`, Esc, Ctrl K, Enter | Aprovado | `combobox "Buscar comandos…" [expanded]` com `listbox` e `option` por grupo; filtrar mantém o item `selected`; Esc devolve o foco |
| O7 | Gaveta do menu no celular (site, 390 px) | Reprovado, corrigido | Tab saía da gaveta para "Abrir menu" e a página atrás; `main` não era inerte (F10-09). Depois: 8 de 8 verificações em `regressao-gaveta.cjs` |
| O8 | Paleta do site e diálogo tipo "bottom sheet" no celular (390 px) | Aprovado | paleta 366x776 px com combobox e opções; diálogo 390 px com foco no primeiro campo e Esc fecha |
| G1 | GLYPHOS `/playground`: os "3 inputs sem anel de foco" | Aprovado (falso positivo) | são os três `input[type=range]` (Traço, Tamanho, Opacidade); o anel fica no polegar (`::-webkit-slider-thumb`, `app.css:197`), que a medição de `outline` do elemento não vê. Com teclado, 100 pixels na cor `--color-ring` (rgb 176,122,0) aparecem na captura dos três |
| G2 | GLYPHOS painel (1280) e diálogo (390) de detalhe do ícone: árvore de acessibilidade, foco, Tab, Esc | Aprovado, com F10-10 corrigido | `complementary "Ícone selecionado"` e `dialog "Ícone Adicionar"` com título, `img`, `radiogroup "Estilo"`, botões nomeados e `dl`; no diálogo o foco vai a "Fechar painel" e o Esc limpa `?icon` e devolve o foco ao ícone; no painel de 1280 o foco fica no ícone e o Esc não fecha (não modal, P4 aceito) |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F10-04 | THOTH | P3 | `src/features/code-playground/CodeEditor.tsx:73` (`indentWithTab`) | Reconfirmado em T10: Tab indenta e prende o foco; Esc e depois Tab sai, sem aviso. A correção é um texto de ajuda (UX Writing) em `CodePlayground.tsx`, que tem edições alheias; não alterei | Aberto |
| F10-09 | Orthos UI | P2 | `site/site.js` (menu mobile, `syncSide`) | Gaveta aberta no celular não era modal: o Tab passava ao botão "Abrir menu", ao link "Pular para o conteúdo" e ao conteúdo atrás do véu, e a árvore de acessibilidade ainda continha o `main` | Corrigido |
| F10-10 | GLYPHOS | P3 | `src/features/exploration/QuickPanel.tsx` (botão "Ver página do ícone") | `<Link><Button>` gerava `link` contendo `button` (controle dentro de controle, dois Tab para uma ação) | Corrigido no painel. Mesma construção ainda em `components/layout/route-states.tsx`, `features/editor/CreationsLibrary.tsx` (3), `features/icon-preview/IconDetail.tsx` (3) e `routes/categories/$categoryId.tsx` (1): Aberto nessas telas (correção mecânica com o novo `buttonClass`, fora do lote) |
| F10-11 | Orthos UI | P4 | `toaster()` em `src/orthos.js:166` | Dois `section` com o mesmo nome "Notificações (Alt+T)" (canto padrão e topo) na árvore de acessibilidade, inclusive dentro de cada diálogo | Aberto (sugestão: nome distinto no canto do topo, texto, depois da UX Writing) |
| F10-12 | Orthos UI | P4 | `C.menu` | gatilho com `aria-haspopup="menu"` e `aria-expanded`, sem `aria-controls` | Aceito (a relação já vem de `aria-labelledby` no menu) |

## Correções

- F10-09: `orthos-ui/site/site.js`. Causa: `syncSide` só tornava a própria gaveta inerte quando fechada. Agora, com a gaveta aberta no celular, `.skip`, `.top-m` e `#main` ficam `inert`; fechar, navegar ou ampliar a janela devolve tudo. `git log -1 -- site/site.js`: `598181d`; sem mudanças alheias no arquivo. `python build.py` regenerou o `dist/` e `python build.py --check` diz "dist/ em dia". Regressão: `frentes/F10/regressao-gaveta.cjs` (8 verificações; o Tab além do último item falhava antes). Suíte `tests/componentes.html`: 301 de 301 (52,5 s).
- F10-10: `GLYPHOS/src/components/ui/primitives.tsx` (novo `buttonClass`, usado pelo `Button` sem mudar a aparência) e `src/features/exploration/QuickPanel.tsx` (o `Link` recebe a classe do botão). Regressão: `GLYPHOS/tests/unit/quick-panel-link.test.ts` (novo). Reteste no navegador: 1 `link`, 0 `button` com esse nome, 234x36 px. `npm run typecheck` limpo e `npm test` 129 de 129.
- THOTH: nenhuma alteração de código (só este arquivo e `frentes/F10/`). `npm run typecheck` limpo e `npm test` 56 de 56.

## Diário

- FEITO: `orthos-ui/site/site.js` | F10-09 | `regressao-gaveta.cjs` 8 de 8 e `python build.py --check`
- FEITO: `GLYPHOS/src/components/ui/primitives.tsx` e `QuickPanel.tsx` | F10-10 | `quick-panel-link.test.ts` e `npm test` 129 de 129

## Exige regeneração

- Orthos UI: `dist/` já regenerado por mim (o `site/` entra em `dist/orthos-ui.html`); o orquestrador roda `python build.py --check` de novo no fim. O Kit do THOTH não é afetado (mudou só `site/`, não `src/`).

## Não validado

- Leitores de tela reais (NVDA, VoiceOver, TalkBack): só a árvore de acessibilidade do Chrome.
- Esc nativo da tela cheia, rotação de tela em celular, picture-in-picture e o desenho da legenda do player (leitura de imagem bloqueada).
- Teclado virtual real no diálogo de celular.
- Firefox e Safari.
