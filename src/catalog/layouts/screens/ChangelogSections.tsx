import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent, type MouseEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  ArrowDown01Icon,
  ArrowLeft01Icon,
  ArrowRight01Icon,
  ChartColumnIcon,
  CheckmarkCircle02Icon,
  Invoice01Icon,
  Notification01Icon,
  Tick02Icon,
  TransactionIcon,
} from '@hugeicons/core-free-icons'
import { AnimatePresence, motion } from 'motion/react'
import { StatusBadge, type BadgeTone } from '../../components/badge/StatusBadge'
import { Button } from '../../components/button/Button'
import { BrowserFrame } from '../../components/device-frame/DeviceFrame'
import { Field, Input } from '../../components/input/Input'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SectionHeading, SectionVariants, brl, cx, scrollParent, scrollToElement, useScrollSpy } from '../sections'

/* Dados de exemplo (fictícios): as versões da Caderneta, um aplicativo de gestão para pequenos negócios. */

type Kind = 'novo' | 'melhoria' | 'correcao'
type KindFilter = 'tudo' | Kind
const kinds: Kind[] = ['novo', 'melhoria', 'correcao']
const kindLabel: Record<Kind, string> = { novo: 'Novo', melhoria: 'Melhoria', correcao: 'Correção' }
const kindTone: Record<Kind, BadgeTone> = { novo: 'success', melhoria: 'info', correcao: 'warning' }
const kindDot: Record<Kind, string> = { novo: 'bg-success', melhoria: 'bg-info', correcao: 'bg-warning' }
/** "3 novidades", "1 melhoria", "2 correções". */
const kindCount = (k: Kind, n: number) =>
  `${n} ${k === 'novo' ? (n === 1 ? 'novidade' : 'novidades') : k === 'melhoria' ? (n === 1 ? 'melhoria' : 'melhorias') : n === 1 ? 'correção' : 'correções'}`

interface Change {
  kind: Kind
  text: string
}
interface Release {
  version: string
  /** dd/mm/aaaa */
  date: string
  title: string
  changes: Change[]
}

/** Newest first. The history shows the last six; the axis shows the whole year. */
const releases: Release[] = [
  {
    version: '4.2',
    date: '18/11/2026',
    title: 'Cobranças por Pix com lembrete automático',
    changes: [
      { kind: 'novo', text: 'Cobrança por Pix com QR Code e código copia e cola, direto da venda.' },
      { kind: 'novo', text: 'Lembrete por e-mail e SMS dois dias antes do vencimento, sem você precisar lembrar.' },
      { kind: 'novo', text: 'Painel de recebíveis com o que entra nas próximas quatro semanas.' },
      { kind: 'melhoria', text: 'A conciliação reconhece os Pix recebidos e marca a venda como paga.' },
      { kind: 'melhoria', text: 'O relatório de vendas abre duas vezes mais rápido em meses com mais de mil vendas.' },
      { kind: 'correcao', text: 'O desconto em porcentagem arredondava os centavos para cima.' },
    ],
  },
  {
    version: '4.1',
    date: '28/10/2026',
    title: 'Estoque por variação e etiquetas de frete',
    changes: [
      { kind: 'novo', text: 'Estoque por tamanho e cor, com aviso quando uma variação está acabando.' },
      { kind: 'novo', text: 'Etiqueta de frete gerada a partir do pedido, pronta para imprimir.' },
      { kind: 'melhoria', text: 'A busca de produtos encontra o item pelo código de barras.' },
      { kind: 'correcao', text: 'Pedidos cancelados ainda entravam no total do dia.' },
    ],
  },
  {
    version: '4.0',
    date: '30/09/2026',
    title: 'Nova tela inicial e tema escuro',
    changes: [
      { kind: 'novo', text: 'Tela inicial com o saldo do dia, as contas da semana e as últimas vendas.' },
      { kind: 'novo', text: 'Tema escuro, que acompanha o ajuste do celular ou do computador.' },
      { kind: 'melhoria', text: 'Menus reorganizados: vendas, cobranças e despesas a um toque.' },
      { kind: 'melhoria', text: 'Textos maiores e botões mais fáceis de tocar no celular.' },
    ],
  },
  {
    version: '3.9',
    date: '02/09/2026',
    title: 'Fechamento do mês sem surpresas',
    changes: [
      { kind: 'correcao', text: 'O fechamento somava duas vezes as vendas parceladas no cartão.' },
      { kind: 'correcao', text: 'A data de vencimento mudava ao editar uma despesa que se repete.' },
      { kind: 'melhoria', text: 'O resumo do mês compara cada número com o do mês anterior.' },
    ],
  },
  {
    version: '3.8',
    date: '05/08/2026',
    title: 'Nota fiscal de serviço',
    changes: [
      { kind: 'novo', text: 'Emissão de nota fiscal de serviço em mais de 300 prefeituras.' },
      { kind: 'melhoria', text: 'Os dados do cliente são preenchidos a partir do CNPJ.' },
      { kind: 'correcao', text: 'O PDF da nota cortava endereços longos.' },
    ],
  },
  {
    version: '3.7',
    date: '08/07/2026',
    title: 'Equipe com permissões',
    changes: [
      { kind: 'novo', text: 'Convide a equipe e escolha o que cada pessoa pode ver e fazer.' },
      { kind: 'melhoria', text: 'O histórico mostra quem alterou cada venda, e quando.' },
      { kind: 'correcao', text: 'O aplicativo saía da conta sozinho depois de uma atualização do celular.' },
    ],
  },
  {
    version: '3.6',
    date: '12/05/2026',
    title: 'Despesas que se repetem',
    changes: [
      { kind: 'melhoria', text: 'Aluguel, internet e outras contas fixas entram sozinhas todo mês.' },
      { kind: 'correcao', text: 'O gráfico de despesas ignorava as contas pagas com atraso.' },
    ],
  },
  {
    version: '3.5',
    date: '10/03/2026',
    title: 'Catálogo de produtos com fotos',
    changes: [
      { kind: 'novo', text: 'Fotos nos produtos, para achar o item certo na hora da venda.' },
      { kind: 'melhoria', text: 'Importação de produtos a partir de uma planilha.' },
    ],
  },
  {
    version: '3.4',
    date: '20/01/2026',
    title: 'Ajustes depois das festas',
    changes: [
      { kind: 'correcao', text: 'Vendas feitas sem internet demoravam a aparecer no computador.' },
      { kind: 'correcao', text: 'O recibo por e-mail saía com o nome da loja cortado.' },
    ],
  },
]

const isoDate = (d: string) => d.split('/').reverse().join('-')
const versionKey = (v: string) => `v${v.replace('.', '-')}`
const countKind = (list: Release[], k: KindFilter) =>
  k === 'tudo' ? list.reduce((n, r) => n + r.changes.length, 0) : list.reduce((n, r) => n + r.changes.filter((c) => c.kind === k).length, 0)
const kindOptions = (counts: (k: KindFilter) => number) => [
  { value: 'tudo' as KindFilter, label: 'Tudo', count: counts('tudo') },
  ...kinds.map((k) => ({ value: k as KindFilter, label: kindLabel[k], count: counts(k) })),
]

function ChangeItem({ change }: { change: Change }) {
  return (
    <li className="flex flex-col items-start gap-1.5 @md:flex-row @md:gap-3">
      <StatusBadge tone={kindTone[change.kind]} className="@md:mt-px @md:w-20 @md:justify-center">
        {kindLabel[change.kind]}
      </StatusBadge>
      <span className="min-w-0 text-sm text-fg-muted">{change.text}</span>
    </li>
  )
}

/* ---------------------------------------------------------------------- */
/* 1. History with a sticky index of versions that follows the reading     */
/* ---------------------------------------------------------------------- */

const history = releases.slice(0, 6)

/** Version history, newest first: a sticky index marks the version being read and jumps to any of them. */
export function ChangelogHistory() {
  const base = useId()
  const [filter, setFilter] = useState<KindFilter>('tudo')
  const listRef = useRef<HTMLOListElement>(null)
  const lock = useRef<string | null>(null)
  const unlock = useRef<ReturnType<typeof setTimeout>>(undefined)
  const [locked, setLocked] = useState<string | null>(null)
  const [atEnd, setAtEnd] = useState(false)

  const visible = history
    .map((r) => ({ ...r, changes: filter === 'tudo' ? r.changes : r.changes.filter((c) => c.kind === filter) }))
    .filter((r) => r.changes.length > 0)
  const ids = visible.map((r) => `${base}-${versionKey(r.version)}`)
  const [spied] = useScrollSpy(ids)
  const last = ids[ids.length - 1]
  // A click wins until the smooth scroll stops; at the very end, the last version wins (it can't reach the top band).
  const active = locked ?? (atEnd && last ? last : ids.includes(spied) ? spied : ids[0])
  const changeCount = countKind(visible, 'tudo')

  useEffect(() => {
    const box = scrollParent(listRef.current)
    const target: HTMLElement | Window = box ?? window
    const release = () => {
      lock.current = null
      setLocked(null)
    }
    const onScroll = () => {
      // Only once something was scrolled: a box with nothing to scroll is at its start, not its end.
      const end = box
        ? box.scrollTop > 0 && box.scrollTop + box.clientHeight >= box.scrollHeight - 2
        : window.scrollY > 0 && window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      setAtEnd(end)
      if (lock.current) {
        clearTimeout(unlock.current)
        unlock.current = setTimeout(release, 160)
      }
    }
    onScroll()
    target.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      target.removeEventListener('scroll', onScroll)
      clearTimeout(unlock.current)
    }
  }, [])

  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault()
    const el = document.getElementById(id)
    if (!el) return
    lock.current = id
    setLocked(id)
    clearTimeout(unlock.current)
    // Released when the scroll stops; if nothing needs to scroll, shortly after.
    unlock.current = setTimeout(() => {
      lock.current = null
      setLocked(null)
    }, 900)
    scrollToElement(el, 24)
    el.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true })
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Novidades"
          title="O que mudou na Caderneta"
          description="Todas as versões do aplicativo, da mais nova para a mais antiga. Filtre pelo tipo de mudança para ver só o que interessa."
        />

        <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
          <SegmentedControl<KindFilter> label="Tipo de mudança" size="sm" value={filter} onValueChange={setFilter} options={kindOptions((k) => countKind(history, k))} className="self-start" />
          <p aria-live="polite" className="text-sm text-fg-muted tabular-nums">
            {visible.length} {visible.length === 1 ? 'versão' : 'versões'} · {filter === 'tudo' ? `${changeCount} mudanças` : kindCount(filter, changeCount)}
          </p>
        </div>

        <div className="grid gap-8 @3xl:grid-cols-[200px_minmax(0,1fr)] @3xl:gap-12">
          <nav aria-label="Versões" className="hidden @3xl:block">
            <ol className="sticky top-6 flex flex-col border-l border-border">
              {visible.map((r, i) => {
                const id = ids[i]
                const current = id === active
                return (
                  <li key={r.version}>
                    <a
                      href={`#${id}`}
                      aria-current={current ? 'location' : undefined}
                      onClick={(e) => go(e, id)}
                      className={cx(
                        '-ml-px flex items-baseline justify-between gap-3 border-l-2 py-1.5 pr-2 pl-3.5 text-sm transition-colors duration-150 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring',
                        current ? 'border-primary font-medium text-fg' : 'border-transparent text-fg-muted hover:border-border-strong hover:text-fg',
                      )}
                    >
                      <span className="font-mono">v{r.version}</span>
                      <time dateTime={isoDate(r.date)} className="text-xs text-fg-subtle tabular-nums">
                        {r.date.slice(0, 5)}
                      </time>
                    </a>
                  </li>
                )
              })}
            </ol>
          </nav>

          <ol ref={listRef} className="flex flex-col">
            {visible.map((r, i) => (
              <li key={r.version} className="border-b border-border pb-8 not-first:pt-8 last:border-b-0">
                <article id={ids[i]} aria-labelledby={`${ids[i]}-title`} className="flex flex-col gap-4">
                  <header className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <time dateTime={isoDate(r.date)} className="text-xs text-fg-subtle tabular-nums">
                        {r.date}
                      </time>
                      {r.version === history[0].version && (
                        <StatusBadge tone="primary" dot>
                          Mais recente
                        </StatusBadge>
                      )}
                    </div>
                    <h3 id={`${ids[i]}-title`} tabIndex={-1} className="flex flex-col gap-0.5">
                      <span className="font-mono text-sm text-fg-muted">Versão {r.version}</span>
                      <span className="text-md font-semibold tracking-tight text-balance">{r.title}</span>
                    </h3>
                  </header>
                  <ul className="flex flex-col gap-3">
                    {r.changes.map((c) => (
                      <ChangeItem key={c.text} change={c} />
                    ))}
                  </ul>
                </article>
              </li>
            ))}
          </ol>
        </div>

        <p className="border-t border-border pt-6 text-sm text-fg-muted">
          As versões anteriores à 3.7 estão no{' '}
          <a href="#" onClick={(e) => e.preventDefault()} className="font-medium text-fg underline underline-offset-2 hover:text-primary-emphasis">
            arquivo de novidades
          </a>
          .
        </p>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. The year on an axis: markers by date, the chosen one shows its notes  */
/* ---------------------------------------------------------------------- */

/** Days before the first of each month, in 2026 (not a leap year). */
const monthStart = [0, 31, 59, 90, 120, 151, 181, 212, 243, 273, 304, 334]
const months = ['jan.', 'fev.', 'mar.', 'abr.', 'maio', 'jun.', 'jul.', 'ago.', 'set.', 'out.', 'nov.', 'dez.']
const monthNames = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
/** Position on the year, 0 to 100 (%). */
const yearPct = (date: string) => {
  const [d, m] = date.split('/').map(Number)
  return ((monthStart[m - 1] + d - 1) / 365) * 100
}
const spoken = (date: string) => {
  const [d, m] = date.split('/').map(Number)
  return `${d} de ${monthNames[m - 1]}`
}
const TODAY_PCT = yearPct('21/11/2026')
/** Oldest first, left to right. */
const year = [...releases].reverse()

/** The year of releases on one line: markers placed by date; the chosen one opens its notes. */
export function ChangelogAxis() {
  const base = useId()
  const [filter, setFilter] = useState<KindFilter>('tudo')
  const [selected, setSelected] = useState(year[year.length - 1].version)
  const axis = useRef<HTMLDivElement>(null)
  const markers = useRef(new Map<string, HTMLButtonElement>())

  const shown = filter === 'tudo' ? year : year.filter((r) => r.changes.some((c) => c.kind === filter))
  const current = shown.find((r) => r.version === selected) ?? shown[shown.length - 1]
  const at = shown.indexOf(current)

  /** Scrolls the axis (and only the axis) so the marker is in view, like scrollIntoView with "nearest". */
  const keepInView = (version: string, smooth: boolean) => {
    const box = axis.current
    const el = markers.current.get(version)
    if (!box || !el) return
    const b = box.getBoundingClientRect()
    const r = el.getBoundingClientRect()
    const scale = b.width / box.offsetWidth || 1
    const left = (r.left - b.left) / scale
    const right = (r.right - b.left) / scale
    const pad = 24
    const behavior: ScrollBehavior = smooth && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && !box.closest('[data-motion="reduce"]') ? 'smooth' : 'auto'
    if (left < pad) box.scrollTo({ left: box.scrollLeft + left - pad, behavior })
    else if (right > box.clientWidth - pad) box.scrollTo({ left: box.scrollLeft + right - box.clientWidth + pad, behavior })
  }

  // On a narrow screen the axis starts scrolled to the latest release.
  useEffect(() => {
    keepInView(year[year.length - 1].version, false)
  }, [])

  const choose = (version: string, focus: boolean) => {
    setSelected(version)
    keepInView(version, true)
    if (focus) markers.current.get(version)?.focus()
  }

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const last = shown.length - 1
    const next =
      e.key === 'ArrowRight' || e.key === 'ArrowDown'
        ? (at + 1) % shown.length
        : e.key === 'ArrowLeft' || e.key === 'ArrowUp'
          ? (at - 1 + shown.length) % shown.length
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1
    if (next < 0) return
    e.preventDefault()
    choose(shown[next].version, true)
  }

  const filterBy = (k: KindFilter) => {
    setFilter(k)
    const list = k === 'tudo' ? year : year.filter((r) => r.changes.some((c) => c.kind === k))
    // The chosen release may be hidden now: fall back to the latest one still shown.
    if (!list.some((r) => r.version === selected)) setSelected(list[list.length - 1].version)
  }

  const counts = (k: Kind) => current.changes.filter((c) => c.kind === k).length

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Lançamentos de 2026"
          title="Um ano de Caderneta"
          description="Nove versões em 2026. Escolha um marcador para ler as notas daquela versão; as setas do teclado percorrem a linha."
        />

        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-surface p-4 @md:p-5">
          <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
            <SegmentedControl<KindFilter>
              label="Mostrar versões com"
              size="sm"
              value={filter}
              onValueChange={filterBy}
              options={kindOptions((k) => (k === 'tudo' ? year.length : year.filter((r) => r.changes.some((c) => c.kind === k)).length))}
              className="self-start"
            />
            <p className="text-xs text-fg-subtle tabular-nums">
              {shown.length} de {year.length} versões
            </p>
          </div>

          <div ref={axis} className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:thin] @md:-mx-5 @md:px-5">
            <div className="relative h-40 min-w-[600px]">
              {/* The line, a tick at the start of each month and the month names along the bottom. */}
              <div aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-border-strong" />
              {months.map((m, i) => {
                const end = i < 11 ? monthStart[i + 1] : 365
                return (
                  <span key={m} aria-hidden>
                    <span className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-border-strong" style={{ left: `${(monthStart[i] / 365) * 100}%` }} />
                    <span className="absolute bottom-0 -translate-x-1/2 text-2xs text-fg-subtle" style={{ left: `${((monthStart[i] + end) / 2 / 365) * 100}%` }}>
                      {m}
                    </span>
                  </span>
                )
              })}
              {/* Today */}
              <span aria-hidden className="absolute top-2 bottom-1/2 w-px border-l border-dashed border-fg-subtle" style={{ left: `${TODAY_PCT}%` }}>
                <span className="absolute -top-0.5 left-1.5 text-2xs font-medium whitespace-nowrap text-fg-muted">hoje</span>
              </span>

              <div role="radiogroup" aria-label="Versões de 2026" className="absolute inset-0">
                {shown.map((r, i) => {
                  const on = r.version === current.version
                  const below = i % 2 === 0
                  const types = kinds.filter((k) => r.changes.some((c) => c.kind === k))
                  return (
                    <button
                      key={r.version}
                      ref={(el) => {
                        if (el) markers.current.set(r.version, el)
                        else markers.current.delete(r.version)
                      }}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      aria-label={`Versão ${r.version}, ${spoken(r.date)}: ${r.title}`}
                      tabIndex={on ? 0 : -1}
                      onClick={() => choose(r.version, false)}
                      onKeyDown={onKeyDown}
                      style={{ left: `${yearPct(r.date)}%` }}
                      className={cx(
                        'group absolute flex w-8 -translate-x-1/2 items-center gap-1.5 rounded-md outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                        below ? 'top-[calc(50%-8px)] flex-col' : 'bottom-[calc(50%-8px)] flex-col-reverse',
                      )}
                    >
                      <span
                        aria-hidden
                        className={cx(
                          'grid size-4 shrink-0 place-items-center rounded-full border-2 transition-[background-color,border-color,transform] duration-200',
                          on ? 'scale-125 border-primary bg-primary' : 'border-fg-subtle bg-surface group-hover:border-fg',
                        )}
                      >
                        {on && <span className="size-1.5 rounded-full bg-primary-fg" />}
                      </span>
                      <span aria-hidden className={cx('font-mono text-2xs whitespace-nowrap transition-colors', on ? 'font-semibold text-fg' : 'text-fg-muted group-hover:text-fg')}>
                        {r.version}
                      </span>
                      <span aria-hidden className="flex gap-0.5">
                        {types.map((k) => (
                          <span key={k} className={cx('size-1 rounded-full', kindDot[k])} />
                        ))}
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <ul aria-label="Legenda" className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-fg-subtle">
            {kinds.map((k) => (
              <li key={k} className="flex items-center gap-1.5">
                <span aria-hidden className={cx('size-1.5 rounded-full', kindDot[k])} />
                {kindLabel[k]}
              </li>
            ))}
          </ul>
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.article
            key={current.version}
            aria-labelledby={`${base}-card`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2 }}
            className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-xs @3xl:p-6"
          >
            <header className="flex flex-col gap-3 @2xl:flex-row @2xl:items-start @2xl:justify-between">
              <div className="flex flex-col gap-1.5">
                <time dateTime={isoDate(current.date)} className="text-xs text-fg-subtle tabular-nums">
                  {current.date}
                </time>
                <h3 id={`${base}-card`} className="flex flex-col gap-0.5">
                  <span className="font-mono text-sm text-fg-muted">Versão {current.version}</span>
                  <span className="text-md font-semibold tracking-tight text-balance">{current.title}</span>
                </h3>
              </div>
              <p className="flex flex-wrap gap-1.5">
                {kinds
                  .filter((k) => counts(k) > 0)
                  .map((k) => (
                    <StatusBadge key={k} tone={kindTone[k]}>
                      {kindCount(k, counts(k))}
                    </StatusBadge>
                  ))}
              </p>
            </header>
            <ul className="flex flex-col gap-3">
              {current.changes.map((c) => (
                <ChangeItem key={c.text} change={c} />
              ))}
            </ul>
            <footer className="flex items-center justify-between gap-2 border-t border-border pt-4">
              <Button size="sm" variant="ghost" leftIcon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} aria-label="Versão anterior" onClick={() => choose(shown[(at - 1 + shown.length) % shown.length].version, false)}>
                Anterior
              </Button>
              <span className="text-xs text-fg-subtle tabular-nums">
                {at + 1} de {shown.length}
              </span>
              <Button size="sm" variant="ghost" rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} aria-label="Próxima versão" onClick={() => choose(shown[(at + 1) % shown.length].version, false)}>
                Próxima
              </Button>
            </footer>
          </motion.article>
        </AnimatePresence>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Spotlight: the latest version, three features with a live preview     */
/* ---------------------------------------------------------------------- */

const latest = releases[0]

/** A QR-code look-alike, drawn once at module load (deterministic, same on server and client). */
const QR_SIZE = 21
const qrCells = (() => {
  const cells: Array<[number, number]> = []
  let seed = 4242
  const finder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7
    return inBox(0, 0) || inBox(QR_SIZE - 7, 0) || inBox(0, QR_SIZE - 7)
  }
  for (let y = 0; y < QR_SIZE; y++)
    for (let x = 0; x < QR_SIZE; x++) {
      seed = (seed * 1103515245 + 12345) % 2147483648
      if (!finder(x, y) && seed % 100 < 46) cells.push([x, y])
    }
  return cells
})()

function QrMark() {
  const eye = (x: number, y: number) => (
    <g key={`${x}-${y}`}>
      <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={1} className="fill-none stroke-fg" strokeWidth={1} />
      <rect x={x + 2} y={y + 2} width={3} height={3} rx={0.5} className="fill-fg" />
    </g>
  )
  return (
    <svg viewBox={`0 0 ${QR_SIZE} ${QR_SIZE}`} aria-hidden className="size-28 shrink-0 rounded-md bg-background p-2">
      {qrCells.map(([x, y]) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} className="fill-fg" />
      ))}
      {eye(0, 0)}
      {eye(QR_SIZE - 7, 0)}
      {eye(0, QR_SIZE - 7)}
    </svg>
  )
}

function PixPreview() {
  return (
    <div className="flex flex-col gap-4 p-4 @md:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Nova cobrança</span>
        <StatusBadge tone="warning" dot>
          Aguardando pagamento
        </StatusBadge>
      </div>
      <div className="flex flex-col gap-4 @md:flex-row @md:items-center">
        <QrMark />
        <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
          <div className="col-span-2 flex flex-col">
            <dt className="text-2xs text-fg-subtle">Cliente</dt>
            <dd className="font-medium">Padaria Trigo Bom</dd>
          </div>
          <div className="flex flex-col">
            <dt className="text-2xs text-fg-subtle">Valor</dt>
            <dd className="font-medium tabular-nums">{brl(350)}</dd>
          </div>
          <div className="flex flex-col">
            <dt className="text-2xs text-fg-subtle">Vencimento</dt>
            <dd className="font-medium tabular-nums">28/11/2026</dd>
          </div>
        </dl>
      </div>
      <p className="flex items-center gap-2 rounded-lg border border-border bg-background-subtle px-3 py-2 text-xs text-fg-muted">
        <HugeiconsIcon icon={Notification01Icon} className="size-3.5 shrink-0 text-primary-emphasis" aria-hidden />
        Lembrete marcado para 26/11 por e-mail e SMS
      </p>
    </div>
  )
}

const weeks = [
  { label: '23 a 29/11', value: 8420 },
  { label: '30/11 a 06/12', value: 6150 },
  { label: '07 a 13/12', value: 9870 },
  { label: '14 a 20/12', value: 4300 },
]

function ReceivablesPreview() {
  const max = Math.max(...weeks.map((w) => w.value))
  const total = weeks.reduce((n, w) => n + w.value, 0)
  return (
    <div className="flex flex-col gap-4 p-4 @md:p-5">
      <div className="flex flex-col gap-0.5">
        <span className="text-xs text-fg-subtle">A receber nas próximas 4 semanas</span>
        <span className="text-xl font-semibold tracking-tight tabular-nums">{brl(total)}</span>
      </div>
      <ul className="flex flex-col gap-2.5">
        {weeks.map((w) => (
          <li key={w.label} className="grid grid-cols-[minmax(0,6rem)_minmax(0,1fr)_auto] items-center gap-3 text-xs">
            <span className="truncate text-fg-muted tabular-nums">{w.label}</span>
            <span className="h-2.5 overflow-hidden rounded-full bg-muted">
              <span className="block h-full rounded-full bg-chart-1" style={{ width: `${(w.value / max) * 100}%` }} />
            </span>
            <span className="w-20 text-right font-medium tabular-nums">{brl(w.value)}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-fg-subtle">Inclui vendas no cartão, boletos e cobranças por Pix já agendadas.</p>
    </div>
  )
}

const matches = [
  { bank: 'Pix recebido · Ana Souza', sale: 'Venda 1042', value: 120, ok: true },
  { bank: 'Pix recebido · Rafael Lima', sale: 'Venda 1043', value: 89.9, ok: true },
  { bank: 'Cartão · lote de 20/11', sale: '12 vendas', value: 1874.4, ok: true },
  { bank: 'Pix recebido · Café Serra Azul', sale: 'Sem venda parecida', value: 450, ok: false },
]

function ReconcilePreview() {
  return (
    <div className="flex flex-col gap-3 p-4 @md:p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Extrato de 21/11</span>
        <span className="text-xs text-fg-subtle">3 de 4 conciliados</span>
      </div>
      <ul className="flex flex-col divide-y divide-border rounded-lg border border-border">
        {matches.map((m) => (
          <li key={m.bank} className="flex items-center gap-3 px-3 py-2.5">
            <span className={cx('grid size-6 shrink-0 place-items-center rounded-full', m.ok ? 'bg-success/14 text-success' : 'bg-warning/14 text-warning')}>
              <HugeiconsIcon icon={m.ok ? Tick02Icon : TransactionIcon} className="size-3.5" aria-hidden />
            </span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-sm">{m.bank}</span>
              <span className={cx('truncate text-xs', m.ok ? 'text-fg-subtle' : 'text-warning')}>{m.ok ? `Ligado a ${m.sale}` : 'Escolha a venda'}</span>
            </span>
            <span className="text-sm font-medium tabular-nums">{brl(m.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

const features = [
  {
    id: 'pix',
    icon: Invoice01Icon,
    title: 'Cobrança por Pix com lembrete',
    text: 'Gere o QR Code na hora da venda. Dois dias antes do vencimento, a Caderneta lembra o cliente por você.',
    url: 'app.caderneta.example/cobrancas/nova',
    Preview: PixPreview,
  },
  {
    id: 'recebiveis',
    icon: ChartColumnIcon,
    title: 'Painel de recebíveis',
    text: 'Veja quanto entra em cada uma das próximas quatro semanas e planeje as compras sem susto.',
    url: 'app.caderneta.example/recebiveis',
    Preview: ReceivablesPreview,
  },
  {
    id: 'conciliacao',
    icon: TransactionIcon,
    title: 'Conciliação dos Pix',
    text: 'Cada Pix que cai na conta encontra a venda dele. Só sobra para você o que não bateu.',
    url: 'app.caderneta.example/extrato',
    Preview: ReconcilePreview,
  },
] as const

const isEmail = (v: string) => /^\S+@\S+\.\S+$/.test(v)

/** Latest version up front: three features that switch a preview, the full list on demand and an e-mail alert. */
export function ChangelogSpotlight() {
  const base = useId()
  const [index, setIndex] = useState(0)
  const [open, setOpen] = useState(false)
  const tabs = useRef<Array<HTMLButtonElement | null>>([])
  const feature = features[index]
  const Preview = feature.Preview

  const [email, setEmail] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done'>('idle')
  const emailRef = useRef<HTMLInputElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = features.length - 1
    const next =
      e.key === 'ArrowDown' || e.key === 'ArrowRight'
        ? i === last
          ? 0
          : i + 1
        : e.key === 'ArrowUp' || e.key === 'ArrowLeft'
          ? i === 0
            ? last
            : i - 1
          : e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? last
              : -1
    if (next < 0) return
    e.preventDefault()
    setIndex(next)
    tabs.current[next]?.focus()
  }

  const subscribe = (e: FormEvent) => {
    e.preventDefault()
    const value = email.trim()
    if (!value) setError('Informe o seu e-mail para receber os avisos.')
    else if (!isEmail(value)) setError('Confira o e-mail: parece faltar o @ ou o domínio (como .com.br).')
    else {
      setError(null)
      setStatus('sending')
      timer.current = setTimeout(() => setStatus('done'), 700)
      return
    }
    emailRef.current?.focus()
  }

  const byKind = kinds.map((k) => ({ kind: k, items: latest.changes.filter((c) => c.kind === k) })).filter((g) => g.items.length > 0)

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <div className="flex flex-col items-start gap-4">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface py-1 pr-3 pl-1 text-xs text-fg-muted tabular-nums">
            <span className="rounded-full bg-primary/14 px-2 py-0.5 text-2xs font-medium text-primary-emphasis">Versão {latest.version}</span>
            Lançada em <time dateTime={isoDate(latest.date)}>{latest.date}</time>
          </span>
          <h2 id={`${base}-title`} className="max-w-2xl text-2xl font-semibold tracking-tight text-balance">
            Cobranças que se lembram sozinhas
          </h2>
          <p className="max-w-2xl text-base text-fg-muted">
            A versão {latest.version} cuida da parte chata de receber: cria a cobrança, avisa o cliente e confere o pagamento quando ele cai na conta.
          </p>
        </div>

        <div className="grid gap-6 @4xl:grid-cols-[minmax(0,360px)_minmax(0,1fr)] @4xl:items-start @5xl:gap-8">
          <div role="tablist" aria-label={`Novidades da versão ${latest.version}`} aria-orientation="vertical" className="flex flex-col gap-3">
            {features.map((f, i) => {
              const on = i === index
              return (
                <button
                  key={f.id}
                  ref={(el) => {
                    tabs.current[i] = el
                  }}
                  type="button"
                  role="tab"
                  id={`${base}-tab-${f.id}`}
                  aria-selected={on}
                  aria-controls={`${base}-panel`}
                  tabIndex={on ? 0 : -1}
                  onClick={() => setIndex(i)}
                  onKeyDown={(e) => onTabKey(e, i)}
                  className={cx(
                    'flex items-start gap-3 rounded-xl border p-4 text-left transition-[background-color,border-color] duration-200 outline-offset-2 focus-visible:outline-2 focus-visible:outline-ring',
                    on ? 'border-primary/50 bg-primary/6' : 'border-border bg-surface hover:border-border-strong',
                  )}
                >
                  <span className={cx('grid size-9 shrink-0 place-items-center rounded-lg transition-colors', on ? 'bg-primary text-primary-fg' : 'bg-muted text-fg-muted')}>
                    <HugeiconsIcon icon={f.icon} className="size-4" aria-hidden />
                  </span>
                  <span className="flex min-w-0 flex-col gap-1">
                    <span className="text-base font-semibold tracking-tight">{f.title}</span>
                    <span className="text-sm text-fg-muted">{f.text}</span>
                  </span>
                </button>
              )
            })}
          </div>

          <div id={`${base}-panel`} role="tabpanel" aria-labelledby={`${base}-tab-${feature.id}`} className="min-w-0">
            <BrowserFrame url={feature.url} label={`Prévia: ${feature.title}`} dots="mono">
              <div className="@container min-h-72 bg-background">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={feature.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.2 }}>
                    <Preview />
                  </motion.div>
                </AnimatePresence>
              </div>
            </BrowserFrame>
          </div>
        </div>

        <div className="flex flex-col gap-4 border-t border-border pt-8">
          <div className="flex flex-col gap-3 @xl:flex-row @xl:items-center @xl:justify-between">
            <p className="text-sm text-fg-muted">
              Além das três novidades, a versão {latest.version} tem {latest.changes.length - features.length} outras mudanças.
            </p>
            <Button
              variant="secondary"
              aria-expanded={open}
              aria-controls={open ? `${base}-all` : undefined}
              onClick={() => setOpen((o) => !o)}
              rightIcon={<HugeiconsIcon icon={ArrowDown01Icon} className={cx('transition-transform duration-200', open && 'rotate-180')} aria-hidden />}
              className="self-start"
            >
              {open ? 'Esconder a lista' : 'Ver todas as mudanças'}
            </Button>
          </div>
          <AnimatePresence initial={false}>
            {open && (
              <motion.div
                key="all"
                id={`${base}-all`}
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden"
              >
                <div className="grid gap-6 rounded-xl border border-border bg-surface p-5 @3xl:grid-cols-3">
                  {byKind.map((g) => (
                    <div key={g.kind} className="flex flex-col gap-3">
                      <h3 className="flex items-center gap-2 text-sm font-semibold">
                        <StatusBadge tone={kindTone[g.kind]}>{kindLabel[g.kind]}</StatusBadge>
                        <span className="text-fg-subtle tabular-nums">{g.items.length}</span>
                      </h3>
                      <ul className="flex flex-col gap-2.5">
                        {g.items.map((c) => (
                          <li key={c.text} className="flex gap-2 text-sm text-fg-muted">
                            <span aria-hidden className={cx('mt-2 size-1.5 shrink-0 rounded-full', kindDot[g.kind])} />
                            {c.text}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="grid gap-5 rounded-2xl border border-border bg-surface p-5 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)] @3xl:items-center @3xl:p-6">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-muted text-fg-muted">
              <HugeiconsIcon icon={Notification01Icon} className="size-4" aria-hidden />
            </span>
            <div className="flex flex-col gap-1">
              <h3 className="text-md font-semibold tracking-tight">Avise-me das próximas versões</h3>
              <p className="text-sm text-fg-muted">Um e-mail curto a cada versão nova, com o que mudou. Nada de propaganda.</p>
            </div>
          </div>
          <div aria-live="polite">
            {status === 'done' ? (
              <div className="flex flex-col items-start gap-2">
                <p className="flex items-start gap-2 text-sm text-fg-muted">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span>
                    Pronto! Os avisos vão para <strong className="font-medium break-all text-fg">{email.trim()}</strong>. Dá para cancelar em qualquer e-mail.
                  </span>
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setStatus('idle')
                    setEmail('')
                  }}
                >
                  Usar outro e-mail
                </Button>
              </div>
            ) : (
              <form noValidate onSubmit={subscribe}>
                <Field label="Seu e-mail" error={error ?? undefined}>
                  {(f) => (
                    <div className="flex flex-col gap-2 @md:flex-row">
                      <Input
                        {...f}
                        ref={emailRef}
                        type="email"
                        autoComplete="email"
                        placeholder="voce@seunegocio.com.br"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value)
                          if (error) setError(null)
                        }}
                        className="flex-1"
                      />
                      <Button type="submit" loading={status === 'sending'}>
                        Receber avisos
                      </Button>
                    </div>
                  )}
                </Field>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * Changelog sections in three variations: the version history with a sticky
 * index that follows the reading, the year of releases on an axis, and the
 * latest version in the spotlight with an e-mail alert for the next ones.
 */
export default function ChangelogSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'historico', label: 'Histórico e índice', description: 'Seis versões com as mudanças por tipo; o índice ao lado marca a versão lida e leva até ela.', Component: ChangelogHistory },
        { id: 'eixo', label: 'Ano em um eixo', description: 'Os lançamentos do ano numa linha por data; escolha um marcador ou use as setas para ler as notas.', Component: ChangelogAxis },
        { id: 'destaque', label: 'Destaque da versão', description: 'A versão 4.2 em destaque, com três novidades que trocam a prévia, a lista completa e o aviso por e-mail.', Component: ChangelogSpotlight },
      ]}
    />
  )
}
