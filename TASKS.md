# Tarefas

Prioridade P0 a P3. Decisões ficam em `docs/DECISIONS/` (ADRs).

## Concluídas
- [x] Instalar dependências e corrigir violação de camadas (P0)
- [x] Recuperar peças removidas para `archive/` e inventariar (P0)
- [x] Arquivos de continuidade e `CLAUDE.md` (P0)

## Em andamento
- [ ] Confirmar `npm run verify` com `archive/` presente (P0)

## Pendentes
- [ ] Tag `ponto-seguro-2026-11-25` e commit das mudanças: **precisa de autorização**
- [ ] Decidir o ponto de recuperação visual: **bloqueado, aguarda o usuário** (P0)
- [ ] Decidir sobre o commit `9029075` (`recuperado/telas-replicas`) (P0)
- [ ] Conferir equivalência das 20 peças de `c284b01` e a 8ª peça de fundo (P1)
- [ ] Avaliar peças individualmente com evidência; só então marcar testado/validado (P1, depende das anteriores)
- [x] Guarda de exclusões no verify (`check-removals`); falta detectar peças órfãs e referências quebradas (P1)
- [x] Hooks SessionStart e Stop testados (PreCompact/PostCompact/SessionEnd não implementados: sem ganho determinístico)
- [x] Área Recuperados na interface
- [ ] Tutoriais por peça e ambiente de testes isolado (P2)
- [x] Ferramentas pesquisadas e documentadas; nenhuma instalada (docs/plugins-and-tools)
- [ ] Central de Prompts completa, divisão do `catalog`, redução de `public/` (P2/P1)

## Identidade visual (seção 25)
- [x] Estudo e comparação das 3 propostas (`docs/identity/comparacao-identidades.html`)
- [x] Direção escolhida autonomamente: A, ADR 0012
- [ ] Revisar páginas no tema claro e no celular; peças do catálogo com cor fixa

## QA de componentes (25/11)
- [x] Executado (86 peças, 430 verificações); relatório em docs/audits/QA-COMPONENTES-2026-11-25.md
- [ ] Reexecutar com a árvore parada; investigar `globe` (canvas liso) e `radio-group` (roda do mouse); `scratch-reveal` em `FLAT_OK` (P1)
- [ ] QA de animações (`check-pieces animations --all`) (P1)

## Fotos (25/11)
- [x] Validação das 97 fotos de `public/fotos` e das do Kit (`check:photos`): sem erro; avisos de peso (6 fotos acima do limite; 8 JPEGs do Kit entre 400 e 900 KB) (P2)
- [ ] Trocar fotos de pessoas e roupas: **bloqueado**, preciso ver as imagens (leitura de imagem bloqueada) e baixar de fonte licenciada com crédito; usar `docs/audits/fotos-folha-de-contato.html` (P2)
- [ ] Converter os JPEGs pesados do Kit para WebP no navegador (P2)

- [x] Animações: galeria devolvida a 165 cartões e 8 fundos restaurados (ADR 0018)
- [ ] Reexecutar QA de componentes e animações com a árvore estável (P1)

## Telas (25/11, noite)
- [x] Início: nova composição e áreas em blocos (a validar)
- [x] Sistema de design: visão geral no topo (a validar)
- [ ] Rodar `verify`, conferir no navegador e ajustar a composição do início em 1024 a 1920 px (P1)
- [ ] Reexecutar QA de componentes e animações com a árvore parada (P1)
- [ ] Decidir com o usuário: restaurar as 20 peças de 22/11; esconder as famílias da galeria (P2)

## Movimento do site (pedido do usuário, 25/11 noite)
- [ ] O site não é estático: movimento suave em toda a interface (entrada de seções ao rolar, transição entre páginas, elevação em hover, contadores que sobem, peças do início com flutuação lenta). Respeitar "reduzir movimento". Implementar **depois** do QA, sem texturas (veto anterior do usuário). Referência: bencho.dev (manchete centralizada, faixa de provas sociais, botão em pílula).
- [x] 60-30-10 medido (`docs/identity/DISTRIBUICAO-60-30-10.md`), estudo tipográfico (`TIPOGRAFIA.md`), diagnóstico (`docs/audits/DIAGNOSTICO.md`), inventário e cobertura (`docs/component-inventory/`)
- [ ] Lacunas de catálogo: modelo de página de documentação, neumorfismo, mesh gradient; reforçar cabeçalho, barra lateral, calendário, lista de envios

## Referência bencho.dev (pedido do usuário: refazer apresentação, ajustes e componentes)
- [x] Levantamento público e mapa dos 43 blocos (`docs/referencias-bencho.md`, `scripts/bencho-map.mjs`)
- [ ] Painel sobreposto com Preview | Código, ajustes agrupados ao vivo, Salvar e Copiar link (P1)
- [ ] Filtro por gesto (Hover, Press, Drag, Slide, Swipe, Type, Select, Loading) na galeria (P1)
- [ ] Peças originais para as lacunas: emoji-reactions, slide-confirm, signature, pull, step-player, time-scrubber, context-meter, label-input, aspect (P2)
- [ ] Bancada (Bench): arranjar peças vivas com busca, arrastar, zoom e travar (P2)
