# Registro de sessões

## 2026-11-25
- **Objetivo:** corrigir o projeto, diagnosticar e criar base de continuidade e inventário de removidos.
- **Feito:** `bun install`; `isReferenceLogo` movido para `src/data/logo-guard.ts`; `verify` aprovado; build ok; histórico investigado e 49 arquivos arquivados; documentos de continuidade criados.
- **Arquivos:** `src/data/logo-guard.ts`, `src/data/stores/references.ts`, `src/features/inspiration/logo.ts`, `archive/**`, `docs/recovery/INVENTARIO-REMOVIDOS.md`, `CLAUDE.md`, `RECOVERY.md`, `PROJECT_STATE.md`, `TASKS.md`, `SESSION_LOG.md`, `CHANGELOG.md`, `src/routeTree.gen.ts` (regenerado).
- **Testes:** `verify` ok antes de `archive/`; reexecutar.
- **Pendências:** ver `TASKS.md`. Nada commitado.
- **Próxima ação:** `npm run verify`; pedir ao usuário o ponto de recuperação visual.

## 2026-11-25 (2)
- **Objetivo:** estudo de identidade visual (seção 25 do briefing).
- **Feito:** `docs/identity/gerar-comparacao.mjs` gera `comparacao-identidades.html` (3 identidades, mesma estrutura, claro/escuro, contraste WCAG calculado). Nada em `src/` ou `brand/` foi alterado.
- **Achados:** tokens atuais com fundo→superfície 1,06:1 (camadas quase invisíveis) e azul primário como texto 3,88:1 (reprova AA para texto). Na proposta B o âmbar do primário coincide com o aviso (warning): conflito semântico a resolver.
- **Pendências:** usuário escolher a direção; migração controlada via `brand/tokens/source.ts` + `npm run brand`.
- **Próxima ação:** aguardar a escolha; depois ADR e migração dos tokens.

## 2026-11-25 (3) — autonomia
- **Decisão:** A (Grafite & Índigo), revisando a inclinação anterior por C: C colide menta × success, B colide âmbar × warning. ADR 0012.
- **Feito:** tokens e primitivos de marca em `brand/tokens/source.ts`; `npm run brand`; `verify` 6/6; telas Componentes e Sistema de design vistas no escuro, sem erros de console. Tag `ponto-seguro-2026-11-25`; ramo local `trabalho/identidade-e-recuperacao` (sem push).
- **Limite:** tema claro só conferido por contraste calculado e uma captura forçada por atributo (não pelo botão do app).
- **Próxima ação:** verificar tema claro pelo botão, celular, demais telas; depois TASKS P1.

## 2026-11-25 (4)
- **Feito:** guarda de exclusões no `verify` (seção 19), 546 arquivos no snapshot. `verify` 7/7.
- **Próxima ação:** tema claro pelo botão do app, celular, peças com cor fixa; avaliação individual das peças (TASKS P1).

## 2026-11-25 (5)
- **Feito:** hooks SessionStart e Stop (`.claude/settings.json` + `scripts/continuity-status.mjs`, testados à mão); página `/recovery` (49 peças, filtro por grupo e busca, checada no celular); 3 guias novos (avaliar peça, animações, memória); `docs/plugins-and-tools/FERRAMENTAS.md` (nenhuma ferramenta instalada, com motivo).
- **Em curso:** QA no navegador de todos os componentes (`check-pieces components --all`) para atribuir o status "testado" só com evidência.
- **Próxima ação:** ler o resultado do QA; registrar status por peça; QA de animações; tema claro; commit.

## 2026-11-25 (6)
- **Missão nova (apresentação de direção visual):** três identidades aplicáveis ao THOTH inteiro e página `/identidades`. Nenhuma escolhida; app segue na identidade atual.
- **Restrição do usuário:** NÃO alterar GLYPHOS nem Orthos UI. Eu havia testado camadas neles; tudo desfeito (status limpo nos dois).
- **Pendente:** QA de componentes em segundo plano (resultado não lido); decisão do usuário sobre a identidade; celular e demais telas nas três.

## 2026-11-25 (7)
- **Feedback do usuário:** azul demais, falta paleta de várias cores que se casem; logo não pode ser só um T. Feito: ADR 0013, símbolo Lua e amostra, paleta violeta+ouro+sálvia+rosa; B e C com 2º matiz. GLYPHOS/Orthos intocados.

## 2026-11-25 (8)
- **Pedido:** mais variações, texturas de fundo, movimento nas frases, elementos de sites de primeira linha. Feito: effects.css, TextMotion (WordReveal, Rotator, spotlight), identidades D/E/F. QA em segundo plano parado para não contaminar; reexecutar com a árvore estável.
- **Achado na medição:** o título perdia os espaços entre palavras (inline-block); corrigido.

## 2026-11-25 (9)
- **Pedido:** tirar texturas genéricas e estruturar uma variação que preste (mensagem cortada em "Toma tipo", sem a referência). Feito: ADR 0014, identidade G padrão, effects.css sem texturas. Aguardando o olhar do usuário sobre o resultado.

## 2026-11-25 (10)
- **Pedido:** usuário enviou 6 paletas vivas (lima/verde, violeta/amarelo, ciano/rosa, magenta/preto, laranja/preto) como direção. Feito: identidades H a L completas, claro e escuro. G segue como padrão; escolha pendente do usuário.

## 2026-11-25 (11)
- **Pedido:** página de laboratório (UI Lab) em React/Tailwind/lucide com as 10 direções do briefing + todas as identidades geradas. Feito: `docs/identity/ui-lab/` (App.tsx estrito, build, HTML único) e artefato publicado. Testado no Chrome: 26 identidades, troca de modo, interruptor, slider, magnético, cópia (com seleção de reserva), celular sem rolagem lateral, sem erro de console.

## 2026-11-25 (12)
- **Correção de rumo:** o usuário queria ajustar a identidade do SITE no próprio site, não seletores escondidos nem artefatos. Feito: painel em Configurações (escolha + ajustes finos). Testado no Chrome: troca, raio, título, cor, tema claro (destaque recalculado), recarregar, restaurar, sem erro de console.
- **Aviso operacional:** instalar pacote com o servidor de desenvolvimento ligado deixa "Outdated Optimize Dep"; reiniciar o servidor.

## 2026-11-25 (13)
- **Correção de rumo (de novo):** o pedido era uma identidade geral aplicada, sem seletor. Feito: Escriba Malaquita nos tokens do site, seletor/variantes removidos, ADR 0015. Medido no Chrome: título serifado, botão lima com texto escuro (contraste AA), régua nas páginas internas, sem rolagem lateral, sem erro de console.

## 2026-11-25 (14)
- **Pedido:** artefato para VALIDAR a identidade nova do site (não as 26 antigas). Feito: `docs/identity/quadro/` e artefato publicado. Testado no Chrome: tema, abas, contagem de aprovação, 0 falhas de contraste, sem rolagem lateral, sem erro de console.

## 2026-11-25 (15)
- **Pedido:** artefato com TODAS as identidades aplicadas no site, para validar. Feito: 20 identidades (A a L recuperadas do Git, ADR 0012 e 0013, 2 propostas iniciais, N a P das novas referências), 80 capturas do site real, artefato publicado e republicado. O site em vigor segue sendo Escriba Malaquita.

## 2026-11-25 (16)
- **Feedback:** usuário não gostou da régua. Removida do site, dos quadros de validação e da documentação (ADR 0015 ajustada). Capturas e artefatos regenerados.

## 2026-11-25 (17)
- **Decisão do usuário:** escolheu a L · Laranja vivo no artefato de identidades. Aplicada ao site (ADR 0016). Medido: títulos Geist 800, destaque laranja AA, botão laranja com texto preto, sem erro de console; contraste AA nos dois temas. Quadros de validação republicados com a L.

## 2026-11-25 (18)
- **Decisão do usuário:** trocou a escolha: O · Limão e lavanda no lugar da L. Aplicada (ADR 0017). Medido: títulos 800, botão limão com texto carvão, destaque limão (escuro) e mostarda (claro), sem erro de console; contraste AA nos dois temas. Quadros republicados com a O.

## 2026-11-25 (19)
- **Reclamação do usuário:** tinha 150+ animações e ficou com 11. Causa: as consolidações em famílias (24/11) tiraram os membros do catálogo; 146 ainda existiam dentro das famílias e 8 foram removidos. Corrigido: cada efeito é peça própria de novo, famílias como extras, 8 fundos restaurados (ADR 0018). Galeria: 165 cartões, menu "165", sem erro de console. QA de componentes e animações precisa rodar de novo (árvore estável).

## 2026-11-25 (20)
- **Pedido:** melhorar as interfaces, principalmente o início ("não tem cara de site premium") e o Sistema de design.
- **Feito (não commitado até este checkpoint):** novo `HomeHero` (manchete maior, números em fileira, composição de 3 cartões sobrepostos: código, perfil/publicação, tokens), `Areas` em blocos com miniaturas reais, `DesignOverview` no topo do Sistema de design (conjunto ativo, paleta, contraste AA calculado, tipografia, cantos e estados).
- **Estado:** compila (`tsc`); `verify` ainda não rodado depois destas mudanças; sem validação visual (leitura de imagem bloqueada).
- **Links dos artefatos publicados:** identidade (validação) https://claude.ai/artifact/X94rsbzCqK4iVvNS56XcyU · todas as identidades https://claude.ai/artifact/VJXtqMmvKGEELEwBcqLk15 · UI Lab https://claude.ai/artifact/BTpyyKoBVHCiomBPqczY26. Geradores: `docs/identity/quadro/`, `docs/identity/todas/`, `docs/identity/ui-lab/`.

## 2026-11-25 (21)
- **Início e Sistema de design validados por medição:** escala tipográfica estendida (`text-5xl` a `text-7xl` em `brand/tokens/source.ts`, porque as classes não existiam e o título saía com 16 px); composição do início dentro da figura de 1024 a 1920 px; sem rolagem lateral nem erro de console em 1440 e 390 px; `verify` passa. Falta o olhar do usuário e o QA completo.

## 2026-11-25 (22)
- **Checklist dos pedidos** em `docs/CHECKLIST-PEDIDOS.md`. **Docs novos:** 60-30-10 medido, estudo tipográfico, diagnóstico, inventário dos ativos e cobertura (lacunas: documentação, neumorfismo, mesh gradient; fracos: header, sidebar, calendário, lista de envios).
- **Hooks:** SessionStart, PreCompact, PostCompact, Stop e SessionEnd implementados em `scripts/continuity-status.mjs`. Testados: com trabalho depois do checkpoint avisam "desatualizado"; com o checkpoint em dia confirmam.
- **Pedido novo do usuário:** o site não pode ser estático, deve ter movimentos suaves (referência bencho.dev). Entra depois do QA.
- QA completo rodando em segundo plano (resultado em `docs/audits/`).

## 2026-11-25 (23)
- **Pedido:** usar bencho.dev como referência para refazer apresentação de preview, ajustes em modal e componentes; achar referências dos componentes do plano Pro. Feito: levantamento público (vitrine, painel de bloco, Bench, Finds, 43 nomes de blocos) em `docs/referencias-bencho.md`. Sem copiar código; Pro é pago.
- Aplicação no THOTH fica para depois do QA (não editar `src` durante a rodada).

## 2026-11-25 (24)
- **Feedback:** o checklist estava incompleto. Refeito como linha do tempo de 34 pedidos em `docs/CHECKLIST-PEDIDOS.md`; faltavam o pedido de movimento suave, a referência bencho.dev e as referências do plano Pro. Se houver outros, o usuário deve apontar.

## 2026-11-26 (25)
- **Movimento suave** (transição entre páginas, entrada de página, contadores, flutuação, elevação) e **filtro por gesto** na galeria de animações (automática 86, passar o mouse 96, clicar 26, arrastar 8, rolar 8): feitos no worktree, integrados ao ramo principal (merge 0c8da68). `verify` passa nas 9 etapas.
- **QA completo:** 1255 verificações; 3 falhas, todas 500 do servidor dev; as duas páginas respondem 200 depois. `launch.json` revertido.

## 2026-11-26 (26)
- **Painel de ajustes ao vivo** sobre a prévia em `/components/<id>` (botão "Ajustes (n)", Esc fecha); medido em 1440 e 390 px.
- **Peças novas** (lacunas do bencho, implementação própria): `slide-confirm` (Deslizar para confirmar) e `emoji-reactions` (Reações com emoji). Testadas no navegador (teclado, ponteiro, Esc, 375 px, relatório de acessibilidade limpo, console sem erro); `verify` passa; catálogo agora com 88 componentes. Faltam: pull, step-player, time-scrubber, context-meter, label-input, aspect, signature e outras; Bancada.

## 2026-11-26 (27)
- **13 peças novas** (lacunas do bencho, implementação própria): Deslizar para confirmar, Reações com emoji, Medidor de uso, Barra de tempo, Campo com rótulo flutuante, Passo a passo com reprodução, Campo de assinatura, Moldura de proporção, Lista de tarefas, Mensagem de voz, Puxar para atualizar, Barra de chamada, Botão de gerar. Cada uma: teclado, ponteiro, relatório de acessibilidade limpo, 375 px sem rolagem lateral, console sem erro. Defeitos achados e corrigidos no caminho: alça não voltava (slide-confirm), hidratação (voice-note), caminho de foto inexistente (aspect-frame, barrado pelo teste).
- **Bancada** (`/bench`, `g b`): canvas com peças vivas, arrastar, setas (Shift mais rápido), travar, zoom 50 a 150%, buscar e adicionar, remover, persistente e no backup (`src/data/stores/bench.ts`, testado). Botão "Adicionar à bancada" em cada componente.
- Dev server: depois de reinício forçado, `504 Outdated Optimize Dep` e página sem hidratar; resolvido apagando `node_modules/.vite` (cache) e subindo de novo.

## 2026-11-26 (28)
- **QA completo em 4 fatias** (componentes 505 verificações, animações 825). Falhas reais: `pull-to-refresh` prendia a roda (corrigido); `signature-pad` tem canvas vazio de propósito (exceção no teste). O resto era 500 e tempo esgotado causados pela carga (e por um segundo QA que ficou rodando em duplicata); reconferido isolado: componentes 40 verificações e animações 160, nenhum problema.
- **Status "testada" nos 101 componentes** (critério automático, não é "validada"). `/docs`, `/prompts`, passo a passo por peça, Página de documentação (tela), filtro por status em Recuperados.
- Não feito de propósito: peças muito específicas do bencho (sound, drag-ball, folding-bill, asset-swap, action-node, todo-tower, liq-create); recodificar o vídeo de 47 MB (sem ffmpeg); trocar fotos (não posso ver).

## 2026-11-26 (29)
- **Organização do site:** menu em quatro grupos por intenção (ADR 0019), página inicial lendo a mesma lista, trilhas e rótulos alinhados, teste de consistência (`navigation.test.ts`, com mutação conferida); inicial sem rolagem lateral no celular.
- **7 peças restantes do bencho** (volume, bola arrastável, troca, conta dobrável, nó de ação, pilha de tarefas, botão de criar): QA no navegador limpo, inspetor sem erros, status "testada" (108 de 108). Defeito achado e corrigido: bola arrastável lia posição de um render antigo ao soltar.
