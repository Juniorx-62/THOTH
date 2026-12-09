import type { LayoutDefinition } from '../types'
import { defineLayout } from '../define'
import BentoGrid from './screens/BentoGrid'
import Booking from './screens/Booking'
import DocsPage from './screens/DocsPage'
import CancelSubscription from './screens/CancelSubscription'
import Inbox from './screens/Inbox'
import LandingPage from './screens/LandingPage'
import MonthCalendar from './screens/MonthCalendar'
import OrderHistory from './screens/OrderHistory'
import ProductPage from './screens/ProductPage'
import TaskBoard from './screens/TaskBoard'
import Testimonials from './screens/Testimonials'
import RecordDetail from './screens/RecordDetail'

const ADDED_BATCH_7 = '2026-11-15T20:30:00Z'

/** New screens (batch 7). Each screen lives in ./screens/<Name>.tsx, like the rest. */
export const extraLayouts: LayoutDefinition[] = [
  defineLayout({
    id: 'record-detail',
    name: 'Detalhe de registro',
    description:
      'A ficha de um cliente num CRM: nome editável, situação, ação principal com alternativas, abas de visão geral, atividade e arquivos, propriedades ao lado e comentários na linha do tempo, com arquivar, excluir com desfazer e carregando.',
    category: 'Estrutura de aplicativo',
    tags: ['ficha', 'crm', 'cliente', 'detalhe', 'registro', 'linha do tempo', 'propriedades', 'abas'],
    addedAt: '2026-12-07T06:00:00Z',
    grid: 'Conteúdo e propriedades em 2 colunas (1fr + 300 px) a partir de 896 px, empilhado abaixo; em telas largas, a atividade recente entra ao lado e tudo vai até o fim da tela',
    structure: [
      { name: 'Trilha de navegação', detail: 'Onde a ficha está (Clientes › Empresas › nome).' },
      { name: 'Cabeçalho', detail: 'Nome editável no próprio lugar, situação e segmento; ação principal com alternativas e o menu com arquivar e excluir. Abaixo de 1024 px, as ações descem para baixo do nome.' },
      { name: 'Aviso de arquivado', detail: 'Aparece quando o cliente é arquivado, com Desarquivar.' },
      { name: 'Abas', detail: 'Visão geral (negócio e contatos), Atividade (comentário e linha do tempo) e Arquivos; o contador de cada aba acompanha os itens.' },
      { name: 'Propriedades', detail: 'Pares rótulo e valor (responsável, CNPJ copiável, telefone); ao lado no desktop, abaixo do conteúdo nas telas estreitas.' },
      { name: 'Estados', detail: 'Esqueleto ao recarregar, erro no comentário vazio, confirmação antes de excluir e Desfazer depois.' },
    ],
    Component: RecordDetail,
    files: [{ name: 'RecordDetail.tsx', path: 'layouts/screens/RecordDetail.tsx' }],
  }),
  defineLayout({
    id: 'landing-page',
    name: 'Página de apresentação',
    description:
      'Página de um produto do começo ao fim: cabeçalho fixo com menu, destaque com prévia do produto, logos de clientes, recursos, passo a passo numerado, faixa de cadastro com validação, perguntas frequentes e rodapé.',
    category: 'Páginas de apresentação',
    tags: ['landing page', 'destaque', 'recursos', 'como funciona', 'chamada para ação', 'perguntas frequentes', 'rodapé'],
    addedAt: ADDED_BATCH_7,
    grid: 'Conteúdo de até 1152 px · destaque em 2 colunas (empilhado abaixo de 1024 px) · recursos em 3, 2 ou 1 coluna · menu abaixo de 768 px',
    structure: [
      { name: 'Cabeçalho fixo', detail: 'Logo, links para as seções e o botão principal; abaixo de 768 px, os links vão para um menu que abre e fecha.' },
      { name: 'Destaque', detail: 'Selo de novidade, título, texto, dois botões (começar e ver como funciona) e uma prévia do produto desenhada só com blocos.' },
      { name: 'Clientes e recursos', detail: 'Faixa com os logos de clientes e seis recursos em cartões, cada um com ícone, título e uma frase.' },
      { name: 'Como funciona', detail: 'Três passos numerados, ligados por uma linha tracejada nas telas largas.' },
      { name: 'Faixa de cadastro', detail: 'Campo de e-mail validado ao enviar, com o erro embaixo do campo e uma confirmação no lugar do formulário.' },
      { name: 'Perguntas e rodapé', detail: 'Acordeão com dúvidas comuns e um rodapé com links para as seções e o contato.' },
    ],
    Component: LandingPage,
    files: [{ name: 'LandingPage.tsx', path: 'layouts/screens/LandingPage.tsx' }],
  }),
  defineLayout({
    id: 'bento-grid',
    name: 'Grade bento',
    description:
      'Recursos de um produto em uma grade de blocos de tamanhos diferentes, cada um com um pequeno visual que funciona: gráfico com troca de período, código Pix para copiar, interruptor de segurança e aprovação de pagamento.',
    category: 'Páginas de apresentação',
    tags: ['bento', 'recursos', 'grade', 'mosaico', 'gráfico', 'marketing'],
    addedAt: ADDED_BATCH_7,
    grid: '6 colunas a partir de 1024 px (blocos de 4 × 2, 2 e 4 colunas) · 2 colunas de 672 a 1023 px · 1 coluna no celular',
    structure: [
      { name: 'Cabeçalho', detail: 'Rótulo, título e uma frase que resume a proposta.' },
      { name: 'Bloco grande', detail: 'Ocupa 4 colunas e 2 linhas: saldo, variação e um gráfico de área que troca entre 7 dias, 30 dias e 12 meses.' },
      { name: 'Blocos médios', detail: 'Pix com código para copiar, lembretes, equipe com avatares, segurança com interruptor e integrações em ícones.' },
      { name: 'Bloco largo e celular', detail: 'Despesas por categoria em barras, com troca de mês, ao lado de um celular desenhado com um pagamento para aprovar ou recusar.' },
      { name: 'Encaixe dos blocos', detail: 'A grade preenche os buracos sozinha (grid-auto-flow: dense), então a ordem se ajusta a cada largura sem mudar o código.' },
    ],
    Component: BentoGrid,
    files: [{ name: 'BentoGrid.tsx', path: 'layouts/screens/BentoGrid.tsx' }],
  }),
  defineLayout({
    id: 'testimonials',
    name: 'Depoimentos',
    description:
      'Mural de depoimentos com nota geral, um caso de cliente em destaque com resultados e “ler mais”, filtro por tipo de negócio e cartões em colunas que mostram seis por vez.',
    category: 'Páginas de apresentação',
    tags: ['depoimentos', 'avaliações', 'prova social', 'estrelas', 'caso de cliente', 'colunas'],
    addedAt: ADDED_BATCH_7,
    grid: 'Até 1152 px · caso em destaque em 2 colunas (1,4fr / 1fr) · mural em 3, 2 ou 1 coluna',
    structure: [
      { name: 'Cabeçalho', detail: 'Título, frase de apoio e a nota média com estrelas e o número de avaliações.' },
      { name: 'Caso em destaque', detail: 'Título com o resultado, citação, pessoa e três números; “Ler o caso completo” abre mais detalhes no lugar.' },
      { name: 'Filtro', detail: 'Controle segmentado por tipo de negócio, com a contagem de cada um.' },
      { name: 'Mural', detail: 'Cartões em colunas de alturas livres, cada um com estrelas, citação, pessoa, empresa e cidade.' },
      { name: 'Mostrar mais', detail: 'Seis depoimentos por vez; o botão diz quantos faltam e some quando não há mais.' },
    ],
    Component: Testimonials,
    files: [{ name: 'Testimonials.tsx', path: 'layouts/screens/Testimonials.tsx' }],
  }),
  defineLayout({
    id: 'month-calendar',
    name: 'Calendário do mês',
    description:
      'Visão do mês com eventos coloridos por agenda, o dia de hoje marcado e navegação pelas setas do teclado. A barra lateral filtra as agendas e mostra o dia escolhido; no celular, os dias viram pontos e uma lista de compromissos aparece embaixo. Tem formulário de novo evento.',
    category: 'Produtividade e agenda',
    tags: ['calendário', 'agenda', 'eventos', 'mês', 'teclado', 'filtros'],
    addedAt: ADDED_BATCH_7,
    grid: 'Barra lateral de 256 px a partir de 1024 px · grade de 7 colunas · eventos nas células a partir de 672 px, pontos abaixo disso',
    structure: [
      { name: 'Cabeçalho', detail: 'Mês e ano, mês anterior e próximo, Hoje e Novo evento.' },
      { name: 'Grade do mês', detail: 'Semanas começando no domingo; até três eventos por dia e “+N mais”. Setas trocam de dia, Home e End vão ao início e ao fim da semana, Page Up e Page Down trocam de mês.' },
      { name: 'Barra lateral', detail: 'Caixas de seleção para mostrar ou esconder cada agenda, com a quantidade do mês, e os eventos do dia escolhido.' },
      { name: 'Novo evento', detail: 'Nome, data, horário e agenda; o nome é obrigatório e o evento aparece na grade ao salvar. Esc fecha o formulário.' },
      { name: 'Telas estreitas', detail: 'Agendas viram botões de filtro, as células mostram pontos e a agenda a partir do dia escolhido aparece em lista.' },
    ],
    Component: MonthCalendar,
    files: [{ name: 'MonthCalendar.tsx', path: 'layouts/screens/MonthCalendar.tsx' }],
  }),
  defineLayout({
    id: 'task-board',
    name: 'Quadro de tarefas',
    description:
      'Quadro de projeto em colunas, sem arrastar: cada cartão tem etiqueta, prazo, itens feitos, comentários e responsável, e botões para ir à coluna anterior ou à próxima. Tem limite por coluna, busca, filtro de “só as minhas” e criação de tarefas.',
    category: 'Produtividade e agenda',
    tags: ['kanban', 'tarefas', 'projeto', 'colunas', 'limite de trabalho', 'rolagem horizontal'],
    addedAt: ADDED_BATCH_7,
    grid: '4 colunas a partir de 1024 px · abaixo disso, colunas de 288 px com rolagem horizontal e encaixe',
    structure: [
      { name: 'Cabeçalho', detail: 'Projeto, prazo, pessoas da equipe e o botão Nova tarefa.' },
      { name: 'Ferramentas', detail: 'Busca, filtro “Todas / Só as minhas” com contadores e o progresso do projeto.' },
      { name: 'Colunas', detail: 'Título, contagem e limite de tarefas; acima do limite, a contagem fica em destaque e um aviso explica.' },
      { name: 'Cartões', detail: 'Etiqueta, prioridade, prazo (em vermelho quando atrasado), itens feitos, comentários e avatar. ← e → movem o cartão e o foco vai junto.' },
      { name: 'Nova tarefa', detail: 'Formulário no topo da coluna, com título obrigatório; Esc cancela.' },
    ],
    Component: TaskBoard,
    files: [{ name: 'TaskBoard.tsx', path: 'layouts/screens/TaskBoard.tsx' }],
  }),
  defineLayout({
    id: 'helpdesk-inbox',
    name: 'Caixa de entrada',
    description:
      'Atendimento em três painéis: pastas e etiquetas, lista de conversas com marcação de não lidas e a conversa aberta com notas internas, respostas prontas e uma caixa de resposta que envia de verdade. No tablet ficam dois painéis; no celular, um por vez, com botão de voltar.',
    category: 'Estrutura de aplicativo',
    tags: ['helpdesk', 'caixa de entrada', 'conversas', 'três painéis', 'notas internas', 'respostas prontas'],
    addedAt: ADDED_BATCH_7,
    grid: 'Pastas de 208 px · lista de 320 px · conversa fluida · 2 painéis de 672 a 1023 px · 1 painel abaixo disso',
    structure: [
      { name: 'Pastas e etiquetas', detail: 'Caixa de entrada, atribuídas a mim, sem responsável, aguardando cliente e resolvidas, com contagem; etiquetas filtram por assunto.' },
      { name: 'Lista de conversas', detail: 'Busca, filtro de não lidas, ponto e negrito nas não lidas, canal, prévia da última mensagem e etiqueta. ↑ ↓ percorrem a lista.' },
      { name: 'Cabeçalho da conversa', detail: 'Assunto, situação, cliente, pedido e responsável, com Atribuir a mim, Marcar como não lida e Resolver ou Reabrir.' },
      { name: 'Mensagens', detail: 'Cliente à esquerda, equipe à direita e notas internas em outra cor, que o cliente não vê.' },
      { name: 'Resposta', detail: 'Responder ou Nota interna, respostas prontas que entram no texto, aviso quando está vazia e Ctrl + Enter para enviar.' },
      { name: 'Telas estreitas', detail: 'No tablet, as pastas trocam de lugar com a lista; no celular, pastas, lista e conversa aparecem uma por vez.' },
    ],
    Component: Inbox,
    files: [{ name: 'Inbox.tsx', path: 'layouts/screens/Inbox.tsx' }],
  }),
  defineLayout({
    id: 'product-page',
    name: 'Página de produto',
    description:
      'Produto de loja virtual com galeria, preço em até 10x sem juros e desconto no Pix, cor e tamanho (os esgotados ficam bloqueados), quantidade, cálculo de frete por CEP (simulado), sacola no cabeçalho, detalhes em abas, avaliações e produtos relacionados.',
    category: 'Loja',
    tags: ['produto', 'e-commerce', 'galeria', 'variações', 'frete', 'CEP', 'parcelamento', 'avaliações'],
    addedAt: ADDED_BATCH_7,
    grid: 'Até 1152 px · galeria e compra em 2 colunas a partir de 672 px (1,1fr / 1fr a partir de 1024 px) · relacionados em 4 colunas ou rolagem horizontal',
    structure: [
      { name: 'Galeria', detail: 'Foto principal com anterior e próxima e uma miniatura para cada foto; cada cor tem as próprias fotos.' },
      { name: 'Preço', detail: 'Preço antigo, desconto, preço atual, parcelas sem juros e o valor no Pix.' },
      { name: 'Cor, tamanho e quantidade', detail: 'Tamanhos esgotados ficam riscados e bloqueados; sem tamanho, Adicionar à sacola mostra o erro e leva o foco até ele. O estoque baixo aparece em destaque.' },
      { name: 'Frete por CEP', detail: 'Máscara 00000-000, validação, carregamento e opções de entrega por região, com frete grátis acima de R$ 299,00.' },
      { name: 'Detalhes e avaliações', detail: 'Abas com descrição, tabela de medidas e cuidados; nota média, distribuição das estrelas, avaliações com “Útil” e “Mostrar mais”.' },
      { name: 'Relacionados e sacola', detail: 'Produtos que combinam, com Adicionar; a sacola do cabeçalho soma os itens e pode ser esvaziada.' },
    ],
    Component: ProductPage,
    files: [
      { name: 'ProductPage.tsx', path: 'layouts/screens/ProductPage.tsx' },
    { name: '_shop-flow.ts', path: 'layouts/screens/_shop-flow.ts' },
    ],
  }),
  defineLayout({
    id: 'order-history',
    name: 'Histórico de pedidos',
    description:
      'Pedidos de uma loja virtual com situação, rastreio em linha do tempo, produtos, pagamento e endereço, além das ações de cada momento: copiar o boleto, cancelar, comprar de novo, ver a nota fiscal, avaliar e pedir troca.',
    category: 'Loja',
    tags: ['pedidos', 'rastreio', 'linha do tempo', 'nota fiscal', 'comprar de novo', 'e-commerce'],
    addedAt: ADDED_BATCH_7,
    grid: 'Coluna de até 896 px · detalhes do pedido em 2 colunas a partir de 768 px',
    structure: [
      { name: 'Cabeçalho e filtros', detail: 'Quantidade de pedidos, itens na sacola, filtro por situação e busca por produto ou número.' },
      { name: 'Cartão do pedido', detail: 'Número, data, total e situação; uma frase com o próximo marco (chega hoje, pague até, entregue em) e os produtos em miniatura.' },
      { name: 'Ações', detail: 'Só as que fazem sentido para a situação: copiar o código do boleto, cancelar com confirmação, comprar de novo (com desfazer), nota fiscal, avaliação com estrelas e pedido de troca.' },
      { name: 'Detalhes', detail: 'Linha do tempo da entrega com o código de rastreio, produtos com subtotal, frete e desconto, pagamento e endereço.' },
    ],
    Component: OrderHistory,
    files: [
      { name: 'OrderHistory.tsx', path: 'layouts/screens/OrderHistory.tsx' },
    { name: '_shop-flow.ts', path: 'layouts/screens/_shop-flow.ts' },
    ],
  }),
  defineLayout({
    id: 'cancel-subscription',
    name: 'Cancelar assinatura',
    description:
      'Fluxo de cancelamento em etapas: motivo, uma oferta que muda conforme o motivo (desconto, pausa, plano menor, suporte), a confirmação do que se perde e do que continua, e o estado final, de onde dá para reativar. Todas as etapas podem ser revisitadas.',
    category: 'Conta e configurações',
    tags: ['assinatura', 'cancelamento', 'retenção', 'etapas', 'pesquisa de motivo', 'confirmação'],
    addedAt: ADDED_BATCH_7,
    grid: 'Até 1024 px · etapa fluida e resumo de 280 px a partir de 896 px (embaixo nas telas menores)',
    structure: [
      { name: 'Motivo', detail: 'A tela abre aqui: seis motivos em cartões; “Outro motivo” pede um texto. Sem escolha, Continuar mostra o erro e leva o foco até a lista.' },
      { name: 'Assinatura', detail: 'Pelo Voltar da primeira etapa: plano, valor, situação, uso, o que está incluído e a próxima cobrança, com Cancelar assinatura ou Reativar.' },
      { name: 'Oferta', detail: 'Proposta ligada ao motivo; a pausa deixa escolher de 1 a 3 meses. Aceitar encerra o fluxo mantendo a assinatura.' },
      { name: 'Confirmação', detail: 'O que se perde e o que continua, exportação dos dados e uma caixa de confirmação obrigatória antes do botão destrutivo.' },
      { name: 'Final', detail: 'Assinatura cancelada (com protocolo e Reativar) ou mantida; o foco vai para o título de cada etapa.' },
    ],
    Component: CancelSubscription,
    files: [{ name: 'CancelSubscription.tsx', path: 'layouts/screens/CancelSubscription.tsx' }],
  }),
  defineLayout({
    id: 'booking',
    name: 'Agendamento',
    description:
      'Agendamento de horário em quatro etapas: serviço, profissional (ou qualquer um disponível), dia e horário com os ocupados bloqueados, e os dados de contato com validação. Um resumo acompanha cada escolha até a confirmação.',
    category: 'Produtividade e agenda',
    tags: ['agendamento', 'reserva', 'horários', 'etapas', 'salão', 'serviços'],
    addedAt: ADDED_BATCH_7,
    grid: 'Até 1152 px · etapa fluida e resumo de 300 px a partir de 896 px · horários em 6, 4 ou 3 colunas',
    structure: [
      { name: 'Etapas', detail: 'Serviço, Profissional, Data e horário e Seus dados; as etapas concluídas podem ser abertas de novo.' },
      { name: 'Serviço e profissional', detail: 'Serviços por grupo com duração e preço; profissionais que fazem o serviço, com nota e o próximo horário livre.' },
      { name: 'Dia e horário', detail: 'Faixa de 14 dias com rolagem (domingos e feriados fechados) e horários por período; os ocupados ficam riscados.' },
      { name: 'Seus dados', detail: 'Nome, celular com máscara, e-mail opcional e observações; os erros aparecem ao confirmar e o foco vai para o primeiro.' },
      { name: 'Resumo e confirmação', detail: 'O resumo lateral mostra serviço, profissional, data, local e total; ao confirmar, aparecem o código e as opções de remarcar ou agendar outro.' },
    ],
    Component: Booking,
    files: [{ name: 'Booking.tsx', path: 'layouts/screens/Booking.tsx' }],
  }),
  defineLayout({
    id: 'docs-page',
    name: 'Página de documentação',
    description:
      'Documentação de um produto com menu lateral por grupos e busca, páginas com título, trechos de código com botão de copiar, avisos e links para a página anterior e a próxima, e um índice da página nas telas largas.',
    category: 'Estrutura de aplicativo',
    tags: ['documentação', 'docs', 'api', 'guia', 'menu lateral', 'busca', 'código'],
    addedAt: '2026-11-26T16:00:00Z',
    grid: 'Menu de 224 px + texto de até 672 px a partir de 768 px · índice da página de 192 px a partir de 1024 px · abaixo de 768 px o menu abre e fecha por um botão',
    structure: [
      { name: 'Cabeçalho', detail: 'Nome do produto e, abaixo de 768 px, o botão Menu que abre e fecha a navegação.' },
      { name: 'Menu lateral', detail: 'Busca que filtra as páginas e grupos de páginas; a atual fica marcada. Sem resultado, aparece uma mensagem com o termo buscado.' },
      { name: 'Artigo', detail: 'Título, resumo e seções com título; trechos de código com botão Copiar (avisa “Copiado”) e avisos destacados.' },
      { name: 'Páginas vizinhas', detail: 'Botões para a página anterior e a próxima, no fim do artigo.' },
      { name: 'Nesta página', detail: 'Índice com links para as seções da página atual; aparece só nas telas largas.' },
    ],
    Component: DocsPage,
    files: [{ name: 'DocsPage.tsx', path: 'layouts/screens/DocsPage.tsx' }],
  }),
]
