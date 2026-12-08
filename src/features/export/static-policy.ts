/**
 * Política do HTML estático dos componentes (decisão 0027, item 3 e etapa 7): a tabela à mão
 * que diz quais componentes sem HTML próprio podem sair como estático e quais entram na fila
 * de HTML nativo escrito no THOTH.
 *
 * É a fonte de verdade: o build (componentHtml) só usa um JSON de static/ se a política
 * liberar o componente, e scripts/export-static.mjs se recusa a capturar os outros.
 *
 * - `static`: componentes de apresentação, em que o visual inicial já é útil sozinho
 *   (moldura, gráfico, balão, bloco de código). O comportamento que tiverem é acessório.
 * - `native`: o comportamento é a peça (assinar, recortar, arrastar, escolher, filtrar…).
 *   Um retrato parado enganaria: ficam sem HTML até ganharem um porte nativo.
 *   O porte é `src/catalog/components/<id>/html.ts`, achado por import.meta.glob (html-ports.ts):
 *   quando ele existe, o componente sai da fila sozinho (componentHtml usa o porte e
 *   pendingNativeQueue() deixa de listá-lo). A linha daqui fica como registro do motivo.
 *
 * Componentes com equivalente no Orthos UI (counterparts.ts) não precisam estar aqui: o
 * equivalente vem antes. Um componente fora da tabela não ganha estático.
 *
 * Este arquivo não importa nada: o script de captura (Node, com remoção de tipos) o lê direto.
 */

export type StaticPolicy = { mode: 'static'; reason: string } | { mode: 'native'; reason: string }

export const componentStaticPolicy: Record<string, StaticPolicy> = {
  /* ------------------------------------------- liberados para o estático */
  'device-frame': { mode: 'static', reason: 'Moldura de navegador ou celular: o visual é a peça.' },
  'aspect-frame': { mode: 'static', reason: 'Proporção fixa por CSS (aspect-ratio): funciona sem script.' },
  'chat-bubble': { mode: 'static', reason: 'Balões de mensagem: a conversa parada já se lê; hora ao tocar e reações ficam de fora.' },
  'donut-chart': { mode: 'static', reason: 'Gráfico em SVG: o desenho inicial é a informação; o destaque ao passar o mouse fica de fora.' },
  'radar-chart': { mode: 'static', reason: 'Gráfico em SVG: o desenho inicial é a informação; o destaque ao passar o mouse fica de fora.' },
  'activity-heatmap': { mode: 'static', reason: 'Quadro de atividade: os quadrados e a legenda são a informação; a dica por dia fica de fora.' },
  'news-stack': { mode: 'static', reason: 'Pilha de novidades: a primeira inteira e as próximas espiando já é o visual; dispensar fica de fora.' },
  'soft-surface': { mode: 'static', reason: 'Cartão em relevo: só sombras e contorno.' },
  'code-block': { mode: 'static', reason: 'Código com cores e números de linha: troca de abas e copiar ficam de fora.' },
  'data-list': { mode: 'static', reason: 'Pares de rótulo e valor: só estrutura e tipografia.' },
  'context-meter': { mode: 'static', reason: 'Medidor em segmentos: o estado inicial mostra o uso; a mudança de valor fica de fora.' },
  'action-node': { mode: 'static', reason: 'Cartão de etapa de automação: ícone, título e estado escrito.' },
  'button-group': { mode: 'static', reason: 'Botões unidos num bloco: a aparência é a peça; a ação de cada botão é de quem usa.' },
  'mesh-gradient': { mode: 'static', reason: 'Fundo feito só com CSS e as cores do tema: o estático mostra as manchas paradas.' },
  'qr-code': { mode: 'static', reason: 'Código QR em pontos (SVG): o desenho é a peça; a entrada animada e o brilho que segue o mouse ficam de fora.' },

  /* ---------------------------------------------- fila de HTML nativo */
  'signature-pad': { mode: 'native', reason: 'Assinar com mouse, dedo ou caneta é a peça.' },
  'photo-cropper': { mode: 'native', reason: 'Arrastar, dar zoom e girar a foto é a peça.' },
  kanban: { mode: 'native', reason: 'Mover cartões entre colunas é a peça.' },
  'wheel-picker': { mode: 'native', reason: 'Rodas que giram com impulso: o retrato parado não escolhe nada.' },
  'color-picker': { mode: 'native', reason: 'Escolher a cor na área e nas faixas é a peça.' },
  'filter-bar': { mode: 'native', reason: 'Filtrar (busca, critérios, contagens) é a peça.' },
  'copy-button': { mode: 'native', reason: 'Copiar e confirmar é a peça.' },
  'split-button': { mode: 'native', reason: 'O menu da seta é metade da peça.' },
  'generate-button': { mode: 'native', reason: 'A passagem por pronto, gerando e concluído é a peça.' },
  'hold-button': { mode: 'native', reason: 'Segurar para confirmar é a peça.' },
  'slide-confirm': { mode: 'native', reason: 'Arrastar até o fim para confirmar é a peça.' },
  'speed-dial': { mode: 'native', reason: 'Abrir a lista de ações é a peça.' },
  'drag-ball': { mode: 'native', reason: 'Arrastar e acomodar no canto é a peça.' },
  'mask-input': { mode: 'native', reason: 'Formatar enquanto se digita é a peça.' },
  'input-group': { mode: 'native', reason: 'Os botões colados (copiar, mostrar senha, limpar) precisam de script; sem eles o campo engana.' },
  'label-input': { mode: 'native', reason: 'O rótulo que sobe ao focar ou digitar é a peça.' },
  editable: { mode: 'native', reason: 'Virar campo no lugar, salvar e cancelar é a peça.' },
  'asset-swap': { mode: 'native', reason: 'Inverter os dois campos é a peça.' },
  'time-field': { mode: 'native', reason: 'Mudar horas e minutos pelas setas e pelo teclado é a peça.' },
  rating: { mode: 'native', reason: 'Dar a nota (com prévia e meias estrelas) é a peça.' },
  'checkbox-group': { mode: 'native', reason: '“Selecionar todos”, estado parcial e limite precisam de script.' },
  checklist: { mode: 'native', reason: 'Marcar itens e ver o progresso mudar é a peça.' },
  'theme-picker': { mode: 'native', reason: 'Escolher o tema é a peça.' },
  'notification-center': { mode: 'native', reason: 'Ler, aceitar, recusar e filtrar notificações é a peça.' },
  'expandable-tabs': { mode: 'native', reason: 'A aba que se alarga ao ser escolhida é a peça.' },
  'folding-bill': { mode: 'native', reason: 'Os itens que se abrem sob demanda são a peça.' },
  'navigation-menu': { mode: 'native', reason: 'Os painéis que abrem ao passar o mouse ou clicar são a peça.' },
  'table-of-contents': { mode: 'native', reason: 'Destacar a seção lida durante a rolagem é a peça.' },
  'step-player': { mode: 'native', reason: 'Percorrer ou tocar a sequência é a peça.' },
  'task-stack': { mode: 'native', reason: 'Abrir a pilha em lista e concluir tarefas é a peça.' },
  'scratch-reveal': { mode: 'native', reason: 'Raspar a cobertura é a peça.' },
  'action-bar': { mode: 'native', reason: 'Aparece quando se marcam itens: parada, não diz nada.' },
  'tree-view': { mode: 'native', reason: 'Abrir, fechar e escolher itens em níveis é a peça.' },
  'pull-to-refresh': { mode: 'native', reason: 'Puxar e soltar para atualizar é a peça.' },
  'overflow-list': { mode: 'native', reason: 'Medir quantos itens cabem e dobrar o resto em “+N” depende do espaço: o retrato vale para uma largura só.' },
  globe: { mode: 'native', reason: 'Desenho em canvas, feito por script: o estático sairia vazio.' },
  'compare-slider': { mode: 'native', reason: 'Arrastar o divisor entre as duas versões é a peça.' },
  'image-accordion': { mode: 'native', reason: 'Abrir uma faixa e fechar as outras é a peça.' },
  'time-scrubber': { mode: 'native', reason: 'Arrastar a posição é a peça.' },
  'volume-control': { mode: 'native', reason: 'Silenciar e mudar o volume é a peça.' },
  'prompt-input': { mode: 'native', reason: 'Abrir ao clicar, escrever e enviar é a peça.' },
  'emoji-reactions': { mode: 'native', reason: 'Reagir, desfazer e contar é a peça.' },
  'voice-note': { mode: 'native', reason: 'Tocar o áudio e preencher a onda é a peça.' },
  'huddle-bar': { mode: 'native', reason: 'Silenciar, destacar quem fala e sair da chamada são a peça.' },
  resizable: { mode: 'native', reason: 'Arrastar as divisórias é a peça.' },
  'scroll-area': { mode: 'native', reason: 'A barra que aparece ao rolar e as sombras das bordas são a peça.' },
}

/** O componente pode sair como estático? */
export const staticAllowed = (id: string) => componentStaticPolicy[id]?.mode === 'static'
