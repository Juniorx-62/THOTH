# Padrões das telas do THOTH

Tirados das telas de `src/catalog/layouts/screens/` (25 em 17/11/2026, mais 31 telas de seções de site em 21/11/2026). Abra a tela citada antes de imitar.

## Pontos de quebra (container queries do Tailwind 4)

A raiz da tela tem `@container`; as variantes respondem à largura dela.

| Variante | Largura mínima | Uso típico nas telas |
| --- | --- | --- |
| `@md:` | 448 px | dois campos lado a lado |
| `@xl:` | 576 px | grades de 2 colunas pequenas |
| `@2xl:` | 672 px | listas viram tabelas, eventos aparecem nas células |
| `@3xl:` | 768 px | barra lateral fixa, cabeçalho completo, 2 colunas de conteúdo |
| `@4xl:` | 896 px | resumo lateral (pagamento, agendamento) |
| `@5xl:` | 1024 px | 3 colunas, painéis lado a lado |

As medidas aparecem em px no `grid` da definição ("resumo de 300 px a partir de 896 px").

## Esqueleto de uma tela

```tsx
import { useId, useMemo, useState } from 'react'
import { Button } from '../../components/button/Button'
import { TextField } from '../../components/input/Input'
import { EmptyState } from '../../components/empty-state/EmptyState'

/* Dados de exemplo (fictícios). Datas são fixas, nunca new Date() na renderização (SSR e hidratação). */
const pedidos = [
  { id: 'P-1042', cliente: 'Ana Souza', data: '14/11/2026', total: 389.9 },
  { id: 'P-1043', cliente: 'Rafael Lima', data: '15/11/2026', total: 1240 },
]
const money = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function PedidosLayout() {
  const titleId = useId()
  const [query, setQuery] = useState('')
  const visible = useMemo(() => pedidos.filter((p) => p.cliente.toLowerCase().includes(query.toLowerCase())), [query])
  return (
    <div className="@container min-h-full bg-background text-fg">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-3 @3xl:px-6">
        <h1 id={titleId} className="text-xl font-semibold">Pedidos</h1>
        <Button onClick={() => console.log('novo pedido')}>Novo pedido</Button>
      </header>
      <main className="flex flex-col gap-4 p-4 @3xl:p-6">
        <TextField label="Buscar pedidos" value={query} onChange={(e) => setQuery(e.target.value)} />
        {visible.length ? (
          <ul aria-labelledby={titleId} className="flex flex-col gap-2">
            {visible.map((p) => (
              <li key={p.id} className="flex justify-between gap-3 rounded-xl border border-border bg-surface p-4 text-sm">
                <span>{p.cliente} · {p.data}</span>
                <span className="tabular-nums">{money(p.total)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState title="Nenhum pedido encontrado" description="Tente outro nome ou limpe a busca." />
        )}
      </main>
    </div>
  )
}
```

## Telas para imitar

| Precisa de | Veja |
| --- | --- |
| Moldura de app com barra lateral recolhível e painel no celular | `AppShell.tsx` |
| Lista e detalhe, navegação por setas, um painel por vez no celular | `MasterDetail.tsx`, `Inbox.tsx` |
| Fluxo em etapas com validação e resumo lateral | `Booking.tsx`, `Checkout.tsx`, `CancelSubscription.tsx` |
| Painel com indicadores, gráfico e atividade | `Dashboard.tsx`, `Analytics.tsx` |
| Tabela administrativa com filtros, seleção e paginação | `AdminTable.tsx`, `Users.tsx`, `OrderHistory.tsx` |
| Formulário longo com alterações não salvas | `Settings.tsx`, `Forms.tsx`, `Profile.tsx` |
| Entrada e cadastro | `Auth.tsx` |
| Quadro de tarefas com arrastar e alternativa por teclado | `TaskBoard.tsx` |
| Calendário mensal | `MonthCalendar.tsx` |
| Página de apresentação, depoimentos, grade bento | `LandingPage.tsx`, `Testimonials.tsx`, `BentoGrid.tsx` |
| Loja (produto) e preços | `ProductPage.tsx`, `Pricing.tsx` |
| Páginas de erro e estados da tela | `ErrorPages.tsx` |
| Permissões em matriz | `Permissions.tsx` |
| Primeiros passos | `Onboarding.tsx` |
| Seção de site em três variações (seletor no topo, cada variação exportada sozinha) | `HeroSections.tsx` e as outras telas de `registry-sections.ts` |

## Seções de site (`registry-sections.ts`)

As telas de seções de site (destaque, recursos, preços, rodapés, contato…) seguem um formato próprio: o `export default` só monta `SectionVariants` com três variações, e cada variação é um componente exportado com nome, com `@container` na raiz, para quem quiser copiar só uma. As peças que elas dividem ficam em `src/catalog/layouts/sections.tsx` (listado em `files` pelo `withSections` do registro):

| Peça | Para quê |
| --- | --- |
| `SectionVariants`, `SectionHeading`, `BrandMark` | seletor de variações, título de seção, marca fictícia |
| `Marquee`, `useAutoplay` + `ProgressLine`, `PauseButton` | faixas infinitas e passeios automáticos que param fora da tela, com o mouse ou o foco, com o botão de pausa e com movimento reduzido |
| `CountUp`, `RollingNumber` | números que contam ao aparecer e dígitos que rolam a cada mudança; servidor e leitores de tela recebem o número final |
| `useScrollSpy`, `scrollToElement`, `scrollParent` | seção lida e rolagem até ela, dentro da moldura da prévia ou na página |
| `brl`, `int`, `cx`, `useIsoLayoutEffect` | formatos em pt-BR e utilitários |

## Definição

```ts
defineLayout({
  id: 'historico-de-pedidos',
  name: 'Nome em português',
  description: 'O que a tela resolve e o que ela tem, em uma ou duas frases.',
  category: 'Loja',                       // um texto de layoutCategories
  tags: ['pedidos', 'histórico', 'filtros'],
  addedAt: '2026-11-18T10:00:00Z',
  grid: 'Coluna de até 896 px · detalhes em 2 colunas a partir de 768 px',
  structure: [
    { name: 'Cabeçalho', detail: 'Título, busca e ação principal; no celular, a busca ocupa a linha de baixo.' },
    { name: 'Lista', detail: 'Pedidos com situação e total; vazia, mostra como limpar o filtro.' },
  ],
  Component: Pedidos,
  files: [{ name: 'Pedidos.tsx', path: 'layouts/screens/Pedidos.tsx' }],
})
```

## Funcionamento real (o que a revisão vai testar)

- Busca e filtros mudam a lista e mostram o número de resultados; sem resultado, estado vazio com o próximo passo.
- Formulários validam ao enviar, com o erro embaixo do campo (texto + ícone + `aria-invalid`), e mostram confirmação no lugar do formulário ou num aviso.
- Ações destrutivas pedem confirmação (componente `confirm`); ações demoradas mostram carregando.
- Seleção em tabelas tem "selecionar todos" com estado parcial e ações em lote.
- Navegação interna (abas, etapas, anterior e próximo) mantém o foco num lugar previsível.
- Nada simula métricas de quem usa o THOTH: os números são da empresa fictícia da demo.
