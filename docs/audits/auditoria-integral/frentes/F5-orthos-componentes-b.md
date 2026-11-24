# F5 · Orthos UI · componentes, parte B

Frente da auditoria integral de 23/11/2026. Projeto: `C:\Users\4Selet\www\orthos-ui` (servido em `http://localhost:8124`). Sem commits. Situação: **concluída** (23/11). Suíte `tests/componentes.html`: 290/290 (281 + 9 regressões novas).

## Itens desta frente (43)

Seções de `docs/componentes.md`:

- **Feedback (16):** Aviso rápido (`toast`), Alerta e faixa (`alert`), Diálogo e confirmação (`dialog`), Painel lateral (`sheet`), Progresso e carregamento (`progress`), Esqueleto automático (`skeleton`), Estado vazio (`empty`), Balão e cartão de prévia (`popover`), Páginas de erro e resultado (`result`), Carregamento com logo (`logo-loader`), Faixas de aviso em fila (`banners`), Diálogo no celular (`sheet-mobile`), Confirmar e alertar (`confirm`), Carregamento com quatro pontos (`orbit`), Espera longa (`wait-long`), Sincronizando (`sync`).
- **Dados (14):** Tabela de dados (`table`), Cartões de indicadores (`stats`), Gráficos: área, barras e meta (`charts`), Cartão e cartão recolhível (`collapsible`), Tabela em cartões (`table-stack`), Linha do tempo (`timeline`), Conversa (`chat`), Carrossel (`carousel`), Galeria e visualizador (`gallery`), Carrossel de imagens (`carousel-images`), Destaque com fotos (`hero`), Coverflow 3D (`coverflow`), Conversa em sequência (`conversation`), Player de vídeo (`video`).
- **Movimento (13):** Texto animado por palavra (`text-effect`), Brilho e embaralhamento de texto (`text-shimmer`), Faixa rolante (`marquee`), Cartão com inclinação 3D (`tilt`), Cartão que vira (`flip-card`), Faixa rolante 3D (`marquee3d`), Grade retrô em perspectiva (`retro-grid`), Nuvem em esfera 3D (`sphere`), Anel 3D (`ring3d`), Palavras que viram em 3D (`flip-words`), Revelar ao rolar (`reveal`), Fundo com gradiente animado (`aurora`), Imagem em pontos (`halftone`).

## Diário (memória da frente)

- 23/11 (início): lidas as regras, o prompt (princípios, 4.2, Etapa 4, 8, 9, 11), o arquivo da F4 e os documentos do Orthos. Ferramentas da F4 copiadas para `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F5\` com portas 9305 (CDP) e 9405 (servidor auxiliar).
- Suíte `tests/componentes.html` antes de qualquer correção: **281/281** (44 s, sem aviso de quadros/s, console limpo).
- Ferramentas em `...\F5\`: `cdp.mjs` (9305), `lib-t.mjs`, `h.html` (9405), `audit-inpage.js` (contraste agora resolvido por canvas: a F4 lia mal `color-mix`/`oklab` e gerava falsos positivos 1.00), `sweep.mjs` (43 itens × 1280/390 claro/escuro, 3 × `Orthos.init`), `deepF1.mjs` (toast, diálogo, painel, balão, cartão de prévia, confirmar/alertar).
- Varredura dos 43: sem erro de console, sem transbordo, reinit sem duplicar. Resíduos: barras (`span.ac-bars__bar`) sem nome e alvo < 24 px (F4-14 confirmado), `button.ac-sort` 21 px de altura no celular, links inline 17-21 px (exceção de link em texto).
- deepF1 (18 cenários): confirmado **F5-01** (hovercard reabre depois do Esc quando o mouse está em cima e o foco fora) e **F5-02** (balão `popover`: Tab no último controle levava o foco ao começo da página com o balão aberto). Corrigidos em `src/orthos.js` (`_noFocusBack` no `closePop`; `popTab` no `C.popover`, com `popTab` agora também vendo campos). Falsos alarmes: Tab "saindo" do diálogo (comportamento nativo: passa pelo `body` e volta ao 1º controle).
- `deepF2` (16 cenários, Feedback restante) e `motion.mjs` (laços de `requestAnimationFrame` e animações infinitas: visível, fora da tela, removido, movimento reduzido). Achados: **F5-03** `ring3d` mantinha rAF a 60 quadros/s sem fazer nada com `data-static` ou movimento reduzido (corrigido); **F5-04** `Orthos.loading()` cobria a tela mas o Tab alcançava controles escondidos por baixo (corrigido: foco e trava de Tab na tela, devolução do foco ao sumir); **F5-05** Faixas de aviso: dispensar o último aviso deixava o foco no `body` (corrigido). Esfera, anel 3D, faixa 3D e halftone pausam fora da tela e param ao serem removidos (rAF = 0).
- `deepD1` (Dados 1: tabela, indicadores, gráficos, recolhível, tabela em cartões, linha do tempo, conversa): **F4-14/F5-06** barras sem nome (corrigido: grupo + `role="img"` com `aria-label` por barra); **F5-07** `collapsible` fechado deixava o conteúdo no Tab e na árvore de acessibilidade (reproduzido contra `dist/`; corrigido por CSS `visibility`); **F5-08** tabela: Excluir em lote pelo teclado levava o foco ao `body` (corrigido: foco em "Selecionar página").
- `deepD2` (Dados 2: carrossel, carrossel de imagens, galeria e visualizador, destaque, coverflow, conversa em sequência, player de vídeo; 19 cenários). Achados: **F5-09** carrossel com miniaturas abaixo da dobra rolava a página sozinho ao iniciar (`scrollY` 0 → 1838 em página com 2600 px acima; `scrollIntoView` na miniatura, contra a regra do Orthos) — corrigido (rola só a faixa de miniaturas); **F5-10** `data-lightbox` do carrossel só abria com o mouse (imagem não focável) — corrigido (botão com nome, Enter/Espaço, foco volta à imagem). O servidor `http.server` do Python não atende `Range`: o vídeo não busca posição; a F5 usa servidor Node próprio (9405) com `Range` para testar saltos J/L.
- `deepM` (Movimento, 13 componentes, 16 cenários) e `all.mjs` (os 43 juntos): **F5-11** o parágrafo branco sobre o fundo animado de `aurora` chegava a 3,57:1 nos trechos rosa e verde-água (medido nos pixels, 4 quadros, 2 temas e 2 larguras) — corrigido com um véu de 20% no `::after` (agora 4,85:1 ou mais; título grande 6,0:1); **F5-12** `conversation` com `.ac-conversation--ios`: texto branco no balão azul `#0a84ff` = 3,65:1 — corrigido para `#0071e3` (4,7:1); **F5-13** `data-home`, `data-login`, `data-support` (`result`) e `data-youtube` (`video`) aceitavam `javascript:` no `href` — corrigido (`safeUrl`: vira `#`; texto de `toast`, `confirm`, `chat` etc. já era escapado, comprovado com `<img onerror>`).
- Vazamentos por instância (5 criar+remover de cada demo, `leaks.mjs`): `IntersectionObserver`/`ResizeObserver`/`MutationObserver` ficam em `stats` (3), `chat`, `carousel` (2), `carousel-images`, `coverflow`, `conversation`, `marquee3d`, `sphere`, `ring3d`, `flip-words`, `halftone`; `video` deixa 1 ouvinte de `fullscreenchange` no `document`; `table` deixa 1 flutuante no `<body>` (a lista de status). Já é a restrição documentada "Sem desmontagem" (`docs/componentes.md`): **Aceito**, sem refatoração.
- Retomada após o limite de uso (09:43): conferidos `src/orthos.js` (`node --check` ok) e `src/orthos.css` (git diff só com as minhas mudanças). O regex quebrado por `sed` era do servidor temporário `srv.mjs` da F5 (já corrigido), nunca dos arquivos do Orthos.
- Acrescentados 9 testes de regressão em `tests/componentes.html` (faixas, cartão de prévia e balão, barras, recolhível, carrossel de imagens, anel 3D estático, tela de carregamento, tabela, endereços seguros). A suíte caiu para 284/290 com o teste da tabela: o aviso "excluído" ficava na tela e atrapalhava 5 testes seguintes (foco); o teste agora desfaz e dispensa o aviso. Resultado: **290/290**.

- Varredura final dos 43 (1280 e 390, claro e escuro, 3 × `Orthos.init`) com o auditor corrigido: sem erro de console, sem transbordo, sem contraste abaixo do mínimo, reinit sem duplicar. Os 43 juntos numa página (1280, 360 e escuro): sem ids duplicados, referências quebradas ou nome faltando. Resíduos: alvos < 24 px em barras de dados e link inline (o botão de ordenar foi corrigido, F5-14).

## Método e ambiente

- Chrome headless (`--headless=new`, sem estrangulamento), perfil próprio, CDP 9305, cache desligado, entrada confiável (`Input.dispatchKeyEvent` e `dispatchMouseEvent`), nomes e papéis da árvore de acessibilidade do Chrome, movimento reduzido e tamanhos emulados. Servidor auxiliar 9405: primeiro `http.server`, depois um servidor Node com `Range` (necessário para o vídeo buscar posição). As páginas de teste (`h.html`) carregam `/src/orthos.css` e `/src/orthos.js` de 8124; com `?dist=1` carregam o `dist/`, o que serviu para reproduzir o defeito do recolhível antes da correção.
- Scripts e resultados em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F5\`: `cdp.mjs`, `lib-t.mjs`, `audit-inpage.js`, `sweep.mjs`, `deepF1.mjs`, `deepF2.mjs`, `deepD1.mjs`, `deepD2.mjs`, `deepM.mjs`, `motion.mjs`, `leaks.mjs`, `all.mjs`, `suite.mjs`; `res-*.json`, `motion.json`, `leaks.json`, `sweep*.log`, `deep*.log`, `suite-*.json`.
- Máquina com pressão leve (memória livre entre 670 e 1700 MB); sem reinício durante a frente.

## Testes

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Suíte completa antes das correções | passar | 281/281 | Aprovado | `suite-base.json` |
| Suíte completa depois (com 9 regressões novas) | passar | 290/290, console limpo | Aprovado | `suite-final.json` |
| Varredura dos 43 × 4 configurações | sem erro, transbordo, contraste ou nome faltando | limpa após as correções; resíduos de alvo < 24 px aceitos | Aprovado com ressalvas | `sweep2.log` |
| 43 componentes juntos (1280, 360, escuro) e `Orthos.init` repetido | convivem | sem colisão nem duplicação | Aprovado | `all.mjs` |
| Aviso rápido: tipos, papéis, Alt+T, Delete e Esc, foco de volta, duração, pausa com mouse, máximo 5, `update`, ação, `promise`, topo, cápsula, amostra, arrastar, dentro de modal, escape de HTML | conforme a doc | conforme | Aprovado | `deepF1.log` |
| Diálogo e painel lateral: foco, nome, Tab, Esc, fundo, `returnValue`, `aria-busy`, reabrir na saída, 390 px | conforme | conforme (o Tab sai pelo `body`: comportamento nativo) | Aprovado | `deepF1.log`, `deepF2.log` |
| Balão e cartão de prévia | foco, Esc, Tab, hover | Esc reabria o cartão; Tab ia ao início da página; depois conforme | Reprovado, corrigido (F5-01, F5-02) | `deepF1.log` |
| Confirmar e alertar: papéis, foco, promessa, erro, retornos | conforme | conforme | Aprovado | `deepF1.log` |
| Esqueleto, estado vazio, alerta, progresso, quatro pontos, espera longa, sincronizando | papéis, `aria-busy`, atraso, animações | conforme | Aprovado | `deepF2.log` |
| Páginas de resultado (8 códigos, público, `ac:action`, copiar, XSS, `data-level`) | conforme | conforme; endereços `javascript:` eram aceitos (F5-13) | Reprovado, corrigido | `deepF2.log` |
| Logo com carregamento e tela de carregamento | desenho, sanitização, erro claro, foco | o Tab alcançava o fundo (F5-04); depois conforme | Reprovado, corrigido | `deepF2.log` |
| Faixas em fila | ordem, anúncio, setas, dispensar, automático | foco no `body` ao dispensar o último (F5-05); depois conforme | Reprovado, corrigido | `deepF2.log` |
| Diálogo e painel no celular (390 px) | dentro da tela, Esc, fundo | conforme | Aprovado | `deepF2.log` |
| Tabela de dados: papéis, ordenar, buscar, filtrar, paginar, selecionar, excluir e desfazer, 390 px | conforme | foco no `body` depois de Excluir pelo teclado (F5-08); depois conforme | Reprovado, corrigido | `deepD1.log` |
| Indicadores, gráficos (área com teclado e dica, tabela alternativa, barras horizontais, meta, empilhada), linha do tempo, tabela em cartões | conforme | barras sem nome (F5-06); resto conforme | Reprovado, corrigido | `deepD1.log` |
| Cartão recolhível | aria, teclado, fechado fora do Tab | conteúdo fechado no Tab (F5-07); depois conforme | Reprovado, corrigido | `deepD1.log` |
| Conversa: log, Ctrl+Enter, `ac:send` cancelável, botão de descer, hora, repetir | conforme | conforme | Aprovado | `deepD1.log` |
| Carrossel, carrossel de imagens, galeria e visualizador, destaque, coverflow | conforme | a página rolava sozinha ao iniciar (F5-09); lightbox só com mouse (F5-10); depois conforme | Reprovado, corrigido | `deepD2.log` |
| Conversa em sequência | digitando, ordem, repetir, reduzido | conforme | Aprovado | `deepD2.log` |
| Player de vídeo: nomes, tocar, volume, mudo, saltos, velocidade, `aria-valuetext`, 390 px | conforme | conforme (com servidor `Range`) | Aprovado | `deepD2.log` |
| Movimento (13): ARIA, interação, movimento reduzido, temas | conforme | anel 3D mantinha o laço à toa (F5-03); contraste do `aurora` (F5-11); demais conforme | Reprovado, corrigido | `deepM.log`, `motion.log` |
| Laços de animação: visível, fora da tela, removido, reduzido | pausam e param | esfera, anel, faixa 3D e halftone pausam e param; os de CSS puro seguem "rodando" fora da tela (sem custo de pintura) | Aprovado | `motion.json` |
| Vazamentos por instância | nenhum | observadores e 1 ouvinte do vídeo ficam (restrição documentada) | Aceito | `leaks.json` |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F5-01 | Orthos UI | P3 | `closePop`, `C.hovercard` | Esc com o mouse sobre o link reabria o cartão (o foco devolvido disparava `show`) | Corrigido |
| F5-02 | Orthos UI | P3 | `C.popover`, `popTab` | Tab no último controle do balão levava o foco ao início da página com o balão aberto | Corrigido |
| F5-03 | Orthos UI | P3 | `C.ring3d` | `requestAnimationFrame` a 145/s com `data-static` ou movimento reduzido | Corrigido |
| F5-04 | Orthos UI | P2 | `loadingScreen` | O Tab alcançava e operava controles cobertos pela tela de carregamento | Corrigido |
| F5-05 | Orthos UI | P3 | `C.banners` | Dispensar o último aviso deixava o foco no `body` | Corrigido |
| F5-06 (F4-14) | Orthos UI | P3 | `C.bars` | Barras focáveis sem nome dentro de `role="img"` | Corrigido |
| F5-07 | Orthos UI | P2 | `.ac-collapsible__panel` (CSS) | Controle dentro do painel fechado recebia Tab e ficava na árvore de acessibilidade (reproduzido contra `dist/`) | Corrigido |
| F5-08 | Orthos UI | P3 | `C.table` | Excluir em lote pelo teclado levava o foco ao `body` | Corrigido |
| F5-09 | Orthos UI | P2 | `C.carousel` (miniaturas) | `scrollY` 0 para 1838 ao carregar com o carrossel abaixo da dobra (`scrollIntoView`) | Corrigido |
| F5-10 | Orthos UI | P3 | `C.carousel` com `data-lightbox` | Ampliar a foto só funcionava com o mouse | Corrigido |
| F5-11 | Orthos UI | P3 | `.ac-aurora::after` | Texto branco a 3,57:1 sobre o gradiente animado | Corrigido (4,85:1 ou mais) |
| F5-12 | Orthos UI | P3 | `.ac-conversation--ios` | Balão azul `#0a84ff` com texto branco a 3,65:1 | Corrigido (`#0071e3`, 4,7:1) |
| F5-13 | Orthos UI | P3 | `C.result`, `C.video` | `data-home`, `data-login`, `data-support`, `data-youtube` aceitavam `javascript:` no `href` | Corrigido (`safeUrl`) |
| F5-14 | Orthos UI | P3 | `.ac-sort` | Botão de ordenar com 21 px de altura no celular | Corrigido (`min-height: 24px`) |
| F5-15 | Orthos UI | P4 | `.ac-marquee` | `aria-label` num `div` sem papel (o nome é ignorado pelos leitores) | Aberto: CSS puro; sugestão de `role="group"` na doc e na demo |
| F5-16 | Orthos UI | P4 | `.ac-link` em cartão do carrossel, link inline de `alert`, barras de dados | Alvo de 17 a 23 px no celular | Aceito: link em texto e barras de dados (exceção do critério 2.5.8) |
| F5-17 | Orthos UI | P4 | observadores, `fullscreenchange`, flutuante da tabela | Ficam depois de remover o componente | Aceito: restrição documentada "Sem desmontagem" |
| F5-18 | Orthos UI | P4 | `.ac-progress` | `aria-valuenow` não acompanha `--v` sozinho | Aceito: documentado na demo |

## Correções

Arquivos: `C:\Users\4Selet\www\orthos-ui\src\orthos.js`, `src\orthos.css`, `site\demos.js` (nota de acessibilidade das barras) e `tests\componentes.html` (9 testes novos). Sem commit.

- F5-01: `closePop` não devolve o foco a um cartão de prévia (`_noFocusBack`) e o cartão tira o `aria-describedby` ao fechar. F5-02: `popTab` no `C.popover`; `popTab` passa a considerar campos, selects e links.
- F5-03: o laço do anel 3D só roda com giro automático. F5-04: a tela de carregamento recebe o foco, barra o Tab e devolve o foco a quem o tinha. F5-05: dispensar o último aviso leva o foco ao próximo controle depois da faixa.
- F5-06: `role="group"` no contêiner e `role="img"` com `aria-label` ("Mar: 38") em cada barra. F5-07: `visibility: hidden` no painel fechado (com atraso igual ao da animação). F5-08: foco em "Selecionar página".
- F5-09: a faixa de miniaturas rola só na horizontal. F5-10: a foto vira botão com nome, Enter e Espaço, com anel de foco. F5-11: véu de 20% no `::after`. F5-12: azul `#0071e3`. F5-13: `safeUrl`. F5-14: `min-height: 24px`.
- Regressão: `node --check src/orthos.js`; cenários afetados reexecutados (`deepF1`, `deepF2`, `deepD1`, `deepD2`, `deepM`: todos aprovados); varredura e os 43 juntos limpos; suíte 290/290 (as correções de datas da F4 seguem passando).
- **`dist/` precisa ser regenerado** (`python build.py`, dono F8 e orquestrador). O Kit HTML do THOTH (`kit:import`) também depende disso. Sem commit.

## Não validado

- Leitores de tela reais, Firefox e Safari; toque real e teclado virtual (o painel inferior com o teclado aberto depende de `visualViewport` e só foi lido no código).
- Tela cheia e picture-in-picture do player; legendas (a demo não tem faixa de texto); rotação de tela.
- Carga de uma segunda cópia de `orthos.js` e uso fora do repositório (F8).
- Revisão visual quadro a quadro dos efeitos 3D nos dois temas: só ARIA, movimento, contraste e transbordo automáticos.

## Medições

- Suíte: 44 s antes e 48 s depois, de 281 para 290 testes. Varredura de 43 × 4: cerca de 12 min. Cenários de interação: 18 (F1), 16 (F2), 13 (D1), 18 (D2) e 16 (M).
- Laços de animação: esfera e anel a 145 quadros/s visíveis e 0 fora da tela e depois de remover; anel estático ou com movimento reduzido de 145 para 0 quadros/s.
- Contraste do parágrafo no `aurora`: de 3,57:1 para 4,85:1. Balão iOS: de 3,65:1 para 4,7:1.
