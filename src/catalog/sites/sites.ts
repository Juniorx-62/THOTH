/**
 * Modelos de site: sites inteiros montados com as seções do catálogo de
 * Modelos de tela. Cada modelo é uma ordem de seções (ids de `layouts`) mais o
 * briefing que um desenvolvedor precisa para construir aquele tipo de site:
 * mapa de páginas, tom, o que medir e o que não esquecer.
 */
import type { ComponentType } from 'react'
import Cais from './authored/Cais'
import Basis from './authored/Basis'
import Volta from './authored/Volta'
import Fluxo from './authored/Fluxo'
import Nimbo from './authored/Nimbo'
import Lume from './authored/Lume'
import CasaAurora from './authored/CasaAurora'
import Margem from './authored/Margem'
import Pulso from './authored/Pulso'
import ConfSul from './authored/ConfSul'
import Alicerce from './authored/Alicerce'
import Trilha from './authored/Trilha'
import Pipe from './authored/Pipe'
import CasaPao from './authored/CasaPao'
import MareViva from './authored/MareViva'
import Vila from './authored/Vila'

export interface SiteTemplate {
  id: string
  name: string
  segment: string
  description: string
  tags: string[]
  /** Ids de seções de `layouts`, de cima para baixo. Vazio num site autoral (que tem `Component`). */
  sections: string[]
  /** Site autoral: um site inteiro escrito à mão, com direção de arte, texto e fotos próprios. */
  Component?: ComponentType
  /** Prompt escrito à mão para replicar um site autoral. */
  prompt?: string
  /** Páginas que o site completo costuma ter. */
  pages: string[]
  /** Seções das páginas internas, por nome de página (a primeira, "Início", usa `sections`). Menu e rodapé são acrescentados. */
  inner?: Record<string, string[]>
  /** Tom de voz e direção visual sugeridos. */
  direction: string
  /** O que conferir antes de publicar. */
  checklist: string[]
}

const common = [
  'Um único h1 por página e hierarquia de títulos sem saltos',
  'Contraste AA nos dois temas e foco visível no teclado',
  'Imagens com largura e altura definidas e texto alternativo',
  'Título, descrição e imagem de compartilhamento por página',
]

const authored: SiteTemplate[] = [
  {
    id: 'cais-viagens',
    name: 'Cais · agência de viagens',
    segment: 'Viagens',
    description: 'Site editorial de uma agência de viagens: fotos grandes, destinos com preço, método de trabalho, depoimentos e perguntas.',
    tags: ['viagens', 'editorial', 'fotos', 'agência', 'autoral'],
    sections: [],
    Component: Cais,
    pages: ['Início'],
    direction: 'Editorial e quente: papel claro, tinta quase preta e um único acento terracota. Fotos grandes, títulos em duas camadas e texto específico do assunto.',
    checklist: ['Preço e o que está incluso à vista', 'Foto de cada destino com texto alternativo', 'Alternativa para dia de chuva em cada roteiro', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, o site de uma agência de viagens autoral chamada "Cais", numa única página com rolagem.

Direção de arte: editorial e quente. Fundo papel (#f3eee4), tinta quase preta (#1b1a17), cinza quente para texto secundário (#7a7468) e um único acento terracota (#c2512b). Cantos bem arredondados, fotos grandes, títulos em duas camadas (frase firme em tinta, continuação em cinza). Sem gradientes.

Estrutura: barra flutuante em forma de pílula no topo; abertura com foto larga e título "Viagens que começam antes de você sair de casa."; "Destinos" (5 cards com foto, estado, dias, preço "a partir de" e uma frase de contexto); seção escura "Como planejamos" em 3 passos numerados; tabela de preços acessível (caption, th scope); 3 depoimentos com foto e destino; perguntas em <details>; rodapé escuro com e-mail e WhatsApp.

Movimento: revelar cada bloco com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion. Fotos com zoom leve no hover.

Texto em português do Brasil, específico (preços, regras de cancelamento, tamanho de grupo), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries.`,
  },
  {
    id: 'basis-camisetas',
    name: 'Basis · loja de uma camiseta',
    segment: 'Comércio',
    description: 'Página de produto de uma marca de camisetas: galeria que troca com a cor, tamanhos, ficha técnica, medidas e avaliações.',
    tags: ['loja', 'produto', 'camiseta', 'seletor de cor', 'autoral'],
    sections: [],
    Component: Basis,
    pages: ['Início'],
    direction: 'Produto em primeiro lugar: fundo quase branco, preto absoluto e nenhuma cor de interface além das cores da própria camiseta.',
    checklist: ['Foto muda com a cor e o nome da cor aparece', 'Tabela de medidas com a linha do tamanho escolhido em destaque', 'Frete, troca e prazo antes do botão de compra', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, a página de produto de uma marca de camisetas chamada "Basis", que vende um único modelo em quatro cores.

Direção de arte: o produto em primeiro lugar. Fundo quase branco (#f7f6f2), preto absoluto (#0c0c0c), cinza quente para texto secundário (#6b6a66). Nenhuma cor de interface: as únicas cores são as da própria camiseta (areia, azul-anil, cinza, verde-musgo).

Estrutura: cabeçalho simples (marca em caixa alta com espaçamento, 4 links, sacola); duas colunas: galeria de 3 fotos (uma grande e duas menores) e coluna de compra fixa ao rolar, com título "Uma camiseta. Bem feita.", preço com parcelamento, seletor de cor (radio com círculos), seletor de tamanho (PP a GG), botão "Adicionar à sacola" que repete cor e tamanho, e três linhas de frete e troca. Ao trocar a cor, as 3 fotos e o nome da cor mudam. Seção escura "Ficha" em lista de definição (tecido, modelagem, costura, lavagem, origem). Tabela de medidas acessível que destaca a linha do tamanho escolhido. Três avaliações e rodapé.

Movimento: revelar blocos com fade e subida ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico e sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries.`,
  },
  {
    id: 'volta-fone',
    name: 'Volta · lançamento de um fone',
    segment: 'Produto',
    description: 'Página de pré-venda de um fone de ouvido: abertura em foto de produto, números grandes, recursos em duas colunas, preços e perguntas.',
    tags: ['lançamento', 'produto', 'escuro', 'pré-venda', 'autoral'],
    sections: [],
    Component: Volta,
    pages: ['Início'],
    direction: 'Escuro e de produto: fundo preto, uma única cor viva (amarelo) que vem da própria foto, números grandes e blocos que entram com a rolagem.',
    checklist: ['Prazo e regra de cobrança da pré-venda explícitos', 'Garantia e devolução descritas', 'Números com a condição de medição', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, a página de lançamento (pré-venda) de um fone de ouvido chamado "Volta One".

Direção de arte: escura e de produto. Fundo #08080a, painéis #111114, linhas rgba(255,255,255,.1), texto secundário rgba(255,255,255,.62) e uma única cor viva, amarelo #facc15, usada em números, rótulos e no botão principal. Fotos de produto de ponta a ponta com cantos bem arredondados.

Estrutura: cabeçalho com marca "Volta." e botão "Pré-venda"; abertura centralizada com rótulo, título "Silêncio, com volume." em duas camadas, texto, dois botões e uma foto larga do fone cortada na base; quatro números grandes (40 h, −38 dB, 248 g, 5 min) com legenda; dois blocos de recurso em duas colunas (foto e texto, invertendo o lado); seção de painel com dois cartões de preço (o da edição limitada com borda amarela); perguntas em <details>; rodapé.

Movimento: revelar blocos com fade e subida ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico (bateria, garantia, prazo de entrega), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries.`,
  },
  {
    id: 'saas-produto',
    name: 'Fluxo · relatórios financeiros',
    segment: 'Software',
    description: 'Site de um produto por assinatura: a interface do produto desenhada na abertura, recursos em grade assimétrica, preços com troca mensal e anual.',
    tags: ['saas', 'produto', 'preços', 'autoral'],
    sections: [],
    Component: Fluxo,
    pages: ['Início'],
    direction: 'Azul-noite com um halo de luz atrás do produto; a própria interface desenhada na abertura; grade de recursos assimétrica.',
    checklist: ['Preço visível, com a troca mensal e anual funcionando', 'Segurança dos dados explicada antes do cadastro', 'Número de clientes e prazo de teste sem exagero', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de um produto por assinatura: a interface do produto desenhada na abertura, recursos em grade assimétrica, preços com troca mensal e anual.

Direção de arte: Fundo azul-noite (#060a18), painéis #0d1326, azul (#6d8bff) e menta (#5eead4) como únicas cores vivas, halo de luz desfocado atrás do produto.

Estrutura: barra com marca e botão de teste; abertura centralizada com selo, título "O fechamento do mês, sem planilha." e a interface do produto desenhada em CSS (barra lateral, três indicadores e gráfico de barras); grade de 4 recursos em duas larguras alternadas; faixa de 3 números; três planos de preço; perguntas em <details>; rodapé.

Interação: troca mensal/anual que recalcula o preço (anual = 10 meses) e mostra o valor cobrado por ano.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'lancamento-lista-espera',
    name: 'Nimbo · lista de espera',
    segment: 'Software',
    description: 'Página de pré-lançamento: foto de céu noturno em tela cheia, um campo de e-mail que valida e confirma no lugar, com posição na fila.',
    tags: ['lista de espera', 'pré-lançamento', 'cadastro', 'autoral'],
    sections: [],
    Component: Nimbo,
    pages: ['Início'],
    direction: 'Uma foto de céu noturno em tela cheia, texto centralizado e um único campo. Nada compete com o cadastro.',
    checklist: ['Validação do e-mail com mensagem clara e foco no erro', 'Confirmação por e-mail (dupla) e opção de sair da lista', 'Consentimento de LGPD junto ao campo', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, página de pré-lançamento: foto de céu noturno em tela cheia, um campo de e-mail que valida e confirma no lugar, com posição na fila.

Direção de arte: Foto de aurora sobre montanhas em tela cheia, com degradê escuro, texto claro (#f4f6ff) e vidro fosco nos cartões.

Estrutura: barra com marca em caixa alta e contador de pessoas na fila; abertura centralizada com título "O caderno que organiza sozinho." e formulário; três cartões de promessas; rodapé mínimo.

Interação: formulário que valida o e-mail (erro com role="alert") e troca por um cartão de confirmação com a posição na fila.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'agencia-portfolio',
    name: 'Lume · estúdio de design',
    segment: 'Serviços',
    description: 'Portfólio de um estúdio: título gigante, trabalhos em fotos de ponta a ponta com filtro por tipo, serviços numerados e contato em letras grandes.',
    tags: ['portfólio', 'agência', 'projetos', 'autoral'],
    sections: [],
    Component: Lume,
    pages: ['Início'],
    direction: 'Tipografia gigante em preto sobre off-white, o trabalho em fotos de ponta a ponta, lista de serviços numerada e filtro de projetos que filtra de verdade.',
    checklist: ['Cada projeto com problema, resultado e ano', 'Filtro por tipo de trabalho com estado visível', 'E-mail de contato em destaque no rodapé', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, portfólio de um estúdio: título gigante, trabalhos em fotos de ponta a ponta com filtro por tipo, serviços numerados e contato em letras grandes.

Direção de arte: Off-white (#ecebe6) e preto (#0d0d0d), cinza quente para texto secundário, nenhuma cor de acento; títulos com tracking negativo.

Estrutura: barra com marca e botão; título gigante "Design que se faz notar."; grade de 6 projetos em fotos com nome, tipo, ano e resumo; seção escura de 3 serviços numerados; depoimento grande; rodapé escuro com e-mail em letras enormes.

Interação: filtro por tipo de trabalho (Tudo, Marca, Site, Movimento) que filtra a grade e atualiza a contagem.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'loja-virtual',
    name: 'Casa Aurora · loja de objetos',
    segment: 'Comércio',
    description: 'Loja de objetos para casa e dia a dia: barra de avisos, coleções, filtro por categoria e uma sacola que soma de verdade.',
    tags: ['loja', 'produtos', 'sacola', 'autoral'],
    sections: [],
    Component: CasaAurora,
    pages: ['Início'],
    direction: 'Bege quente, terracota e preto; fotos de produto em quadros iguais; filtro por categoria e sacola que soma de verdade.',
    checklist: ['Frete e troca visíveis antes da compra', 'Sacola com contagem e total atualizados', 'Preço formatado em reais e estados de foco nos botões', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, loja de objetos para casa e dia a dia: barra de avisos, coleções, filtro por categoria e uma sacola que soma de verdade.

Direção de arte: Fundo bege (#f2ece2), tinta (#231f1a), terracota (#b4532a) como acento, cantos arredondados nas fotos.

Estrutura: barra de avisos escura (frete grátis, desconto no Pix); cabeçalho com marca, links e sacola com total; abertura em duas colunas (texto e foto); quatro coleções em fotos; a loja com filtro e quatro produtos; faixa escura de três garantias; rodapé.

Interação: filtro por categoria e botão "Adicionar à sacola" que incrementa a quantidade e soma o total no cabeçalho.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'blog-publicacao',
    name: 'Margem · revista digital',
    segment: 'Conteúdo',
    description: 'Revista digital de viagens e cultura: matéria de capa, mais lidas, leituras com filtro por assunto, botão de guardar e carta semanal.',
    tags: ['blog', 'revista', 'editorial', 'autoral'],
    sections: [],
    Component: Margem,
    pages: ['Início'],
    direction: 'Papel quente, tinta escura e títulos serifados grandes; matéria de capa, lista de leitura com filtro e botão de guardar que conta de verdade.',
    checklist: ['Tempo de leitura, autor e assunto em cada matéria', 'Filtro por assunto e lista de leitura funcionando', 'Assinatura da carta com campo de e-mail rotulado', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, revista digital de viagens e cultura: matéria de capa, mais lidas, leituras com filtro por assunto, botão de guardar e carta semanal.

Direção de arte: Papel (#f4efe6), tinta (#1c1a17), vermelho-tijolo (#a8321f) só nos rótulos; títulos em serifa (Georgia) e interface em sem-serifa.

Estrutura: cabeçalho de jornal com data, nome grande e seções; matéria de capa com foto 16:10 e lista "mais lidas" numerada ao lado; leituras em duas colunas com miniatura quadrada; faixa escura da carta semanal; rodapé.

Interação: filtro por assunto, botão "Guardar" que alterna e atualiza a contagem da lista de leitura no cabeçalho.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'aplicativo-mobile',
    name: 'Pulso · aplicativo de corrida',
    segment: 'Software',
    description: 'Página de um aplicativo de corrida: celular desenhado em CSS que troca de tela, recursos, avaliações e perguntas.',
    tags: ['aplicativo', 'celular', 'download', 'autoral'],
    sections: [],
    Component: Pulso,
    pages: ['Início'],
    direction: 'Creme com verde-limão e tinta quase preta; o celular desenhado em CSS é o protagonista e troca de tela de verdade.',
    checklist: ['Selos das lojas acima da dobra', 'Nota média e número de avaliações visíveis', 'Plano gratuito e preço do plano pago explícitos', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, página de um aplicativo de corrida: celular desenhado em CSS que troca de tela, recursos, avaliações e perguntas.

Direção de arte: Creme (#f6f4ec), tinta (#121510), verde-limão (#c8f03c) como acento; cantos muito arredondados.

Estrutura: barra com marca e botão baixar; abertura em duas colunas (título "Corra mais longe, sem pensar no plano.", selos das lojas) e um celular desenhado em CSS; seção escura de 3 recursos; 2 avaliações com foto; perguntas; rodapé.

Interação: o celular tem três abas (Hoje, Semana, Plano) que trocam o conteúdo da tela e a barra de progresso.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'comunidade-evento',
    name: 'Conf Sul · conferência',
    segment: 'Eventos',
    description: 'Site de uma conferência: abertura em foto noturna, programação com troca de dia e de trilha, palestrantes e três ingressos.',
    tags: ['evento', 'conferência', 'programação', 'autoral'],
    sections: [],
    Component: ConfSul,
    pages: ['Início'],
    direction: 'Noturna: foto de rua com neon em tela cheia, magenta e ciano sobre preto; programação com troca de dia e de trilha.',
    checklist: ['Data, cidade e vagas restantes juntas na abertura', 'Programação filtrável por dia e trilha', 'Acessibilidade e código de conduta descritos', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma conferência: abertura em foto noturna, programação com troca de dia e de trilha, palestrantes e três ingressos.

Direção de arte: Fundo preto (#07060d), painéis #100e1a, magenta (#ff3d9a) e ciano (#38e1ff) como únicas cores vivas; foto de Tóquio com neon.

Estrutura: abertura com foto noturna, título "Design e tecnologia, depois do pôr do sol." e contagem de vagas; programação em lista por horário; quatro palestrantes com foto; três ingressos; perguntas; rodapé.

Interação: botões de dia e de trilha que filtram a programação, com estado vazio.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'institucional-carreiras',
    name: 'Alicerce · construtora e vagas',
    segment: 'Empresa',
    description: 'Site institucional de uma construtora: números, valores, e uma lista de vagas com filtro por área e detalhes que abrem.',
    tags: ['institucional', 'vagas', 'carreiras', 'autoral'],
    sections: [],
    Component: Alicerce,
    pages: ['Início'],
    direction: 'Institucional e sólido: concreto claro com azul-petróleo, tipografia firme, números grandes e vagas com filtro por área.',
    checklist: ['Faixa salarial ou benefícios das vagas', 'Filtro por área e detalhes acessíveis por teclado', 'Dados legais e contato de imprensa no rodapé', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site institucional de uma construtora: números, valores, e uma lista de vagas com filtro por área e detalhes que abrem.

Direção de arte: Concreto claro (#eceeed), tinta (#0f1c20), azul-petróleo (#0e5a66); cantos retos, sem arredondamento.

Estrutura: barra com marca e botão; abertura com título "Construímos para durar mais do que o financiamento." e foto de fachada; quatro números; três regras com foto; seção escura de vagas; rodapé.

Interação: filtro por área e cada vaga abre os detalhes com botão de candidatura (aria-expanded).

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'curso-online',
    name: 'Trilha · curso online',
    segment: 'Educação',
    description: 'Página de venda de um curso: currículo em módulos que abrem, professores com rosto e cartão de matrícula fixo com parcelamento ajustável.',
    tags: ['curso', 'educação', 'matrícula', 'autoral'],
    sections: [],
    Component: Trilha,
    pages: ['Início'],
    direction: 'Papel azulado, tinta marinho e um laranja de destaque; currículo em módulos que abrem e cartão de matrícula fixo ao lado.',
    checklist: ['Currículo completo e carga horária visíveis', 'Garantia e política de reembolso claras', 'Parcelamento e preço à vista sem letra miúda', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, página de venda de um curso: currículo em módulos que abrem, professores com rosto e cartão de matrícula fixo com parcelamento ajustável.

Direção de arte: Papel azulado (#f1f4fa), tinta (#121a33), laranja (#ff6a2b) como acento.

Estrutura: barra com marca; coluna principal com selo da turma, título "Design de interfaces, do zero ao primeiro portfólio.", currículo em 4 módulos, professores, depoimentos e perguntas; coluna lateral fixa com o cartão de matrícula.

Interação: módulos do currículo que abrem e um controle de parcelas que recalcula o valor mensal.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'produto-desenvolvedores',
    name: 'Pipe · API de e-mail',
    segment: 'Software',
    description: 'Site de uma API de e-mail: código em abas de linguagem com botão de copiar, calculadora de preço por volume e changelog.',
    tags: ['api', 'desenvolvedores', 'código', 'autoral'],
    sections: [],
    Component: Pipe,
    pages: ['Início'],
    direction: 'Grafite com verde de terminal; o código é o protagonista: abas de linguagem, botão de copiar e calculadora de preço por volume.',
    checklist: ['Exemplo de código que roda como está', 'Preço por volume calculável sem falar com vendas', 'Status e changelog acessíveis', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma API de e-mail: código em abas de linguagem com botão de copiar, calculadora de preço por volume e changelog.

Direção de arte: Grafite (#0b0d0c), painéis #121513, verde de terminal (#4ade80); fonte monoespaçada nos números e no código.

Estrutura: barra com marca em monoespaçada; abertura com título "E-mail transacional que simplesmente chega.", três números e um bloco de código; calculadora de preço; changelog em lista; perguntas; rodapé.

Interação: abas de linguagem (curl, Node, Python) que trocam o código, botão copiar, e um controle de volume mensal que calcula o preço.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'restaurante',
    name: 'Casa Pão · padaria e cafeteria',
    segment: 'Gastronomia',
    description: 'Site de uma padaria: fotos de comida, cardápio por categoria com preços, horários e reserva de mesa que valida e confirma.',
    tags: ['padaria', 'cardápio', 'reserva', 'autoral'],
    sections: [],
    Component: CasaPao,
    pages: ['Início'],
    direction: 'Marrom-café e creme, título serifado grande, fotos de comida ocupando a página e cardápio por categoria com preços.',
    checklist: ['Cardápio em texto com preços e atualizado', 'Horários e endereço à vista', 'Reserva com validação e confirmação no lugar', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma padaria: fotos de comida, cardápio por categoria com preços, horários e reserva de mesa que valida e confirma.

Direção de arte: Creme (#f5ecdf), marrom-café (#2a1d14), crosta (#b8651b); títulos em serifa (Georgia).

Estrutura: barra com marca; abertura com título "Pão quente, todo dia, às 6h30." e foto de pães em arco; seção escura de cardápio com abas; bloco da casa com foto e horários; cartão de reserva; rodapé.

Interação: abas do cardápio (Pães, Cafés, Doces) e formulário de reserva que valida nome e horário e confirma no lugar.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'ong-causa',
    name: 'Maré Viva · ONG do litoral',
    segment: 'Causas',
    description: 'Site de uma ONG: foto do mar em tela cheia, números de impacto, doação que explica o que cada valor paga e voluntariado.',
    tags: ['ong', 'doação', 'impacto', 'autoral'],
    sections: [],
    Component: MareViva,
    pages: ['Início'],
    direction: 'Azul-marinho e turquesa sobre branco; fotos do mar em tela cheia; números de impacto com fonte e doação que explica o que cada valor paga.',
    checklist: ['Prestação de contas e relatório publicados', 'Doação mensal ou única, com recibo', 'CNPJ e dados legais no rodapé', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma ONG: foto do mar em tela cheia, números de impacto, doação que explica o que cada valor paga e voluntariado.

Direção de arte: Branco-azulado (#f4f9fa), marinho (#06232f), turquesa (#0a7c8f), coral (#ff6b4a) só nos botões de ação.

Estrutura: abertura em foto de costa turquesa com título "O mar devolve o que a gente deixa nele."; quatro números de impacto; bloco escuro de doação; voluntariado com foto; transparência em perguntas; rodapé.

Interação: escolha de frequência (todo mês, uma vez) e de valor, que mostra o que o valor paga e atualiza o texto do botão.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
  {
    id: 'clinica-saude',
    name: 'Vila · clínica de saúde',
    segment: 'Saúde',
    description: 'Site de uma clínica: especialidades com preço, equipe com registro profissional, convênios e agendamento que valida e confirma.',
    tags: ['clínica', 'saúde', 'agendamento', 'autoral'],
    sections: [],
    Component: Vila,
    pages: ['Início'],
    direction: 'Calma e confiável: branco-gelo com verde-sálvia, tipografia amigável, rostos e registros profissionais e agendamento que valida.',
    checklist: ['Registro profissional de cada profissional', 'Agendamento com validação e confirmação', 'Aviso de privacidade para dados de saúde (LGPD)', ...common],
    prompt: `Construa, em React 19 + TypeScript + Tailwind CSS 4, site de uma clínica: especialidades com preço, equipe com registro profissional, convênios e agendamento que valida e confirma.

Direção de arte: Branco-gelo (#f5f8f5), tinta (#17261f), verde-sálvia (#2f7d5b) e verde claro (#e3eee6).

Estrutura: barra com marca; abertura com selo, título "Cuidado que começa ouvindo." e retrato; quatro especialidades com preço e convênios; equipe de três com CRM; três passos; cartão verde de agendamento; perguntas; rodapé.

Interação: formulário de agendamento (especialidade, nome, telefone, dia) que valida e confirma no lugar.

Movimento: revelar os blocos com fade e subida de 20 px ao entrar na tela, respeitando prefers-reduced-motion.

Texto em português do Brasil, específico do assunto (preços, regras, nomes de verdade), sem "Lorem ipsum". Responsivo de 375 a 1440 px com container queries e sem rolagem lateral. Foco visível e uso completo pelo teclado.`,
  },
]

export const siteTemplates: SiteTemplate[] = [
  ...authored,
]

export const siteSegments = [...new Set(siteTemplates.map((s) => s.segment))]
/** Seções de uma página: a inicial usa `sections`; as internas ganham o menu e o rodapé do site. */
export function pageSections(site: SiteTemplate, page: string): string[] {
  const inner = site.inner?.[page]
  if (!inner) return site.sections
  return ['navigation-bars', ...inner, 'footer-sections']
}
export const getSite = (id: string) => siteTemplates.find((s) => s.id === id)
