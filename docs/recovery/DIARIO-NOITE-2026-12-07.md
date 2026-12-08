# Diário da noite de 06 para 07/12/2026

estado: em-andamento
ultimo_batimento: 2026-12-07 02:56 (-03:00), execução agendada das 02:00

O usuário pediu trabalho autônomo durante a noite: terminar as pendências, decidir pelo projeto (com a opinião de subagentes em caso de dúvida), procurar peças novas e, sobrando crédito, auditar sem parar. O roteiro completo está na tarefa agendada `thoth-noite-0200` (C:\Users\4Selet\.claude\scheduled-tasks\thoth-noite-0200\SKILL.md).

## Feito na sessão interativa (até 23:30 de 06/12)
- [x] `263044e` perf(home): a página inicial não baixa mais o catálogo de modelos.
- [x] `eaa2472` feat(seo): imagem de compartilhamento por peça (366 imagens). Verificado: verify, check:seo nas 379 páginas.
- [x] `1ca8650` feat(busca): busca tolerante (palavras vazias, correspondência parcial, sinônimos). Verificado: testes, verify e busca global no navegador.
- [x] `68ab411` fix(bancada), item 7 do laudo: seletor pelo teclado, busca em inglês, "Limpar" com 8 s, "Peça adicionada: X.", estado vazio que ensina. Verificado no navegador (tooltip → Dica, setas, Enter, aviso, confirmação ainda armada aos 6 s).
- [x] `479874b` fix(textos), item 8 do laudo: "variantes" → "variações".
- [x] `bf19771` feat(guias), parte do item 3 do laudo: link para o guia em "Usar em outro projeto" e a opção "Ainda não tenho projeto, ou monto com uma IA" no guia. Verificado no navegador (link na página do Botão, âncora #g-start).

- [x] `01a0f70` docs: decisão 0027, "toda peça em React e HTML" (pedido do usuário na noite de 06/12), com plano de um agente de planejamento, e `npm run export:coverage` (etapa 0). Verificado: o script reproduz a contagem (componentes 112/52, Orthos UI 85/85, animações 112/14, modelos 57/5).

## React e HTML em toda peça (docs/DECISIONS/0027-toda-peca-em-react-e-html.md)
- [x] Etapa 1: relações no tipo, selo e aviso no painel, `relation` no report (522 resultados). `a50b34a`. Verificado: check-exports --stale (33 telas desatualizadas revalidadas, todas aprovadas) e selo "Gerado" na aba HTML de /animations/slide-in.
- [x] Etapa 2: check de movimento reduzido no check-exports. `a50b34a`. Verificado: check-exports --kinds=animation (111 de 112 em React e 14 de 14 em HTML passaram; magnifier-lens reprovou e foi corrigida, depois passou).
- [x] Etapa 3: gerador fromSpec → CSS (spec-html.ts, 5 testes). `9c6d574`. Verificado: testes, check-exports nas 5 animações (HTML aprovado, inclusive movimento reduzido).
- [x] Etapa 4 (parcial no que não é essencial): `vanilla` em fromFile e os portes de stagger-list, magnetic-button e scroll-progress. `9c6d574`. Verificado: check-exports dos 3 e Chrome sem janela (cascata escalonada, mola puxa e volta, barra a 50%, parado com movimento reduzido). A prévia HTML lado a lado ficou para depois (anotado na decisão 0027). Cobertura de animações com HTML: 14 → 22.
- [ ] Etapa 5: portes em lotes. Lote 1 (25 animações, dois subagentes opus em paralelo) feito em `ba77958`: revalidado por mim no check-exports (25 de 25 aprovadas) e comportamento conferido em Chrome sem janela em typewriter, ripple e check-draw. Cobertura de animações com HTML: 47 de 112. Restam cerca de 65 (médias e difíceis).
- [ ] Etapa 6: HTML estático em piloto (3 telas de seções, 2 de aplicação), medindo o tamanho.
- [ ] Etapa 7: estático nas telas restantes e nos componentes permitidos.
- [ ] Etapa 8: skills de criação e filtro da galeria.

## Execução agendada das 02:00 de 07/12
Início: 2026-12-07 02:00. O servidor da porta 3000 já estava rodando (de outra conversa) e o preview_start foi recusado; a conferência no navegador usa esse servidor, que recarrega com as mudanças.

## Pendências para a execução das 02:00 (numeração do laudo de experiência)
- [x] 1. Barra de ações igual em todas as páginas de peça. `2b60b51` (`PieceActions`). Verificado no navegador: botões em /components/button, /kit/dialog, /animations/fade-up (Testar foca o painel Ajustes) e /layouts/auth-screens; menu "…" abre; console sem erros.
- [x] 2. Prompt curto como padrão. `2b60b51`. Resumo sem código com o tamanho do completo (auth-screens 122 mil → 3,7 mil). Verificado: `check-prompts` nos 1470 prompts (completo e resumo), cópia real no navegador com a área de transferência simulada e a aba Resumo/Completo.
- [x] 3. "Comece aqui" na página inicial. `3c09a8a`. Verificado no navegador: link em / leva a /guides/use-in-project#g-start e a seção aparece no topo.
- [x] 4. Passo a passo único no componente. `561d0e1`. Verificado no navegador em /components/button (npm install com @hugeicons/react, caminhos ./components/button/Button) e check-exports --stale nos 3 componentes cuja instalação mudou (context-menu, action-bar, tree-view: passaram).
- [x] 5. Selos explicados e preferência "Mostrar as explicações para quem está começando". `561d0e1`. Verificado no navegador: frase sob os selos; desligada, somem a frase e o link de primeira vez; religada depois. Teste novo em audit-f9.
- [x] 6. Comparar com a tabela "Lado a lado, em dados" (10 linhas). Verificado no navegador em /compare?ids=button,copy-button,toggle-group: linhas certas (pacotes vindos do report, equivalentes do Orthos UI), sem rolagem lateral da página em 375 px (a tabela rola na própria região).
- [x] 9. Inspetor em telas estreitas começa recolhido e fecha com Esc; abas de arquivo viram lista "1/4 · Como usar" em painel estreito; atalho C copia os arquivos. Verificado no navegador: /playground/button em 800 px (painel recolhido, Esc solta a seleção e depois fecha), /components/button em 375 px (lista com 4 arquivos, abas escondidas) e em 1024 px (abas de volta), tecla C copia uma vez só.
- [x] AbortError das View Transitions: promessa `ready` sem tratamento no @tanstack/router-core (só aguarda updateCallbackDone) e em setThemePreference. Corrigido com `quietSkippedViewTransitions()` no getRouter e `ready.catch` no tema. Verificado no navegador: 10 cliques no menu com 60 ms de intervalo e 3 startViewTransition seguidos, nenhum unhandledrejection; o console só mostra os erros marcados "from an earlier page load".
- [ ] Sugestões da pesquisa de referências: Markdown por peça e llms-full.txt; registry do shadcn; simulador de visão e ordem de foco; /novidades com RSS; fluxos e coleções.
- [ ] Peças novas a partir de pesquisa de referências (a dor de "não ter ideia nem referência").
- [ ] Fase final: auditoria contínua em vários cenários.
- [x] Sugestão: Markdown por peça (/<tipo>/<id>.md) e /llms-full.txt. Verificado com curl no servidor de desenvolvimento: 200 text/markdown em /components/button.md e /kit/dialog.md, 404 em /components/nada.md, /components/button segue 200; /llms-full.txt com 366 peças (1,08 MB) em 1,3 s.
- [x] Sugestão: /novidades com RSS e simulador de visão e ordem de foco. Verificado: /novidades no navegador (agrupado por dia, link alternate RSS no head), /novidades.xml 200 com 60 itens; na prévia de /components/radio-group, filtro sem cores aplicado e numeração do Tab (1 parada para o grupo de opções).
- [x] A dor principal: seção "Ideias para…" (/ideias), 10 tópicos a partir da pesquisa de um subagente (opus), ids conferidos por teste. Verificado no navegador: /ideias/tabela-ou-lista com 6 cartões e miniaturas carregadas, trilha certa, sem rolagem lateral; /ideias/nada 404.
- [x] Sugestão: registry do shadcn (/r/<id>.json e /r/registry.json). Verificado com curl: 200 com arquivos, dependências e alvos; 404 para id inexistente. NÃO verificado com o CLI do shadcn: rodar npx shadcn foi negado pelo modo automático (baixar e executar pacote); fica para o usuário testar com npx shadcn@latest add <site>/r/button.json.
- [x] check:seo nas 391 páginas do sitemap (com /ideias e /novidades): nenhum erro.

## Manhã e tarde de 07/12 (agentes opus em paralelo)
- [x] `2cff54e` tela Detalhe de registro. `2f65287`, `bb82a6b`, `459a1d8` lotes 2, 3 e 4 de portes: animações com HTML 47 → 89 de 112 (faltam 23, sendo 8 de 3D pesado). Cada lote com check-exports html aprovado e verify; amostras revalidadas por mim nos lotes 2 e 3.
- [x] `08e2c08` etapa 6: HTML estático em piloto (5 telas, 286 KB, 50 KB com gzip). `9da2844` etapa 8: skills.
- [x] `7c14d2c` defeitos da auditoria dos commits da madrugada; `72b60b9` noindex nas rotas .md e /r; `537c1cc` docs de testes.
- [x] Auditoria do build de produção (391 páginas, 1440 e 390 px): nenhuma falha.
- [x] `09715b6` Barra de filtros e Campo de telefone.
- [x] `942d652` tela cheia dos modelos ocupava 1280 x 720 com bordas cortadas (relato do usuário): corrigida e verificada em 3 tamanhos.
- [ ] Pendentes: 23 animações (5 grandes e 10 fora da lista, mais 8 de 3D só em React), etapa 7, filtro da galeria por relação, rádio no menu suspenso, aviso de ids inválidos no /compare e de categoria inválida em /components.

ultimo_batimento: 2026-12-07 15:55
- [x] `d2b7b2b` últimas 15 animações em HTML (dois agentes opus): cobertura 104 de 112; as 8 de 3D pesado ficam só em React (decisão 0027). Validado por mim: check-exports nas 15 (html 15, react 15) e verify. `1fcbb0a` falso positivo de React no isolamento (reactive-letters.js).
- [ ] Revisão das paletas de cores em sessão separada (branch revisao-paletas), a pedido do usuário.

ultimo_batimento: 2026-12-07 16:44
- [x] `df9b315` revisão das paletas juntada ao branch (verify aprovado aqui depois da junção).
- [x] `31ae7f7` etapa 7: estático nas 53 telas e em 15 componentes de apresentação; 46 componentes na fila de HTML nativo (static-policy.ts). static/ com 3,9 MB (616 KB gzip), carregada sob demanda. Validado: check-exports (58 telas, 15 componentes, --stale), verify.
- [x] `b316b89` etapa 8 completa (filtro "Versão em HTML" nas galerias), rádio no menu, avisos no /compare e /components, guias em .md.
- [ ] Restante da decisão 0027: HTML nativo dos 46 componentes da fila; as 8 animações 3D ficam só em React.

ultimo_batimento: 2026-12-07 21:55

## Noite de 07 para 08/12 (pedido do usuário às 22:20: "repita o mesmo esquema de ontem")
- Esta sessão segue com o HTML nativo dos componentes até o limite de 5 h (renova às 01:40). A tarefa agendada `thoth-noite-0812` dispara às 01:50 e continua: validar o que estiver sem commit, portar o restante da fila em lotes e depois auditar.
- [x] HTML nativo: infraestrutura e lote 1, `1eda0ee` (8 componentes; check-exports 8/8, amostra de 3 repetida por mim, verify, 13 testes). Componentes com HTML completo: 53 -> 61.
- [x] Lotes 2, 3 e 4 commitados em `92a4958` (check-exports por mim 21/21, verify). Componentes com HTML completo: 82 de 114; 15 estáticos; 17 na fila. `3d86884`: bg-danger inexistente no Botão de segurar e no estúdio trocado por error. Lotes: generate-button, hold-button, slide-confirm, speed-dial, input-group, label-input, time-field | checklist, expandable-tabs, navigation-menu, table-of-contents, overflow-list, action-bar, emoji-reactions | tree-view, image-accordion, compare-slider, volume-control, prompt-input, filter-bar, theme-picker. Os portes ficam sem commit até eu validar; se a sessão parar, a tarefa das 01:50 valida.
- Restantes para a tarefa das 01:50 (os mais difíceis): drag-ball, signature-pad, asset-swap, wheel-picker, color-picker, notification-center, folding-bill, step-player, task-stack, scratch-reveal, kanban, pull-to-refresh, globe, photo-cropper, time-scrubber, voice-note, huddle-bar.
- [x] HTML nativo: lotes seguintes concluídos em 08/12 (`92a4958`, `f091402`). Fila zerada: componentes 99 com HTML completo e 15 estáticos, nenhum sem HTML.
- [x] Auditoria do que mudou em 07/12 (08/12, agente opus só leitura): 4 defeitos confirmados mais 2 anteriores no menu suspenso, corrigidos em `a44e191`. check-exports --stale nas 48 peças desatualizadas: todas aprovadas.

ultimo_batimento: 2026-12-07 22:22

ultimo_batimento: 2026-12-07 22:33

Sessão interativa parou às 22:55 com 98% do limite de 5 h. Árvore limpa. A tarefa das 01:50 segue com os 17 restantes e depois a auditoria.
ultimo_batimento: 2026-12-07 22:55

A tarefa agendada thoth-noite-0812 disparou às 01:50 de 08/12 e parou no primeiro pedido de permissão (modo padrão, não Auto): nada feito; o trabalho foi retomado na sessão interativa às 12:05.
Cobertura final da decisão 0027: componentes 99 + 15 estáticos de 114; animações 104 de 112 (8 de 3D só em React); modelos de tela 5 + 53 estáticos de 58.
estado: concluida (pendências da decisão 0027 encerradas; as 8 animações 3D ficam só em React por decisão)
ultimo_batimento: 2026-12-08 14:20
