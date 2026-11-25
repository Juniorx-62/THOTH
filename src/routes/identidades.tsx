import { createFileRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { Page, PageHeader } from '~/components/app/PageHeader'
import { Badge, Button, EmptyState, Input, Skeleton } from '~/components/ui'
import { privateHead } from '~/features/seo/page-heads'
import { cn } from '~/lib/utils'

export const Route = createFileRoute('/identidades')({
  head: () => privateHead('Identidades visuais em teste', '/identidades', 'Três direções visuais aplicadas à mesma interface, para comparação lado a lado.'),
  staticData: { crumb: 'Identidades', trail: [{ label: 'Ferramentas' }] },
  component: IdentitiesPage,
})

type Id = 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j' | 'k' | 'l'
const identities: { id: Id; name: string; tagline: string; role: string; base: 'dark' | 'light' }[] = [
  { id: 'g', name: 'G · Escriba', tagline: 'Pergaminho e tinta, títulos serifados, régua graduada e cinábrio só em seleção. Estrutura editorial, sem textura de enfeite.', role: 'Padrão recomendado', base: 'light' },
  { id: 'h', name: 'H · Lima', tagline: 'Lima, verde-floresta e menta. Energia fresca, texto sempre em verde-escuro.', role: 'Descoberta e exploração', base: 'light' },
  { id: 'i', name: 'I · Violeta e amarelo', tagline: 'Violeta profundo com amarelo como ação. Contraste máximo e ousadia.', role: 'Marca com personalidade', base: 'dark' },
  { id: 'j', name: 'J · Ciano e rosa', tagline: 'Ciano gelado com rosa vivo na ação. Leve, jovem e muito legível.', role: 'Uso amigável', base: 'light' },
  { id: 'k', name: 'K · Magenta e preto', tagline: 'Preto puro, branco e um magenta só. Radical e sem enfeite.', role: 'Impacto e foco', base: 'dark' },
  { id: 'l', name: 'L · Laranja vivo', tagline: 'Laranja-vermelho, branco e preto. Direto, quente e de alto contraste.', role: 'Ação e energia', base: 'light' },
  { id: 'a', name: 'A · Editorial', tagline: 'Grafite, marfim e violeta. Títulos com serifa, cantos quase retos, contraste controlado.', role: 'Documentação e leitura longa', base: 'dark' },
  { id: 'b', name: 'B · Clara', tagline: 'Areia, carvão e verde ácido. Cantos generosos, leve e próxima; energia só no que se pode clicar.', role: 'Descoberta e exploração', base: 'light' },
  { id: 'd', name: 'D · Ouro moderno', tagline: 'Tinta quente com ouro na ação e violeta de apoio. Sofisticação com calor.', role: 'Marca e apresentação', base: 'dark' },
  { id: 'e', name: 'E · Aurora', tagline: 'Tinta violeta com brilho de aurora e menta de apoio. Profundidade e foco no escuro.', role: 'Uso imersivo, tema escuro', base: 'dark' },
  { id: 'f', name: 'F · Neutro suave', tagline: 'Pedra quente, violeta contido e ouro queimado. Acolhedor e atemporal.', role: 'Leitura confortável', base: 'light' },
  { id: 'c', name: 'C · Técnica', tagline: 'Preto azulado, branco e ciano. Cantos retos, bordas nítidas, ar de ferramenta.', role: 'Precisão e produtividade', base: 'dark' },
]

const swatches: [string, string][] = [
  ['ação', '--color-primary'],
  ['seleção', '--color-accent'],
  ['série 3', '--color-chart-3'],
  ['série 4', '--color-chart-4'],
  ['sucesso', '--color-success'],
  ['aviso', '--color-warning'],
  ['erro', '--color-error'],
  ['info', '--color-info'],
]

const rows = [
  { name: 'Botão', kind: 'Ação', status: 'Testado' },
  { name: 'Tabela', kind: 'Dados', status: 'Cadastrado' },
  { name: 'Barra lateral', kind: 'Navegação', status: 'Cadastrado' },
]

function Frame({ id, name, tagline, role, base }: (typeof identities)[number]) {
  const [theme, setTheme] = useState<'dark' | 'light'>(base)
  const [selected, setSelected] = useState(0)
  return (
    <section aria-label={name} className="min-w-0 overflow-hidden rounded-xl border border-border-strong">
      <header className="flex items-start justify-between gap-3 border-b border-border bg-surface p-4" data-identity={id} data-theme={theme}>
        <div className="min-w-0">
          <h2 className="text-base font-semibold text-fg">{name}</h2>
          <p className="mt-1 text-sm text-fg-muted">{tagline}</p>
          <p className="mt-1 text-xs text-fg-subtle">Indicada para: {role}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-1.5">
          <Button size="sm" variant="outline" aria-pressed={theme === 'light'} onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? 'Ver claro' : 'Ver escuro'}
          </Button>
          <Button size="sm" variant="secondary" onClick={() => applyIdentity(id)}>Aplicar no app</Button>
        </div>
      </header>

      <div data-identity={id} data-theme={theme} className="grid min-h-[460px] grid-cols-[132px_1fr] bg-background text-fg">
        <nav aria-label={`Menu de exemplo ${name}`} className="flex flex-col gap-0.5 border-r border-border bg-background-subtle p-2 text-sm">
          <span className="inscription px-2 pb-2 pt-1 text-fg-subtle">THOTH</span>
          {['Componentes', 'Animações', 'Modelos', 'Favoritos'].map((l, i) => (
            <button
              key={l}
              type="button"
              aria-current={i === 0 ? 'page' : undefined}
              className={cn(
                'rounded-md px-2 py-1.5 text-left focus-visible:outline-2 focus-visible:outline-ring',
                i === 0 ? 'bg-muted text-fg shadow-[inset_2px_0_0_var(--color-accent)]' : 'text-fg-muted hover:bg-muted hover:text-fg',
              )}
            >
              {l}
            </button>
          ))}
        </nav>

        <div className="flex min-w-0 flex-col gap-5 p-4">
          <div className="flex items-end justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-2xl font-semibold tracking-tight">Componentes</h3>
              <p className="text-sm text-fg-muted">Peças prontas para copiar e adaptar.</p>
            </div>
            <Button size="sm">Novo recurso</Button>
          </div>

          <Input placeholder="Buscar peças…" aria-label={`Buscar (${name})`} />

          <table className="w-full text-left text-sm">
            <thead className="text-xs text-fg-subtle">
              <tr className="border-b border-border">
                <th className="py-2 font-medium">Peça</th>
                <th className="py-2 font-medium">Tipo</th>
                <th className="py-2 text-right font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={r.name} className="border-b border-border">
                  <td className="p-0">
                    <button
                      type="button"
                      aria-pressed={selected === i}
                      onClick={() => setSelected(i)}
                      className={cn('w-full py-2 text-left hover:text-accent focus-visible:outline-2 focus-visible:outline-ring', selected === i && 'font-semibold text-accent')}
                    >
                      {r.name}
                    </button>
                  </td>
                  <td className="py-2 text-fg-muted">{r.kind}</td>
                  <td className="py-2 text-right">
                    <Badge tone={r.status === 'Testado' ? 'success' : 'neutral'}>{r.status}</Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="flex flex-wrap gap-2">
            <Button size="sm">Copiar código</Button>
            <Button size="sm" variant="secondary">Cancelar</Button>
            <Button size="sm" variant="ghost">Detalhes</Button>
            <Button size="sm" variant="destructive">Excluir</Button>
            <Button size="sm" disabled>Indisponível</Button>
          </div>

          <div role="alert" className="rounded-md border border-error/40 bg-error/10 px-3 py-2 text-sm text-fg">
            Não foi possível salvar. Verifique a conexão e tente de novo.
          </div>

          <div className="flex flex-col gap-2" aria-label="Carregando">
            <Skeleton className="h-3 w-2/3" />
            <Skeleton className="h-3 w-1/2" />
          </div>

          <div aria-label="Paleta" role="group" className="flex flex-col gap-1.5">
            <span className="inscription text-fg-subtle">Paleta</span>
            <div className="flex flex-wrap gap-1.5 text-[11px] text-fg-muted">
              {swatches.map(([label, v]) => (
                <span key={label} className="flex items-center gap-1">
                  <span aria-hidden className="size-3.5 rounded-sm border border-border-strong" style={{ background: `var(${v})` }} />
                  {label}
                </span>
              ))}
            </div>
          </div>

          <EmptyState variant="compact" title="Nenhum favorito ainda" description="Marque uma peça com a estrela para encontrá-la aqui." />
        </div>
      </div>
    </section>
  )
}

function applyIdentity(id: Id | 'atual') {
  localStorage.setItem('thoth.identity', id)
  if (id === 'atual') delete document.documentElement.dataset.identity
  else document.documentElement.dataset.identity = id
}

function IdentitiesPage() {
  return (
    <Page wide>
      <PageHeader
        eyebrow="Direção visual"
        title="Identidades em teste"
        description="A mesma interface, com os mesmos componentes reais do THOTH, em três linguagens independentes. Teste foco com Tab, alterne claro e escuro e aplique no app inteiro para ver nas outras telas."
        actions={<Button variant="outline" onClick={() => applyIdentity('atual')}>Voltar à identidade atual</Button>}
      />
      <div className="grid gap-4 xl:grid-cols-3">
        {identities.map((i) => (
          <Frame key={i.id} {...i} />
        ))}
      </div>
      <p className="mt-4 max-w-3xl text-sm text-fg-muted">
        Cada identidade tem duas cores de marca com papéis distintos (ação e seleção), séries de apoio para dados e as cores de estado; neutros com matiz próprio sustentam o resto. O destaque continua reservado a ação, seleção e feedback. Contraste AA conferido por <code>node scripts/check-identities.mjs</code>.
      </p>
    </Page>
  )
}
