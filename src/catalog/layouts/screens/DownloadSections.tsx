import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  CheckmarkCircle02Icon,
  ComputerIcon,
  Download04Icon,
  Invoice01Icon,
  MoneyReceive02Icon,
  Notification01Icon,
  ShoppingBag01Icon,
  SmartPhone01Icon,
  Tick02Icon,
  Wallet01Icon,
} from '@hugeicons/core-free-icons'
import { Button, buttonClasses } from '../../components/button/Button'
import { CopyButton } from '../../components/button/CopyButton'
import { Checkbox } from '../../components/checkbox/Checkbox'
import { PhoneFrame } from '../../components/device-frame/DeviceFrame'
import { Field } from '../../components/input/Input'
import { MaskInput } from '../../components/mask-input/MaskInput'
import { Progress } from '../../components/progress/Progress'
import { Rating } from '../../components/rating/Rating'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { Select } from '../../components/select/Select'
import { SectionHeading, SectionVariants, brl, cx } from '../sections'

/* Dados de exemplo (fictícios): os instaladores e materiais da Caderneta, um aplicativo de gestão. */

const decimal = new Intl.NumberFormat('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 })
/** 36 → "36 KB", 1840 → "1,8 MB". */
const fileSize = (kb: number) => (kb < 1000 ? `${Math.round(kb)} KB` : `${decimal.format(kb / 1000)} MB`)

/* ---------------------------------------------------------------------- */
/* 1. Installer by operating system, version and checksum                   */
/* ---------------------------------------------------------------------- */

type Os = 'windows' | 'macos' | 'linux'
const osList: Array<{ id: Os; label: string }> = [
  { id: 'windows', label: 'Windows' },
  { id: 'macos', label: 'macOS' },
  { id: 'linux', label: 'Linux' },
]

const versions = [
  { value: '4.2.0', label: '4.2.0 (atual)', description: 'Lançada em 18/11/2026' },
  { value: '4.1.3', label: '4.1.3', description: 'Lançada em 04/11/2026' },
  { value: '4.0.9', label: '4.0.9', description: 'Lançada em 14/10/2026' },
]

/** Installer size in MB for each system and version. */
const sizes: Record<Os, Record<string, number>> = {
  windows: { '4.2.0': 98.4, '4.1.3': 97.1, '4.0.9': 95.8 },
  macos: { '4.2.0': 118.6, '4.1.3': 117.2, '4.0.9': 115.9 },
  linux: { '4.2.0': 91.3, '4.1.3': 90.2, '4.0.9': 88.7 },
}

const fileName = (os: Os, v: string) =>
  os === 'windows' ? `Caderneta-Setup-${v}-x64.exe` : os === 'macos' ? `Caderneta-${v}-universal.dmg` : `caderneta_${v}_amd64.deb`

/** A made-up SHA-256 that is always the same for the same file (no randomness: server and browser agree). */
function demoSha(seed: string) {
  let h = 2166136261
  let out = ''
  for (let round = 0; round < 8; round++) {
    for (const ch of `${seed}:${round}`) h = Math.imul(h ^ ch.charCodeAt(0), 16777619)
    out += (h >>> 0).toString(16).padStart(8, '0')
  }
  return out
}

const requirements: Record<Os, string[]> = {
  windows: ['Windows 10 ou 11, de 64 bits', '4 GB de memória (8 GB recomendados)', '500 MB livres no disco', 'Tela de 1280 × 720 ou maior'],
  macos: ['macOS 12 ou mais novo', 'Computadores de 2017 em diante', '4 GB de memória (8 GB recomendados)', '600 MB livres no disco'],
  linux: ['Distribuição de 64 bits com pacotes .deb', 'Ambiente gráfico X11 ou Wayland', '4 GB de memória (8 GB recomendados)', '500 MB livres no disco'],
}

/** Reads the visitor's system from the browser. Only call it after mount (SSR). */
function detectOs(ua: string): Os | null {
  if (/iPhone|iPad|Android/i.test(ua)) return null
  if (/Mac OS X|Macintosh/i.test(ua)) return 'macos'
  if (/Linux|X11|CrOS/i.test(ua)) return 'linux'
  if (/Windows/i.test(ua)) return 'windows'
  return null
}

/** Desktop download: the visitor's system comes chosen, with version, size and the checksum to copy. */
export function DownloadDesktop() {
  const base = useId()
  // The server doesn't know the visitor's system: Windows until the browser says otherwise.
  const [os, setOs] = useState<Os>('windows')
  const [detected, setDetected] = useState<Os | null>(null)
  const [version, setVersion] = useState(versions[0].value)
  const [status, setStatus] = useState<'idle' | 'starting' | 'started'>('idle')
  const [started, setStarted] = useState<{ file: string; size: number } | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  useEffect(() => {
    const found = detectOs(navigator.userAgent)
    if (found) {
      setOs(found)
      setDetected(found)
    }
  }, [])

  const label = osList.find((o) => o.id === os)?.label ?? 'Windows'
  const file = fileName(os, version)
  const size = sizes[os][version]
  const sha = demoSha(file)

  const download = () => {
    setStatus('starting')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => {
      setStarted({ file, size })
      setStatus('started')
    }, 500)
  }
  const reset = () => {
    setStatus('idle')
    setStarted(null)
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-12 @3xl:px-8 @5xl:py-16">
        <SectionHeading
          id={`${base}-title`}
          eyebrow="Download"
          title="Caderneta para o computador"
          description="Funciona mesmo sem internet e sincroniza sozinha quando a conexão volta. Grátis para quem já tem conta."
        />

        <div className="grid gap-6 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,300px)] @3xl:items-start">
          <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-xs @3xl:p-6">
            <div className="flex flex-col gap-2">
              <span className="text-sm font-medium">Sistema</span>
              <SegmentedControl<Os>
                label="Sistema operacional"
                value={os}
                onValueChange={(v) => {
                  setOs(v)
                  reset()
                }}
                options={osList.map((o) => ({ value: o.id, label: o.label }))}
                className="self-start"
              />
              <p className="text-xs text-fg-subtle">
                {detected ? (detected === os ? `Detectamos que você usa ${label}.` : `Você usa ${osList.find((o) => o.id === detected)?.label}, mas pode baixar para outro sistema.`) : 'Escolha o sistema do computador onde vai instalar.'}
              </p>
            </div>

            <Field label="Versão">
              {(f) => (
                <Select
                  id={f.id}
                  aria-describedby={f['aria-describedby']}
                  value={version}
                  onValueChange={(v) => {
                    setVersion(v)
                    reset()
                  }}
                  options={versions}
                  className="@md:max-w-64"
                />
              )}
            </Field>

            <dl className="flex flex-col gap-3 rounded-xl border border-border bg-background-subtle p-4 text-sm">
              <div className="flex flex-col gap-0.5 @md:flex-row @md:items-baseline @md:justify-between @md:gap-4">
                <dt className="text-xs text-fg-subtle">Arquivo</dt>
                <dd className="min-w-0 font-mono text-xs break-all">{file}</dd>
              </div>
              <div className="flex flex-col gap-0.5 @md:flex-row @md:items-baseline @md:justify-between @md:gap-4">
                <dt className="text-xs text-fg-subtle">Tamanho</dt>
                <dd className="tabular-nums">{decimal.format(size)} MB</dd>
              </div>
              <div className="flex flex-col gap-1.5 border-t border-border pt-3">
                <dt className="text-xs text-fg-subtle">Código de verificação (SHA-256)</dt>
                <dd className="flex flex-col items-start gap-2 @md:flex-row @md:items-center">
                  <code className="min-w-0 flex-1 font-mono text-xs break-all text-fg-muted">{sha}</code>
                  <CopyButton value={sha} label="Copiar código" showLabel size="sm" variant="secondary" />
                </dd>
                <p className="text-xs text-fg-subtle">Compare com o código do arquivo baixado para ter certeza de que ninguém o alterou.</p>
              </div>
            </dl>

            <div className="flex flex-col items-start gap-3">
              <Button size="lg" loading={status === 'starting'} onClick={download} leftIcon={<HugeiconsIcon icon={Download04Icon} aria-hidden />}>
                Baixar para {label}
              </Button>
              <div role="status" className="empty:hidden">
                {status === 'started' && started && (
                  <p className="flex items-start gap-2 text-sm text-fg-muted">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span>
                      O download de <strong className="font-medium break-all text-fg">{started.file}</strong> ({decimal.format(started.size)} MB) começou. Não começou?{' '}
                      <button type="button" onClick={download} className="rounded-sm font-medium text-fg underline underline-offset-2 hover:text-primary-emphasis focus-visible:outline-2 focus-visible:outline-ring">
                        Baixar de novo
                      </button>
                      .
                    </span>
                  </p>
                )}
              </div>
            </div>
          </div>

          <aside aria-labelledby={`${base}-req`} className="flex flex-col gap-4 rounded-2xl border border-border p-5">
            <div className="flex items-center gap-2.5">
              <span className="grid size-8 place-items-center rounded-lg bg-muted text-fg-muted">
                <HugeiconsIcon icon={ComputerIcon} className="size-4" aria-hidden />
              </span>
              <h3 id={`${base}-req`} className="text-base font-semibold tracking-tight">
                Requisitos para {label}
              </h3>
            </div>
            <ul className="flex flex-col gap-2.5">
              {requirements[os].map((r) => (
                <li key={r} className="flex items-start gap-2 text-sm text-fg-muted">
                  <HugeiconsIcon icon={Tick02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  {r}
                </li>
              ))}
            </ul>
            <p className="border-t border-border pt-4 text-xs text-fg-subtle">
              {os === 'linux' ? 'Também há pacotes .rpm e .AppImage na página de versões. ' : ''}
              Atualizações chegam sozinhas: o aplicativo avisa e instala quando você fechar.
            </p>
          </aside>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Mobile app: the app drawn in a phone, store links and a link by SMS   */
/* ---------------------------------------------------------------------- */

const lastSales = [
  { who: 'Ana Souza', what: 'Bolo de fubá e 2 cafés', value: 38.5, how: 'Pix' },
  { who: 'Rafael Lima', what: 'Encomenda de salgados', value: 240, how: 'Cartão' },
  { who: 'Mariana Rocha', what: 'Pão de queijo (12)', value: 27, how: 'Dinheiro' },
  { who: 'Pedro Almeida', what: 'Café coado e torta', value: 21.9, how: 'Pix' },
]

/** The app's home screen, drawn at the phone's real size (390 px wide). Decorative: the frame is inert. */
function AppScreen() {
  const actions = [
    { label: 'Vender', icon: ShoppingBag01Icon },
    { label: 'Cobrar', icon: Invoice01Icon },
    { label: 'Despesa', icon: Wallet01Icon },
  ]
  return (
    <div className="flex flex-col gap-5 px-5 pt-2 pb-6">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-sm text-fg-subtle">Sábado, 21 de novembro</span>
          <span className="text-xl font-semibold tracking-tight">Olá, Camila</span>
        </div>
        <span className="grid size-11 place-items-center rounded-full bg-muted">
          <HugeiconsIcon icon={Notification01Icon} className="size-5 text-fg-muted" aria-hidden />
        </span>
      </div>
      <div className="flex flex-col gap-1 rounded-3xl bg-primary p-5 text-primary-fg">
        <span className="text-sm opacity-80">Saldo de hoje</span>
        <span className="text-3xl font-semibold tracking-tight tabular-nums">{brl(4820.5)}</span>
        <span className="flex items-center gap-1.5 text-sm opacity-90">
          <HugeiconsIcon icon={MoneyReceive02Icon} className="size-4" aria-hidden />
          {brl(1240)} a mais que ontem
        </span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        {actions.map((a) => (
          <span key={a.label} className="flex flex-col items-center gap-2 rounded-2xl border border-border bg-surface py-4 text-sm font-medium">
            <span className="grid size-10 place-items-center rounded-full bg-primary/14 text-primary-emphasis">
              <HugeiconsIcon icon={a.icon} className="size-5" aria-hidden />
            </span>
            {a.label}
          </span>
        ))}
      </div>
      <div className="flex flex-col gap-2">
        <span className="flex items-center justify-between text-base font-semibold">
          Últimas vendas
          <span className="text-sm font-normal text-primary-emphasis">Ver todas</span>
        </span>
        <span className="flex flex-col divide-y divide-border rounded-2xl border border-border bg-surface">
          {lastSales.map((s) => (
            <span key={s.who} className="flex items-center gap-3 px-4 py-3">
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-base font-medium">{s.who}</span>
                <span className="truncate text-sm text-fg-subtle">
                  {s.what} · {s.how}
                </span>
              </span>
              <span className="text-base font-semibold tabular-nums">{brl(s.value)}</span>
            </span>
          ))}
        </span>
      </div>
    </div>
  )
}

/** Mobile app download: the app in a phone, the store rating, the two stores and a link sent by SMS. */
export function DownloadMobile() {
  const base = useId()
  const [phone, setPhone] = useState('')
  const [error, setError] = useState<string | undefined>()
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent'>('idle')
  const [sentTo, setSentTo] = useState('')
  const fieldWrap = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!phone) setError('Informe o número do celular com o DDD.')
    else if (phone.length !== 11 || phone[2] !== '9') setError('Confira o número: celular tem 11 números com o DDD, como (81) 98765-4321.')
    else {
      setError(undefined)
      setStatus('sending')
      timer.current = setTimeout(() => {
        setSentTo(`(${phone.slice(0, 2)}) ${phone.slice(2, 7)}-${phone.slice(7)}`)
        setStatus('sent')
      }, 600)
      return
    }
    fieldWrap.current?.querySelector('input')?.focus()
  }

  const store = (label: string, icon: typeof SmartPhone01Icon) => (
    <a href="#" onClick={(e) => e.preventDefault()} className={buttonClasses('secondary', 'lg', 'w-full @md:w-auto')}>
      <HugeiconsIcon icon={icon} aria-hidden />
      {label}
    </a>
  )

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-5xl gap-12 px-4 py-12 @3xl:grid-cols-[minmax(0,1fr)_auto] @3xl:items-center @3xl:px-8 @5xl:py-16">
        <div className="flex flex-col items-start gap-6">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Aplicativo para celular"
            title="Venda, cobre e confira o caixa de qualquer lugar"
            description="O mesmo caixa do computador, no bolso. Registre uma venda em três toques, mande a cobrança por Pix e veja o saldo do dia na hora."
          />
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Rating label="Nota média nas lojas de aplicativos" value={4.8} readOnly size="sm" />
            <span className="text-sm text-fg-muted tabular-nums">
              <strong className="font-semibold text-fg">4,8</strong> · 12 mil avaliações
            </span>
          </div>
          <div className="flex w-full flex-col gap-2 @md:w-auto @md:flex-row">
            {store('Baixar para iPhone', SmartPhone01Icon)}
            {store('Baixar para Android', Download04Icon)}
          </div>

          <div className="flex w-full max-w-md flex-col gap-3 rounded-2xl border border-border bg-surface p-5">
            <div className="flex flex-col gap-1">
              <h3 className="text-base font-semibold tracking-tight">Receber o link por SMS</h3>
              <p className="text-sm text-fg-muted">Está no computador? Mandamos o link para você abrir direto no celular.</p>
            </div>
            <div aria-live="polite">
              {status === 'sent' ? (
                <div className="flex flex-col items-start gap-2">
                  <p className="flex items-start gap-2 text-sm text-fg-muted">
                    <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                    <span>
                      Link enviado para <strong className="font-medium text-fg tabular-nums">{sentTo}</strong>. Chega em até um minuto.
                    </span>
                  </p>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setStatus('idle')
                      setPhone('')
                    }}
                  >
                    Enviar para outro número
                  </Button>
                </div>
              ) : (
                <form noValidate onSubmit={submit} className="flex flex-col gap-3 @md:flex-row @md:items-start">
                  <div ref={fieldWrap} className="min-w-0 flex-1">
                    <MaskInput
                      label="Seu celular"
                      mask="phone"
                      value={phone}
                      onValueChange={(raw) => {
                        setPhone(raw)
                        if (error) setError(undefined)
                      }}
                      error={error}
                      hint="Só usamos o número para mandar o link."
                    />
                  </div>
                  <Button type="submit" loading={status === 'sending'} className="@md:mt-6.5">
                    Enviar link
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-center">
          <PhoneFrame width={280} inert label="Prévia do aplicativo Caderneta: saldo do dia, atalhos e últimas vendas">
            <AppScreen />
          </PhoneFrame>
        </div>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Asset pack: pick the files and the format, download with progress     */
/* ---------------------------------------------------------------------- */

type Format = 'png' | 'svg' | 'pdf'
const formats = [
  { value: 'png', label: 'PNG', description: 'Imagem para telas e redes sociais' },
  { value: 'svg', label: 'SVG', description: 'Desenho que aumenta sem perder qualidade' },
  { value: 'pdf', label: 'PDF', description: 'Para mandar à gráfica e imprimir' },
]

const packFiles: Array<{ id: string; name: string; slug: string; kb: Record<Format, number> }> = [
  { id: 'logo', name: 'Logotipo principal', slug: 'logotipo-principal', kb: { png: 1840, svg: 36, pdf: 220 } },
  { id: 'logo-vertical', name: 'Logotipo vertical', slug: 'logotipo-vertical', kb: { png: 1620, svg: 34, pdf: 205 } },
  { id: 'simbolo', name: 'Símbolo', slug: 'simbolo', kb: { png: 640, svg: 12, pdf: 96 } },
  { id: 'paleta', name: 'Paleta de cores', slug: 'paleta-de-cores', kb: { png: 420, svg: 18, pdf: 140 } },
  { id: 'cartao', name: 'Cartão de visita', slug: 'cartao-de-visita', kb: { png: 2950, svg: 210, pdf: 1180 } },
  { id: 'timbrado', name: 'Papel timbrado', slug: 'papel-timbrado', kb: { png: 3400, svg: 260, pdf: 890 } },
  { id: 'post', name: 'Post para redes sociais', slug: 'post-redes-sociais', kb: { png: 2210, svg: 480, pdf: 760 } },
]

/** The brand board on top of the pack: a sample logo, the palette and the type. Decorative. */
function BrandBoard() {
  const swatches = ['bg-chart-1', 'bg-chart-2', 'bg-chart-3', 'bg-chart-4', 'bg-chart-5']
  return (
    <div aria-hidden className="grid gap-3 @md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="flex min-h-40 flex-col justify-between gap-6 rounded-2xl border border-border bg-construction p-5">
        <span className="inscription text-fg-subtle">Logotipo</span>
        <span className="flex items-center gap-3">
          <span className="grid size-12 place-items-center rounded-2xl bg-primary text-primary-fg">
            <span className="size-5 rounded-full border-4 border-current" />
          </span>
          <span className="flex flex-col">
            <span className="text-xl font-semibold tracking-tight">Sua Marca</span>
            <span className="text-xs text-fg-subtle">Doces e salgados desde 1998</span>
          </span>
        </span>
      </div>
      <div className="grid gap-3">
        <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface p-4">
          <span className="inscription text-fg-subtle">Cores</span>
          <span className="flex gap-1.5">
            {swatches.map((s) => (
              <span key={s} className={cx('h-8 flex-1 rounded-md', s)} />
            ))}
          </span>
        </div>
        <div className="flex items-end justify-between gap-3 rounded-2xl border border-border bg-surface p-4">
          <span className="flex flex-col gap-1">
            <span className="inscription text-fg-subtle">Letra</span>
            <span className="text-sm text-fg-muted">Geist, normal e negrito</span>
          </span>
          <span className="text-3xl font-semibold tracking-tight">Aa</span>
        </div>
      </div>
    </div>
  )
}

/** Brand kit download: tick the files, choose the format and see the total; the download shows its progress. */
export function DownloadPack() {
  const base = useId()
  const [picked, setPicked] = useState<string[]>(['logo', 'logo-vertical', 'simbolo'])
  const [format, setFormat] = useState<Format>('png')
  const [phase, setPhase] = useState<'idle' | 'running' | 'done'>('idle')
  const [loaded, setLoaded] = useState(0)
  const [finished, setFinished] = useState<{ count: number; kb: number; zip: string } | null>(null)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  useEffect(() => () => clearInterval(timer.current), [])

  const running = phase === 'running'
  const chosen = packFiles.filter((f) => picked.includes(f.id))
  const totalKb = chosen.reduce((n, f) => n + f.kb[format], 0)
  const all = picked.length === packFiles.length
  const some = picked.length > 0 && !all
  const n = chosen.length
  const ext = format.toUpperCase()

  const touch = () => {
    if (phase === 'done') setPhase('idle')
  }
  const toggle = (id: string, on: boolean) => {
    setPicked((p) => (on ? [...p, id] : p.filter((x) => x !== id)))
    touch()
  }

  const start = () => {
    clearInterval(timer.current)
    setLoaded(0)
    setPhase('running')
    // About 2,5 MB per second, between 1,2 and 3 seconds in all.
    const ticks = Math.min(30, Math.max(12, Math.round(totalKb / 250)))
    let i = 0
    timer.current = setInterval(() => {
      i++
      setLoaded(Math.min(totalKb, (totalKb * i) / ticks))
      if (i >= ticks) {
        clearInterval(timer.current)
        setFinished({ count: n, kb: totalKb, zip: `kit-de-marca-${format}.zip` })
        setPhase('done')
      }
    }, 100)
  }
  const cancel = () => {
    clearInterval(timer.current)
    setPhase('idle')
  }

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 @3xl:px-8 @4xl:grid-cols-[minmax(0,1fr)_minmax(0,560px)] @4xl:items-start @5xl:py-16">
        <div className="flex flex-col gap-6">
          <SectionHeading
            id={`${base}-title`}
            eyebrow="Materiais grátis"
            title="Kit de marca para pequenos negócios"
            description="Logotipo, cores e modelos prontos para trocar o nome e usar no balcão, na fachada e nas redes sociais. Escolha só o que precisa."
          />
          <BrandBoard />
        </div>

        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-5 shadow-xs">
          <Field label="Formato" hint={formats.find((f) => f.value === format)?.description}>
            {(f) => (
              <Select
                id={f.id}
                aria-describedby={f['aria-describedby']}
                value={format}
                disabled={running}
                onValueChange={(v) => {
                  setFormat(v as Format)
                  touch()
                }}
                options={formats}
                className="@md:max-w-56"
              />
            )}
          </Field>

          <fieldset className="m-0 flex min-w-0 flex-col border-0 p-0">
            <legend className="sr-only">Arquivos do kit</legend>
            <div className="flex items-center justify-between gap-3 border-b border-border pb-3">
              <Checkbox
                label="Selecionar todos"
                checked={all}
                indeterminate={some}
                disabled={running}
                onCheckedChange={(on) => {
                  setPicked(on ? packFiles.map((f) => f.id) : [])
                  touch()
                }}
              />
              <span className="text-xs text-fg-subtle tabular-nums">
                {n} de {packFiles.length} marcados
              </span>
            </div>
            <ul className="flex flex-col divide-y divide-border">
              {packFiles.map((f) => (
                <li key={f.id} className="flex items-start justify-between gap-3 py-3">
                  <Checkbox
                    label={f.name}
                    description={`${f.slug}.${format}`}
                    checked={picked.includes(f.id)}
                    disabled={running}
                    onCheckedChange={(on) => toggle(f.id, on)}
                    className="min-w-0"
                  />
                  <span className="flex shrink-0 items-center gap-2 pt-0.5">
                    <span className="rounded-sm border border-border px-1 font-mono text-2xs text-fg-subtle">{ext}</span>
                    <span className="w-14 text-right text-sm text-fg-muted tabular-nums">{fileSize(f.kb[format])}</span>
                  </span>
                </li>
              ))}
            </ul>
          </fieldset>

          <div className="flex flex-col gap-3 border-t border-border pt-4">
            <p className="flex items-baseline justify-between gap-3 text-sm">
              <span className="text-fg-muted">Tamanho total</span>
              <span aria-live="polite" className="font-semibold tabular-nums">
                {n ? fileSize(totalKb) : 'Nenhum arquivo'}
              </span>
            </p>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                loading={running}
                disabledReason={n ? undefined : 'Marque pelo menos um arquivo para baixar.'}
                onClick={start}
                leftIcon={<HugeiconsIcon icon={Download04Icon} aria-hidden />}
              >
                {n ? `Baixar ${n} ${n === 1 ? 'arquivo' : 'arquivos'} (${fileSize(totalKb)})` : 'Baixar arquivos'}
              </Button>
              {running && (
                <Button variant="ghost" onClick={cancel}>
                  Cancelar
                </Button>
              )}
            </div>
            {running && (
              <div className="flex flex-col gap-1.5">
                <Progress value={loaded} max={totalKb} label="Baixando o kit" showValue />
                <p className="text-xs text-fg-subtle tabular-nums">
                  {fileSize(loaded)} de {fileSize(totalKb)}
                </p>
              </div>
            )}
            <div role="status" className="empty:hidden">
              {phase === 'done' && finished && (
                <p className="flex items-start gap-2 text-sm text-fg-muted">
                  <HugeiconsIcon icon={CheckmarkCircle02Icon} className="mt-0.5 size-4 shrink-0 text-success" aria-hidden />
                  <span>
                    Pronto! {finished.count} {finished.count === 1 ? 'arquivo' : 'arquivos'} ({fileSize(finished.kb)}) em <strong className="font-medium break-all text-fg">{finished.zip}</strong>, na pasta de downloads.
                  </span>
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/**
 * App download sections in three variations: the desktop installer by
 * operating system with version and checksum, the mobile app in a phone with a
 * link by SMS, and a brand kit where the files and the format are chosen.
 */
export default function DownloadSectionsLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'sistema', label: 'Por sistema', description: 'Instalador para Windows, macOS ou Linux, com o sistema de quem visita já marcado, versão, tamanho e código de verificação.', Component: DownloadDesktop },
        { id: 'celular', label: 'Celular', description: 'O aplicativo num celular, a nota nas lojas, os dois botões de download e o link por SMS.', Component: DownloadMobile },
        { id: 'kit', label: 'Kit de materiais', description: 'Marque os arquivos e o formato, veja o tamanho total e baixe com progresso.', Component: DownloadPack },
      ]}
    />
  )
}
