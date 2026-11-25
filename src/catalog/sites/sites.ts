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
]

export const siteTemplates: SiteTemplate[] = [
  ...authored,
  {
    id: 'saas-produto',
    name: 'SaaS de produto',
    segment: 'Software',
    description: 'Página de um produto por assinatura: promessa, prova social, recursos, preços e perguntas.',
    tags: ['saas', 'conversão', 'preços', 'landing'],
    sections: ['announcement-banners', 'navigation-bars', 'hero-sections', 'logo-sections', 'feature-sections', 'how-it-works-sections', 'social-proof-sections', 'pricing-plans', 'faq-sections', 'cta-sections', 'footer-sections'],
    pages: ['Início', 'Recursos', 'Preços', 'Clientes', 'Blog', 'Changelog', 'Entrar e criar conta', 'Contato'],
    inner: { Recursos: ['hero-sections', 'feature-sections', 'bento-tiles', 'integrations-directory', 'comparison-sections', 'cta-sections'], Preços: ['pricing-plans', 'comparison-sections', 'faq-sections', 'cta-sections'], Clientes: ['social-proof-sections', 'stats-sections', 'logo-sections', 'cta-sections'], Blog: ['blog-sections', 'newsletter-signup'], Changelog: ['changelog-sections', 'newsletter-signup'], 'Entrar e criar conta': ['auth-screens'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Direto e concreto: um benefício por frase, números reais, captura de tela do produto no destaque. Uma ação principal por tela.',
    checklist: ['Uma chamada principal repetida no topo, no meio e no fim', 'Preço visível sem pedir e-mail', 'Prova social com nome, cargo e empresa', ...common],
  },
  {
    id: 'lancamento-lista-espera',
    name: 'Lançamento com lista de espera',
    segment: 'Software',
    description: 'Página curta para validar uma ideia: destaque, o que vem aí, perguntas e cadastro na lista.',
    tags: ['pré-lançamento', 'lista de espera', 'curta'],
    sections: ['navigation-bars', 'hero-sections', 'bento-tiles', 'how-it-works-sections', 'faq-sections', 'waitlist-signup', 'footer-sections'],
    pages: ['Início', 'Obrigado', 'Política de privacidade'],
    inner: { Obrigado: ['hero-sections', 'newsletter-signup'], 'Política de privacidade': ['about-sections'] },
    direction: 'Ousado e curto. Uma promessa, uma prévia visual, um campo de e-mail. Nada que distraia do cadastro.',
    checklist: ['Confirmação por e-mail (dupla) e página de obrigado', 'Contador ou prazo só se for verdadeiro', 'Consentimento de LGPD junto ao campo', ...common],
  },
  {
    id: 'agencia-portfolio',
    name: 'Agência e portfólio',
    segment: 'Serviços',
    description: 'Site de estúdio ou profissional: trabalhos em destaque, processo, equipe e contato.',
    tags: ['portfólio', 'agência', 'cases', 'equipe'],
    sections: ['navigation-bars', 'hero-sections', 'showcase-sections', 'photo-gallery', 'stats-sections', 'about-sections', 'team-sections', 'social-proof-sections', 'contact-sections', 'footer-sections'],
    pages: ['Início', 'Trabalhos', 'Caso de estudo', 'Serviços', 'Sobre', 'Contato'],
    inner: { Trabalhos: ['photo-gallery', 'showcase-sections', 'cta-sections'], 'Caso de estudo': ['hero-sections', 'stats-sections', 'photo-gallery', 'social-proof-sections', 'cta-sections'], Serviços: ['feature-sections', 'how-it-works-sections', 'pricing-plans', 'cta-sections'], Sobre: ['about-sections', 'timeline-sections', 'team-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Editorial: imagens grandes, pouca cor de interface, títulos expressivos. O trabalho é o protagonista.',
    checklist: ['Cada caso conta problema, processo e resultado medido', 'Imagens otimizadas (WebP/AVIF) com carregamento preguiçoso', 'Contato em até dois cliques de qualquer página', ...common],
  },
  {
    id: 'loja-virtual',
    name: 'Loja virtual',
    segment: 'Comércio',
    description: 'Vitrine de e-commerce: produtos, destaques, avaliações e newsletter.',
    tags: ['e-commerce', 'loja', 'produtos', 'newsletter'],
    sections: ['announcement-banners', 'navigation-bars', 'hero-sections', 'storefront-sections', 'bento-tiles', 'social-proof-sections', 'newsletter-signup', 'faq-sections', 'footer-sections'],
    pages: ['Início', 'Categoria', 'Produto', 'Carrinho', 'Checkout', 'Pedidos', 'Trocas e devoluções'],
    inner: { Categoria: ['storefront-sections', 'newsletter-signup'], Produto: ['product-page', 'social-proof-sections'], Carrinho: ['storefront-sections'], Checkout: ['checkout'], Pedidos: ['order-history'], 'Trocas e devoluções': ['faq-sections', 'contact-sections'] },
    direction: 'Confiança e clareza: preço, prazo e frete aparecem cedo; fotos consistentes; avaliações reais.',
    checklist: ['Frete e prazo calculáveis antes do checkout', 'Estados de estoque e de erro em cada produto', 'Pix, cartão e boleto com texto claro', ...common],
  },
  {
    id: 'blog-publicacao',
    name: 'Blog e publicação',
    segment: 'Conteúdo',
    description: 'Site de conteúdo: artigos em destaque, autores e assinatura da newsletter.',
    tags: ['blog', 'conteúdo', 'newsletter', 'autores'],
    sections: ['navigation-bars', 'hero-sections', 'blog-sections', 'newsletter-signup', 'about-sections', 'footer-sections'],
    pages: ['Início', 'Artigo', 'Categoria', 'Autor', 'Busca', 'Sobre', 'Assinar'],
    inner: { Artigo: ['blog-sections', 'newsletter-signup'], Categoria: ['blog-sections'], Autor: ['profile-cards', 'blog-sections'], Busca: ['blog-sections'], Sobre: ['about-sections', 'team-sections'], Assinar: ['newsletter-signup', 'faq-sections'] },
    direction: 'Leitura em primeiro lugar: coluna de 65 caracteres, tipografia generosa, pouca decoração.',
    checklist: ['Tempo de leitura e data em cada artigo', 'Dados estruturados de artigo (JSON-LD)', 'Feed RSS e mapa do site', ...common],
  },
  {
    id: 'aplicativo-mobile',
    name: 'Aplicativo móvel',
    segment: 'Software',
    description: 'Página de download de um app: destaque com telas, recursos, avaliações e lojas.',
    tags: ['app', 'download', 'mobile'],
    sections: ['navigation-bars', 'hero-sections', 'feature-sections', 'showcase-sections', 'stats-sections', 'social-proof-sections', 'download-sections', 'faq-sections', 'footer-sections'],
    pages: ['Início', 'Recursos', 'Suporte', 'Privacidade', 'Termos'],
    inner: { Recursos: ['feature-sections', 'bento-tiles', 'download-sections'], Suporte: ['faq-sections', 'contact-sections'], Privacidade: ['about-sections'], Termos: ['about-sections'] },
    direction: 'Visual e rápido: capturas de tela reais em aparelhos, selo das lojas acima da dobra, nota média visível.',
    checklist: ['Links universais para App Store e Google Play', 'Capturas de tela atualizadas com a versão atual', 'Página de privacidade exigida pelas lojas', ...common],
  },
  {
    id: 'comunidade-evento',
    name: 'Evento e comunidade',
    segment: 'Eventos',
    description: 'Site de conferência ou comunidade: programação, pessoas, patrocinadores e ingressos.',
    tags: ['evento', 'conferência', 'comunidade', 'ingressos'],
    sections: ['announcement-banners', 'navigation-bars', 'hero-sections', 'timeline-sections', 'team-sections', 'logo-sections', 'pricing-plans', 'faq-sections', 'cta-sections', 'footer-sections'],
    pages: ['Início', 'Programação', 'Palestrantes', 'Ingressos', 'Local', 'Patrocine'],
    inner: { Programação: ['timeline-sections', 'cta-sections'], Palestrantes: ['team-sections', 'cta-sections'], Ingressos: ['pricing-plans', 'faq-sections'], Local: ['contact-sections', 'faq-sections'], Patrocine: ['logo-sections', 'pricing-plans', 'contact-sections'] },
    direction: 'Energia e urgência honesta: data, local e vagas restantes no topo; programação clara por trilha.',
    checklist: ['Data, local e fuso sempre juntos', 'Programação exportável para o calendário', 'Código de conduta publicado', ...common],
  },
  {
    id: 'institucional-carreiras',
    name: 'Institucional e carreiras',
    segment: 'Empresa',
    description: 'Site de empresa: quem somos, números, vagas abertas e jeito de contratar.',
    tags: ['institucional', 'vagas', 'cultura', 'equipe'],
    sections: ['navigation-bars', 'hero-sections', 'about-sections', 'stats-sections', 'timeline-sections', 'team-sections', 'careers-sections', 'contact-sections', 'footer-sections'],
    pages: ['Início', 'Sobre', 'Cultura', 'Vagas', 'Imprensa', 'Contato'],
    inner: { Sobre: ['about-sections', 'timeline-sections', 'stats-sections'], Cultura: ['team-sections', 'social-proof-sections', 'photo-gallery'], Vagas: ['careers-sections', 'faq-sections'], Imprensa: ['blog-sections', 'contact-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Sóbrio e humano: fotos de pessoas reais, valores com exemplos, processo seletivo explicado.',
    checklist: ['Vagas com faixa salarial e etapas do processo', 'Dados de contato de imprensa', 'Acessibilidade declarada', ...common],
  },
  {
    id: 'curso-online',
    name: 'Curso online',
    segment: 'Educação',
    description: 'Página de venda de um curso: promessa, método, instrutores, depoimentos, preços e perguntas.',
    tags: ['curso', 'educação', 'turma', 'instrutores', 'matrícula'],
    sections: ['announcement-banners', 'navigation-bars', 'hero-sections', 'logo-sections', 'how-it-works-sections', 'feature-sections', 'social-proof-sections', 'team-sections', 'pricing-plans', 'faq-sections', 'cta-sections', 'footer-sections'],
    pages: ['Início', 'Curso', 'Instrutores', 'Preços', 'Blog', 'Entrar'],
    inner: { Curso: ['hero-sections', 'how-it-works-sections', 'feature-sections', 'faq-sections', 'cta-sections'], Instrutores: ['team-sections', 'social-proof-sections', 'cta-sections'], Preços: ['pricing-plans', 'comparison-sections', 'faq-sections'], Blog: ['blog-sections', 'newsletter-signup'], Entrar: ['auth-screens'] },
    direction: 'Motivador e concreto: o que a pessoa sabe fazer no fim, em quanto tempo, com quem aprende. Provas reais (projetos de alunos) em vez de promessas.',
    checklist: ['Resultado do aluno descrito em uma frase', 'Currículo completo visível antes da compra', 'Garantia e política de reembolso claras', 'Turma com data e vagas, só se forem verdadeiras', ...common],
  },
  {
    id: 'produto-desenvolvedores',
    name: 'Produto para desenvolvedores',
    segment: 'Software',
    description: 'Site de uma API ou ferramenta de desenvolvimento: código no destaque, integrações, changelog e preços.',
    tags: ['api', 'desenvolvedores', 'integrações', 'changelog', 'documentação'],
    sections: ['navigation-bars', 'hero-sections', 'logo-sections', 'feature-sections', 'integrations-directory', 'comparison-sections', 'changelog-sections', 'pricing-plans', 'faq-sections', 'cta-sections', 'footer-sections'],
    pages: ['Início', 'Integrações', 'Changelog', 'Preços', 'Contato'],
    inner: { Integrações: ['integrations-directory', 'cta-sections'], Changelog: ['changelog-sections', 'newsletter-signup'], Preços: ['pricing-plans', 'comparison-sections', 'faq-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Técnico e sem enrolação: um trecho de código que funciona no destaque, tempo até a primeira chamada, limites e preços sem letra miúda.',
    checklist: ['Exemplo de código copiável e testado', 'Status e histórico de incidentes linkados', 'Limites de uso e preço por volume explícitos', 'Versão da API e política de mudanças', ...common],
  },
  {
    id: 'restaurante',
    name: 'Restaurante e cafeteria',
    segment: 'Serviços',
    description: 'Site de casa de comida: ambiente, pratos em destaque, galeria, história e reserva de mesa.',
    tags: ['restaurante', 'cardápio', 'reserva', 'galeria', 'gastronomia'],
    sections: ['navigation-bars', 'hero-sections', 'showcase-sections', 'photo-gallery', 'about-sections', 'social-proof-sections', 'contact-sections', 'footer-sections'],
    pages: ['Início', 'Cardápio', 'Sobre', 'Reservas', 'Contato'],
    inner: { Cardápio: ['showcase-sections', 'photo-gallery', 'cta-sections'], Sobre: ['about-sections', 'team-sections', 'photo-gallery'], Reservas: ['contact-sections', 'faq-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Sensorial e acolhedor: fotos reais dos pratos e do salão, preços no cardápio, horário e endereço sempre à vista.',
    checklist: ['Cardápio em texto (não só em imagem) e atualizado', 'Horários, endereço e mapa a um toque no celular', 'Reserva com confirmação por mensagem', 'Alergênicos e opções vegetarianas indicados', ...common],
  },
  {
    id: 'ong-causa',
    name: 'ONG e causa social',
    segment: 'Empresa',
    description: 'Site de organização sem fins lucrativos: causa, impacto em números, linha do tempo, voluntariado e doação.',
    tags: ['ong', 'causa', 'impacto', 'voluntariado', 'doação'],
    sections: ['navigation-bars', 'hero-sections', 'stats-sections', 'about-sections', 'timeline-sections', 'team-sections', 'social-proof-sections', 'newsletter-signup', 'cta-sections', 'footer-sections'],
    pages: ['Início', 'Nossa causa', 'Impacto', 'Voluntariado', 'Doar', 'Contato'],
    inner: { 'Nossa causa': ['about-sections', 'timeline-sections', 'team-sections'], Impacto: ['stats-sections', 'social-proof-sections', 'blog-sections'], Voluntariado: ['careers-sections', 'faq-sections', 'contact-sections'], Doar: ['pricing-plans', 'faq-sections', 'cta-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Humano e transparente: histórias de pessoas, números de impacto com a fonte, e para onde vai cada real doado.',
    checklist: ['Prestação de contas e relatório anual publicados', 'Doação em poucos passos, com recibo', 'CNPJ e dados legais no rodapé', 'Consentimento de LGPD no cadastro de doadores', ...common],
  },
  {
    id: 'clinica-saude',
    name: 'Clínica e saúde',
    segment: 'Serviços',
    description: 'Site de clínica ou consultório: especialidades, equipe, convênios, perguntas e agendamento.',
    tags: ['clínica', 'saúde', 'agendamento', 'equipe', 'convênios'],
    sections: ['navigation-bars', 'hero-sections', 'feature-sections', 'team-sections', 'how-it-works-sections', 'social-proof-sections', 'faq-sections', 'contact-sections', 'footer-sections'],
    pages: ['Início', 'Especialidades', 'Equipe', 'Convênios', 'Agendar', 'Contato'],
    inner: { Especialidades: ['feature-sections', 'faq-sections', 'cta-sections'], Equipe: ['team-sections', 'social-proof-sections'], Convênios: ['logo-sections', 'faq-sections', 'contact-sections'], Agendar: ['how-it-works-sections', 'contact-sections'], Contato: ['contact-sections', 'faq-sections'] },
    direction: 'Calmo e confiável: linguagem simples, rostos e nomes da equipe, registro profissional visível, nada de promessa de cura.',
    checklist: ['Registro profissional (CRM, CRO etc.) de cada profissional', 'Agendamento que funciona no celular em até três passos', 'Convênios aceitos e valores de consulta particular', 'Aviso de privacidade para dados de saúde (LGPD)', ...common],
  },
]

export const siteSegments = [...new Set(siteTemplates.map((s) => s.segment))]
/** Seções de uma página: a inicial usa `sections`; as internas ganham o menu e o rodapé do site. */
export function pageSections(site: SiteTemplate, page: string): string[] {
  const inner = site.inner?.[page]
  if (!inner) return site.sections
  return ['navigation-bars', ...inner, 'footer-sections']
}
export const getSite = (id: string) => siteTemplates.find((s) => s.id === id)
