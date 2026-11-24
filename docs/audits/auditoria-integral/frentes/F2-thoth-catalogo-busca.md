# F2 · THOTH: catálogo, controles, Kit HTML no app, busca e atalhos

Frente da auditoria integral de 23/11/2026. Projeto: THOTH (`C:\Users\4Selet\www\THOTH`), app em `http://localhost:3000` (vite dev já no ar). Sem commit.

## Diário (memória da frente)

- [x] Leitura das regras, do prompt e do RELATORIO.md.
- [x] Inventário pelos índices: `node scripts/check-catalog.mjs` → 82 componentes, 85 itens do Kit HTML, 66 animações, 56 telas, 6 exemplos; 3 guias (`src/catalog/guides.ts`). Ids sem duplicatas.
- [x] Vitrines: contagem exibida x índice (ver Testes). Tudo bate.
- [ ] Varredura de todas as páginas (1440, 768, 390): `scan.mjs` (retomável com `node scan.mjs "" resume`, saída `scan.jsonl`). 1440 com carga completa (pega hidratação), 768 e 390 por navegação no app (pushState + popstate) para caber na memória. Primeira tentativa travou com a máquina em ~330 MB livres (ERR_INSUFFICIENT_RESOURCES); retomada às 06:55 com tempo-limite por página.
- Scripts prontos na pasta temporária: `controls.mjs` (componentes na Área de testes; `MODE=anim` para animações), `interact.mjs` (busca, atalhos, favoritos, URLs, 404), `peek.mjs`.
- Processos meus: Chrome só durante os scripts (porta 9302). O vite da 9402 foi dispensado.
- Observado no log do vite: outro agente edita `src/styles/app.css` (HMR às 06:35-06:41).
- [ ] Controles e propriedades.
- [ ] Fidelidade do código.
- [ ] Kit HTML nas prévias (temas, movimento reduzido).
- [ ] Busca e atalhos, URLs diretas, voltar, 404.
- [ ] Favoritos.
- [ ] Acessibilidade interna (amostra).

## Diário do lote L2.1 a L2.3 (23/11, noite)

- FEITO: `src/lib/not-found-title.ts` (novo), `src/lib/seo.test.ts` (novo), `src/routes/__root.tsx` | F2-05 título da aba no 404 pelo `head` da raiz, status 404 intacto | `npm test` 54/54; HTTP 404 e `<title>` medidos no servidor (`/nao-existe`, `/components/xx`, `/kit/xx`) e no navegador (direto e por navegação interna, volta ao título da página válida)
- FEITO: `src/catalog/components/button/sizes.ts` (novo), `sizes.test.ts` (novo), `definition.tsx` (o `Button.tsx` ficou intacto: é o arquivo copiável e não pode importar de `sizes.ts`) | F2-07 painel da Área de testes com os 5 tamanhos | `npm test` 54/54, `check-snippets` (327 trechos, 82 App.tsx), `check-catalog` sem erro, `tsc` 0; na Área de testes o painel lista Pequeno, Médio, Grande, Só ícone e Só ícone pequeno (28 px e 32 px, sem texto, com aria-label)
- FEITO (a): telas `logo-sections` e `stats-sections` refeitas na árvore atual (1440, 768 e 390 px): 0 erros, 0 respostas HTTP >= 400, sem overflow, prévia com 60 e 148 elementos
- FEITO (b): `<dialog>` nativo por teclado medido em `dialog`, `confirm` e `drawer` (`l2b.mjs`)
- FEITO (d): Kit HTML revalidado com o `orthos.js` novo (`kit.mjs`)
- FEITO (e): `check-exports --stale --no-write`
- F2-06 apenas registrado (decisão do dono), nada implementado

## Escopo e método

**Bloqueio de ambiente (06:30):** o servidor da porta 3000 (pid 11156) entrega o HTML, mas o JavaScript do cliente não carrega: `/node_modules/.vite/deps/react.js?v=c877173c` e as demais dependências otimizadas respondem **504 (Outdated Optimize Dep)**, e `default-entry/client.tsx` falha ("Failed to fetch dynamically imported module"). Sem hidratação, nada interativo funciona num navegador novo. Causa provável: `node_modules/.vite/deps/_metadata.json` foi reescrito às 01:17 com `"optimized": {}` (outro processo vite no mesmo projeto, possivelmente o `npm run build` da execução noturna), e o servidor da 3000 ficou com a versão antiga em memória. Não é defeito do produto; o orquestrador precisa reiniciar o servidor da 3000 (as outras frentes de navegador do THOTH serão afetadas). Para não reiniciar o servidor de ninguém, a F2 subiu um vite próprio na porta auxiliar **9402**, com a mesma configuração e cache de dependências separado (`vite.f2.config.mjs` na pasta temporária, `cacheDir` em `...\F2\vite-cache`). **Resolvido às 08:34:** depois do reinício do Windows, o orquestrador religou o servidor da 3000 com um vite novo, que hidrata sem erros. O vite auxiliar da 9402 morreu no reboot e não foi recriado. As 135 primeiras páginas da varredura em 1440 px foram medidas na 9402 (mesmo código); todo o resto usa `http://localhost:3000`.

Ferramentas: Chrome headless (`C:\Program Files\Google\Chrome\Application\chrome.exe`) dirigido por CDP na porta 9302, com o cliente `scripts/lib/chrome.mjs` do THOTH e perfil temporário em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\F2\`. Scripts da frente na mesma pasta temporária.

## Testes

### Inventário e vitrines (1440 px, `inventory.mjs`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Índice do catálogo (`node scripts/check-catalog.mjs`) | em dia, sem erros | 82 componentes, 85 itens do Kit HTML, 66 animações, 56 telas, 6 exemplos; "Nenhum erro" | Aprovado | saída do comando |
| Guias (`src/catalog/guides.ts`) | 3 | 3, todos em `/guides` | Aprovado | inventory.json |
| Ids duplicados nos índices | nenhum | nenhum nas quatro áreas | Aprovado | contagem de `Set` |
| `/components`: links exibidos x índice | 82, sem faltas nem sobras | 82 links únicos, todos no índice; resumo "82 componentes"; soma das 28 categorias = 82 | Aprovado | inventory.json |
| `/kit` | 85 | 85 itens + 2 links de download (`orthos.css`, `orthos.js`); resumo "85 componentes"; 7 grupos somam 85 | Aprovado | inventory.json |
| `/animations` | 66 | 66; 11 categorias somam 66; motor: CSS 11 + Motion 55 = 66 | Aprovado | inventory.json |
| `/layouts` | 56 | 56 cartões, todos no índice | Aprovado | inventory.json |
| Contagens do menu lateral e do início | iguais aos índices | Componentes 82, Kit 85, Animações 66, Modelos 56; início: 82/85/66/56/3 guias | Aprovado | inventory.json |
| Console das listagens | sem erros | nenhum erro nem aviso relevante (só o aviso de preload de fonte do vite em dev) | Aprovado | inventory.json |

### Varredura de todas as páginas (`scan.mjs`, `scan.jsonl`)

299 páginas (7 listagens e páginas gerais, 82 componentes, 85 itens do Kit, 66 animações, 56 telas, 3 guias) × 3 larguras = 897 verificações. Em cada uma: erros e avisos do console, exceções, respostas HTTP ≥ 400, requisições com falha, overflow horizontal (`scrollWidth > clientWidth`, com o elemento culpado), página de "não encontrado" e prévia vazia (elementos com tamanho dentro de `[data-preview-frame]` ou do iframe do Kit). 1440 px com carga completa (SSR + hidratação); 768 e 390 px por navegação no app.

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Erros de console, exceções e hidratação (1440, carga completa) | nenhum | 0 em 299 páginas | Aprovado | scan.jsonl |
| Erros de console e exceções (768 e 390, navegação no app) | nenhum | 0 em 598 verificações | Aprovado | scan.jsonl |
| Respostas HTTP ≥ 400 | nenhuma | 0 | Aprovado | scan.jsonl |
| Requisições com falha | nenhuma real | só `net::ERR_ABORTED` de requisições em curso canceladas pela troca de página (169, sem URL) e 3 `ERR_INSUFFICIENT_RESOURCES` quando a máquina ficou sem memória (repetidas com sucesso) | Aprovado (ruído de ambiente) | scan.log |
| Avisos relevantes | nenhum | só o aviso de `icon.svg` do manifesto no servidor auxiliar 9402 com a máquina sem recursos; não se repetiu na 3000 | Aprovado | scan.jsonl |
| Overflow horizontal em 1440, 768 e 390 | nenhum | 0 páginas com `scrollWidth > clientWidth` | Aprovado | scan.jsonl |
| "Não encontrado" indevido | nenhum | 3 falsos positivos do detector (o texto da própria demo fala de 404: `/kit/result`, `/layouts/error-pages`, `/layouts/not-found-pages`) | Aprovado | h1 conferido |
| Prévia vazia (componentes, animações, Kit) | nenhuma | nenhuma prévia com 0 elementos visíveis; Kit e telas reconferidos em `kit.mjs` e `recheck.mjs` | Aprovado | scan.jsonl |

### Busca, atalhos, URLs e favoritos (`interact.mjs`, 1440 px, teclado real via CDP `Input.dispatchKeyEvent`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Ctrl+K abre a busca com foco no campo; Ctrl+K de novo fecha | abre / fecha | abre com foco em "Buscar"; fecha | Aprovado | interact.log |
| "/" abre; Esc fecha | abre / fecha | conforme | Aprovado | interact.log |
| Busca vazia | Recentes, Ir para, Ações | Ir para e Ações listados | Aprovado | interact.log |
| Sem acento, maiúsculas, nome em inglês ("botao", "BOTÃO", "Button") | Botão em 1º | Botão em 1º nos três | Aprovado | interact.json |
| Termo sem resultado ("xyzqwe") | mensagem de vazio | "Nada encontrado para …" com sugestão | Aprovado | interact.log |
| Relevância entre áreas ("configuracoes", "rodape", "entrada") | o nome exato aparece primeiro | antes da correção: a página Configurações e a tela Rodapés ficavam atrás de componentes que só citam o termo (grupos em ordem fixa: componentes antes de páginas e telas) | Reprovado → corrigido (F2-03) | interact.log |
| Comando sem acento ("referencia") | "Adicionar uma referência em Inspirações" | antes da correção: não aparecia (filtro dos comandos sem normalizar acento) | Reprovado → corrigido (F2-03) | interact.log |
| ↓ ↑ Enter na busca | muda o ativo e abre | "tabela": ↓ ativa o 2º, Enter abre `/components/data-table` | Aprovado | interact.log |
| Sequências g d/f/c/k/a/l/u/p/e/s/i/, | vão para a área | as 12 corretas (g p → `/playground/button`) | Aprovado | interact.log |
| j/k nas páginas de item (componentes, Kit, animações, telas) | próximo / anterior | conforme nas quatro áreas | Aprovado | interact.log |
| Digitar "gc tjkf/[?" no campo da listagem | texto entra, nada dispara | valor igual ao digitado, sem navegar, tema igual, busca fechada | Aprovado | interact.log |
| Digitar "tjk" no controle de texto da Área de testes | nada dispara | tema e URL iguais | Aprovado | interact.log |
| t alterna o tema; [ recolhe o menu | muda e volta | dark→light→dark; 248→60→248 px | Aprovado | interact.log |
| Atalhos do navegador (Ctrl+F/L/T/R/D/J, Ctrl+Shift+T, Alt+←, F5) | o app não chama preventDefault | nenhum bloqueado; Ctrl+Shift+K não abre a busca | Aprovado | interact.log |
| Busca da listagem na URL; URL direta `/components?q=tabela&category=tables`; atualizar | estado restaurado | `?q=` gravado; campo "tabela" e "2 de 82 componentes" antes e depois de recarregar | Aprovado | interact.log |
| Voltar e avançar a partir de listagem filtrada | filtro preservado | `/animations?category=text` → peça → voltar (9 de 66) → avançar | Aprovado | interact.log |
| Favorito com a tecla f, persistência e `/favorites` | marca, persiste, lista | false→true→true após recarregar; listado em /favorites | Aprovado | interact.log |
| Desmarcar pelo botão e recarregar | some | false após recarregar; some de /favorites | Aprovado | interact.log |
| Estrela no cartão do Kit | marca e persiste | true → true após recarregar; contador "Favoritos 1" | Aprovado | interact.log |
| Rotas inexistentes (`/components/nao-existe`, `/kit/…`, `/animations/…`, `/layouts/…`, `/guides/…`, `/playground/…`, `/rota/inexistente`) e por navegação interna | HTTP 404 e página "não encontrada" com saída | HTTP 404 e mensagem "Página não encontrada" com link para o Início, mas **sem h1** (título em h3) e com o título genérico da aba | Parcial → h1 corrigido (F2-01) | interact.log |

Reteste depois das correções (`interact2.mjs`): "configuracoes" → página Configurações em 1º; "rodape" → tela Rodapés em 1º; "referencia" → Inspirações em 1º e o comando "Adicionar uma referência em Inspirações" listado; "botao", "Button", "tabela", "grafico" inalterados. `?` abre "Atalhos de teclado" (é um `<dialog>` nativo; a falha do primeiro roteiro era do seletor) e Esc fecha. 404 direto, 404 por navegação interna, em 390 e 768 px: h1 "Página não encontrada", sem overflow, sem erros. **Aprovado.**

### Controles e propriedades dos componentes (`controls.mjs`, Área de testes, 1440 px)

Todos os 82 componentes. Para cada controle do painel Propriedades: muda o valor pela interface (clique real no interruptor, na lista, na aba ou no círculo de cor; texto digitado; deslizante movido meia faixa), espera 0,9 s, compara o HTML da prévia, o código e a URL com o estado anterior e volta ao padrão pelo botão "Voltar ao padrão".

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Controles encontrados e acionados | todos | 431 controles em 80 componentes; os 431 acionados. `banner-queue` e `guided-tour` não têm controles (só variações) | Aprovado | controls.jsonl |
| A prévia muda ao mudar o controle | muda | 350 de 431 mudam a prévia na hora | Aprovado | controls.jsonl |
| Os 81 que não mudam a prévia parada | justificados | triados um a um (`triage.mjs`): (a) conteúdo de camada fechada — diálogo, confirmação, painel lateral, balão, dica, menu, aviso rápido, calendário do seletor de data, paleta, central de notificações (42); (b) comportamento sem efeito visual parado — passo e máximo de campos numéricos, validação, atraso, intervalo, salvar ao sair, várias abertas, abrir ao passar o mouse (22); (c) controle condicional, quase sempre avisado na descrição do controle — `max` só com "Grupo", "Só ícones" só no conteúdo Visualização, `preset`/`rows` só em "Modelos prontos", `minuteStep` só com horário, gaveta só em tela estreita, nomes da barra de ações já recolhidos pela largura, `separator` "auto" = "plus" fora do Mac, barra de rolagem "ao rolar" = "mouse em cima" em repouso, cor inicial com texto inválido ignorada, placeholder do combobox (12); (d) `globe`: os 5 controles mudam o desenho do `canvas`, não o HTML (5). Conferência por captura (`vcheck.mjs`, `?props=`): espessura 2 px do anel e `separator: none` mudam a imagem; no globo, tom "accent" troca pixels frios por quentes (598→32 frios, 29→439 quentes), "Nomes dos locais" desligado reduz os pixels claros (743→231) e densidade alta os aumenta (733→888). Em todos os 81 a URL e, na maioria, o código acompanham | Aprovado | controls.log, vcheck/ |
| Combobox: "Texto de exemplo" | efeito visível ou explicação | sem efeito visível no estado padrão (há uma opção escolhida, e o campo mostra o nome dela); sem descrição | Reprovado → corrigido (F2-04) | select/definition.tsx |
| "Voltar ao padrão" | restaura | restaurou em todos (cada controle partiu do padrão) | Aprovado | controls.jsonl |
| Console durante as 431 trocas | sem erros | 0 erros | Aprovado | controls.jsonl |

### Atualização da main durante a frente (14:02) e reteste

Entre 13:47 e 14:02 a `main` do THOTH passou de `cbee2e9` para `9aaa670` (pull com rebase: 168 arquivos de `src`, sobretudo animações, 18 telas e componentes de prévia). O catálogo foi para **154 animações** (eram 66); componentes (82), Kit (85) e telas (56) ficaram iguais. A merge também desfez a correção F2-01 em `route-states.tsx` (o `NotFound` voltou sem `variant="page"`), que reapliquei. Os testes acima até "Fidelidade" rodaram na árvore antiga (06:30 a 10:18). Refeitos na árvore nova:

| Cenário | Resultado na árvore nova | Status |
|---|---|---|
| Busca, atalhos, favoritos, URLs, voltar e 404 (`interact.mjs`) | 48 de 50 itens aprovados; os 2 restantes são limitações do roteiro já esclarecidas em `interact2.mjs` (o comando aparece depois das 3 primeiras linhas; o `?` abre um `<dialog>` nativo). 404 agora com h1 | Aprovado |
| Kit HTML (`kit.mjs`) | 85 de 85 com conteúdo e Orthos; tema muda nos 85; 14 itens com animação infinita, todas param com movimento reduzido; 0 erros, 0 overflow | Aprovado |
| Telas e páginas reconferidas (`recheck.mjs`) | 62 de 64; `logo-sections` e `stats-sections` falharam por `ERR_INSUFFICIENT_RESOURCES` (máquina sem memória) e entram de novo na varredura parcial | Parcial |
| Fidelidade (`fidelity.mjs`, 2 peças a mais) | `breadcrumbs-pagination` e `stat-card`: 0 linhas faltando no exibido e no copiado (total da amostra: 30) | Aprovado |

### Acessibilidade interna das peças React (`a11y.mjs`, `focusvis.mjs`, `focusprobe.mjs`)

Amostra de 30 peças das mais interativas: lista de opções, combobox, abas, diálogo, menu suspenso, seletor de data, deslizante, árvore, acordeão, paleta de comandos, menu de contexto, código de verificação, etiquetas, avaliação, botões de opção, caixas de seleção, interruptor, alternador, balão, painel lateral, carrossel, tabela de dados, etapas, campo numérico, seletor de cor, kanban, controle segmentado, trilha e paginação. Em cada uma: nome acessível de todo elemento focável da prévia, ordem de Tab (teclado real via CDP), foco visível (captura com e sem foco e estilo calculado em `:focus-visible`) e setas, Enter e Esc no primeiro elemento.

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Nome acessível dos focáveis | todos com nome | 0 sem nome nas 30 peças | Aprovado | a11y.log |
| Ordem de Tab entra na prévia e segue a ordem visual | sim | conforme (ex.: tabela de dados: selecionar todas → cabeçalhos ordenáveis → linhas; código de verificação: 6 casas em ordem; carrossel: anterior, próximo, slides) | Aprovado | a11y.log |
| Teclado no primeiro elemento | padrão APG | lista de opções: ↓ abre e Enter escolhe (valor muda para "Privado") e o foco fica no campo; alternador: seta → move de Negrito para Itálico; diálogo, menu e painel: depois de Enter e Esc o foco está no gatilho (o roteiro não mediu a abertura do `<dialog>` nativo; o Esc e a volta do foco do diálogo foram vistos no teste de `?`) | Parcial | a11y.log |
| Foco visível | indicador em todo foco de teclado | **falha em 6 pontos**: o painel das abas (`TabPanel`, `tabIndex=0` com `outline-none` e nenhum estilo de foco) e 5 elementos com `outline-none` + `focus-visible:outline-2` na mesma classe, em que o Tailwind 4 calcula `outline-style: none` (o `outline-none` zera `--tw-outline-style`): área do menu de contexto, painel das abas expansíveis, roda do seletor em roda, células do calendário do mês (tela `month-calendar`) e o botão 3D (animação). Estilo calculado antes: `none 2px rgb(91,127,245)` | Reprovado → corrigido (F2-02) | focusprobe.log, focus/*.png |
| Reteste do foco visível | contorno sólido | os 4 alvos medidos (menu de contexto, painel das abas, roda, abas expansíveis) passam a `solid 2px rgb(91,127,245)` em `:focus-visible`; clique de mouse continua sem contorno | Aprovado | focusprobe.mjs |

Observação: o erro de hidratação que apareceu uma vez em `segmented-control` foi provocado pelo próprio roteiro (inseriu um botão de apoio antes de a página hidratar); não se repetiu nas 299 cargas completas da varredura.

### Lote L2.1 a L2.3 (23/11, noite; `l2.mjs`, `l2b.mjs`, `btn.mjs`, `kit.mjs`, `check-exports`)

| Cenário | Esperado | Obtido | Status | Evidência |
|---|---|---|---|---|
| Telas `logo-sections` e `stats-sections` (1440, 768, 390) | prévia com conteúdo, sem erro nem overflow | `logo-sections` 60 elementos e `stats-sections` 148; 0 erros de console, 0 HTTP >= 400, scrollWidth = clientWidth nas 3 larguras | Aprovado | l2.json |
| `<dialog>` nativo (Dialog, Confirm, Drawer): Enter no gatilho | abre modal, foco entra | `dialog[open]` com `:modal` verdadeiro nos 3; foco no botão "Fechar" (Dialog e Drawer) e em "Cancelar" (Confirm, `alertdialog`) | Aprovado | l2b.mjs |
| Tab com o diálogo aberto (8 vezes) | foco não vai para a página | só alterna entre o diálogo e o `body` (a interface do navegador, no comportamento nativo do `showModal`); nunca em elemento da página | Aprovado | l2b.mjs |
| Esc | fecha e devolve o foco ao gatilho | fechou; foco de volta em "Abrir diálogo", "Excluir projeto" e "Abrir painel à direita" | Aprovado | l2b.mjs |
| F2-05: título da aba no 404 | "Página não encontrada · THOTH", status 404 | HTTP 404 e título novo em `/nao-existe`, `/components/xx`, `/kit/xx`; no navegador, direto e por navegação interna; volta a "Interruptor (Switch) em React · THOTH" na página válida; `/components/button` segue 200 com o título próprio | Aprovado | l2.json |
| F2-07: tamanhos do botão no painel | 5 | Pequeno, Médio, Grande, Só ícone, Só ícone pequeno; `?props=` grava `icon-sm`; 0 erros | Aprovado | btn.mjs |
| Kit HTML, 85 itens, `orthos.js` novo | conteúdo, tema claro e escuro, movimento reduzido, console | 85 de 85 com conteúdo e `Orthos`; fundo muda com o tema nos 85; 13 itens com animação infinita e 0 depois de `prefers-reduced-motion: reduce`; 0 erros de console, 0 overflow; só o aviso do Motion sobre movimento reduzido (esperado) e `ERR_ABORTED` de troca de página. Na primeira carga a prévia de `button` apareceu depois de 3 s (compilação a frio do vite): refeito com espera de 6 s, aprovado | Aprovado | kit-v2.jsonl |
| `check-exports --stale --no-write` | sem falhas | 175 exportações (134 no Chrome): 0 falhas; 113 peças mudadas já incluídas (button, tabs, context-menu, expandable-tabs, wheel-picker, month-calendar e button-3d entre elas) | Aprovado | saída do comando |

## Achados

| Id | Projeto | Prioridade | Onde | Evidência | Situação |
|---|---|---|---|---|---|
| F2-01 | THOTH | P3 | `src/components/app/route-states.tsx` (`NotFound` e o aviso "O THOTH foi atualizado") | A página de rota inexistente não tinha h1: o título "Página não encontrada" saía em h3 (`EmptyState` padrão), pulando níveis; a página de erro geral já tem h1 | Corrigido (reaplicado depois da merge das 14:02) |
| F2-02 | THOTH | P2 | `components/tabs/Tabs.tsx` (`TabPanel`), `components/context-menu/ContextMenu.tsx:116`, `components/expandable-tabs/ExpandableTabs.tsx:170`, `components/wheel-picker/WheelPicker.tsx:185`, `layouts/screens/MonthCalendar.tsx:417`, `animations/interactive/Button3D.tsx:79` | Foco de teclado invisível (WCAG 2.4.7). No Tailwind 4, `outline-none` zera `--tw-outline-style` e `focus-visible:outline-2` herda esse `none`: estilo calculado em `:focus-visible` = `none 2px`. O `TabPanel` tinha `tabIndex=0` e só `outline-none`. Afeta também o próprio app, que usa `TabPanel` | Corrigido |
| F2-03 | THOTH | P3 | `src/components/app/CommandPalette.tsx` | Busca global: grupos em ordem fixa (componentes antes de telas e páginas) enterravam o resultado de nome exato ("configuracoes" → Configurações fora das 4 primeiras; "rodape" → Cartão antes de Rodapés); filtro de comandos sem normalizar acento ("referencia" não achava "Adicionar uma referência") | Corrigido |
| F2-04 | THOTH | P3 | `src/catalog/components/select/definition.tsx` (combobox) | O controle "Texto de exemplo" não tem efeito visível no estado padrão (há uma opção escolhida) e não explicava isso | Corrigido (descrição no controle) |
| F2-05 | THOTH | P3 | rota inexistente (qualquer) | O título da aba continua "THOTH · Laboratório de design de interfaces" na página não encontrada (o `head` da raiz não sabe do 404). Recomendação: título próprio para o `notFoundComponent` pelo `head` do roteador, sem alterar o status 404 que o servidor já devolve | Corrigido (L2.2) |
| F2-06 | THOTH | P3 | `/layouts` (`src/routes/layouts/index.tsx`) | É a única vitrine sem busca, filtro por categoria, contador e filtro de favoritos, agora com 56 telas (as outras áreas usam `Browse`); a busca global cobre os nomes | Aberto (evolução de interface; decisão do dono, não implementado) |
| F2-07 | THOTH | P4 | `components/button/definition.tsx` | O botão tem 5 tamanhos no código (`icon-sm` incluído), como diz a descrição, mas o painel da Área de testes oferece 4 | Corrigido (L2.2) |
| F2-08 | Ambiente | — | servidor `localhost:3000` (06:30) | 504 "Outdated Optimize Dep" em todas as dependências otimizadas: nenhuma página hidratava num navegador novo (cache `node_modules/.vite/deps` reescrito por outro processo às 01:17) | Resolvido pelo orquestrador ao religar o servidor depois do reinício das 08:34 |

## Correções

| Id | Arquivos | Causa | Regressão executada | Resultado |
|---|---|---|---|---|
| F2-01 | `src/components/app/route-states.tsx` | `EmptyState` sem `variant="page"` usa h3 | `interact2.mjs`: 404 direto, 404 por navegação no app, 390 e 768 px; `interact.mjs` na árvore nova; `tsc --noEmit` | h1 "Página não encontrada", sem overflow, sem erros; tsc 0 |
| F2-02 | `Tabs.tsx`, `ContextMenu.tsx`, `ExpandableTabs.tsx`, `WheelPicker.tsx`, `MonthCalendar.tsx`, `Button3D.tsx` | `outline-none` + `focus-visible:outline-2` no Tailwind 4; `TabPanel` sem estilo de foco | `focusprobe.mjs` (estilo calculado e captura com foco de teclado), `check-snippets` (327 trechos e 82 App.tsx compilam), `tsc` | `solid 2px` em `:focus-visible` nos alvos medidos; clique de mouse sem contorno; captura em `frentes/F2/foco-menu-de-contexto-*.png` |
| F2-03 | `src/components/app/CommandPalette.tsx` | `order` fixo dos grupos; `toLowerCase().includes` nos comandos | `interact2.mjs` com 12 consultas; `interact.mjs` completo na árvore nova; `tsc` | nome exato primeiro; "botao", "Button", "tabela", "grafico" inalterados; comando sem acento listado |
| F2-04 | `src/catalog/components/select/definition.tsx` | controle sem descrição | `check-catalog`, `tsc` | descrição aparece no painel |

| F2-05 | `src/lib/not-found-title.ts` (novo), `src/routes/__root.tsx` | em URL desconhecida a raiz fica com `status: 'success'` e a marca interna `_notFound` (medido); o `head` da raiz não olhava isso | `src/lib/seo.test.ts` (3 testes, incluindo o formato medido); medição de HTTP e título no servidor e no navegador | `npm test` 54/54; 404 mantido; título "Página não encontrada · THOTH" |
| F2-07 | `src/catalog/components/button/sizes.ts` (novo), `definition.tsx` | o controle listava só `sm`, `md`, `lg`, `icon` | `sizes.test.ts` (compara as opções com a união `ButtonSize` lida do `Button.tsx`); `check-snippets`; painel no navegador | 5 opções; `icon-sm` renderiza só ícone com `aria-label` |

Regeneração: nenhuma alteração mexe em nome, descrição ou etiquetas das peças, então `catalog:index` não precisa rodar (`check-catalog`: Nenhum erro). As peças `tabs`, `context-menu`, `expandable-tabs`, `wheel-picker`, a tela `month-calendar` e a animação `button-3d` mudaram de código-fonte: o `check:exports --stale` (dono: F1/orquestrador) deve revalidá-las.
