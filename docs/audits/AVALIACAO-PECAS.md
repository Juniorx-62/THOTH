# Avaliação individual dos componentes (2026-11-26)

**Critério de "testada" (automático):** zero erros no inspetor de contratos, zero problemas no QA no navegador (375, 768 e 1280 px, nos dois temas: console, rolagem lateral, canvas liso, prévia que prende a roda) e a peça ter existido quando o QA começou (commit `71c9418`). **Não é "validada":** validar é uma pessoa olhar a peça. Avisos do inspetor não impedem, mas aparecem abaixo.

Resumo: 108 testadas · 0 com pendência · 0 não avaliadas (de 108).

**Como o QA foi feito (para ninguém achar que foi uma passada só):** 505 verificações em 4 fatias paralelas (`docs/audits/qa3/components-*.txt`) para os 101 componentes da época. Oito peças apareceram com problema: `pull-to-refresh` era defeito real (prendia a roda do mouse; corrigido); `signature-pad` tem canvas vazio de propósito até desenhar (entrou na lista de exceções do teste, como `scratch-reveal`); as outras seis (`context-menu`, `step-player`, `breadcrumbs-pagination`, `stepper`, `kanban`, `dropdown-menu`) eram 500 ou tempo esgotado causados pela carga das 4 fatias e passaram quando rodadas sozinhas (`components-reconferencia.txt`: 40 verificações, nenhum problema). As 7 peças seguintes (volume, bola arrastável, troca de origem e destino, conta dobrável, nó de ação, pilha de tarefas, botão de criar) foram rodadas depois, sozinhas (`components-novas7.txt`: 35 verificações, nenhum problema); a bola arrastável teve um defeito achado e corrigido no caminho (a posição ao soltar lia um render antigo). O inspetor de contratos rodou nas 108, sem erros (`data-table` e `action-bar` foram tornados autocontidos; a Barra de tempo teve as faixas dos controles ajustadas).

| Id | Nome | Status | Contratos | QA no navegador | Notas |
|---|---|---|---|---|---|
| `accordion` | Acordeão | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `action-bar` | Barra de ações em lote | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `action-node` | Nó de ação | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `activity-heatmap` | Mapa de calor de atividade | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `alert` | Alerta | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `aspect-frame` | Moldura de proporção | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `asset-swap` | Troca de origem e destino | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `avatar` | Avatar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `banner-queue` | Faixas de aviso em fila | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `bar-chart` | Gráfico de barras | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `breadcrumbs-pagination` | Trilha e paginação | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `button` | Botão | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `button-group` | Grupo de botões | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `card` | Cartão | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `carousel` | Carrossel | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `checkbox` | Caixa de seleção | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `checkbox-group` | Grupo de caixas de seleção | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `checklist` | Lista de tarefas com progresso | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `choice-cards` | Escolha em cartões | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `code-block` | Bloco de código | Testada | 0 erro(s), 1 aviso(s) | 0 problema(s) | aviso: Escala de texto: valor arbitrário de tipografia: src/catalog/components/code-block/CodeBlock.tsx:553 leading-[1.7] |
| `color-picker` | Seletor de cor | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `combobox` | Busca com lista | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `command-palette` | Paleta de comandos | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `compare-slider` | Comparação antes e depois | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `confirm` | Confirmar e alertar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `context-menu` | Menu de contexto | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `context-meter` | Medidor de uso | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `copy-button` | Botão de copiar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `data-list` | Lista de dados | Testada | 0 erro(s), 1 aviso(s) | 0 problema(s) | aviso: Escala de texto: valor arbitrário de tipografia: src/catalog/components/data-list/DataList.tsx:150 text-[0.95em] |
| `data-table` | Tabela de dados | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `date-picker` | Seletor de data | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `device-frame` | Moldura de dispositivo | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `dialog` | Diálogo | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `donut-chart` | Gráfico de rosca | Testada | 0 erro(s), 1 aviso(s) | 0 problema(s) | aviso: Escala de texto: valor arbitrário de tipografia: src/catalog/components/donut-chart/DonutChart.tsx:281 text-[length:clamp(0.625rem,5cqw,0.8125rem)] / src |
| `drag-ball` | Bola arrastável | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `drawer` | Painel lateral | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `dropdown-menu` | Menu suspenso | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `dropzone` | Envio de arquivos | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `editable` | Texto editável | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `emoji-reactions` | Reações com emoji | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `empty-state` | Estado vazio | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `expandable-tabs` | Abas que se expandem | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `folding-bill` | Conta dobrável | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `generate-button` | Botão de gerar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `globe` | Globo interativo | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `guided-tour` | Tour guiado | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `hold-button` | Botão de segurar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `hover-card` | Cartão de prévia | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `huddle-bar` | Barra de chamada | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `image-accordion` | Galeria em sanfona | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `input-group` | Campo com complementos | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `kanban` | Quadro Kanban | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `kbd` | Teclas de atalho | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `label-input` | Campo com rótulo flutuante | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `line-chart` | Gráfico de linha e área | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `mask-input` | Campo com máscara | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `mesh-gradient` | Fundo em malha de gradiente | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `money-input` | Campo de dinheiro | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `navigation-menu` | Menu de navegação | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `news-stack` | Pilha de novidades | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `notification-center` | Central de notificações | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `number-field` | Campo numérico | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `otp-input` | Código de verificação | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `overflow-list` | Lista com mais | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `password-field` | Campo de senha | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `popover` | Balão | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `progress` | Barra de progresso | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `progress-ring` | Progresso circular | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `prompt-input` | Campo de mensagem para IA | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `pull-to-refresh` | Puxar para atualizar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `radar-chart` | Gráfico de radar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `radio-group` | Botões de opção | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `rating` | Avaliação | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `resizable` | Painéis redimensionáveis | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `save-bar` | Barra de alterações não salvas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `scratch-reveal` | Raspadinha | Testada | 0 erro(s), 1 aviso(s) | 0 problema(s) | aviso: Escala de texto: valor arbitrário de tipografia: src/catalog/components/scratch-reveal/ScratchReveal.tsx:166 text-[#1f2328] |
| `scroll-area` | Área de rolagem | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `segmented-control` | Controle segmentado | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `select` | Lista de opções | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `sidebar` | Menu lateral | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `signature-pad` | Campo de assinatura | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `skeleton` | Esqueleto de carregamento | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `slide-confirm` | Deslizar para confirmar | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `slider` | Controle deslizante | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `soft-surface` | Superfície suave | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `speed-dial` | Botão de criar com ações | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `spinner` | Indicador de carregamento | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `split-button` | Botão com mais ações | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `stat-card` | Cartão de indicador | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `status-badge` | Selo de status | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `step-player` | Passo a passo com reprodução | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `stepper` | Etapas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `switch` | Interruptor | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `table-of-contents` | Índice da página | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `tabs` | Abas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `tag-input` | Campo de etiquetas e pessoas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `task-stack` | Pilha de tarefas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `text-field` | Campo de texto | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `time-field` | Campo de hora | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `time-scrubber` | Barra de tempo | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `timeline` | Linha do tempo | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `toast` | Aviso rápido | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `toggle-group` | Alternador e barra de ferramentas | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `tooltip` | Dica | Testada | 0 erro(s), 1 aviso(s) | 0 problema(s) | aviso: Como usar: importa ./Button, que não é arquivo da peça |
| `tree-view` | Árvore de itens | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `voice-note` | Mensagem de voz | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `volume-control` | Controle de volume | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
| `wheel-picker` | Seletor em roda | Testada | 0 erro(s), 0 aviso(s) | 0 problema(s) |  |
