import type { LayoutDefinition } from '../types'
import { defineLayout } from '../define'
import AdminTable from './screens/AdminTable'
import Analytics from './screens/Analytics'
import Auth from './screens/Auth'
import Dashboard from './screens/Dashboard'
import Forms from './screens/Forms'
import Onboarding from './screens/Onboarding'
import Permissions from './screens/Permissions'
import Profile from './screens/Profile'
import Settings from './screens/Settings'
import Users from './screens/Users'
import AppShell from './screens/AppShell'
import MasterDetail from './screens/MasterDetail'
import Checkout from './screens/Checkout'
import Pricing from './screens/Pricing'
import ErrorPages from './screens/ErrorPages'
import { extraLayouts } from './registry-extra'
import { sectionLayouts } from './registry-sections'

const ADDED = '2026-11-14T14:00:00Z'
const ADDED_BATCH_4 = '2026-11-15T12:00:00Z'
const ADDED_BATCH_6 = '2026-11-15T18:00:00Z'
const withParts = (name: string, path: string) => [
  { name, path },
  { name: 'parts.tsx', path: 'layouts/parts.tsx' },
]

export const layoutRegistry: LayoutDefinition[] = [
  defineLayout({
    id: 'app-shell',
    name: 'Estrutura de aplicativo',
    description:
      'Moldura de aplicativo com uma barra lateral que se recolhe a uma faixa de ícones, abre por um instante ao passar o mouse, muda de largura ao arrastar (ou com as setas do teclado) e vira um painel lateral em telas estreitas.',
    category: 'Estrutura de aplicativo',
    tags: ['barra lateral', 'recolhível', 'redimensionável', 'navegação', 'painel lateral', 'troca de espaço de trabalho'],
    addedAt: ADDED_BATCH_4,
    grid: 'Faixa de 56 px ↔ barra lateral de 200 a 360 px · conteúdo fluido · painel lateral abaixo de 768 px de largura',
    structure: [
      { name: 'Troca de espaço de trabalho', detail: 'Logo, nome do espaço de trabalho e plano; na faixa recolhida, só o logo.' },
      { name: 'Navegação em grupos', detail: 'Contadores e pontos de atenção; na faixa recolhida, os nomes viram dicas e os pontos continuam visíveis.' },
      { name: 'Recolher e redimensionar', detail: 'Recolha para uma faixa de 56 px que se abre depois de uma breve pausa do mouse; arraste a borda ou use ← → (com Shift, os passos são maiores); clique duas vezes para voltar ao padrão.' },
      { name: 'Barra superior', detail: 'Botão de menu (só em telas estreitas), trilha, busca, notificações e conta.' },
      { name: 'Painel lateral', detail: 'Abaixo de 768 px, a mesma navegação abre como um painel lateral sobre um fundo escurecido; Esc fecha o painel.' },
    ],
    Component: AppShell,
    files: withParts('AppShell.tsx', 'layouts/screens/AppShell.tsx'),
  }),
  defineLayout({
    id: 'master-detail',
    name: 'Lista e detalhe',
    description:
      'Lista com filtros ao lado do item selecionado: busca, filtro de situação com contadores, navegação pelas setas do teclado, anterior e próximo no detalhe e, em telas estreitas, um painel por vez.',
    category: 'Lista e detalhe',
    tags: ['lista', 'detalhe', 'caixa de entrada', 'tela dividida', 'teclado', 'filtros'],
    addedAt: ADDED_BATCH_4,
    grid: 'Lista de 340 px · detalhe fluido · um painel por vez abaixo de 768 px de largura',
    structure: [
      { name: 'Cabeçalho da lista', detail: 'Título com a quantidade visível, busca e um filtro de situação segmentado, com contadores.' },
      { name: 'Lista', detail: 'Ponto de não lido, assunto, solicitante, tempo e situação; ↑ ↓ movem a seleção.' },
      { name: 'Cabeçalho do detalhe', detail: 'ID, assunto e situação ao lado de “3 de 6”, com botões de anterior e próximo.' },
      { name: 'Conversa e resposta', detail: 'Sequência de mensagens e uma caixa de resposta com uma ação secundária e uma principal.' },
      { name: 'Telas estreitas', detail: 'A lista ocupa a tela toda; ao escolher um item, aparece o detalhe com um botão de voltar.' },
    ],
    Component: MasterDetail,
    files: [{ name: 'MasterDetail.tsx', path: 'layouts/screens/MasterDetail.tsx' }],
  }),
  defineLayout({
    id: 'dashboard-overview',
    name: 'Painel de visão geral',
    description:
      'Painel de uma loja online: indicadores com minigráfico e variação, seletor de período que troca todos os números, receita contra o período anterior, meta do mês, vendas por canal, pedidos filtráveis com busca e alertas de estoque.',
    category: 'Painéis',
    tags: ['indicadores', 'barra lateral', 'gráfico', 'período', 'pedidos', 'filtros', 'estoque'],
    addedAt: ADDED,
    references: [
      { name: 'shadcn/ui · Blocks (painéis)', url: 'https://ui.shadcn.com/blocks' },
      { name: '21st.dev', url: 'https://21st.dev' },
    ],
    grid: 'Barra lateral de 208 px · conteúdo fluido · indicadores em 1, 2 e 4 colunas (a partir de 576 e 1152 px) · divisão 1.7fr / 1fr a partir de 896 px',
    structure: [
      { name: 'Barra lateral', detail: 'Navegação principal com seis itens; vira uma faixa horizontal abaixo de 768 px de largura.' },
      { name: 'Barra superior', detail: 'Título da página, busca, notificações, ação principal e avatar.' },
      { name: 'Saudação e período', detail: 'Resumo do dia, seletor de 7, 30 ou 90 dias e botão de exportar.' },
      { name: 'Indicadores', detail: 'Quatro cartões com valor, variação contra o período anterior e minigráfico; 1 coluna no celular, 2 até 1152 px, 4 acima.' },
      { name: 'Receita e metas', detail: 'Gráfico de receita com o período anterior tracejado, ao lado da meta do mês e das vendas por canal.' },
      { name: 'Pedidos e estoque', detail: 'Lista com busca e filtro de situação (e estado vazio) ao lado dos produtos com estoque baixo.' },
    ],
    Component: Dashboard,
    files: withParts('Dashboard.tsx', 'layouts/screens/Dashboard.tsx'),
  }),
  defineLayout({
    id: 'settings',
    name: 'Página de configurações',
    description:
      'Navegação por seções, linhas com rótulo e campo e uma barra de salvar que só existe enquanto os valores estão diferentes do que foi salvo. Desfazer a mudança à mão esconde a barra de novo; ⌘/Ctrl+S salva.',
    category: 'Configurações',
    tags: ['formulário', 'preferências', 'barra de salvar', 'seções', 'alterações não salvas'],
    addedAt: ADDED,
    grid: 'Navegação de 192 px · coluna de rótulos de 200 px · campos fluidos',
    structure: [
      { name: 'Navegação por seções', detail: 'Lista vertical em telas largas e rolagem horizontal nas estreitas; um ponto marca as seções com alterações não salvas.' },
      { name: 'Grupos de configuração', detail: 'Linhas em duas colunas: descrição à esquerda, controles à direita.' },
      { name: 'Barra de salvar', detail: 'O useDirty compara com a última versão salva; a barra mostra quantas alterações há, Descartar restaura e Salvar confirma.' },
    ],
    Component: Settings,
    files: [{ name: 'Settings.tsx', path: 'layouts/screens/Settings.tsx' }],
  }),
  defineLayout({
    id: 'user-management',
    name: 'Gestão de usuários',
    description: 'Lista de membros com busca, filtro por função, seleção de linhas, barra de ações em massa e paginação.',
    category: 'Usuários',
    tags: ['tabela', 'membros', 'ações em massa', 'filtros'],
    addedAt: ADDED,
    grid: 'Até 1152 px · linha de ferramentas · tabela na largura total',
    structure: [
      { name: 'Cabeçalho', detail: 'Título com a quantidade de membros e as ações de exportar e convidar.' },
      { name: 'Barra de ferramentas', detail: 'Campo de busca e lista de funções, empilhados em telas estreitas.' },
      { name: 'Barra de ações em massa', detail: 'Só aparece enquanto há linhas selecionadas.' },
      { name: 'Tabela e paginação', detail: 'Colunas ordenáveis, avatares e selos de situação.' },
    ],
    Component: Users,
    files: withParts('Users.tsx', 'layouts/screens/Users.tsx'),
  }),
  defineLayout({
    id: 'multi-step-form',
    name: 'Formulário em etapas',
    description: 'Indicador de etapas com um grupo de perguntas por vez e um resumo que se atualiza na hora.',
    category: 'Formulários',
    tags: ['assistente', 'etapas', 'finalizar compra', 'resumo'],
    addedAt: ADDED,
    grid: 'Formulário fluido · resumo lateral de 280 px (com menos de 896 px, fica embaixo do formulário)',
    structure: [
      { name: 'Etapas', detail: 'Etapas numeradas, com uma marca nas concluídas.' },
      { name: 'Conteúdo da etapa', detail: 'Só os campos da etapa atual; a validação libera o botão Continuar.' },
      { name: 'Resumo', detail: 'Repete as respostas dadas até agora, incluindo o preço.' },
    ],
    Component: Forms,
    files: [{ name: 'Forms.tsx', path: 'layouts/screens/Forms.tsx' }],
  }),
  defineLayout({
    id: 'auth-split',
    name: 'Entrada em tela dividida',
    description: 'Painel da marca ao lado de um formulário de entrada sem senha, com validação no próprio campo e a confirmação de envio do link.',
    category: 'Entrada e cadastro',
    tags: ['login', 'link mágico', 'sso', 'tela dividida'],
    addedAt: ADDED,
    grid: 'Divisão 50 / 50 · painel da marca oculto abaixo de 768 px',
    structure: [
      { name: 'Painel da marca', detail: 'Logo e um depoimento sobre uma foto da equipe, com um véu escuro para o texto continuar legível.' },
      { name: 'Coluna do formulário', detail: 'Até 384 px, centralizada na vertical; e-mail → aviso de link enviado.' },
    ],
    Component: Auth,
    files: [{ name: 'Auth.tsx', path: 'layouts/screens/Auth.tsx' }],
  }),
  defineLayout({
    id: 'admin-table',
    name: 'Tabela de gestão',
    description:
      'Gestão de faturas em uma só tela: blocos de indicadores que filtram por situação, filtros cujas opções mostram quantas linhas sobram, etiquetas removíveis, ordenação, ações por linha, paginação e, em telas estreitas, um painel de filtros com “Mostrar N faturas”.',
    category: 'Tabelas administrativas',
    tags: ['faturas', 'filtros', 'contagem por filtro', 'kpi', 'painel de filtros', 'etiquetas', 'paginação', 'ações por linha'],
    addedAt: ADDED,
    grid: 'Até 1152 px · 4 blocos de indicadores (2 abaixo de 768 px) · barra de filtros a partir de 768 px, painel abaixo disso',
    structure: [
      { name: 'Blocos de indicadores', detail: 'Total e quantidade por situação; clicar em um filtra a tabela (aria-pressed) e clicar de novo limpa o filtro. Os números acompanham os outros filtros.' },
      { name: 'Barra de filtros', detail: 'Busca, clientes (seleção múltipla com contadores), período de vencimento (contador por opção) e ordenação. Cada contador ignora o próprio filtro, então mostra o que sobraria ao escolher aquela opção.' },
      { name: 'Etiquetas', detail: 'Uma etiqueta removível por filtro ativo, mais “Limpar tudo”; a quantidade de resultados é anunciada aos leitores de tela sem interromper.' },
      { name: 'Tabela', detail: 'Compacta, com linhas alternadas e cabeçalho fixo; ação Abrir na própria linha e um menu “…” (lembrete só quando vencida, excluir desativado depois de paga); cartões abaixo de 36rem; estado vazio dentro da tabela com “Limpar filtros”.' },
      { name: 'Painel de filtros', detail: 'Abaixo de 768 px: caixas de seleção e botões de opção com contadores, editados como rascunho. O rodapé diz “Mostrar N faturas” e aplica ao clicar; Esc ou o fundo fecham o painel, e o foco volta para “Filtros”.' },
    ],
    Component: AdminTable,
    files: withParts('AdminTable.tsx', 'layouts/screens/AdminTable.tsx'),
  }),
  defineLayout({
    id: 'permissions-matrix',
    name: 'Funções e permissões',
    description:
      'Árvore de permissões por função: marcar uma permissão libera a área dela, desmarcar uma área desmarca tudo o que há dentro, áreas parciais mostram um estado misto e cada bloqueio diz o motivo. Inclui também a matriz funções × permissões, com o mesmo rascunho e a mesma barra de salvar.',
    category: 'Permissões',
    tags: ['rbac', 'funções', 'árvore', 'matriz', 'caixa de seleção', 'barra de salvar'],
    addedAt: ADDED,
    grid: 'Lista de funções de 220 px · árvore de permissões fluida; ou coluna de permissões · uma coluna de 96 px por função',
    structure: [
      { name: 'Troca de visualização', detail: '“Por função” (árvore) ou “Matriz” (todas as funções lado a lado).' },
      { name: 'Lista de funções', detail: '“N de M permissões” atualizado na hora para cada função; um ponto marca as funções com alterações não salvas; a de proprietário fica bloqueada.' },
      { name: 'Árvore de permissões', detail: 'Caixa de seleção da área, com estado misto, acima das permissões recuadas; as permissões exclusivas do proprietário ficam bloqueadas, com o motivo ao lado.' },
      { name: 'Voltar ao padrão e barra de salvar', detail: 'Volte uma função ao padrão; a barra de salvar conta as funções alteradas e, ao descartar, volta ao que estava salvo.' },
    ],
    Component: Permissions,
    files: [{ name: 'Permissions.tsx', path: 'layouts/screens/Permissions.tsx' }],
  }),
  defineLayout({
    id: 'onboarding-checklist',
    name: 'Lista de primeiros passos',
    description: 'Cabeçalho de boas-vindas, progresso geral e uma lista de tarefas que destaca o próximo passo.',
    category: 'Primeiros passos',
    tags: ['primeiros passos', 'lista de tarefas', 'progresso', 'ativação'],
    addedAt: ADDED,
    grid: 'Coluna única · até 672 px',
    structure: [
      { name: 'Boas-vindas', detail: 'Saudação personalizada e o que esperar (“quatro passos”).' },
      { name: 'Progresso', detail: 'Barra de progresso com rótulo.' },
      { name: 'Lista de tarefas', detail: 'O próximo passo fica em destaque; os passos concluídos podem ser desfeitos.' },
    ],
    Component: Onboarding,
    files: [{ name: 'Onboarding.tsx', path: 'layouts/screens/Onboarding.tsx' }],
  }),
  defineLayout({
    id: 'profile',
    name: 'Página de perfil',
    description: 'Capa, avatar sobreposto, identidade e ações, faixa de números e uma linha do tempo de atividades em abas.',
    category: 'Perfil',
    tags: ['usuário', 'linha do tempo', 'capa', 'abas'],
    addedAt: ADDED,
    grid: 'Faixa de capa · conteúdo de até 896 px · números em 3 colunas',
    structure: [
      { name: 'Capa e identidade', detail: 'O avatar fica por cima da capa; em telas largas, as ações se alinham à direita.' },
      { name: 'Faixa de números', detail: 'Três números principais em um cartão dividido.' },
      { name: 'Abas e atividades', detail: 'Linha do tempo vertical com ícones como marcadores.' },
    ],
    Component: Profile,
    files: withParts('Profile.tsx', 'layouts/screens/Profile.tsx'),
  }),
  defineLayout({
    id: 'analytics-report',
    name: 'Relatório de análise',
    description: 'Seletor de período, cartões de indicador com minigráficos, um gráfico que compara períodos e a divisão por origem.',
    category: 'Análises',
    tags: ['relatório', 'minigráfico', 'comparação', 'período'],
    addedAt: ADDED,
    grid: 'Indicadores em 3 colunas · gráficos divididos em 1.7fr / 1fr',
    structure: [
      { name: 'Cabeçalho', detail: 'Título, nota de comparação e um seletor de período segmentado.' },
      { name: 'Cartões de indicador', detail: 'Valor, variação e um minigráfico para cada métrica.' },
      { name: 'Gráficos', detail: 'Gráfico de linha do período atual contra o anterior, ao lado de barras horizontais por origem.' },
    ],
    Component: Analytics,
    files: withParts('Analytics.tsx', 'layouts/screens/Analytics.tsx'),
  }),
  defineLayout({
    id: 'checkout',
    name: 'Finalizar compra',
    description:
      'Formulário curto de pagamento ao lado do resumo do pedido: bandeira do cartão identificada durante a digitação, máscaras nos campos, cupom de desconto, erros ao enviar com foco no primeiro deles e uma tela de sucesso.',
    category: 'Loja',
    tags: ['pagamento', 'formulário', 'validação', 'resumo do pedido', 'cupom'],
    addedAt: ADDED_BATCH_6,
    grid: 'Formulário fluido · resumo de 340 px · abaixo de 768 px de largura, o resumo vira um botão que abre e fecha',
    structure: [
      { name: 'Resumo do pedido', detail: 'Itens, cupom de desconto, subtotal, impostos e total; em telas estreitas, um botão “Mostrar resumo do pedido · R$ X”.' },
      { name: 'Contato', detail: 'E-mail para o recibo, com preenchimento automático.' },
      { name: 'Pagamento', detail: 'Nome, número do cartão (em grupos, com a bandeira identificada), validade MM/AA, CVV e CEP, com preenchimento automático cc-*.' },
      { name: 'Envio', detail: 'A validação só acontece ao enviar; cada erro fica embaixo do seu campo e o foco vai para o primeiro; o botão Pagar mostra o total e um estado de carregamento.' },
    ],
    Component: Checkout,
    files: [{ name: 'Checkout.tsx', path: 'layouts/screens/Checkout.tsx' }],
  }),
  defineLayout({
    id: 'pricing',
    name: 'Preços',
    description: 'Alternador entre mensal e anual que atualiza todos os preços, três planos com um em destaque, tabela de comparação e perguntas frequentes.',
    category: 'Loja',
    tags: ['planos', 'marketing', 'período de cobrança', 'comparação', 'perguntas frequentes'],
    addedAt: ADDED_BATCH_6,
    grid: 'Cabeçalho centralizado · planos em 3 colunas (empilhados abaixo de 768 px) · tabela de comparação com rolagem · perguntas frequentes em 672 px',
    structure: [
      { name: 'Cabeçalho', detail: 'Título, nota sobre os preços e um alternador mensal/anual que diz quanto se economiza.' },
      { name: 'Planos', detail: 'Nome, público, preço por usuário, ação principal e recursos; o plano em destaque tem contorno e um selo.' },
      { name: 'Comparação', detail: 'Tabela recurso × plano com ícones de incluído e não incluído, cada um com rótulo; em telas estreitas, rola dentro da própria caixa.' },
      { name: 'Perguntas frequentes', detail: 'Acordeão com perguntas sobre cobrança.' },
    ],
    Component: Pricing,
    files: [{ name: 'Pricing.tsx', path: 'layouts/screens/Pricing.tsx' }],
  }),
  defineLayout({
    id: 'error-pages',
    name: 'Páginas de erro',
    description: '404, 403, 401, 500, 503 e sem conexão na mesma estrutura: o que aconteceu, de quem é a culpa e o único próximo passo útil.',
    category: 'Estados da tela',
    tags: ['404', 'erros', 'manutenção', 'offline', 'estados vazios'],
    addedAt: ADDED_BATCH_6,
    grid: 'Coluna centralizada · até 448 px',
    structure: [
      { name: 'Código e ícone', detail: 'Código grande e discreto (decorativo) e um ícone para a situação.' },
      { name: 'Mensagem', detail: 'Um título simples e uma frase sobre a causa e a segurança (“seus dados estão seguros”).' },
      { name: 'Ações', detail: 'Ir para o início, pedir acesso, entrar ou tentar de novo; o 503 faz uma contagem regressiva até a nova tentativa automática; o 500 oferece um ID do erro para copiar.' },
    ],
    Component: ErrorPages,
    files: [{ name: 'ErrorPages.tsx', path: 'layouts/screens/ErrorPages.tsx' }],
  }),
  ...extraLayouts,
  ...sectionLayouts,
]
