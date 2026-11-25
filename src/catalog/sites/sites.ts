/**
 * Modelos de site: réplicas de templates e sites reais. Cada modelo é um site
 * inteiro escrito à mão no THOTH que reproduz a estrutura, o ritmo, a escala
 * tipográfica e o comportamento de um original identificado em `reference`.
 * Não há código, texto, logotipo nem imagem do original: só o desenho e o
 * comportamento, com texto em português e fotos de `public/fotos`.
 */
import type { ComponentType } from 'react'
import Sorriso from './authored/Sorriso'
import Assinatura from './authored/Assinatura'
import Brisa from './authored/Brisa'
import Zenite from './authored/Zenite'
import Mosaico from './authored/Mosaico'
import Funil from './authored/Funil'
import Plano from './authored/Plano'
import Prancha from './authored/Prancha'
import Rolo from './authored/Rolo'
import Planta from './authored/Planta'
import Prensa from './authored/Prensa'
import Pluma from './authored/Pluma'

export interface SiteReference {
  /** Nome do original replicado. */
  name: string
  /** Endereço público do original (a demonstração ou a página do template). */
  url: string
  /** Onde o original foi estudado e o que foi medido. */
  note: string
}

export interface SiteTemplate {
  id: string
  name: string
  segment: string
  description: string
  tags: string[]
  /** Ids de seções de `layouts`, de cima para baixo. Vazio numa réplica (que tem `Component`). */
  sections: string[]
  /** Site inteiro escrito à mão. */
  Component?: ComponentType
  /** Prompt para replicar a réplica; montado por `replica()`. */
  prompt?: string
  /** O original identificável que o modelo replica. */
  reference?: SiteReference
  /** Seções de uma réplica, de cima para baixo (a lista da página do modelo). */
  outline?: string[]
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

interface ReplicaInput {
  id: string
  name: string
  segment: string
  description: string
  tags: string[]
  Component: ComponentType
  reference: SiteReference
  direction: string
  outline: string[]
  /** Comportamentos que o original tem e a réplica reproduz. */
  behaviors: string[]
  /** Fotos de `public/fotos` usadas, ou `ilustração própria`. */
  images: string
  checklist: string[]
  pages?: string[]
}

/** Monta o modelo e o prompt de uma réplica a partir dos mesmos dados que a página mostra. */
function replica(i: ReplicaInput): SiteTemplate {
  const prompt = [
    `Construa, em React 19 + TypeScript + Tailwind CSS 4, uma página no estilo de "${i.reference.name}" (${i.reference.url}): ${i.description}`,
    `\nReplique o desenho e o comportamento, nunca o código, o texto, o logotipo nem as imagens do original. Escreva textos próprios em português do Brasil, específicos do assunto e sem "Lorem ipsum".`,
    `\n## Direção visual\n${i.direction}`,
    `\n## Estrutura, de cima para baixo\n${i.outline.map((s, n) => `${n + 1}. ${s}`).join('\n')}`,
    `\n## Comportamento\n${i.behaviors.map((b) => `- ${b}`).join('\n')}`,
    `\n## Imagens\n${i.images}`,
    '\n## Requisitos técnicos\n- Responsivo de 375 a 1440 px com container queries e sem rolagem lateral.\n- Acessibilidade: landmarks, um único h1, foco visível, teclado completo, contraste AA e `prefers-reduced-motion` respeitado (sem movimento, mostre o estado final).\n- Componentes pequenos, sem dependências além de React e, se precisar de movimento, `motion/react`.',
    `\n## Antes de terminar, confira\n${[...i.checklist, ...common].map((c) => `- [ ] ${c}`).join('\n')}`,
  ].join('\n')
  return {
    id: i.id,
    name: i.name,
    segment: i.segment,
    description: i.description,
    tags: [...i.tags, 'réplica'],
    sections: [],
    Component: i.Component,
    reference: i.reference,
    outline: i.outline,
    pages: i.pages ?? ['Início'],
    direction: i.direction,
    checklist: [...i.checklist, ...common],
    prompt,
  }
}

const replicas: SiteTemplate[] = [
  replica({
    id: 'sorriso-odontologia',
    name: 'Sorriso · clínica odontológica',
    segment: 'Saúde',
    description: 'Site de uma clínica odontológica: abertura só de tipografia, cuidados em cartões, equipe em retratos grandes sobre uma seção que escurece ao rolar, avaliações em faixa horizontal, primeira consulta em três passos, tabela de preços e perguntas.',
    tags: ['saúde', 'clínica', 'tipografia', 'equipe'],
    Component: Sorriso,
    reference: { name: 'Aurea dental studio', url: 'https://dental-studio-v1.21st.app', note: 'Demonstração pública no 21st.dev: estrutura de seções, hierarquia e comportamento de rolagem lidos no navegador.' },
    direction: 'Branco, tinta #171717 e cinza quente #f3f3f2. Uma só cor de acento: nenhuma. Títulos em peso médio com 2 camadas (tinta e cinza), botões pretos, cantos de 16 px e barra flutuante translúcida com desfoque.',
    outline: ['Barra flutuante com marca, 5 links e botão preto', 'Abertura só com título em duas camadas e dois botões', 'Cuidado de todo dia: 4 cartões que invertem no hover', 'Equipe: 4 retratos 4:5 sobre fundo que escurece com a rolagem', 'Avaliações em faixa horizontal com setas e teclado', 'Um começo claro: 3 passos', 'Tabela de preços', 'Perguntas em sanfona', 'Rodapé escuro com endereço, horário e contato'],
    behaviors: ['O fundo da seção da equipe vai do branco ao preto conforme ela sobe na tela (variável CSS --p ligada à rolagem; parado com movimento reduzido).', 'Faixa de avaliações com scroll-snap, botões anterior/próxima e setas do teclado quando focada.', 'Cartões de cuidado invertem para preto no hover.', 'Blocos entram com fade e subida.'],
    images: 'Retratos de public/fotos/premium (retrato-ana, retrato-caio, retrato-clara, retrato-rafael).',
    checklist: ['Registro profissional (CRO) de cada dentista', 'Valores e forma de pagamento antes do contato', 'Aviso de privacidade para dados de saúde (LGPD)'],
  }),
  replica({
    id: "assinatura-portfolio",
    name: "Assinatura · portfólio pessoal",
    segment: "Portfólio",
    description: "Portfólio mínimo de uma pesquisadora: nome em assinatura manuscrita, uma linha de apresentação e seções numeradas numa coluna estreita (sobre, trabalhos, experiência, links, formação).",
    tags: ["portfólio","minimalista","pessoal","tipografia"],
    Component: Assinatura,
    reference: { name: "Glass portfolio", url: "https://glass-portfolio-v1.21st.app", note: "Demonstração pública no 21st.dev: conteúdo de cada seção e a coluna única lidos no navegador." },
    direction: "Branco, tinta #161616 e cinza #8a8a88. Nome em assinatura manuscrita (itálico cursivo), texto de 14 px, coluna de 576 px e linhas finas #ececea. Nenhuma cor de acento.",
    outline: ["Abertura de 78% da altura com a assinatura e uma linha cinza","1 Sobre","2 Trabalhos selecionados (duas organizações)","3 Experiência em três colunas (ano, cargo, lugar)","4 Em outros lugares (links sublinhados)","5 Formação"],
    behaviors: ["Nas linhas de experiência, passar o mouse ou focar escurece as outras (opacidade).","Cada seção entra com fade e subida."],
    images: "Sem fotos: só tipografia.",
    checklist: ["Links externos com rótulo claro","Data de cada experiência em texto, não só em imagem"],
  }),
  replica({
    id: "brisa-suplementos",
    name: "Brisa · loja de suplementos",
    segment: "Comércio",
    description: "Loja pequena de suplementos e creme para as mãos: barra com Menu e Carrinho em pílulas, título em degradê sobre uma foto grande de cantos redondos, três produtos com carrinho funcional, ingredientes em sanfona, notas de cuidado e perguntas.",
    tags: ["loja","saúde","produto","degradê"],
    Component: Brisa,
    reference: { name: "YukoHealth storefront", url: "https://yukohealth-storefront-v1.21st.app", note: "Demonstração pública no 21st.dev: ordem das seções, textos de apoio e o aviso flutuante lidos no navegador." },
    direction: "Fundo #fafafa, tinta #18181b e cinza #71717a. O único toque de cor é o degradê azul para rosa no título. Cantos de 28 px, cartões cinza #efeff1 e botões em pílula.",
    outline: ["Barra com Menu, marca e Carrinho","Título em degradê, foto larga e aviso flutuante","Três produtos com preço e botão de carrinho","Saiba o que entra: sanfona de 3 perguntas","Notas de cuidado: 2 artigos","Perguntas frequentes","Rodapé"],
    behaviors: ["O carrinho conta os itens; o produto esgotado fica desativado.","O aviso sobre a foto pode ser fechado.","Sanfona com aria-expanded; perguntas em details."],
    images: "Foto de public/fotos/premium/recife-aereo; frascos em SVG próprio.",
    checklist: ["Aviso de que o suplemento não substitui orientação médica","Preço e frete antes do carrinho"],
  }),
  replica({
    id: "zenite-agencia-webgl",
    name: "Zênite · agência com fundo em WebGL",
    segment: "Agência",
    description: "Agência de marketing: fundo preto com uma mancha verde-neon gerada por shader WebGL que segue o ponteiro, título gigante em caixa alta, texto que acende letra por letra com a rolagem, faixa em movimento e serviços em sanfona.",
    tags: ["agência","webgl","shader","escuro"],
    Component: Zenite,
    reference: { name: "ZEN, customizable WebGL shader agency", url: "https://zen-customizable-webgl-shader-agency-template-v2.21st.app", note: "Demonstração pública no 21st.dev: abertura sobre shader, texto sobre nós letra por letra, faixa de serviços e lista de serviços lidos no navegador." },
    direction: "Preto #050505, verde-neon #9bff3c e branco. Títulos em peso 900, caixa alta e entrelinha de 0,9. O shader é um fragment shader próprio (ruído e mancha que segue o mouse).",
    outline: ["Abertura de tela cheia com shader, barra e título gigante","Sobre nós: parágrafo que acende letra por letra","Faixa de serviços em movimento contínuo","Serviços em sanfona numerada","Rodapé com chamada grande"],
    behaviors: ["O shader WebGL acompanha o ponteiro com atraso suave, pausa fora da tela e vira um quadro parado com movimento reduzido.","Cada letra do parágrafo sobre acende conforme ele sobe na tela.","A faixa corre em laço e para com movimento reduzido.","Sanfona de serviços com altura animada."],
    images: "Sem fotos: o fundo é o shader e a faixa é só texto.",
    checklist: ["Alternativa estática quando WebGL falha","Contraste do verde sobre preto conferido"],
  }),
  replica({
    id: "mosaico-assistente-ia",
    name: "Mosaico · assistente de IA",
    segment: "SaaS e IA",
    description: "Página de um assistente de IA: abertura em tela cheia sobre foto escura de paisagem, título grande à esquerda, apoiadores, três cenas de produto em cartões e casos de uso em abas.",
    tags: ["saas","ia","escuro","produto"],
    Component: Mosaico,
    reference: { name: "Mosa AI", url: "https://mosa-ai-v1.21st.app", note: "Demonstração pública no 21st.dev: abertura, linha de apoiadores, cenas de produto e casos de uso lidos no navegador." },
    direction: "Preto #0a0b0c, painéis #131517, linhas rgba(255,255,255,.1). Títulos leves, rótulos mono em caixa alta e botões retos, um branco e um de vidro.",
    outline: ["Abertura de tela cheia com foto, título, dois botões e apoiadores","Apresentando o Mensagem: 3 cartões de cena (automação, escrita, foco)","Casos de uso em 4 abas com exemplo de pedido","Chamada final e rodapé"],
    behaviors: ["As abas de casos de uso funcionam com clique e setas do teclado.","O cursor do rascunho pisca (parado com movimento reduzido).","Cartões entram em sequência."],
    images: "public/fotos/premium/lago-alpino-noite na abertura; cenas em CSS.",
    checklist: ["Quem apoia é fictício e deve ser trocado","Exemplo de pedido real em cada caso"],
  }),
  replica({
    id: "funil-crm",
    name: "Funil · painel de CRM",
    segment: "Painel",
    description: "Painel de CRM com funil de oportunidades: barra lateral de registros, filtro por responsável e quadro kanban em cinco colunas com valor, empresa, data e responsável; cartões mudam de coluna e as somas se atualizam.",
    tags: ["painel","crm","kanban","dashboard"],
    Component: Funil,
    reference: { name: "AI CRM dashboard", url: "https://21st.dev/@larsen66/templates/ai-crm-dashboard", note: "Imagem de capa da página do template no 21st.dev (barra lateral, colunas e cartões); o template não tem demonstração pública, então o comportamento é interpretado." },
    direction: "Claro e denso: fundo #fbfbfa, barra lateral #f5f5f3, linhas #ebebe8, texto de 13 px e um ponto colorido por etapa (cinza, azul, âmbar, vermelho, verde).",
    outline: ["Barra lateral: A seguir, Tarefas, Conversas, Registros, Listas","Cabeçalho com título, filtro por responsável e total","Cinco colunas: Qualificação, Descoberta, Proposta, Negociação, Ganho","Cartões com nome, empresa, valor, responsável e data"],
    behaviors: ["Cada cartão tem botões para mover à coluna anterior ou seguinte; a soma e a contagem de cada coluna se recalculam.","O filtro por responsável recalcula tudo.","Mudança de coluna é anunciada num aria-live."],
    images: "Avatares de public/fotos/pessoas.",
    checklist: ["Estado vazio da coluna","Valores em reais com separador de milhar"],
  }),
  replica({
    id: "plano-pilates",
    name: "Plano · estúdio de pilates",
    segment: "Fitness",
    description: "Estúdio de pilates: aulas em linhas finas, seletor de dias da semana e tabela de horários com filtros por aula e professora e reserva que muda o estado da linha.",
    tags: ["fitness","agenda","estúdio","reserva"],
    Component: Plano,
    reference: { name: "Forma pilates studio", url: "https://21st.dev/@larsen66/templates/forma-pilates-studio", note: "Imagem de capa da página do template no 21st.dev (lista de aulas e agenda semanal com dia ativo em verde); o template não tem demonstração pública no link usado." },
    direction: "Branco, tinta #1b1c1a, cinza #7b7d78 e um verde-sálvia #a9bf8e só no dia ativo e nos botões. Títulos leves, linhas finas e cantos redondos.",
    outline: ["Cabeçalho com marca e botão de reserva","Abertura com título leve e foto larga","Aulas: 4 linhas com seta","Próximas aulas: dias da semana, filtros e tabela","Rodapé"],
    behaviors: ["Os sete dias são abas (setas do teclado trocam de dia).","Filtros por aula e por professora; sem resultado mostra um estado vazio.","Reservar muda o botão e desconta uma vaga; aula lotada vira lista de espera."],
    images: "public/fotos/colecoes/fitness.",
    checklist: ["Política de cancelamento visível","Vagas atualizadas ao reservar"],
  }),
  replica({
    id: "prancha-skate",
    name: "Prancha · loja de shapes de skate",
    segment: "Comércio",
    description: "Loja de shapes: tela de entrada com porcentagem, shape preto com filete dourado flutuando sobre a marca em pincelada, troca de cor, botão veja na parede e sacola.",
    tags: ["loja","skate","produto","carregamento"],
    Component: Prancha,
    reference: { name: "Slab skate shop", url: "https://skateboard-shop-e-commerce-landing-page-v2.21st.app", note: "Demonstração pública no 21st.dev: entrada com contador, shape sobre a marca gigante e card do produto lidos no navegador." },
    direction: "Fundo rosado #faeeee, tinta #161616 e a marca em itálico preto 900 com rosa translúcido. Rótulos pequenos em caixa alta e botões retos.",
    outline: ["Entrada com contador de 000% a 100%","Topo com marca, links e sacola","Shape flutuando sobre a marca gigante","Vitrine: quadro do shape, nome, preço e cores","Frete, lixa e troca"],
    behaviors: ["O contador sobe até 100% e então revela a página (direto com movimento reduzido).","O shape flutua; trocar a cor atualiza o desenho, o nome e o preço.","Veja na parede reduz o shape e muda o fundo."],
    images: "Shape em SVG próprio; sem fotos.",
    checklist: ["Medidas do shape e tabela de truques","Prazo de entrega por região"],
  }),
  replica({
    id: "rolo-app-camera",
    name: "Rolo · app de câmera de filme",
    segment: "Landing de produto",
    description: "Landing de um app de câmera de 36 poses: entrada com número em pontos, título condensado laranja, seletor de filme que muda a câmera, álbum por QR e um assistente de três passos para criar o rolo.",
    tags: ["landing","app","câmera","escuro"],
    Component: Rolo,
    reference: { name: "Shutter Roll", url: "https://film-camera-app-scroll-landing-page-v1.21st.app", note: "Demonstração pública no 21st.dev: carregamento em pontos, seletor de filme, álbum e assistente de nome do rolo lidos no navegador." },
    direction: "Oliva escuro em degradê (#5a5c3a para #2e2f20), laranja #f5a524 e branco. Títulos condensados em caixa alta; números em pontos.",
    outline: ["Entrada com número 01 a 36 em pontos","Abertura Mire. Clique. Guarde.","Seletor de filme e celular com visor","Uma leitura, a turma toda: álbum por QR","Dê um nome ao rolo: assistente de 3 passos","Chamada final"],
    behaviors: ["O contador em pontos sobe até 36 e libera a página.","Escolher um filme (clique ou setas) muda a cor do visor e a nota.","O assistente de 3 passos confirma no lugar."],
    images: "Sem fotos: visor, QR e números em CSS.",
    checklist: ["Política de privacidade do álbum","Quem pode ver o rolo antes de revelar"],
  }),
  replica({
    id: "planta-portfolio-ia",
    name: "Planta · portfólio de design para IA",
    segment: "Portfólio",
    description: "Portfólio de uma designer de interfaces para IA, todo em azul-tinta: frase de abertura em serifa com ícones e fotos duotone no texto, etiquetas de arquivo, rótulos de agentes, seções com § e interruptor de trama.",
    tags: ["portfólio","ia","duotone","tipografia"],
    Component: Planta,
    reference: { name: "Synapse Folio", url: "https://ai-designer-blueprint-portfolio-template-v1.21st.app", note: "Demonstração pública no 21st.dev: abertura com ícones e imagens no texto, etiquetas de arquivo, seções § e vagas de projeto lidas no navegador." },
    direction: "Branco-azulado #f6f6fc e azul-tinta #2a3ca8 em tudo (texto, linhas, imagens duotone). Serifa leve enorme na abertura e rótulos mono pequenos.",
    outline: ["Barra com nome, pular abertura e hora","Frase de abertura com ícone e foto dentro do texto","Duas imagens com etiqueta de arquivo e rótulo de agente","Em essência: afirmação em caixa alta","§01 Trabalhos selecionados: 3 vagas","§02 Clientes"],
    behaviors: ["Interruptor liga e desliga a trama de projeto ao fundo.","As linhas de projeto invertem para azul ao passar o mouse.","Fotos duotone por CSS (cinza multiplicado por azul)."],
    images: "Fotos de public/fotos/premium em duotone azul.",
    checklist: ["Texto alternativo das imagens duotone","Contraste do azul sobre branco conferido"],
  }),
  replica({
    id: "prensa-editora",
    name: "Prensa · catálogo de uma editora",
    segment: "Editorial",
    description: "Catálogo de uma editora de livros: barra mono com colchetes, grade de capas tipográficas que levantam ao passar o mouse, filtro por tema e painel do livro com preço e carrinho.",
    tags: ["editorial","livros","catálogo","mono"],
    Component: Prensa,
    reference: { name: "Stripe Press", url: "https://press.stripe.com", note: "Site público: lista de lançamentos, rótulos entre colchetes e grade de capas lidos no navegador; títulos, capas e textos aqui são inventados." },
    direction: "Papel #f1eee7 e tinta #171717. Rótulos mono em caixa alta com colchetes, títulos em serifa e capas em cores sólidas com tipografia grande.",
    outline: ["Barra com marca, lançamentos e carrinho","Título em serifa e filtros por tema","Grade de capas (12 livros) com título e preço","Painel do livro com sinopse e carrinho"],
    behaviors: ["Capas levantam no hover e no foco.","O filtro por tema recalcula a grade.","O painel é um diálogo que fecha com Esc."],
    images: "Capas desenhadas em CSS; sem fotos.",
    checklist: ["Painel com foco e Esc","Preço e autor em texto na capa e abaixo dela"],
  }),
  replica({
    id: "pluma-estudio-3d",
    name: "Pluma · estúdio criativo em cenas 3D",
    segment: "Agência 3D",
    description: "Estúdio em cenas de tela cheia: piso em grade em perspectiva, mascote lustrosa que segue o ponteiro, letras extrudadas, navegação por pontos e teclado e cena final com formulário.",
    tags: ["agência","3d","cenas","css 3d"],
    Component: Pluma,
    reference: { name: "Kora, 3D creative agency", url: "https://kora-3d-agency.vercel.app/", note: "Demonstração pública do template: cenas, botão Explorar, navegação por pontos e cena final escura lidos no navegador. O original usa Three.js; esta réplica usa CSS 3D e SVG." },
    direction: "Roxo escuro #150b2e, grade lilás em perspectiva, mascote em degradê lilás e letras brancas extrudadas por sombras. Rótulos pequenos em caixa alta com espaçamento largo.",
    outline: ["Cena 1: abertura com letras gigantes, mascote e Explorar","Cena 2: trabalhos em três cartões","Cena 3: método em três passos","Cena 4: contato com forma iridescente e formulário"],
    behaviors: ["A mascote e as letras se movem com o ponteiro (parallax).","Pontos, setas e Page Up/Down trocam de cena.","O formulário confirma no lugar."],
    images: "Mascote e letras em SVG e CSS próprios.",
    checklist: ["Navegação por teclado entre as cenas","Movimento do ponteiro respeita movimento reduzido"],
  }),
]

export const siteTemplates: SiteTemplate[] = [...replicas]

export const siteSegments = [...new Set(siteTemplates.map((s) => s.segment))]
/** Seções de uma página: a inicial usa `sections`; as internas ganham o menu e o rodapé do site. */
export function pageSections(site: SiteTemplate, page: string): string[] {
  const inner = site.inner?.[page]
  if (!inner) return site.sections
  return ['navigation-bars', ...inner, 'footer-sections']
}
export const getSite = (id: string) => siteTemplates.find((s) => s.id === id)
