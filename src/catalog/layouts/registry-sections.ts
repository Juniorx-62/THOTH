import type { LayoutDefinition } from '../types'
import { defineLayout } from '../define'
import AboutSections from './screens/AboutSections'
import AnnouncementBanners from './screens/AnnouncementBanners'
import AuthScreens from './screens/AuthScreens'
import BentoTiles from './screens/BentoTiles'
import BlogSections from './screens/BlogSections'
import CareersSections from './screens/CareersSections'
import ChangelogSections from './screens/ChangelogSections'
import ComparisonSections from './screens/ComparisonSections'
import ContactSections from './screens/ContactSections'
import CtaSections from './screens/CtaSections'
import DownloadSections from './screens/DownloadSections'
import FaqSections from './screens/FaqSections'
import FeatureSections from './screens/FeatureSections'
import FooterSections from './screens/FooterSections'
import HeroSections from './screens/HeroSections'
import HowItWorksSections from './screens/HowItWorksSections'
import IntegrationsDirectory from './screens/IntegrationsDirectory'
import LogoSections from './screens/LogoSections'
import NavigationBars from './screens/NavigationBars'
import NewsletterSignup from './screens/NewsletterSignup'
import NotFoundPages from './screens/NotFoundPages'
import PhotoGallery from './screens/PhotoGallery'
import PricingPlans from './screens/PricingPlans'
import ProfileCards from './screens/ProfileCards'
import ShowcaseSections from './screens/ShowcaseSections'
import SocialProofSections from './screens/SocialProofSections'
import StatsSections from './screens/StatsSections'
import StorefrontSections from './screens/StorefrontSections'
import TeamSections from './screens/TeamSections'
import TimelineSections from './screens/TimelineSections'
import WaitlistSignup from './screens/WaitlistSignup'

const ADDED_BATCH_8 = '2026-11-21T12:00:00Z'

/** A section screen and the shared section helpers it imports. */
const withSections = (name: string) => [
  { name, path: `layouts/screens/${name}` },
  { name: 'sections.tsx', path: 'layouts/sections.tsx' },
]

const switcher = { name: 'Seletor de variações', detail: 'Controle segmentado no topo da tela que troca uma variação pela outra; cada variação começa do zero ao ser aberta.' }

/**
 * Website sections (batch 8): one screen per kind of section, each with three
 * variations behind a switcher. Every variation is also exported on its own.
 */
const sections: LayoutDefinition[] = [
  defineLayout({
    id: 'hero-sections',
    name: 'Seções de destaque',
    description:
      'O primeiro bloco de um site em três variações: texto ao lado de uma janela do produto que alterna as telas sozinha, título com uma palavra que troca e um modelo que acompanha, e reserva sobre uma foto em tela cheia com busca de datas.',
    category: 'Páginas de apresentação',
    tags: ['hero', 'destaque', 'primeira dobra', 'janela do produto', 'palavra que troca', 'reserva', 'cadastro por e-mail'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · texto e janela em 2 colunas a partir de 1024 px · cartão de reserva de 400 px a partir de 896 px · empilhado no celular',
    structure: [
      switcher,
      { name: 'Janela do produto', detail: 'Selo, título, duas ações e prova social ao lado de uma janela cuja barra lateral troca entre projetos, agenda e relatórios a cada 4,5 s; clicar numa tela (ou usar as setas) para o passeio, e o botão de pausa retoma. No celular, as telas viram abas acima do conteúdo.' },
      { name: 'Palavra que troca', detail: 'A última palavra do título troca sozinha (padaria, cafeteria, pousada, loja); o controle segmentado escolhe direto e o modelo abaixo acompanha a escolha. O cadastro por e-mail valida ao enviar e confirma no lugar do formulário.' },
      { name: 'Reserva com foto', detail: 'Foto em tela cheia que muda com o tipo de hospedagem, cartão com datas de entrada e saída, hóspedes limitados por hospedagem e mínimo de 2 noites; a busca mostra o valor da estadia e o pedido de reserva.' },
    ],
    Component: HeroSections,
    files: withSections('HeroSections.tsx'),
  }),
  defineLayout({
    id: 'feature-sections',
    name: 'Seções de recursos',
    description:
      'Recursos de um produto em três variações: abas que avançam sozinhas com barra de tempo, lista em sanfona com uma prévia que acompanha o item aberto e uma grade de seis células com pequenas interfaces que funcionam.',
    category: 'Páginas de apresentação',
    tags: ['recursos', 'funcionalidades', 'abas automáticas', 'sanfona', 'prévia', 'grade'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · abas e painel em 2 colunas a partir de 896 px · lista e prévia em 2 colunas a partir de 768 px · grade de 3, 2 ou 1 coluna',
    structure: [
      switcher,
      { name: 'Abas automáticas', detail: 'Quatro abas que avançam sozinhas, com uma barra de tempo na aba ativa; passar o mouse ou focar pausa, e o botão de pausa para de vez.' },
      { name: 'Lista com prévia', detail: 'Um item aberto por vez; a prévia ao lado troca junto. No celular, a prévia aparece dentro do item aberto.' },
      { name: 'Grade com interfaces vivas', detail: 'Seis células separadas por linhas finas, cada uma com um pedaço de interface que funciona: interruptor, controle deslizante, etiquetas, sincronização, chave Pix para copiar e avaliação.' },
    ],
    Component: FeatureSections,
    files: withSections('FeatureSections.tsx'),
  }),
  defineLayout({
    id: 'bento-tiles',
    name: 'Blocos bento animados',
    description:
      'Três grades bento de blocos animados (produto de IA, operações e colaboração), em que cada bloco mostra um recurso em movimento: texto que se escreve, ponteiro que assenta, globo com conexões, cursores de várias pessoas e um cronômetro que funciona.',
    category: 'Páginas de apresentação',
    tags: ['bento', 'blocos animados', 'recursos', 'mosaico', 'ia', 'operações', 'colaboração'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · 6 colunas a partir de 1024 px (blocos de 2, 3 e 4 colunas) · 2 colunas de 672 a 1023 px · 1 coluna no celular',
    structure: [
      switcher,
      { name: 'Produto de IA', detail: 'Campo de mensagem que escreve exemplos, rascunho reescrito por cima, onda de voz com transcrição e paleta de comandos que aperta as próprias teclas.' },
      { name: 'Operações', detail: 'Medidor de disponibilidade com ponteiro que assenta, globo com conexões entre regiões, histograma em torno de uma publicação e avisos que se empilham.' },
      { name: 'Colaboração', detail: 'Tela com cursores de várias pessoas, semana em que as reuniões se encaixam, cartões que andam entre colunas e um cronômetro de foco com pausa.' },
      { name: 'Movimento', detail: 'Só se move na tela, para com o botão de pausa e mostra o estado final com movimento reduzido.' },
    ],
    Component: BentoTiles,
    files: withSections('BentoTiles.tsx'),
  }),
  defineLayout({
    id: 'social-proof-sections',
    name: 'Prova social',
    description:
      'Depoimentos e avaliações em três variações: histórias de clientes em abas com três resultados, um mural de depoimentos em colunas que rolam e avaliações de produto com nota, distribuição das estrelas e filtros.',
    category: 'Páginas de apresentação',
    tags: ['depoimentos', 'avaliações', 'prova social', 'casos de clientes', 'mural', 'filtros'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · história em 2 colunas a partir de 896 px · mural em 3, 2 ou 1 coluna · resumo das avaliações de 280 px a partir de 896 px',
    structure: [
      switcher,
      { name: 'Histórias em abas', detail: 'Uma aba por cliente; cada uma traz a citação, a pessoa e três números que contam ao aparecer.' },
      { name: 'Mural rolando', detail: 'Colunas de depoimentos que sobem e descem em velocidades diferentes; o mouse ou o foco pausam, e há um botão de pausa. Com movimento reduzido, as colunas ficam paradas.' },
      { name: 'Avaliações com filtros', detail: 'Nota média e distribuição das estrelas (clicar numa barra filtra), filtros de tempo de uso e tamanho, ordenação, “Útil” em cada avaliação e estado vazio com Limpar filtros.' },
    ],
    Component: SocialProofSections,
    files: withSections('SocialProofSections.tsx'),
  }),
  defineLayout({
    id: 'logo-sections',
    name: 'Logos de clientes',
    description:
      'Logos de clientes em três variações: uma faixa cujos espaços trocam de cliente, uma grade de linhas finas que revela o resultado de cada cliente e selos de certificação com o detalhe da auditoria.',
    category: 'Páginas de apresentação',
    tags: ['logos', 'clientes', 'prova social', 'certificações', 'selos', 'grade'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · faixa de 5 espaços (3 no celular) · grade de 4, 3 ou 2 colunas · selos em linha que quebra',
    structure: [
      switcher,
      { name: 'Faixa que troca', detail: 'Cinco espaços que trocam de cliente um de cada vez, com pausa; com movimento reduzido, a faixa fica parada e um botão mostra todos os clientes.' },
      { name: 'Grade com resultados', detail: 'Passar o mouse, focar ou tocar numa célula mostra o resultado daquele cliente e o link para o caso.' },
      { name: 'Selos de certificação', detail: 'Cada selo mostra quem auditou, quando e o escopo; o relatório completo é pedido por e-mail, com validação.' },
    ],
    Component: LogoSections,
    files: withSections('LogoSections.tsx'),
  }),
  defineLayout({
    id: 'stats-sections',
    name: 'Números em destaque',
    description:
      'Números de uma empresa em três variações: um contador ao vivo com dígitos que rolam sobre três indicadores com fonte, uma calculadora de receita com controles deslizantes e um gráfico de waffle com legenda que destaca cada parte.',
    category: 'Páginas de apresentação',
    tags: ['estatísticas', 'números', 'contador', 'calculadora', 'waffle', 'indicadores'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · indicadores em 3 colunas (1 no celular) · calculadora em 2 colunas a partir de 896 px · waffle de 10 × 10 ao lado da legenda a partir de 768 px',
    structure: [
      switcher,
      { name: 'Contador ao vivo', detail: 'Número grande que sobe sozinho com dígitos que rolam, com pausa; três indicadores com a fonte de cada número em nota.' },
      { name: 'Calculadora de receita', detail: 'Pedidos por mês, valor médio e taxa de recuperação mudam a receita recuperada por mês e por ano, na hora.' },
      { name: 'Gráfico de waffle', detail: 'Cem quadrados divididos por forma de pagamento; passar o mouse ou focar na legenda destaca a parte, e a troca de ano redistribui os quadrados. Uma tabela oculta traz os mesmos dados.' },
    ],
    Component: StatsSections,
    files: withSections('StatsSections.tsx'),
  }),
  defineLayout({
    id: 'cta-sections',
    name: 'Chamadas para ação',
    description:
      'O bloco que pede o próximo passo, em três variações: instalação para desenvolvedores com o comando de cada gerenciador de pacotes, um cartão de cadastro por e-mail e um painel dividido com faixas de etiquetas que andam.',
    category: 'Páginas de apresentação',
    tags: ['chamada para ação', 'cta', 'cadastro', 'instalação', 'terminal', 'etiquetas'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · painel dividido em 2 colunas a partir de 896 px · cartão de até 448 px',
    structure: [
      switcher,
      { name: 'Terminal de instalação', detail: 'npm, pnpm, yarn ou bun trocam o comando, que se copia com um clique; a saída da instalação aparece ao entrar na tela.' },
      { name: 'Cartão com e-mail', detail: 'Pessoas que já entraram, campo de e-mail validado ao enviar e confirmação no lugar do formulário.' },
      { name: 'Faixa de etiquetas', detail: 'Título e duas ações ao lado de três faixas de etiquetas em sentidos alternados, com pausa; paradas com movimento reduzido.' },
    ],
    Component: CtaSections,
    files: withSections('CtaSections.tsx'),
  }),
  defineLayout({
    id: 'navigation-bars',
    name: 'Barras de navegação',
    description:
      'Navegação de site em três variações: menu amplo com painéis de links, ícones e um destaque, barra que vira uma pílula ao rolar e marca a seção lida, e uma doca de ícones que crescem perto do ponteiro.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['navegação', 'menu', 'mega menu', 'barra fixa', 'seção atual', 'doca'],
    addedAt: ADDED_BATCH_8,
    grid: 'Barra de 56 px · painel do menu de até 768 px · pílula centralizada ao rolar · menu em tela cheia abaixo de 768 px',
    structure: [
      switcher,
      { name: 'Menu amplo', detail: 'Três grupos abrem um painel com links, ícones, selo Novo e um destaque, por mouse ou clique. Esc fecha e devolve o foco. No celular, um menu com os grupos em sanfona.' },
      { name: 'Barra que vira pílula', detail: 'Numa página de exemplo, a barra encolhe para uma pílula depois do topo e um traço marca a seção que está sendo lida; clicar leva até ela.' },
      { name: 'Doca com ampliação', detail: 'Ícones que crescem perto do ponteiro, com dicas e um ponto no aplicativo aberto; setas percorrem a doca. No celular, uma barra inferior com Mais.' },
    ],
    Component: NavigationBars,
    files: withSections('NavigationBars.tsx'),
  }),
  defineLayout({
    id: 'footer-sections',
    name: 'Rodapés',
    description:
      'Rodapés em três variações: mapa do site com newsletter, situação dos sistemas e idioma, uma linha só com um sublinhado que desliza entre os links, e uma chamada em faixa larga com colunas e a marca em tamanho grande.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['rodapé', 'mapa do site', 'newsletter', 'idioma', 'situação dos sistemas', 'links'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · marca e 4 colunas de links (2 no celular) · uma linha que quebra em duas no celular',
    structure: [
      switcher,
      { name: 'Mapa do site', detail: 'Marca, quatro colunas de links, newsletter com validação, situação dos sistemas, troca de idioma que muda os títulos e Voltar ao topo.' },
      { name: 'Uma linha', detail: 'Marca, links com um sublinhado que acompanha o mouse e o foco, redes sociais com dicas e direitos autorais.' },
      { name: 'Chamada e marca grande', detail: 'Faixa com título e duas ações, colunas de links e a marca desenhada na largura toda, só decorativa.' },
    ],
    Component: FooterSections,
    files: withSections('FooterSections.tsx'),
  }),
  defineLayout({
    id: 'announcement-banners',
    name: 'Avisos e faixas',
    description:
      'Avisos de site em três variações: faixa de anúncio que pode ser dispensada, com contagem regressiva, cartão de evento com a data em destaque, foto do local e inscrição, e o painel de cookies com preferências por categoria.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['anúncio', 'faixa', 'evento', 'cookies', 'consentimento', 'LGPD'],
    addedAt: ADDED_BATCH_8,
    grid: 'Faixa de 40 px na largura toda · cartão de evento em 2 colunas a partir de 768 px · painel de cookies de até 448 px no canto',
    structure: [
      switcher,
      { name: 'Faixa de anúncio', detail: 'Novidade com link, contagem regressiva que só começa no navegador e botão de fechar; depois de fechada, um botão mostra a faixa de novo.' },
      { name: 'Cartão de evento', detail: 'Data em destaque, foto do local, palestrantes e vagas restantes; a inscrição valida nome e e-mail e diminui as vagas.' },
      { name: 'Cookies', detail: 'Aceitar todos, recusar os opcionais ou personalizar por categoria (os necessários não desligam); as escolhas salvas podem ser revistas.' },
    ],
    Component: AnnouncementBanners,
    files: withSections('AnnouncementBanners.tsx'),
  }),
  defineLayout({
    id: 'newsletter-signup',
    name: 'Inscrição na newsletter',
    description:
      'Inscrição em newsletter em três variações: formulário ao lado das últimas edições (que abrem numa janela), uma faixa compacta com o número de leitores que rola ao assinar e uma carta que se endereça enquanto a pessoa digita.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['newsletter', 'inscrição', 'e-mail', 'edições', 'formulário'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · formulário e edições em 2 colunas a partir de 768 px · faixa em uma linha a partir de 672 px · carta ao lado do formulário a partir de 896 px',
    structure: [
      switcher,
      { name: 'Últimas edições', detail: 'E-mail validado e quatro edições recentes; cada uma abre uma prévia numa janela, com Assinar.' },
      { name: 'Faixa compacta', detail: 'Campo e botão numa linha só; ao assinar, o número de leitores sobe com dígitos que rolam.' },
      { name: 'Carta endereçada', detail: 'Nome, e-mail e assuntos; a carta ao lado muda a cada letra digitada e a cada assunto marcado.' },
    ],
    Component: NewsletterSignup,
    files: withSections('NewsletterSignup.tsx'),
  }),
  defineLayout({
    id: 'waitlist-signup',
    name: 'Lista de espera',
    description:
      'Lista de espera em três variações: fila ao vivo com a posição de quem entrou e convites que fazem subir, cadastro no centro com colunas de recursos rolando ao fundo e uma lista para criadores com área de atuação e depoimento.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['lista de espera', 'pré-lançamento', 'fila', 'convites', 'cadastro'],
    addedAt: ADDED_BATCH_8,
    grid: 'Coluna centralizada de até 448 px · colunas ao fundo em 3, 2 ou 1 · formulário e depoimento em 2 colunas a partir de 768 px',
    structure: [
      switcher,
      { name: 'Fila ao vivo', detail: 'Ao entrar, a posição aparece com dígitos que rolam; o link de convite se copia e cada convite sobe 25 posições.' },
      { name: 'Colunas que rolam', detail: 'Cartão de cadastro sobre colunas de recursos que se movem devagar, com pausa e paradas com movimento reduzido.' },
      { name: 'Para criadores', detail: 'Nome, e-mail e área de atuação validados ao enviar, depoimento ao lado e um texto pronto para compartilhar.' },
    ],
    Component: WaitlistSignup,
    files: withSections('WaitlistSignup.tsx'),
  }),
  defineLayout({
    id: 'faq-sections',
    name: 'Perguntas frequentes',
    description:
      'Perguntas frequentes em três variações: busca com temas e contagem de respostas, duas colunas com o título fixo ao lado e um canal de contato, e as respostas em forma de conversa.',
    category: 'Páginas de apresentação',
    tags: ['perguntas frequentes', 'faq', 'busca', 'sanfona', 'conversa', 'ajuda'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · título fixo de 320 px a partir de 896 px · conversa em coluna de até 672 px',
    structure: [
      switcher,
      { name: 'Busca com temas', detail: 'A busca marca o termo nas respostas, os temas mostram quantas sobram e, sem resultado, o estado vazio leva ao suporte.' },
      { name: 'Título fixo', detail: 'Título e contato ficam parados enquanto as perguntas rolam ao lado; várias podem ficar abertas.' },
      { name: 'Conversa', detail: 'Perguntas sugeridas ou digitadas viram balões, com indicador de digitação antes da resposta; Limpar conversa recomeça.' },
    ],
    Component: FaqSections,
    files: withSections('FaqSections.tsx'),
  }),
  defineLayout({
    id: 'how-it-works-sections',
    name: 'Como funciona',
    description:
      'O passo a passo de um serviço em três variações: três passos ligados por um traço que se desenha, etapas com lista de tarefas e painel de detalhes, e uma trilha da primeira semana que mostra o que cada dia entrega.',
    category: 'Páginas de apresentação',
    tags: ['como funciona', 'passos', 'etapas', 'processo', 'primeira semana'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · passos em 3 colunas a partir de 768 px · etapas e painel em 2 colunas a partir de 896 px · trilha de 5 dias com rolagem no celular',
    structure: [
      switcher,
      { name: 'Passos com conector', detail: 'O traço entre os passos se desenha quando a seção aparece e cada passo acende na sua vez; Ver de novo repete.' },
      { name: 'Etapas com detalhes', detail: 'Cada etapa tem uma lista para marcar, anterior e próxima, e o progresso geral.' },
      { name: 'Primeira semana', detail: 'Dia 1 a dia 5; cada dia mostra o que fica pronto naquele dia.' },
    ],
    Component: HowItWorksSections,
    files: withSections('HowItWorksSections.tsx'),
  }),
  defineLayout({
    id: 'comparison-sections',
    name: 'Comparações',
    description:
      'Comparações em três variações: nós contra as alternativas, com marcas de incluído e a opção de ver só as diferenças, a soma das ferramentas que a empresa paga hoje contra um plano só, e um antes e depois para arrastar.',
    category: 'Páginas de apresentação',
    tags: ['comparação', 'concorrentes', 'economia', 'antes e depois', 'tabela'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · tabela com rolagem própria no celular · soma e resultado em 2 colunas a partir de 768 px',
    structure: [
      switcher,
      { name: 'Nós contra eles', detail: 'Tabela de recursos com ícones rotulados; o interruptor esconde as linhas iguais.' },
      { name: 'Sua pilha de hoje', detail: 'Marque as ferramentas pagas hoje para ver a economia por mês e por ano.' },
      { name: 'Antes e depois', detail: 'Divisor para arrastar (ou mover com as setas) entre a planilha e o painel, com três exemplos para escolher.' },
    ],
    Component: ComparisonSections,
    files: withSections('ComparisonSections.tsx'),
  }),
  defineLayout({
    id: 'integrations-directory',
    name: 'Integrações',
    description:
      'Integrações de um produto em três variações: diretório por categoria com busca e conexão em um clique, sincronização de campos entre sistemas com progresso e resultado, e a API com exemplos em três linguagens e uma requisição de teste.',
    category: 'Páginas de apresentação',
    tags: ['integrações', 'diretório', 'api', 'sincronização', 'desenvolvedores'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · categorias em 3, 2 ou 1 coluna · tabela de campos com rolagem própria no celular · código e resposta em 2 colunas a partir de 1024 px',
    structure: [
      switcher,
      { name: 'Diretório com busca', detail: 'A busca filtra todas as categorias; Conectar mostra o carregamento e passa a Conectado. Sem resultado, o estado vazio sugere outro termo.' },
      { name: 'Sincronizar campos', detail: 'Escolha o sistema, ligue cada campo ao do outro lado, escolha o sentido e sincronize, com progresso e um resumo dos erros.' },
      { name: 'API', detail: 'cURL, JavaScript e Python em abas, com cópia; a requisição de teste mostra a resposta e o tempo.' },
    ],
    Component: IntegrationsDirectory,
    files: withSections('IntegrationsDirectory.tsx'),
  }),
  defineLayout({
    id: 'showcase-sections',
    name: 'Vitrine de projetos',
    description:
      'Portfólio em três variações: projetos com filtro por tipo e detalhes numa janela, índice de casos com uma prévia fixa que acompanha o item, e um carrossel de casos com setas e pontos.',
    category: 'Institucional',
    tags: ['portfólio', 'projetos', 'casos', 'vitrine', 'carrossel', 'filtros'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · projetos em 3, 2 ou 1 coluna · índice e prévia em 2 colunas a partir de 896 px · carrossel de 3, 2 ou 1 cartão',
    structure: [
      switcher,
      { name: 'Projetos com filtro', detail: 'Filtros com contagem reorganizam a grade com animação; cada projeto abre uma janela com desafio, resultado e anterior e próximo.' },
      { name: 'Índice com prévia', detail: 'Passar o mouse ou focar num caso troca a foto e o resultado da prévia; no celular, a prévia abre dentro do item.' },
      { name: 'Carrossel de casos', detail: 'Cartões com a borda do próximo à vista, setas, pontos e teclado.' },
    ],
    Component: ShowcaseSections,
    files: withSections('ShowcaseSections.tsx'),
  }),
  defineLayout({
    id: 'photo-gallery',
    name: 'Galeria de fotos',
    description:
      'Galerias em três variações: grade que abre cada foto num visualizador com anterior, próxima e teclado, mosaico com filtros que se reorganiza com animação e uma faixa de filme de um ensaio com régua de progresso.',
    category: 'Institucional',
    tags: ['galeria', 'fotos', 'visualizador', 'mosaico', 'filtros', 'faixa de filme'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · grade de 3, 2 ou 1 coluna · mosaico em 3, 2 ou 1 coluna · faixa com quadros de 80% da largura',
    structure: [
      switcher,
      { name: 'Grade com visualizador', detail: 'Cada foto abre uma janela com a legenda, “3 de 9”, anterior e próxima; ← e → trocam a foto e Esc fecha, devolvendo o foco à miniatura.' },
      { name: 'Mosaico com filtros', detail: 'Filtros com contagem; as fotos se reorganizam com animação e a legenda aparece ao passar o mouse ou focar.' },
      { name: 'Faixa de filme', detail: 'Quadros que encaixam ao rolar, anterior e próxima, a régua de progresso e “Foto 2 de 7”.' },
    ],
    Component: PhotoGallery,
    files: withSections('PhotoGallery.tsx'),
  }),
  defineLayout({
    id: 'download-sections',
    name: 'Download do aplicativo',
    description:
      'Download de aplicativo em três variações: instalador por sistema com versão, tamanho e código de verificação, aplicativo de celular com nota e link por SMS, e um pacote de materiais em que se escolhem os arquivos.',
    category: 'Cabeçalho, rodapé e captação',
    tags: ['download', 'aplicativo', 'instalador', 'celular', 'materiais', 'sistema operacional'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · instalador e requisitos em 2 colunas a partir de 768 px · celular ao lado do texto a partir de 768 px · lista de arquivos em coluna de até 672 px',
    structure: [
      switcher,
      { name: 'Por sistema', detail: 'Windows, macOS ou Linux (o sistema do visitante vem marcado), versão, tamanho e código SHA-256 para copiar.' },
      { name: 'Celular', detail: 'Prévia do aplicativo num celular, nota das lojas e o link por SMS, com máscara de telefone e validação.' },
      { name: 'Pacote de materiais', detail: 'Marque os arquivos, veja o tamanho total e baixe com progresso; sem arquivo marcado, o botão explica o que falta.' },
    ],
    Component: DownloadSections,
    files: withSections('DownloadSections.tsx'),
  }),
  defineLayout({
    id: 'about-sections',
    name: 'Sobre a empresa',
    description:
      'A página sobre uma empresa em três variações: missão com a fala da fundadora e valores numerados que se abrem, uma frase da marca rodeada de retratos da equipe e capítulos da história que avançam sozinhos.',
    category: 'Institucional',
    tags: ['sobre', 'missão', 'valores', 'história', 'equipe', 'institucional'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · fala e valores em 2 colunas a partir de 896 px · retratos ao redor da frase a partir de 1024 px (grade abaixo disso)',
    structure: [
      switcher,
      { name: 'Missão e valores', detail: 'Fala da fundadora com foto e cinco valores numerados; cada um abre um exemplo de como ele aparece no dia a dia.' },
      { name: 'Colagem de retratos', detail: 'Frase da marca no centro e retratos ao redor; passar o mouse ou focar mostra nome e função.' },
      { name: 'Capítulos da história', detail: 'Ano, foto e texto de cada capítulo, com barras de tempo, pausa, anterior e próximo e as setas do teclado.' },
    ],
    Component: AboutSections,
    files: withSections('AboutSections.tsx'),
  }),
  defineLayout({
    id: 'team-sections',
    name: 'Equipe',
    description:
      'A equipe de uma empresa em três variações: grade de retratos com filtro por área e o foco atual de cada pessoa, índice da liderança com retrato e biografia, e a equipe distribuída numa régua de 24 horas com quem está trabalhando agora.',
    category: 'Institucional',
    tags: ['equipe', 'pessoas', 'liderança', 'fusos horários', 'trabalho remoto'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · grade de 4, 3 ou 2 colunas · índice e retrato em 2 colunas a partir de 768 px · régua de 24 h com rolagem própria no celular',
    structure: [
      switcher,
      { name: 'Grade por área', detail: 'Filtro com contagem por área; passar o mouse ou focar mostra em que a pessoa trabalha agora.' },
      { name: 'Índice da liderança', detail: 'Nomes em lista; o escolhido aparece no espaço do retrato, com biografia e contatos. As setas percorrem a lista.' },
      { name: 'Régua de 24 horas', detail: 'O expediente de cada pessoa no horário dela, uma linha do “agora” e um controle para simular outro horário.' },
    ],
    Component: TeamSections,
    files: withSections('TeamSections.tsx'),
  }),
  defineLayout({
    id: 'careers-sections',
    name: 'Carreiras',
    description:
      'A página de vagas em três variações: vagas por área e local com linhas que se abrem e candidatura validada, benefícios com valores por mês ou por ano, e as etapas da seleção com quem a pessoa conhece em cada uma.',
    category: 'Institucional',
    tags: ['carreiras', 'vagas', 'benefícios', 'processo seletivo', 'candidatura'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · vagas em lista · benefícios ao lado da foto a partir de 896 px · etapas em linha com rolagem no celular',
    structure: [
      switcher,
      { name: 'Vagas abertas', detail: 'Abas por área com contagem, filtro de local, linhas que se abrem com responsabilidades e faixa salarial, e candidatura numa janela com validação.' },
      { name: 'Benefícios', detail: 'Lista com valores reais; Por mês ou Por ano refaz as contas.' },
      { name: 'Etapas da seleção', detail: 'Cada etapa diz quanto dura, quem participa e o que se avalia; o cartão da recrutadora agenda uma conversa.' },
    ],
    Component: CareersSections,
    files: withSections('CareersSections.tsx'),
  }),
  defineLayout({
    id: 'timeline-sections',
    name: 'Linha do tempo da empresa',
    description:
      'A história e os planos de uma empresa em três variações: marcos ao longo de uma linha central que se preenche ao rolar, roteiro público por trimestre com votos e uma régua de anos que troca o marco e a foto.',
    category: 'Institucional',
    tags: ['linha do tempo', 'história', 'roteiro', 'marcos', 'votos'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · marcos alternados dos dois lados a partir de 768 px · roteiro em 3 colunas a partir de 1024 px · régua de 8 anos',
    structure: [
      switcher,
      { name: 'Linha central', detail: 'A linha acompanha a rolagem: preenche até o último marco que passou da linha de leitura e encolhe de volta ao rolar para cima, escondendo os marcos de baixo; com movimento reduzido, já vem cheia.' },
      { name: 'Roteiro com votos', detail: 'Filtro por situação, ordenação por votos e um voto por item, que pode ser desfeito.' },
      { name: 'Régua de anos', detail: 'Setas, anterior e próximo trocam o ano; o marco e a foto mudam juntos.' },
    ],
    Component: TimelineSections,
    files: withSections('TimelineSections.tsx'),
  }),
  defineLayout({
    id: 'contact-sections',
    name: 'Contato',
    description:
      'Contato em três variações: formulário que muda conforme o assunto e mostra quem vai responder, escritórios com a hora local e se estão abertos agora, e canais de atendimento com agendamento de ligação.',
    category: 'Institucional',
    tags: ['contato', 'formulário', 'escritórios', 'atendimento', 'agendamento'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · formulário e cartão de resposta em 2 colunas a partir de 896 px · escritórios em 3, 2 ou 1 coluna',
    structure: [
      switcher,
      { name: 'Formulário por assunto', detail: 'Vendas, suporte, imprensa ou parcerias mudam os campos e o cartão de quem responde; validação, envio e protocolo.' },
      { name: 'Escritórios', detail: 'Foto, endereço para copiar, hora local que anda depois de abrir a página e Aberto ou Fechado pelo horário.' },
      { name: 'Canais', detail: 'Chat, telefone e e-mail para copiar e uma ligação agendada por dia e horário, com os ocupados bloqueados.' },
    ],
    Component: ContactSections,
    files: withSections('ContactSections.tsx'),
  }),
  defineLayout({
    id: 'blog-sections',
    name: 'Blog',
    description:
      'Blog em três variações: artigo em destaque acima de um índice com busca, temas e Carregar mais, artigo com barra de progresso de leitura e sumário que acompanha, e uma grade paginada que desliza entre as páginas.',
    category: 'Institucional',
    tags: ['blog', 'artigos', 'sumário', 'progresso de leitura', 'paginação', 'busca'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · artigos em 3, 2 ou 1 coluna · artigo de 672 px com sumário de 220 px a partir de 1024 px',
    structure: [
      switcher,
      { name: 'Destaque e índice', detail: 'Artigo em destaque, busca, temas com contagem, Carregar mais e estado vazio.' },
      { name: 'Artigo', detail: 'Barra de progresso de leitura, sumário que marca a seção lida, copiar o link e “Este artigo ajudou?”.' },
      { name: 'Grade paginada', detail: 'A página nova entra pelo lado certo; a posição é anunciada.' },
    ],
    Component: BlogSections,
    files: withSections('BlogSections.tsx'),
  }),
  defineLayout({
    id: 'changelog-sections',
    name: 'Novidades do produto',
    description:
      'As novidades de um produto em três variações: histórico com índice fixo de versões que marca a versão lida, o ano de lançamentos num eixo para percorrer e o destaque da última versão com três novidades.',
    category: 'Institucional',
    tags: ['novidades', 'changelog', 'versões', 'lançamentos', 'notas de versão'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · índice de 200 px a partir de 768 px · eixo de 12 meses com rolagem própria no celular',
    structure: [
      switcher,
      { name: 'Histórico com índice', detail: 'O índice marca a versão que está sendo lida e leva até ela; filtros por tipo de mudança.' },
      { name: 'Ano em um eixo', detail: 'Marcadores por data; as setas percorrem os lançamentos e o cartão mostra as notas do escolhido.' },
      { name: 'Destaque da versão', detail: 'Três novidades da versão mais recente, a lista completa que se abre e um aviso por e-mail das próximas.' },
    ],
    Component: ChangelogSections,
    files: withSections('ChangelogSections.tsx'),
  }),
  defineLayout({
    id: 'pricing-plans',
    name: 'Preços sob medida',
    description:
      'Preços que se ajustam ao uso, em três variações: dois planos recalculados por um controle de consumo, um plano montado com adicionais e o total na hora, e planos em linhas com a quantidade de pessoas de cada um.',
    category: 'Loja',
    tags: ['preços', 'planos', 'calculadora', 'adicionais', 'assentos', 'cobrança'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1024 px · dois planos lado a lado a partir de 768 px · montador e resumo de 320 px a partir de 896 px · planos em linhas',
    structure: [
      switcher,
      { name: 'Planos e consumo', detail: 'O controle de notas por mês recalcula os dois planos, marca o mais barato e diz quanto se economiza; mensal ou anual.' },
      { name: 'Monte seu plano', detail: 'Plano base, adicionais com interruptor, pessoas extras e o resumo com o total; Assinar confirma.' },
      { name: 'Planos em linhas', detail: 'Quantidade de pessoas em cada plano, com os limites de cada um e o total da linha escolhida.' },
    ],
    Component: PricingPlans,
    files: withSections('PricingPlans.tsx'),
  }),
  defineLayout({
    id: 'storefront-sections',
    name: 'Vitrine e sacola',
    description:
      'Partes de uma loja virtual em três variações: catálogo com categorias, ordenação e compra rápida com tamanho, sacola com barra de frete grátis, cupom e desfazer, e um kit montado em três espaços com desconto ao completar.',
    category: 'Loja',
    tags: ['loja', 'catálogo', 'sacola', 'frete grátis', 'cupom', 'kit', 'e-commerce'],
    addedAt: ADDED_BATCH_8,
    grid: 'Até 1152 px · produtos em 4, 3 ou 2 colunas · sacola e resumo de 320 px a partir de 896 px · kit em 3 espaços',
    structure: [
      switcher,
      { name: 'Catálogo', detail: 'Categorias, ordenação, interruptor de só com estoque, compra rápida com escolha de tamanho e contador da sacola; estado vazio com Limpar filtros.' },
      { name: 'Sacola', detail: 'Quantidade, remover com desfazer, cupom validado, quanto falta para o frete grátis e o total; sacola vazia volta aos itens.' },
      { name: 'Monte seu kit', detail: 'Três espaços para preencher; o desconto entra quando o kit fica completo e o botão explica o que falta antes disso.' },
    ],
    Component: StorefrontSections,
    files: withSections('StorefrontSections.tsx'),
  }),
  defineLayout({
    id: 'auth-screens',
    name: 'Telas de entrada',
    description:
      'Entrada e cadastro em três variações: e-mail e senha com recuperação de senha e acesso pela empresa, cadastro com força da senha e confirmação por e-mail, e o código de verificação de seis dígitos com reenvio.',
    category: 'Entrada e cadastro',
    tags: ['login', 'cadastro', 'senha', 'código de verificação', 'recuperar senha', 'sso'],
    addedAt: ADDED_BATCH_8,
    grid: 'Cartão centralizado de até 400 px · cadastro em 2 colunas a partir de 1024 px (painel de depoimentos oculto abaixo disso)',
    structure: [
      switcher,
      { name: 'E-mail e senha', detail: 'Validação ao enviar, erro de credenciais, Lembrar de mim, recuperação de senha no próprio cartão e entrada pela empresa.' },
      { name: 'Cadastro', detail: 'Nome, e-mail, senha com regras e medidor e aceite dos termos; depois, a confirmação por e-mail com reenvio após 30 s.' },
      { name: 'Código de verificação', detail: 'Seis dígitos com conferência, erro e sucesso, reenvio com contagem e troca de canal.' },
    ],
    Component: AuthScreens,
    files: withSections('AuthScreens.tsx'),
  }),
  defineLayout({
    id: 'not-found-pages',
    name: 'Página não encontrada',
    description:
      'Páginas 404 em três variações: busca no site com um radar que gira, um terminal que aceita comandos para voltar e cartões com os caminhos mais procurados e um aviso de link quebrado.',
    category: 'Estados da tela',
    tags: ['404', 'página não encontrada', 'erros', 'busca', 'terminal'],
    addedAt: ADDED_BATCH_8,
    grid: 'Coluna centralizada de até 672 px · cartões em 3, 2 ou 1 coluna',
    structure: [
      switcher,
      { name: 'Busca no radar', detail: 'O radar só gira com movimento completo; a busca procura nas páginas do site e sugere caminhos.' },
      { name: 'Terminal', detail: 'Comandos como ajuda, ls, cd inicio e limpar respondem no próprio terminal; ↑ repete o anterior.' },
      { name: 'Cartões de caminhos', detail: 'Os destinos mais procurados e um aviso de link quebrado com confirmação.' },
    ],
    Component: NotFoundPages,
    files: withSections('NotFoundPages.tsx'),
  }),
  defineLayout({
    id: 'profile-cards',
    name: 'Cartões de perfil',
    description:
      'Perfis em três variações: cartão de criador com números, Seguir e abas de links, currículo com linha do tempo filtrada por habilidade e uma grade da equipe com a situação de cada pessoa.',
    category: 'Conta e configurações',
    tags: ['perfil', 'cartão', 'criador', 'currículo', 'equipe', 'situação'],
    addedAt: ADDED_BATCH_8,
    grid: 'Cartão de até 448 px · currículo de até 768 px · grade de 4, 3 ou 2 colunas',
    structure: [
      switcher,
      { name: 'Criador', detail: 'Seguir muda o número de seguidores, as abas trocam links, produtos e agenda, e o link do perfil se copia.' },
      { name: 'Currículo', detail: 'Habilidades que filtram a linha do tempo de experiências e o pedido do currículo em PDF.' },
      { name: 'Equipe com situação', detail: 'Filtro por situação com contagem, busca e os detalhes de cada pessoa num balão.' },
    ],
    Component: ProfileCards,
    files: withSections('ProfileCards.tsx'),
  }),
]

/** The website sections read as pages: the lab shows each one on the page, not inside a window with its own scroll. */
export const sectionLayouts: LayoutDefinition[] = sections.map((l) => ({ ...l, inline: true }))
