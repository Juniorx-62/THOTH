import { HugeiconsIcon } from '@hugeicons/react'
import {
  Building03Icon,
  Cardiogram02Icon,
  ChartColumnIcon,
  CreditCardIcon,
  DashboardSpeed02Icon,
  File02Icon,
  FlashIcon,
  LifebuoyIcon,
  Mortarboard02Icon,
  NewsIcon,
  QrCodeIcon,
  ReceiptDollarIcon,
  RepeatIcon,
  ShoppingBag01Icon,
  SourceCodeIcon,
  SparklesIcon,
  Store01Icon,
} from '@hugeicons/core-free-icons'
import type { ReactNode } from 'react'
import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { NavigationMenu, type NavItem } from './NavigationMenu'
import { useThumbnail } from '../sidebar/use-thumbnail'

interface NavMenuDemoProps {
  trigger: 'hover' | 'click'
  openDelay: number
  descriptions: boolean
  icons: boolean
  featured: boolean
  narrow: boolean
  mobileOpen: boolean
}

const buildItems = ({ descriptions, icons, featured }: Pick<NavMenuDemoProps, 'descriptions' | 'icons' | 'featured'>): NavItem[] => {
  const link = (label: string, href: string, description: string, icon: ReactNode, badge?: string) => ({
    label,
    href,
    description: descriptions ? description : undefined,
    icon: icons ? icon : undefined,
    badge,
  })
  return [
    {
      id: 'produto',
      label: 'Produto',
      columns: [
        {
          title: 'Receber',
          links: [
            link('Pix', '#pix', 'Cobranças com QR Code e confirmação na hora.', <HugeiconsIcon icon={QrCodeIcon} aria-hidden />),
            link('Boleto', '#boleto', 'Emita e acompanhe boletos pelo painel.', <HugeiconsIcon icon={ReceiptDollarIcon} aria-hidden />),
            link('Cartão de crédito', '#cartao', 'Parcelamento em até 12 vezes.', <HugeiconsIcon icon={CreditCardIcon} aria-hidden />),
          ],
        },
        {
          title: 'Gerenciar',
          links: [
            link('Assinaturas', '#assinaturas', 'Cobranças que se repetem todo mês.', <HugeiconsIcon icon={RepeatIcon} aria-hidden />),
            link('Notas fiscais', '#notas-fiscais', 'Emissão automática a cada venda.', <HugeiconsIcon icon={File02Icon} aria-hidden />, 'Novo'),
            link('Relatórios', '#relatorios', 'Vendas, taxas e repasses por período.', <HugeiconsIcon icon={ChartColumnIcon} aria-hidden />),
          ],
        },
      ],
      featured: featured
        ? {
            eyebrow: 'Novidade',
            title: 'Pix automático',
            description: 'Cobre mensalidades por Pix sem pedir o pagamento todo mês.',
            href: '#pix-automatico',
            cta: 'Conhecer',
            icon: <HugeiconsIcon icon={FlashIcon} aria-hidden />,
          }
        : undefined,
    },
    {
      id: 'solucoes',
      label: 'Soluções',
      columns: [
        {
          title: 'Por tamanho',
          links: [
            link('Pequenos negócios', '#pequenos-negocios', 'Comece a vender hoje, sem mensalidade.', <HugeiconsIcon icon={Store01Icon} aria-hidden />),
            link('Empresas', '#empresas', 'Várias contas, permissões e suporte dedicado.', <HugeiconsIcon icon={Building03Icon} aria-hidden />),
          ],
        },
        {
          title: 'Por setor',
          links: [
            link('Varejo', '#varejo', 'Loja física e virtual no mesmo caixa.', <HugeiconsIcon icon={ShoppingBag01Icon} aria-hidden />),
            link('Educação', '#educacao', 'Mensalidades e matrículas.', <HugeiconsIcon icon={Mortarboard02Icon} aria-hidden />),
            link('Saúde', '#saude', 'Consultas, exames e convênios.', <HugeiconsIcon icon={Cardiogram02Icon} aria-hidden />),
          ],
        },
      ],
      featured: featured
        ? {
            eyebrow: 'Caso de sucesso',
            title: 'Padaria Pão Dourado',
            description: 'Passou a receber dois dias antes depois de trocar a maquininha pelo Pix.',
            href: '#caso-pao-dourado',
            cta: 'Ler a história',
            icon: <HugeiconsIcon icon={SparklesIcon} aria-hidden />,
            // Decorative: the card text already names the bakery (photo in public/fotos/lugares).
            image: { src: '/fotos/lugares/padaria-paes.webp', alt: '', width: 640, height: 360 },
          }
        : undefined,
    },
    {
      id: 'recursos',
      label: 'Recursos',
      columns: [
        {
          title: 'Aprender',
          links: [
            link('Central de ajuda', '#ajuda', 'Respostas para as dúvidas mais comuns.', <HugeiconsIcon icon={LifebuoyIcon} aria-hidden />),
            link('Blog', '#blog', 'Dicas de gestão e novidades do produto.', <HugeiconsIcon icon={NewsIcon} aria-hidden />),
          ],
        },
        {
          title: 'Para desenvolvedores',
          links: [
            link('Documentação da API', '#api', 'Integre os pagamentos ao seu sistema.', <HugeiconsIcon icon={SourceCodeIcon} aria-hidden />),
            link('Status do sistema', '#status', 'Disponibilidade em tempo real.', <HugeiconsIcon icon={DashboardSpeed02Icon} aria-hidden />),
          ],
        },
      ],
    },
    { id: 'precos', label: 'Preços', href: '#precos' },
  ]
}

const brand = (
  <a
    href="#inicio"
    onClick={(e) => e.preventDefault()}
    className="flex items-center gap-2 rounded-md text-sm font-semibold text-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
  >
    <span aria-hidden className="grid size-7 place-items-center rounded-md bg-primary text-xs font-semibold text-primary-fg">
      I
    </span>
    Ipê Pagamentos
  </a>
)

const actions = (
  <>
    <a
      href="#entrar"
      onClick={(e) => e.preventDefault()}
      className="inline-flex h-8 items-center rounded-md px-3 text-sm font-medium text-fg-muted transition-colors hover:bg-muted hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
    >
      Entrar
    </a>
    <a
      href="#criar-conta"
      onClick={(e) => e.preventDefault()}
      className="inline-flex h-8 items-center rounded-md bg-primary px-3 text-sm font-medium text-primary-fg shadow-xs transition-colors hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      Criar conta grátis
    </a>
  </>
)

function NavMenuDemo({ trigger, openDelay, descriptions, icons, featured, narrow, mobileOpen }: NavMenuDemoProps) {
  // Library cards are narrower than the breakpoint: draw the wide bar with a panel open there.
  const [frameRef, thumbnail] = useThumbnail<HTMLDivElement>()
  const [last, setLast] = useSyncedState<string | null>(null)
  const items = buildItems({ descriptions, icons, featured })
  const labels = new Map(
    items.flatMap((i) => [
      ...(i.href ? [[i.href, i.label] as const] : []),
      ...(i.columns ?? []).flatMap((c) => c.links.map((l) => [l.href, l.label] as const)),
      ...(i.featured ? [[i.featured.href, i.featured.title] as const] : []),
    ]),
  )
  return (
    <div ref={frameRef} className={thumbnail ? 'w-[960px] max-w-none' : narrow ? 'mx-auto w-full max-w-[360px]' : 'w-full'}>
      <div className="overflow-hidden rounded-xl border border-border bg-background shadow-xs">
        <NavigationMenu
          key={`${narrow}-${mobileOpen}-${thumbnail}`}
          // A name of its own: the page already has THOTH's "Principal" navigation.
          aria-label="Menu do site de exemplo"
          defaultOpen={thumbnail ? 'produto' : undefined}
          items={items}
          brand={brand}
          actions={actions}
          trigger={trigger}
          openDelay={openDelay}
          defaultMobileOpen={mobileOpen}
          onNavigate={(href, e) => {
            e.preventDefault()
            setLast(href)
          }}
          className="border-b border-border bg-surface"
        />
        <section className={`flex flex-col items-start gap-3 px-5 py-10 sm:px-8 ${thumbnail ? 'h-[224px] overflow-hidden' : 'min-h-[380px]'}`}>
          <span className="font-mono text-2xs tracking-inscription text-primary-emphasis uppercase">Pagamentos para pequenos negócios</span>
          <h2 className="max-w-lg text-2xl font-semibold tracking-tight text-balance text-fg">Receba por Pix, boleto e cartão em um só lugar</h2>
          <p className="max-w-md text-sm text-fg-muted">Taxa zero no Pix nos três primeiros meses. Sem mensalidade e sem fidelidade.</p>
          <p className="mt-auto text-xs text-fg-subtle" aria-live="polite">
            {last
              ? `Você abriu: ${labels.get(last) ?? last}`
              : trigger === 'hover'
                ? 'Passe o mouse em Produto, ou chegue com o Tab e use ↓, ← → e Esc.'
                : 'Clique em Produto, ou chegue com o Tab e use Enter, ↓, ← → e Esc.'}
          </p>
        </section>
      </div>
    </div>
  )
}

export const navigationMenuDefinition = defineComponent<NavMenuDemoProps>({
  id: 'navigation-menu',
  name: 'Menu de navegação',
  term: 'Navigation menu',
  description:
    'Barra de navegação de um site com painéis que abrem ao passar o mouse ou clicar: colunas de links com descrição e um cartão em destaque. No celular vira um botão de menu com seções em acordeão.',
  category: 'navigation',
  tags: ['menu', 'navegação', 'mega menu', 'cabeçalho', 'site', 'acordeão', 'teclado', 'navigation menu'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [
    { name: 'NavigationMenu.tsx', path: 'components/navigation-menu/NavigationMenu.tsx' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'WAI-ARIA APG: menu de navegação com divulgação', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/examples/disclosure-navigation/' },
  defaultProps: { trigger: 'hover', openDelay: 150, descriptions: true, icons: true, featured: true, narrow: false, mobileOpen: false },
  controls: {
    trigger: {
      type: 'segmented',
      label: 'Abrir com',
      options: [
        { value: 'hover', label: 'Mouse em cima' },
        { value: 'click', label: 'Clique' },
      ],
      description: 'Com o mouse, o clique também abre e fixa o painel',
    },
    openDelay: { type: 'number', label: 'Atraso para abrir', min: 0, max: 600, step: 50, unit: 'ms', description: 'Evita abrir painéis quando o mouse só passa pela barra' },
    descriptions: { type: 'boolean', label: 'Descrições', description: 'Aparecem no menu de computador, numa prévia larga.' },
    icons: { type: 'boolean', label: 'Ícones', description: 'Aparecem no menu de computador, numa prévia larga.' },
    featured: { type: 'boolean', label: 'Cartão em destaque', description: 'Aparece no menu de computador, numa prévia larga.' },
    narrow: { type: 'boolean', label: 'Tela estreita', description: 'Mostra a prévia com 360 px: o menu vira um acordeão' },
    mobileOpen: { type: 'boolean', label: 'Menu aberto', description: 'Só aparece em telas estreitas' },
  },
  variants: [
    { name: 'Painéis completos', props: {} },
    { name: 'Só links', props: { descriptions: false, icons: false, featured: false } },
    { name: 'Abre ao clicar', props: { trigger: 'click' } },
    { name: 'No celular', props: { narrow: true, mobileOpen: true } },
  ],
  layout: 'fill',
  Preview: (props) => <NavMenuDemo {...props} />,
  usage: (p) =>
    `import { HugeiconsIcon } from '@hugeicons/react'\nimport { QrCodeIcon } from '@hugeicons/core-free-icons'\nimport { NavigationMenu, type NavItem } from './NavigationMenu'\nimport { Button } from './Button'\n\n` +
    `const items: NavItem[] = [\n  {\n    id: 'produto',\n    label: 'Produto',\n    columns: [\n      { title: 'Receber', links: [\n        { label: 'Pix', href: '/pix', description: 'Cobranças com QR Code.', icon: <HugeiconsIcon icon={QrCodeIcon} aria-hidden /> },\n      ] },\n    ],\n    featured: { eyebrow: 'Novidade', title: 'Pix automático', href: '/pix-automatico', cta: 'Conhecer' },\n  },\n  { id: 'precos', label: 'Preços', href: '/precos' },\n]\n\n` +
    jsx(
      'NavigationMenu',
      { items: raw('items'), brand: raw('<Logo />'), actions: raw('<Button>Criar conta</Button>'), trigger: p.trigger, openDelay: p.openDelay, current: raw('pathname') },
      { defaults: { trigger: 'hover', openDelay: 150 }, multiline: true },
    ),
  a11y: [
    'Segue o padrão de navegação com divulgação: cada item com painel é um botão com aria-expanded, e o painel tem só links comuns.',
    'Enter ou Espaço abrem e fecham; ↓ abre e leva ao primeiro link; ← → e Home End andam pela barra; ↑ ↓ andam pelos links do painel; Esc fecha e devolve o foco ao item.',
    'O painel fecha quando o foco sai do menu ou quando você clica fora. Com o mouse, ele espera um instante antes de abrir e de fechar, para não piscar quando o ponteiro só passa por cima.',
    'No celular, o botão Menu tem aria-expanded e cada seção do acordeão é um botão que mostra os seus links.',
    'O link da página atual recebe aria-current="page".',
  ],
})
