# F4 · Orthos UI · componentes, parte A

Frente da auditoria integral de 23/11/2026. Projeto: `C:\Users\4Selet\www\orthos-ui` (servido em `http://localhost:8124`). Sem commits. Situação: **concluída** (23/11, 09:30).

## Itens desta frente (42)

Seções de `docs/componentes.md`:

- **Fundamentos (7):** Botão (`button`), Botão magnético (`magnetic`), Selo e tecla (`badge`), Avatar (`avatar`), Dica (`tooltip`), Alternador e barra de ferramentas (`toggle`), Ícones que se transformam (`morph-icons`).
- **Formulários (21):** Campo de texto (`input`), Validação de formulário (`form`), Código de verificação (`otp`), Caixa de seleção, rádio e interruptor (`choice`), Controle deslizante (`slider`), Controle segmentado (`segmented`), Busca com lista (`combobox`), Seletor de data (`datepicker`), Envio de arquivos (`dropzone`), Paleta de cores 3D (`palette`), Lista de opções (`select`), Campo numérico (`number`), Seletor de pessoas e tags (`people`), Intervalo de datas (`daterange`), Alterações não salvas (`dirty`), Campo de dinheiro (`money`), Telefone com país (`phone`), Campo de senha (`password`), Campo copiável (`copyfield`), Escolha em cartões (`choice-cards`), Editor com IA (`ai-editor`).
- **Navegação (10):** Abas (`tabs`), Menu lateral (`sidebar`), Menu suspenso (`menu`), Paleta de comandos (`command`), Trilha e paginação (`breadcrumb`), Etapas (`stepper`), Acordeão (`accordion`), Menu de contexto e barra de menus (`contextmenu`), Abas com rolagem (`tabs-many`), Tour de apresentação (`tour`).
- **Modelos de tela (4):** Painel de controle (`tpl-dashboard`), Tela de entrada (`tpl-login`), Pagamento (`tpl-checkout`), Página de preços (`tpl-pricing`).

## Diário (memória da frente)

- Lidas as regras, o prompt (princípios, 4.2, Etapa 4, seções 8, 9 e 11), o relatório noturno e os documentos do Orthos.
- 06:3x Ferramentas em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F4\`: `cdp.mjs` (Chrome headless, porta 9304, perfil próprio, encerra pelo PID), `run.mjs <cenário>`, `h.html` (página de teste servida em 9404 que carrega `/src/orthos.css`, `/src/orthos.js` e as demos de 8124), `audit-inpage.js` (nome acessível, refs ARIA, ids duplicados, texto < 12 px, alvo < 24 px, contraste, transbordo, `data-ac` não iniciado), `sweep.mjs` (42 itens × 1280 claro/escuro e 390 claro/escuro, com 3 × `Orthos.init` de novo), `deep1.mjs` (interação real com teclado e mouse via CDP).
- Suíte `tests/componentes.html` em Chrome headless sem estrangulamento: **281 de 281** (60 s, sem aviso de quadros/s, sem erro de console). As 12 falhas da madrugada não se repetem: eram do ambiente (janela em segundo plano).
- 1ª varredura: contraste com falso positivo (fundo transparente da página de teste); ferramenta corrigida e varredura repetida.
- Suspeitas a confirmar: `data-loading` do botão não bloqueia teclado (doc diz "bloqueia cliques"); data/intervalo com `aria-labelledby` só no rótulo escondem o valor escolhido do nome acessível; setas do calendário com `+86400000 ms` podem travar no fim do horário de verão (fusos com DST); calendário com `role=grid` sem linhas/células e `aria-selected` em botão.
- 06:50 Retomada após reinício da sessão principal: sem órfãos (o Chrome/Node ativos são da varredura em curso, PIDs 6716/24860; servidor 9404 PID 26432).
- 06:5x–08:34 Varredura travou (sem log de progresso); encerrada pelo PID e refeita com log. Reinício do Windows às 08:34 derrubou 9404 e o Chrome; 9404 religado às 08:42.
- 08:45 `deep1` (Fundamentos e formulários simples, teclado e mouse reais via CDP): 25 cenários. Confirmado **F4-01**: Enter/Espaço num `.ac-btn[data-loading="true"]` disparam o clique (2 cliques recebidos), contra a doc "bloqueia cliques". Falsos positivos descartados: foco do botão (anel por `box-shadow` 3 px, minha regex não lia `oklab`); magnético (o canto da pílula fica fora da área clicável; no centro, `translate(13.9px, 0.3px)` e volta ao sair). Tooltip, toggle/toolbar, morph-icon, contador, validate, OTP (6 cenários), escolhas nativas, slider, segmentado, combobox, dropzone e paleta: aprovados.
- 08:50 `deep2` (formulários complexos), parcial: confirmados **F4-02** (nome acessível do gatilho do Seletor de data fica "Data de entrega" depois de escolher; o valor não é anunciado), **F4-03** (idem no Intervalo de datas: "Período do relatório"), **F4-04** (America/New_York: → a partir de 01/11/2025 vai a 02/11 e trava em 02/11 — soma de 86 400 000 ms no dia de 25 h), **F4-05** (Tab a partir de um dia do calendário leva o foco ao `body` e o balão continua aberto). Lista de opções, campo numérico, pessoas, tags, atalho de período e alterações não salvas: aprovados.
- 09:0x `deep2` restante e `deep3` (navegação e modelos, 24 cenários). Novos confirmados: **F4-07** validate perde o clique de envio quando o blur cria a mensagem de erro e empurra o botão (senha "abc" + clique em Salvar: `submit` nunca dispara); **F4-08** dinheiro: Ctrl+A + Backspace tira um dígito (R$ 0,55 → R$ 0,05) e digitar sobre a seleção acrescenta; **F4-09** editor com IA: Esc fecha a barra e ela reabre na hora (a seleção devolvida dispara `selectionchange`); **F4-10** editor com IA com movimento reduzido: foco não vai para "Substituir" (vai para o `body`, contra a nota de acessibilidade); **F4-11** alça do menu lateral: seta ← simples para em 200 px e nunca recolhe (só Shift+←); **F4-12** menu suspenso sem nome acessível. Descartados: menubar, contexto, comando, tabs, paginação, etapas, acordeão, tour, modelos (aprovados).
- 09:1x Correções em `src/orthos.js` (F4-01 a F4-05, F4-07 a F4-12). Atenção: o Chrome da F4 guardava `orthos.js` em cache; `Network.setCacheDisabled` passou a valer em `cdp.mjs` antes das reexecuções. Reexecutados os cenários afetados: todos aprovados.
- 09:30 Varredura dos 42 itens repetida (sem erro, sem transbordo, reinit sem duplicar), 42 itens juntos numa página (1280 e 360) e suíte completa: 281/281. Frente concluída.

## Método e ambiente

- Chrome headless (`--headless=new`, sem estrangulamento de timers e de renderização), perfil próprio, CDP 9304, cache desligado (`Network.setCacheDisabled`); servidor auxiliar `python -m http.server 9404` na pasta temporária. Entrada **confiável** (`Input.dispatchKeyEvent` e `dispatchMouseEvent`), nomes e papéis lidos da **árvore de acessibilidade do Chrome** (`Accessibility.getPartialAXTree`), fuso emulado (`Emulation.setTimezoneOverride`) e movimento reduzido emulado.
- Página de teste `h.html`: carrega `/src/orthos.css`, `/src/orthos.js` e as demos de `site/` a partir de 8124, monta as demos pedidas e roda os `DEMO_HOOKS`.
- Máquina sob pressão: memória livre entre 400 e 790 MB; dois reinícios (sessão principal e Windows às 08:34). Tempos servem só de referência. O servidor 8124 (de uma linha só, compartilhado) recusou conexões algumas vezes; os testes afetados foram repetidos.
- Scripts e resultados (evidência) em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F4\`: `cdp.mjs`, `run.mjs`, `lib-t.mjs`, `h.html`, `audit-inpage.js`, `sweep.mjs`, `deep1.mjs`, `deep2.mjs`, `deep3.mjs`, `suite.mjs`; `res-deep*.json`, `sweep.json`, `suite-*.json`, `*.log`.

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Suíte `tests/componentes.html`, headless sem estrangulamento, antes das correções | todos passam | 281/281, 60 s, sem aviso de quadros/s | Aprovado | `suite-base.json` |
| Mesma suíte depois das correções | todos passam | 281/281, 44 s, console limpo | Aprovado | `suite-depois.json` |
| Varredura dos 42 itens × 4 configurações (1280 claro e escuro, 390 claro e escuro): console, `data-ac` não iniciado, nome acessível, refs ARIA, ids duplicados, texto < 12 px, alvo < 24 px, contraste, transbordo, 3 × `Orthos.init` de novo | sem problemas | sem erro, sem transbordo, reinit sem duplicar; resíduos em F4-13 a F4-15 | Aprovado com ressalvas | `sweep.json`, `sweep.log` |
| Os 42 itens juntos numa página (1280 e 360) | convivem | sem ids duplicados, refs quebradas, transbordo ou erro; `Orthos.init()` global de novo não duplica os 6 balões | Aprovado | `probe.mjs` |
| Botão: Enter e Espaço com `data-loading="true"` | não clica | antes 2 cliques; depois 0 | Reprovado, corrigido (F4-01) | `deep1.log` |
| Botão: foco visível. Magnético: segue o cursor, volta ao sair, parado com movimento reduzido | — | anel de 3 px; conforme | Aprovado | `res-deep1.json` |
| Dica (Tab, Esc, mouse com atraso, `role=tooltip` e `aria-describedby`); alternador; toolbar (roving, Home/End); ícone que se transforma (nome on/off, `data-revert`, `ac:change`) | — | conforme | Aprovado | `res-deep1.json` |
| Campo de texto (contador, `aria-invalid` e descrição); validação (vazio, e-mail, foco no 1º erro, `ac:valid`, reset) | — | conforme | Aprovado | `res-deep1.json` |
| OTP: certo, errado (limpa, `aria-invalid`, foco), colar texto com espaços, letras ignoradas, Backspace e setas, sem `data-valid` aguardando `resolve` | — | conforme | Aprovado | `res-deep1.json` |
| Escolhas nativas, slider, segmentado, combobox (filtro, destaque, vazio, Esc), dropzone (Enter, Espaço, arrastar, progresso), paleta (radiogroup, setas, `ac:change`) | — | conforme | Aprovado | `res-deep1.json` |
| Seletor de data: abrir, setas, Enter, `ac:change`, Esc, nome acessível, Tab, horário de verão (America/New_York) | — | nome sem a data, Tab perdia o foco, seta travava em 02/11/2025; depois conforme | Reprovado, corrigido (F4-02, F4-04, F4-05) | `deep2.log`, `deep2c.log` |
| Intervalo de datas: atalho, teclado, nome acessível | — | nome sem o período; depois conforme | Reprovado, corrigido (F4-03) | idem |
| Lista de opções (↓, busca por digitação, pula desabilitada, Esc, `change` nativo, foco de volta); campo numérico (setas, PageUp, Home/End, limites, pt-BR, sufixo); pessoas e tags (Enter, vírgula, duplicada, limite, Backspace) | — | conforme | Aprovado | `res-deep2.json` |
| Alterações não salvas (barra, `ac:dirty`, voltar ao original, Descartar, `beforeunload` só com mudança) | — | conforme | Aprovado | `res-deep2.json` |
| Dinheiro: centavos pela direita, oculto em reais, taxa, máximo, envio travado, `_money.set/get`, mínimo, Ctrl+A e apagar ou digitar | — | seleção total tirava 1 dígito; depois conforme | Reprovado, corrigido (F4-08) | `deep2c.log` |
| Telefone: máscara, ocultos, `ac:change`, troca de país pelo teclado, Esc, colar `+351…` | — | conforme | Aprovado | `res-deep2.json` |
| Senha: Mostrar (`aria-pressed`, nome fixo), regras anunciadas, validate barra senha fraca, confirmação | — | clique em Salvar perdido (F4-07); depois conforme | Reprovado, corrigido | `deep2c.log` |
| Copiável (`data-copy`, `ac:copy`, aviso, "Copiado"); cartões de escolha (setas, desabilitado, foco) | — | conforme | Aprovado | `res-deep2.json` |
| Editor com IA: barra (toolbar), Alt+F10, Esc, `ac:ask` com `respond`, Substituir, Negrito, clique fora | — | Esc reabria a barra; foco perdido com movimento reduzido; depois conforme | Reprovado, corrigido (F4-09, F4-10) | `deep2c.log` |
| Abas e abas com rolagem; menu lateral (recolher, `aria-current`, alça por teclado, persistência após recarregar) | — | alça não recolhia com ← simples; depois conforme | Reprovado, corrigido (F4-11) | `deep3.log` |
| Menu suspenso, paleta de comandos, paginação, etapas, acordeão, menu de contexto, barra de menus, tour (setas, Esc, foco de volta, `once`) | — | menu sem nome (F4-12, corrigido); demais conforme | Aprovado | `res-deep3.json` |
| Modelos: pagamento (cartão `4111 1111 1111 1111`, "Visa", validação), preços (mensal e anual), entrada (passos), painel (marcos nav, main, header) | — | conforme | Aprovado | `res-deep3.json` |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F4-01 | Orthos UI | P2 | `src/orthos.js`, ouvintes globais (depois do `cancel`); `orthos.css:147` | Enter e Espaço num `.ac-btn[data-loading="true"]` disparavam o clique e podiam reenviar o formulário; a doc diz "bloqueia cliques" | Corrigido |
| F4-02 | Orthos UI | P2 | `C.datepicker` | Gatilho com `aria-labelledby` só no rótulo: depois de escolher, o nome continuava "Data de entrega" | Corrigido |
| F4-03 | Orthos UI | P2 | `C.daterange` | Idem: "Período do relatório" sem o período | Corrigido |
| F4-04 | Orthos UI | P2 | `C.datepicker` e `C.daterange` (setas e atalhos) | Soma de 86 400 000 ms: em fuso com horário de verão, → travava em 02/11/2025 (America/New_York); "Ontem" e "Últimos N dias" podiam errar um dia | Corrigido |
| F4-05 | Orthos UI | P3 | balões de data e intervalo | Tab a partir do dia levava o foco ao `body` com o balão aberto | Corrigido |
| F4-06 | Orthos UI | P3 | calendários (`role="grid"`) | Grade sem `row` e `gridcell`, e `aria-selected` em `<button>` (não suportado nesse papel): o dia escolhido não é exposto pelo calendário | Aberto: exige reestruturar a marcação em linhas (ou `group` com `aria-pressed`) e conferir com leitor de tela real; a CSS usa `[aria-selected]`. Mitigado por F4-02 |
| F4-07 | Orthos UI | P2 | `C.validate` (blur) | Campo com valor inválido e clique em Enviar: o erro criado no blur empurrava o botão e o `submit` não acontecia (precisava de 2º clique) | Corrigido |
| F4-08 | Orthos UI | P3 | `C.money` (`beforeinput`) | Ctrl+A e Backspace tirava só o último dígito; digitar sobre a seleção acrescentava | Corrigido |
| F4-09 | Orthos UI | P3 | `C['ai-editor']` | Esc fechava a barra e ela reabria em seguida | Corrigido |
| F4-10 | Orthos UI | P3 | `C['ai-editor']` (movimento reduzido) | Foco ia para o `body` em vez de "Substituir" | Corrigido |
| F4-11 | Orthos UI | P3 | `sidebarResize` | Seta ← simples parava em 200 px e nunca recolhia | Corrigido |
| F4-12 | Orthos UI | P3 | `C.menu` | `role="menu"` sem nome acessível | Corrigido (`aria-labelledby` do botão) |
| F4-13 | Orthos UI | P3 | `site/demos.js` (pilha de avatares) | Iniciais laranja e verde com contraste 4,31 e 4,33 (13 px) | Corrigido (5,55 e 5,50) |
| F4-14 | Orthos UI | P3 | `C.bars` (no `tpl-dashboard`) | `span.ac-bars__bar` com `tabindex="0"` sem nome, dentro de `role="img"` | Aberto: componente da F5 (Dados), repassado |
| F4-15 | Orthos UI | P3 | `tpl-login`, link `a.ac-hint` | Alvo de 97 × 21 px no celular | Aberto: ajuste de design de baixo impacto |
| F4-16 | Orthos UI | P4 | tour | Tab a partir do último botão sai do documento (balão não modal no fim do `body`) | Aceito: não modal por decisão; Esc e setas funcionam e o foco volta |
| F4-17 | Orthos UI | P4 | Seletor de data | Depois de trocar de mês sem data escolhida, nenhum dia fica com `tabindex="0"` | Aberto: melhoria; comportamento anterior às correções |
| — | Orthos UI | — | `_pagination.go()` | Não emite `ac:change` | Aceito: mudança programática não emite (convenção) |
| — | Orthos UI | — | alça do menu lateral (8 px) e rótulos das etapas no celular (0 px) | — | Aceito: há alternativa por teclado; ocultação intencional |
| — | Orthos UI | — | 12 falhas da suíte na madrugada (A-02) | Não se repetem em headless sem estrangulamento (281/281) | Descartado: eram do ambiente |

## Correções

Arquivos: `C:\Users\4Selet\www\orthos-ui\src\orthos.js` e `C:\Users\4Selet\www\orthos-ui\site\demos.js`.

- F4-01: ouvinte de clique na captura da janela que cancela o clique em `.ac-btn[data-loading="true"]` (o `confirm` e as demos que usam `data-loading` seguem iguais).
- F4-02 a F4-05: utilitários `labelValue` (acrescenta o id do texto do valor ao `aria-labelledby` do gatilho), `popTab` (o Tab que sairia do balão fecha e devolve o foco) e `addDays` (dia pelo calendário, não por 24 h), aplicados ao Seletor de data e ao Intervalo, inclusive nos atalhos.
- F4-07: no `validate`, com o botão de envio pressionado, a conferência do blur espera soltar o ponteiro.
- F4-08: no dinheiro, apagar com tudo selecionado zera e digitar sobre a seleção substitui.
- F4-09 e F4-10: no editor com IA, o Esc silencia a reabertura até a seleção mudar; com movimento reduzido, o foco vai para "Substituir".
- F4-11: na alça, ← na largura mínima recolhe. F4-12: o menu recebe `aria-labelledby` do botão. F4-13: cores da demo do Avatar.
- Regressão: `node --check src/orthos.js`; cenários afetados reexecutados (`deep2c.log`, `deep1`, `deep3`): todos aprovados; varredura dos 42 itens repetida; suíte completa 281/281.
- **`dist/` precisa ser regenerado** (`python build.py`, dono F8 e orquestrador). Sem commit.

## Não validado

- Leitores de tela reais (NVDA, VoiceOver, TalkBack): só a árvore de acessibilidade do Chrome.
- Firefox e Safari; toque real e teclado virtual (o modo toque dos componentes, com `readOnly` e `inputmode`, não foi exercido).
- Revisão visual quadro a quadro dos 42 itens nos dois temas: a varredura cobriu contraste, transbordo e tamanhos de forma automática.
- Limpeza ao remover componentes: só por leitura (balões no `body` e observadores ficam; restrição já documentada em `docs/componentes.md` e `pendencias.md`). O editor com IA se solta sozinho ao sair do documento.
- Modo manual do Campo copiável (falha da área de transferência) não foi forçado.

## Medições

- Suíte: 60 s antes e 44 s depois, 281 testes.
- Varredura: 42 itens × 4 configurações, cerca de 4 min. Cenários de interação: 25 (deep1), 22 (deep2) e 24 (deep3).
