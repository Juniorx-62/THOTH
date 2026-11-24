# Plano de execução da auditoria integral

Substitui a fila de 22/11 ([FILA-DAS-FRENTES.md](FILA-DAS-FRENTES.md)). Escrito em 23/11, às 20:40, depois de três interrupções por limite de uso, um reinício do Windows e quatro agentes que caíram de uma vez no meio do trabalho. As regras de comportamento dos agentes continuam em [REGRAS-DAS-FRENTES.md](REGRAS-DAS-FRENTES.md); aqui ficam o ritmo, os pontos de salvamento e a ordem.

## Painel de retomada (atualize ao fim de cada lote)

Quem abrir uma sessão nova lê só este painel e a seção 7.

- **FASE FINAL (24/11, janela em 4%): EM VOO** fechamento das pendências P3/P4 e F14-01, dois agentes Sonnet: THOTH (`frentes/FIM-thoth-pendencias.md`) e GLYPHOS + Orthos UI (`frentes/FIM-glyphos-orthos-pendencias.md`). Depois: validação final, `RELATORIO-RESUMO.md`, servidores 3000/3110/8124.
- **FASE FINAL FEITA (24/11):** GLYPHOS e Orthos fecharam as pendências (F12-01, F12-03, F12-06, F10-07, F10-10, F10-11, F11-03, F14-08, F4-17 corrigidos; F10-08 parcial; o restante aceito com motivo em `frentes/FIM-glyphos-orthos-pendencias.md`). Validação final verde (build.py --check, verify e builds dos três, suíte do Orthos 301/301, `check-exports --stale`); 3000, 3110 e 8124 no ar (a 3000 foi religada). Resumo em `RELATORIO-RESUMO.md`.
- **FASE FINAL, THOTH FEITO:** F12-01, F10-04, F14-06 e F14-02 corrigidos (typecheck, `npm test` 59/59, verify, build verdes); aceitos com motivo: F14-04 (fotos da demo Masonry, ligada ao trabalho React Bits pausado), F14-01 (chunk de 1,93 MB com 18 importadores; dividir só reparte o peso e arrisca as rotas), F3-05, F3-06, F2-06 (evolução; arquivos com edição alheia), F11-01, F12-02, F13-02 (decisão do dono). GLYPHOS + Orthos ainda EM VOO.
- **AUDITORIA CONCLUÍDA em 24/11 (janela em ~80%):** F14 feita (F14-03 P2 corrigido; F14-01 aberto), F14-07 corrigido (`aria-label` no `Showcase.tsx` do GLYPHOS), L4.3 (relatórios do THOTH, GLYPHOS e Orthos atualizados com notas) e L4.4 (verify do THOTH e GLYPHOS verdes, `check-exports --stale --no-write` sem falhas, `build.py --check` em dia, builds ok, servidores 3000, 3110 e 8124 respondendo 200). Nada commitado. O restante deste painel é histórico.
- **Atualizado em (histórico):** 23/11, depois do L0.2. **Próximo lote:** L1.1 (agente A) e L1.4 (agente B).
- **L0.3 FEITO:** a F2 está quase completa (inventário, 897 verificações de páginas, 431 controles, busca/atalhos/favoritos/404, Kit HTML nos 85 itens, a11y de 30 peças; F2-01 a F2-04 corrigidos). **Resto da F2, a executar como L2.1 a L2.3:** (a) refazer na árvore atual `logo-sections` e `stats-sections` (falharam por falta de memória); (b) medir a abertura do `<dialog>` nativo com teclado e a volta do foco; (c) F2-05 (título da aba no 404), F2-06 (`/layouts` sem busca/filtro, decisão do dono) e F2-07 (botão com 4 de 5 tamanhos no painel); (d) revalidar o Kit com o `orthos.js` novo importado no L0.2 (rodar `kit.mjs` equivalente: 85 itens, tema, movimento reduzido); (e) `check:exports --stale --no-write` das 114 peças alteradas.
- **L0.2 FEITO:** `kit:import` (85 componentes, a partir de `C:/Users/4Selet/www/orthos-ui`; o script exige o caminho como argumento), `kit:thumbs` (85), `check:catalog` sem erro e `verify` verde. Janela de 5 h: 9% antes, 11% depois (calibragem: um lote de orquestrador custa cerca de 2 pontos).
- **Consumo (antes do L0.2):** janela de 5 h com 6% usados (renova em 24/11, 01:20); semana com 14%; contexto da sessão orquestradora com 462 mil tokens (46%).
- **Concluídas, com relatório em `frentes/`:** F1, F4, F5, F6, F7, F8.
- **Interrompidas:** F2 (arquivo de 22 KB; falta definir o que sobrou), F3 e F9 (só o começo), F12 (sem arquivo). Ainda não iniciadas: F10, F11, F13, F14.
- **Árvores de trabalho:** THOTH com HEAD `9aaa670` e 25 arquivos modificados; Orthos UI com HEAD `dc94871` e 14; GLYPHOS com HEAD `e50bcc8` e 26. A auditoria não fez commit (o `9aaa670` veio de outra sessão do usuário).
- **Servidores no ar às 20:26:** 3000 (THOTH), 3110 (GLYPHOS), 8124 (Orthos UI). As portas 3100 e 3200 eram do usuário e caíram no reinício das 08:34.
- **Em voo (edições começadas e ainda não validadas):** nenhuma.
- **Fase 3:** `ListPlugins` não mostra o Playwright; usar `@playwright/test` já instalado em `C:\Users\4Selet\AppData\Local\Temp\auditoria-integral\pw` com `channel: 'chrome'`. Todo agente que mexer em peças, telas ou animações recebe a regra dos padrões de qualidade (REGRAS, linha 13).
- **HEAD do THOTH em 23/11, 22h:** `f0fabff` (commits alheios f62726c e f0fabff; a auditoria não commita).
- **Lotes em execução (janela em 69%):** L4.2 (F14, desempenho, agente Sonnet sozinho). **FEITO** L4.1 (F13: Kit com o mesmo SHA-1 de `orthos-ui/dist` e `src`; F13-05 P2 corrigido: `settings.tsx` pede confirmação ao restaurar backup; F11-09/F13-06 corrigido com `BackupError`; F13-02 decisão do dono: ícones do GLYPHOS são SVG e o THOTH usa `IconSvgElement` do Hugeicons, sem uso cruzado hoje; THOTH `npm test` 57/57). **Validações de L4.4 já verdes (antes da F14):** Orthos `python build.py --check` ("dist/ em dia"), GLYPHOS verify e build, THOTH verify e build. Faltam: L4.3, suíte do Orthos e `check:exports --stale` finais e servidores no ar. Antigo: L4.3 e L4.4 (orquestrador; rodar `python build.py --check` no Orthos UI, verify e builds dos três, suíte do Orthos, `check:exports --stale`, servidores 3000/3110/8124). **FEITOS:** L3.10 (F10-09 P2 corrigido: gaveta do menu mobile do Orthos agora modal, `site/site.js` e `dist/` regenerado, regressão 8/8, suíte 301/301; F10-10 P3 corrigido no GLYPHOS (`buttonClass`, `<Link><Button>` ainda em outros 8 pontos, aberto); 3 inputs sem anel no GLYPHOS eram falso positivo; abertos F10-04, F10-11, F10-12; não validado: leitor de tela real, Esc nativo da tela cheia, Firefox/Safari; GLYPHOS 129/129; janela 54%→67%);  L3.9 (UX Writing: F11-06 P3 corrigido nos dois projetos com `dataLabel`, F11-08 P4; THOTH `npm test` 56/56, GLYPHOS 128/128; abertos F11-07 (aceito) e F11-09; **pendência para F13/L4:** `settings.tsx` do THOTH restaura backup sem confirmação, equivalente ao F7-08 do GLYPHOS);  L3.5 a L3.8 (GLYPHOS e Orthos: ~50 rotas × 7 larguras sem rolagem horizontal; F10-06 P2 corrigido no `Editor.tsx` do GLYPHOS, `npm test` 128/128; suíte do Orthos 301/301 a 1280 px; abertos F10-07, F10-08, F11-02 a F11-05; não validado: folhas de contato, contraste, 62 demos do Orthos; janela 48%→54%);  L3.1 a L3.4 (THOTH: 56 rotas × 7 larguras; F10-01 P2 e F10-02 P3 corrigidos com teste; abertos F10-04, F11-01; `npm test` 56/56; janela 42%→48%; folhas de contato em `Temp\auditoria-integral\F10\L31..L34`, não conferidas visualmente; amostras de 12/82 componentes, 8/85 Kit, 10/154 animações e 12/56 telas);  L2.1 a L2.3 (F2: F2-05 e F2-07 corrigidos, F2-06 aberto por decisão do dono; Kit 85/85, 175 exportações sem falha, `npm test` 54/54; janela 34%→42%);  L1.1 a L1.3 (F9), L1.7 e L1.8 (F12) e L1.4 a L1.6 (F3: F3-01 P2, F3-02 P2, F3-03 P1, F3-07 P1 e F3-08 P2 corrigidos com testes; isolamento do sandbox aprovado em ~36 ataques; `npm test` 49/49; abertos F3-05, F3-06, F3-10; não validados: edição no inspetor, abas por teclado). Janela 11%→34% nos lotes da Fase 1 (cerca de 8 pontos por lote de agente).

## 1. O que deu errado

| O que aconteceu | Efeito | O que muda |
| --- | --- | --- |
| Janela de 5 h estourou duas vezes (por volta de 09:48 e 15:00) | Quatro agentes caíram juntos, no meio de edições e testes | No máximo **2 agentes** por vez; lotes curtos; margem antes de cada lote |
| Windows reiniciou às 08:34 | Servidores, Chrome e installs em andamento morreram | Passo de reerguer o ambiente na seção 7; nada de install/build longo sem registrar |
| Não havia registro do que estava "em voo" | Cada retomada precisou deduzir o estado pelos arquivos | Linha **EM VOO** antes de editar, **FEITO** só depois do teste (regra R2) |
| Agentes retomados muitas vezes | Cada retomada reenvia a transcrição inteira | Agente com mais de uns 150 mil tokens não é retomado: nasce outro, com brief curto |
| Contexto da sessão orquestradora inchado | Cada resposta reprocessa 462 mil tokens | Sessão nova e enxuta, que lê só este painel |

O que sobreviveu a tudo: os arquivos das frentes e o diário. O que se perdeu: processos, instalações e builds em andamento, a conversa e, sempre, o que estava só na cabeça do agente.

## 2. Por que o consumo parece estranho

Medido (`get_usage` e os relatórios dos agentes):

- A sessão orquestradora está com **462 mil tokens de contexto**, dos quais 398 mil em mensagens: os dois textos de 40 KB do prompt, relatórios longos e saídas de ferramentas. Cada vez que ela responde, esse contexto é reprocessado, e cada agente que termina dispara uma resposta. Foram dezenas de respostas a esse tamanho.
- Cada frente consumiu de **250 a 460 mil tokens**: F1 252 mil, F4 361 mil, F5 457 mil, F6 291 mil, F7 400 mil, F8 403 mil.
- Os agentes da primeira onda nasceram herdando o Opus, e a F2 ainda está nele. Os da segunda onda já saíram em Sonnet.
- O plano é o Pro: a janela de 5 h é curta, mas a semana está em 14%. O problema é o ritmo, não o total.
- Paralelismo não gasta menos, só concentra o gasto: quatro agentes esgotam a janela em uma fração do tempo e caem juntos.
- Uma consulta de plugins feita por mim nesta rodada devolveu cerca de 40 mil tokens de resultado. Foi desperdício e não se repete.

Não medido: quantos por cento da janela corresponde a quantos tokens. O primeiro lote serve de calibragem (seção 6).

## 3. Regras para não perder o fio

- **R1. Lote pequeno.** Um lote é um escopo fechado, com no máximo uns 25 minutos e uns 60 mil tokens de agente (média das frentes dividida por 5 ou 6). O escopo, os arquivos e o critério de saída são escritos na seção 4 antes de começar.
- **R2. Diário EM VOO.** Antes de editar um arquivo, o agente anota no seu arquivo de frente: `EM VOO: <arquivo> | <objetivo> | <teste que valida>`. Só depois do teste verde troca para `FEITO`. Ao retomar, tudo que estiver EM VOO é reconciliado com `git diff -- <arquivo>`: conclui-se ou desfaz-se só o que for da auditoria.
- **R3. Edição sem teste não conta.** Cada correção entra com teste de regressão no mesmo lote. Sem teste verde, não vira FEITO.
- **R4. O estado vive em arquivos.** Painel acima, `PROGRESSO.md` e `frentes/`. A conversa é descartável; uma sessão nova recomeça em minutos.
- **R5. Janela-guarda.** Antes de cada lote, `get_usage`. Não inicia lote com a janela acima de 70%. Acima de 85%, só consolida relatórios. Ao bater o limite, agenda a retomada para depois do reset (com autorização do usuário).
- **R6. No máximo 2 agentes, sempre Sonnet.** Dois em cadeia reduzem a perda simultânea e o pico de consumo. Não se usa Opus em agente.
- **R7. Retomar ou relançar.** Retoma-se um agente só se a transcrição for menor que uns 150 mil tokens. Acima disso, relança-se um agente novo com brief de 10 linhas e o arquivo da frente.
- **R8. Brief curto.** O brief aponta para este plano, para as regras e para o arquivo da frente. Nada de colar o prompt de 40 KB.
- **R9. Prioridade pelo risco.** Perda de dados e segurança vêm primeiro; desempenho por último. Se a janela acabar, o que mais importa já foi feito.

## 4. Fases e lotes

Cada lote: o agente lê as regras e o arquivo da frente, trabalha, atualiza o arquivo a cada bloco e responde com o resumo padrão (até 500 palavras).

| Lote | Escopo | Quem | Pronto quando |
| --- | --- | --- | --- |
| **Fase 0** | **Preparar** | | |
| L0.1 | Sessão orquestradora nova, com contexto limpo | usuário aprova | a sessão leu este painel |
| L0.2 | THOTH: `npm run kit:import`, `kit:thumbs`, `check:catalog` e `verify`, para o Kit HTML receber as correções do Orthos (F4, F5, F8) | orquestrador | verify verde; Kit com o `orthos.css` e o `orthos.js` novos |
| L0.3 | Ler o arquivo da F2 e reescrever o que falta em lotes | orquestrador | seção 4 atualizada |
| **Fase 1** | **Dados e segurança** | | |
| L1.1 | F9-a: sistema de design (tokens, contraste WCAG, exportação CSS e JSON) | agente A | tabela de testes e achados |
| L1.2 | F9-b: inspirações (links, imagens, edição, estados) | agente A | idem |
| L1.3 | F9-c: persistência (dados corrompidos, armazenamento bloqueado ou cheio, duas abas). Procura os equivalentes de F7-10 e F7-11 | agente A | idem |
| L1.4 | F3-a: área de testes, inspetor, links compartilháveis | agente B | idem |
| L1.5 | F3-b: editor de código (arquivos, React/TSX, erros, console) | agente B | idem |
| L1.6 | F3-c: ataques ao sandbox do editor e persistência dessas áreas | agente B | idem |
| L1.7 | F12-a: varredura estática (`innerHTML`, `href`, `postMessage`, URLs, JSON, SVG) nos três repositórios | agente A ou B | idem |
| L1.8 | F12-b: dependências, cabeçalhos de produção, segredos, workflows | agente A ou B | idem |
| **Fase 2** | **Catálogo do THOTH (resto da F2)** | | |
| L2.1 a L2.3 | Controles e propriedades; fidelidade e Kit HTML nos dois temas; busca, atalhos, URLs diretas e favoritos. Os itens exatos saem do L0.3 | agente A | idem |
| **Fase 3** | **Telas, com Playwright (seção 5)** | | |
| L3.1 a L3.4 | THOTH, em quatro grupos de rotas | um driver | ficha de cada tela |
| L3.5 e L3.6 | GLYPHOS (rotas principais; biblioteca e playground) | um driver | idem |
| L3.7 e L3.8 | Orthos UI (site; suíte e demos) | um driver | idem |
| L3.9 | UX Writing transversal: títulos e descrições dos catálogos, mensagens de erro e de sucesso, estados vazios, confirmações, textos dos avisos novos criados pelas frentes (F7-08, F7-10, F7-11), `docs/*.md` do Orthos UI e do GLYPHOS. Segue `docs/TEXTOS.md` do THOTH; reescreve só o que for problema real | agente A | achados `F<lote>-NN` com texto antes e depois |
| L3.10 | Itens que as frentes marcaram como não validados e dependem de navegador: edição no inspetor e abas por teclado (F3), tela cheia e legendas do player (F5), foco e leitor de tela nos diálogos novos | um driver | ficha de cada item |
| **Fase 4** | **Fechamento** | | |
| L4.1 | F13: integração (Kit HTML fiel ao Orthos, ícones do GLYPHOS nos componentes, terminologia) | agente A | idem |
| L4.2 | F14: desempenho, **sozinho** (nenhum outro processo pesado): Lighthouse, pacotes, memória, 10 mil ícones | agente A | números antes e depois |
| L4.3 | Consolidação: `RELATORIO.md` do THOTH e os do GLYPHOS e do Orthos UI, notas de 0 a 100 | orquestrador | relatórios sem "não validado" indevido |
| L4.4 | Validação final: `verify` e builds dos três, suíte do Orthos, `check:exports --stale` do THOTH, servidores 3000, 3110 e 8124 no ar | orquestrador | tudo verde ou documentado |

Ordem de execução: dois lotes por vez, sempre em cadeias distintas (A e B), nunca sobre os mesmos arquivos. A Fase 3 usa um único navegador por vez.

## 5. Playwright: código e tela em paralelo

**Ferramenta.** O plugin "playwright" (Microsoft, do diretório da Anthropic) precisa ser instalado pelo usuário. Sem ele, os lotes usam `@playwright/test` numa pasta temporária, com o Chrome do sistema (`channel: 'chrome'`), sem baixar navegador. Em qualquer caso, só um driver de navegador por vez: o navegador do plugin é compartilhado.

**Ficha de tela.** Cada tela ou rota ganha uma linha no arquivo do lote, com duas colunas que andam juntas:

1. **Tela (Playwright, roda em segundo plano, quase sem tokens):** 7 larguras (1920, 1440, 1280, 1024, 768, 390 e 360), erros e avisos de console, requisições com falha, rolagem horizontal, elementos cortados ou sobrepostos, alvos pequenos, árvore de acessibilidade, ordem de Tab e foco visível, `prefers-reduced-motion`, claro e escuro, recarga e URL direta. Saída: um JSON compacto e **uma folha de contato por tela** (as 7 larguras numa imagem).
2. **Código (o agente lê enquanto o Playwright roda):** componente-fonte da tela, textos (UX Writing), semântica e ARIA, limpeza de efeitos e listeners, estados vazio e de erro.

O agente só abre as imagens sinalizadas pelo JSON, mais a folha de contato. Isso é o que torna a dupla validação barata. Defeitos viram achados `F<lote>-NN`, com correção e teste no mesmo lote (R3).

## 6. Orçamento e calibragem

- Registre no painel, antes e depois de cada lote, o percentual da janela de 5 h. Os dois primeiros lotes calibram quantos por cento custa um lote; ajuste os demais por esse número.
- Limites: não iniciar lote acima de 70%; só consolidar acima de 85%; ao bater o limite, parar limpo (todo lote termina com o arquivo da frente atualizado) e agendar a retomada.
- A sessão orquestradora responde só ao fim de cada lote e não a cada notificação intermediária.

## 7. Retomada depois de qualquer interrupção

1. Leia o **painel** e a última seção do `PROGRESSO.md`.
2. Rode `git status --short` e `git diff --stat` nos três repositórios e compare com o que estiver **EM VOO**.
3. Reerga o ambiente, sem tocar nas portas 3100 e 3200 (são do usuário):

```powershell
cd C:\Users\4Selet\www\THOTH; node node_modules/vite/bin/vite.js dev --port 3000 --strictPort
cd C:\Users\4Selet\www\GLYPHOS; npm run catalog:index; npx vite dev --port 3110 --strictPort
cd C:\Users\4Selet\www\orthos-ui; python -m http.server 8124
```

4. Reconcilie o EM VOO: conclua ou desfaça apenas o que for da auditoria.
5. Siga pelo próximo lote do painel.

## 8. Fim de janela: salvar para poder consultar depois

Contas de 23/11, 21:10: a janela de 5 h estava em 37% com uns 8 pontos por lote de agente. Restam uns doze lotes, então a auditoria **atravessa pelo menos mais uma janela** (a atual renova em 24/11, 01:20). O salvamento é rotina, não emergência.

**Gatilhos** (o orquestrador confere com `get_usage` ao fim de cada lote): janela em **85% ou mais**; contexto da própria sessão em **60% ou mais**; mensagem de limite de uso de qualquer agente; antes de qualquer operação que possa reiniciar a máquina.

**Rotina SALVAR** (ordem fixa, uns 3 pontos da janela no máximo):

1. **Pare de lançar lotes.** Agente em voo termina o bloco atual, grava o arquivo da frente (com EM VOO e FEITO atualizados) e para. Não se inicia agente novo.
2. **Snapshot do estado, sem tokens:** `powershell -File docs\audits\auditoria-integral\ferramentas\snapshot.ps1`. Ele grava `snapshots\AAAAMMDD-HHMM.md` com HEAD, `git status` e resumo do diff dos três repositórios, servidores no ar e a última gravação de cada frente.
3. **Atualize o painel** (topo deste arquivo): percentual da janela, lotes FEITOS, EM VOO (com os arquivos), achados abertos por frente e **os três próximos lotes**, já com escopo e critério de saída.
4. **Registre em `PROGRESSO.md`** a tabela das frentes e uma linha "SALVO em <data e hora>: motivo, snapshot, próximo lote".
5. **Se der tempo,** agende a retomada para 5 minutos depois do reset (um agendamento de uso único, com prompt de poucas linhas que manda ler este plano e seguir pelo painel). O usuário precisa autorizar o agendamento.

**Consulta depois:** o que foi feito está em `frentes/` (um arquivo por frente), `PROGRESSO.md` (tabela e ocorrências), `snapshots/` (estado das árvores) e o painel (próximos passos). Quem retoma segue a seção 7 e começa pelo snapshot mais recente.

**Contexto que não pode se perder (conferido em 23/11):** as regras do usuário valem em qualquer sessão: sem commit nem push; português do Brasil; as portas 3100 e 3200 são do usuário; o `.claude\worktrees` e a branch `claude/reactbits-componentes-5b790d` ficam fora; os padrões de qualidade do THOTH (`padrao-de-qualidade-pecas.md` e `imagens-reais.md`, na memória do projeto) definem o que é "bom"; o usuário só valida no fim, com servidores no ar nas portas 3000, 3110 e 8124; as telas são validadas também com o Playwright (plugin, ou `@playwright/test` com o Chrome do sistema).
