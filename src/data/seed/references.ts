import type { Reference } from '../types'

/**
 * Starter references so the Inspiration Board is useful on first run.
 * Flagged `seeded` — Settings → Data can remove them in one click.
 */
const seed: Array<Omit<Reference, 'createdAt' | 'updatedAt' | 'seeded'>> = [
  {
    id: 'seed-linear',
    title: 'Linear: interface do produto',
    url: 'https://linear.app',
    category: 'product-ui',
    tags: ['tema escuro', 'densidade', 'atalhos de teclado'],
    description: 'Ferramenta de gestão de tarefas cuja interface é referência em telas densas, feitas para usar pelo teclado.',
    notes: 'Observe como o texto secundário, as bordas finas e a letra de 13 px continuam legíveis mesmo com muita informação na tela.',
  },
  {
    id: 'seed-geist',
    title: 'Geist Design System',
    url: 'https://vercel.com/geist/introduction',
    category: 'design-system',
    tags: ['tokens', 'tipografia', 'documentação'],
    description: 'O sistema de design público da Vercel: escalas de cor, tipografia e orientações para componentes.',
    notes: 'Bom modelo de como documentar as escalas de tokens ao lado dos componentes funcionando.',
  },
  {
    id: 'seed-raycast',
    title: 'Raycast: paleta de comandos',
    url: 'https://www.raycast.com',
    category: 'product-ui',
    tags: ['paleta de comandos', 'busca', 'atalhos'],
    description: 'Inicializador de aplicativos construído em torno de uma paleta de comandos. Ótima referência de navegação que começa pela busca.',
    notes: 'Referência para agrupar resultados, mostrar atalhos e decidir o que exibir quando a busca (⌘K) ainda está vazia.',
  },
  {
    id: 'seed-stripe-docs',
    title: 'Stripe Docs',
    url: 'https://docs.stripe.com',
    category: 'documentation',
    tags: ['documentação', 'exemplos de código', 'navegação'],
    description: 'Documentação com texto e código lado a lado, troca de linguagem de programação e links diretos para cada seção.',
    notes: 'Vale copiar os painéis de código fixos que acompanham o texto durante a rolagem no computador.',
  },
  {
    id: 'seed-motion',
    title: 'Documentação do Motion',
    url: 'https://motion.dev/docs/react',
    category: 'motion',
    tags: ['animação', 'molas', 'react'],
    description: 'Documentação oficial da biblioteca de animação que o THOTH usa: molas, layout e gestos.',
    notes: 'Consulte antes de criar uma animação nova em Animações: opções de transição e suporte a movimento reduzido.',
  },
  {
    id: 'seed-apg',
    title: 'WAI-ARIA Authoring Practices',
    url: 'https://www.w3.org/WAI/ARIA/apg/patterns/',
    category: 'accessibility',
    tags: ['acessibilidade', 'teclado', 'padrões'],
    description: 'Padrões do W3C para componentes acessíveis: menus, abas, buscas com lista, diálogos e listas de opções.',
    notes: 'A referência oficial para o uso pelo teclado em todos os componentes do THOTH.',
  },
  {
    id: 'seed-supabase',
    title: 'Supabase: painel de administração',
    url: 'https://supabase.com/dashboard',
    category: 'product-ui',
    tags: ['tabelas', 'administração', 'tema escuro'],
    description: 'Painel de administração de banco de dados, com tabelas, painéis laterais e formulários de configuração complexos.',
    notes: 'Referência para edição de tabelas e páginas de configuração com muitos campos agrupados.',
  },
  {
    id: 'seed-framer',
    title: 'Framer: animações do site',
    url: 'https://www.framer.com',
    category: 'motion',
    tags: ['rolagem', 'entrada', 'landing page'],
    description: 'Site de divulgação com revelações discretas ligadas à rolagem e transições suaves entre as seções.',
    notes: 'Repare na curva de aceleração e no intervalo entre os itens: entram rápido e sem quicar.',
  },
]

export function referenceSeed(): Reference[] {
  const base = Date.parse('2026-11-01T09:00:00.000Z')
  return seed.map((r, i) => {
    const stamp = new Date(base - i * 36e5 * 7).toISOString()
    return { ...r, createdAt: stamp, updatedAt: stamp, seeded: true }
  })
}
