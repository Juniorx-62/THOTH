import { useId, useMemo, useRef } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { TableOfContents, type TocItem } from './TableOfContents'
import { useThumbnail } from '../sidebar/use-thumbnail'

interface TocDemoProps {
  variant: 'rail' | 'highlight'
  nested: boolean
  offset: number
  title: string
  compact: boolean
}

interface Section {
  slug: string
  title: string
  level: 2 | 3
  body: string[]
}

const article: Section[] = [
  {
    slug: 'visao-geral',
    title: 'Visão geral',
    level: 2,
    body: [
      'O Pix cai na conta em poucos segundos, a qualquer hora, inclusive em fins de semana e feriados. Este guia mostra como criar cobranças, acompanhar os pagamentos e devolver valores quando for preciso.',
      'Tudo o que você faz aqui também funciona pelo aplicativo no celular, com as mesmas regras e os mesmos limites.',
    ],
  },
  {
    slug: 'antes-de-comecar',
    title: 'Antes de começar',
    level: 2,
    body: ['Para receber, sua conta precisa estar verificada e ter pelo menos uma chave Pix cadastrada. A verificação leva até um dia útil.'],
  },
  {
    slug: 'cadastre-uma-chave',
    title: 'Cadastre uma chave Pix',
    level: 3,
    body: [
      'A chave pode ser o CNPJ, um e-mail, um número de celular ou uma chave aleatória. Para empresas, o CNPJ é a opção que os clientes reconhecem com mais facilidade.',
      'Você pode ter até 20 chaves por conta e trocar a chave principal quando quiser.',
    ],
  },
  {
    slug: 'ative-os-avisos',
    title: 'Ative os avisos',
    level: 3,
    body: ['Ligue os avisos por e-mail ou no celular para saber de cada pagamento assim que ele for confirmado, sem precisar abrir o painel.'],
  },
  {
    slug: 'criar-uma-cobranca',
    title: 'Criar uma cobrança',
    level: 2,
    body: ['Existem dois tipos de cobrança. Escolha de acordo com o momento em que o cliente vai pagar.'],
  },
  {
    slug: 'cobranca-imediata',
    title: 'Cobrança imediata',
    level: 3,
    body: [
      'Gera um QR Code que vale por 24 horas. É a melhor opção para vendas no balcão, entregas e pedidos feitos por mensagem.',
      'O valor pode ser fixo ou deixado em aberto, para o cliente digitar na hora de pagar.',
    ],
  },
  {
    slug: 'cobranca-com-vencimento',
    title: 'Cobrança com vencimento',
    level: 3,
    body: [
      'Funciona como um boleto: tem data de vencimento, multa e juros. O cliente paga pelo QR Code ou pelo código copia e cola, e você recebe na hora.',
      'Use para mensalidades, aluguéis e serviços cobrados depois da entrega.',
    ],
  },
  {
    slug: 'acompanhar-os-pagamentos',
    title: 'Acompanhar os pagamentos',
    level: 2,
    body: [
      'Na tela Pagamentos, filtre por período e por situação: pago, aguardando ou vencido. Cada linha mostra quem pagou, o valor e o horário da confirmação.',
      'Para conferir o mês, baixe o extrato em planilha. Ele já vem separado por dia, com as taxas de cada operação.',
    ],
  },
  {
    slug: 'devolucoes',
    title: 'Devoluções',
    level: 2,
    body: [
      'Você pode devolver o valor total ou só uma parte em até 90 dias depois do pagamento. A devolução sai da sua conta na hora, e o cliente recebe um aviso do banco dele.',
    ],
  },
  {
    slug: 'perguntas-frequentes',
    title: 'Perguntas frequentes',
    level: 2,
    body: [
      'Existe limite de valor? O limite é definido pelo seu plano e pode ser ajustado no painel, em Configurações.',
      'Posso receber de outra empresa? Sim. O Pix funciona entre pessoas e empresas de qualquer banco.',
    ],
  },
]

function TocDemo({ variant, nested, offset, title, compact }: TocDemoProps) {
  // Unique heading ids, even with several previews on the same page.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const scrollRef = useRef<HTMLDivElement>(null)
  const id = (slug: string) => `${uid}-${slug}`
  const items: TocItem[] = useMemo(
    () => article.filter((s) => nested || s.level === 2).map((s) => ({ id: `${uid}-${s.slug}`, label: s.title, level: s.level })),
    [uid, nested],
  )
  const toc = (collapsible: boolean) => (
    <TableOfContents items={items} container={scrollRef} offset={offset} title={title || 'Nesta página'} variant={variant} collapsible={collapsible} />
  )

  // Library cards are narrow: there, the list goes first, beside the article.
  const [frameRef, thumbnail] = useThumbnail<HTMLDivElement>()
  const layout = thumbnail
    ? 'grid grid-cols-[13rem_minmax(0,1fr)] gap-6'
    : compact
      ? 'flex flex-col gap-3'
      : 'grid gap-3 @2xl:grid-cols-[minmax(0,1fr)_13rem] @2xl:gap-6'

  return (
    <div ref={frameRef} className={thumbnail ? '@container w-[720px] max-w-none' : '@container w-full'}>
      <div className={layout}>
        {thumbnail ? <aside className="pt-1">{toc(false)}</aside> : <div className={compact ? undefined : '@2xl:hidden'}>{toc(true)}</div>}
        <div
          ref={scrollRef}
          tabIndex={0}
          role="region"
          aria-label="Artigo: Como receber pagamentos por Pix"
          className="relative h-[400px] overflow-y-auto rounded-xl border border-border bg-surface focus-visible:outline-2 focus-visible:outline-ring"
        >
          {offset > 0 && (
            <div
              className="sticky top-0 z-10 flex items-center gap-2 border-b border-border rounded-t-[calc(var(--radius-xl)-1px)] bg-surface px-5 text-xs text-fg-subtle @2xl:px-8"
              style={{ height: offset }}
            >
              <span className="truncate">Central de ajuda</span>
              <span aria-hidden>/</span>
              <span className="truncate font-medium text-fg">Pix</span>
            </div>
          )}
          <article className="px-5 pt-6 pb-16 @2xl:px-8">
            <h2 className="text-xl font-semibold tracking-tight text-fg">Como receber pagamentos por Pix</h2>
            <p className="mt-1 text-xs text-fg-subtle">Atualizado em 12/11/2026 · 4 min de leitura</p>
            {article
              .filter((s) => nested || s.level === 2)
              .map((s) => {
                const Heading = s.level === 2 ? 'h3' : 'h4'
                return (
                  <section key={s.slug} className={s.level === 2 ? 'mt-8' : 'mt-5'}>
                    <Heading
                      id={id(s.slug)}
                      className={s.level === 2 ? 'text-lg font-semibold tracking-tight text-fg' : 'text-md font-semibold text-fg'}
                    >
                      {s.title}
                    </Heading>
                    {s.body.map((p) => (
                      <p key={p.slice(0, 24)} className="mt-2 max-w-prose text-sm leading-6 text-fg-muted">
                        {p}
                      </p>
                    ))}
                  </section>
                )
              })}
          </article>
        </div>
        {!compact && !thumbnail && <aside className="hidden pt-1 @2xl:block">{toc(false)}</aside>}
      </div>
    </div>
  )
}

export const tableOfContentsDefinition = defineComponent<TocDemoProps>({
  id: 'table-of-contents',
  name: 'Sumário',
  term: 'Table of contents',
  description:
    'Lista os títulos de um texto longo e destaca a seção que está sendo lida enquanto você rola. Um clique leva até o título com rolagem suave, e os subtítulos aparecem recuados.',
  category: 'navigation',
  tags: ['índice', 'sumário', 'rolagem', 'âncora', 'artigo', 'documentação', 'scrollspy', 'table of contents'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'TableOfContents.tsx', path: 'components/table-of-contents/TableOfContents.tsx' }],
  reference: { label: 'Bootstrap: Scrollspy, o destaque da seção visível', url: 'https://getbootstrap.com/docs/5.3/components/scrollspy/' },
  defaultProps: { variant: 'rail', nested: true, offset: 48, title: 'Nesta página', compact: false },
  controls: {
    variant: {
      type: 'segmented',
      label: 'Estilo',
      options: [
        { value: 'rail', label: 'Linha' },
        { value: 'highlight', label: 'Destaque' },
      ],
    },
    nested: { type: 'boolean', label: 'Subtítulos' },
    offset: {
      type: 'number',
      label: 'Cabeçalho fixo',
      min: 0,
      max: 80,
      step: 8,
      unit: 'px',
      description: 'Altura de um cabeçalho que fica parado sobre o texto: os títulos param logo abaixo dele',
    },
    title: { type: 'text', label: 'Título', placeholder: 'Nesta página' },
    compact: { type: 'boolean', label: 'Recolhido', description: 'Um botão mostra a seção atual e abre a lista. É o modo usado em telas estreitas' },
  },
  variants: [
    { name: 'Linha lateral', props: {} },
    { name: 'Destaque', props: { variant: 'highlight' } },
    { name: 'Sem subtítulos', props: { nested: false } },
    { name: 'Recolhido', props: { compact: true } },
    { name: 'Sem cabeçalho fixo', props: { offset: 0 } },
  ],
  layout: 'fill',
  Preview: (props) => <TocDemo {...props} />,
  usage: (p) =>
    `import { TableOfContents, type TocItem } from './TableOfContents'\n\n` +
    `// Os ids são os dos títulos do texto (<h2 id="visao-geral">…)\nconst items: TocItem[] = [\n  { id: 'visao-geral', label: 'Visão geral' },\n  { id: 'antes-de-comecar', label: 'Antes de começar' },\n  { id: 'cadastre-uma-chave', label: 'Cadastre uma chave Pix', level: 3 },\n]\n\n` +
    `// Sem container, o índice acompanha a rolagem da própria página.\n` +
    jsx(
      'TableOfContents',
      { items: raw('items'), container: raw('articleRef'), offset: p.offset, title: p.title, variant: p.variant, collapsible: p.compact },
      { defaults: { offset: 0, title: 'Nesta página', variant: 'rail', collapsible: false } },
    ),
  a11y: [
    'O índice é um <nav> com nome, e o link da seção que está na tela recebe aria-current="location".',
    'Os subtítulos ficam em listas dentro de listas, então o leitor de tela anuncia a hierarquia.',
    'Ao clicar, o foco vai para o título escolhido: quem usa teclado ou leitor de tela continua a leitura dali, sem voltar ao topo.',
    'A rolagem suave é desligada quando o sistema pede movimento reduzido.',
    'No modo recolhido, o botão tem aria-expanded e já diz a seção atual, como “Nesta página: Devoluções”.',
  ],
})
