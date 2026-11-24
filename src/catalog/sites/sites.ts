/**
 * Modelos de site: sites inteiros montados com as seções do catálogo de
 * Modelos de tela. Cada modelo é uma ordem de seções (ids de `layouts`) mais o
 * briefing que um desenvolvedor precisa para construir aquele tipo de site:
 * mapa de páginas, tom, o que medir e o que não esquecer.
 */
export interface SiteTemplate {
  id: string
  name: string
  segment: string
  description: string
  tags: string[]
  /** Ids de seções de `layouts`, de cima para baixo. */
  sections: string[]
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

export const siteTemplates: SiteTemplate[] = [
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
]

export const siteSegments = [...new Set(siteTemplates.map((s) => s.segment))]
/** Seções de uma página: a inicial usa `sections`; as internas ganham o menu e o rodapé do site. */
export function pageSections(site: SiteTemplate, page: string): string[] {
  const inner = site.inner?.[page]
  if (!inner) return site.sections
  return ['navigation-bars', ...inner, 'footer-sections']
}
export const getSite = (id: string) => siteTemplates.find((s) => s.id === id)
