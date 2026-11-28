import { useEffect, useLayoutEffect, useRef, type ComponentType, type ReactNode } from 'react'
import type { AnimationParams } from '../../types'
import { cn } from '~/lib/utils'

/*
 * Page scenes (lab only): each hover or click effect is shown inside the page
 * where it would really live: a photographer's site for a full-screen menu, a
 * product page for a target reticle, a settings screen for a switch. They are
 * not part of the code people copy, and the animation page can switch them off
 * ("Só o efeito"). Each page is drawn at a fixed 640 × 400 and scaled to the
 * stage, so it looks the same on a card and on the full page.
 *
 * The effect is the Frame's child. A scene decides where it goes: over the
 * whole page (a menu that covers it), in a slot (a card, a switch) or in the
 * corner (a floating button).
 */

type SceneFrame = ComponentType<{ params: AnimationParams; children: ReactNode }>

const VW = 640
const VH = 400
const BAR = 30

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** The window around a page: a bar with the address, scaled to fit the stage. */
export function PageShell({ url, dark = false, children }: { url: string; dark?: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const page = useRef<HTMLDivElement>(null)
  useIsoLayoutEffect(() => {
    const el = box.current
    const inner = page.current
    if (!el || !inner) return
    const fit = () => {
      inner.style.transform = `scale(${el.clientWidth / VW})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  return (
    <div
      ref={box}
      data-theme={dark ? 'dark' : undefined}
      // The page is sample content: a browser translator rewriting it makes labels longer than the layout allows.
      translate="no"
      className="relative isolate aspect-[16/10] w-full max-w-[820px] overflow-hidden rounded-2xl bg-background text-fg shadow-xl ring-1 ring-border-strong"
    >
      <div ref={page} className="absolute top-0 left-0 origin-top-left" style={{ width: VW, height: VH }}>
        <div className="flex items-center gap-1.5 border-b border-border bg-background-subtle px-3" style={{ height: BAR }}>
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="size-2.5 rounded-full bg-fg/15" />
          <span className="mx-auto flex h-5 w-56 items-center justify-center rounded-md bg-fg/6 font-mono text-[10px] text-fg-subtle">{url}</span>
          <span className="w-10" />
        </div>
        <div className="relative overflow-hidden" style={{ height: VH - BAR }}>
          {children}
        </div>
      </div>
    </div>
  )
}

/** Wraps a page body into a scene (the effect arrives as the body's children). */
function scene(url: string, Body: ComponentType<{ children: ReactNode }>, dark = false): SceneFrame {
  return function Scene({ children }) {
    return (
      <PageShell url={url} dark={dark}>
        <Body>{children}</Body>
      </PageShell>
    )
  }
}

/** Makes a piece drop its own card and fill the area the scene gives it. */
export const FILL = 'size-full! max-w-none! w-full! rounded-none! border-0! bg-transparent! shadow-none!'

const Photo = ({ src, className, position = 'center' }: { src: string; className?: string; position?: string }) => (
  <img src={src} alt="" draggable={false} className={cn('block size-full object-cover', className)} style={{ objectPosition: position }} />
)
const Line = ({ w = 'w-24', className }: { w?: string; className?: string }) => <span className={cn('block h-2 rounded-full bg-fg/10', w, className)} />
const Pill = ({ children, solid, className }: { children: ReactNode; solid?: boolean; className?: string }) => (
  <span
    className={cn(
      'inline-flex h-8 items-center rounded-full px-4 text-xs font-medium',
      solid ? 'bg-primary text-primary-fg' : 'border border-border-strong bg-surface text-fg',
      className,
    )}
  >
    {children}
  </span>
)
const Mark = ({ name }: { name: string }) => (
  <span className="flex items-center gap-1.5 text-sm font-semibold tracking-tight">
    <span className="size-4 rounded-md bg-primary" />
    {name}
  </span>
)

/* ----------------------------------------------------------------- menus */

/** A photographer's site: the menu button is the site's own header and covers the page when open. */
export const studioScene = scene(
  'estudioaurora.com.br',
  ({ children }) => (
    <div className="absolute inset-0 text-fg">
      <Photo src="/fotos/premium/lago-dolomitas.webp" position="50% 60%" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/80 via-black/20 to-black/40" />
      <div className="absolute bottom-7 left-8 flex max-w-sm flex-col gap-2">
        <span className="font-mono text-[10px] tracking-[0.2em] text-white/70">ENSAIO · 2026</span>
        <h3 className="text-[40px] leading-[1.02] font-semibold tracking-tight text-white">Luz de montanha</h3>
        <p className="text-[13px] text-white/75">Dezoito dias nos Dolomitas, em filme e digital, entre o nascer do sol e a primeira neve.</p>
        <span className="mt-1 inline-flex h-8 w-fit items-center rounded-full bg-white px-4 text-xs font-medium text-black">Ver o ensaio</span>
      </div>
      <span className="absolute right-8 bottom-8 font-mono text-[11px] text-white/70">01 / 08</span>
      <div className="absolute inset-0">{children}</div>
    </div>
  ),
  true,
)

/** An agency site with a floating navigation bar over a hero. */
export const agencyScene = scene('atelier-norte.com.br', ({ children }) => (
  <div className="absolute inset-0 bg-background">
    <div className="absolute inset-y-0 right-0 grid w-[46%] grid-cols-2 grid-rows-2 gap-2 p-3 pl-0">
      <div className="row-span-2 overflow-hidden rounded-2xl">
        <Photo src="/fotos/premium/costa-turquesa.webp" />
      </div>
      <div className="overflow-hidden rounded-2xl">
        <Photo src="/fotos/premium/recife-aereo.webp" />
      </div>
      <div className="overflow-hidden rounded-2xl">
        <Photo src="/fotos/premium/cidade-neon.webp" position="40% 50%" />
      </div>
    </div>
    <div className="absolute bottom-7 left-8 flex w-[44%] flex-col gap-2.5">
      <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">ESTÚDIO DE MARCA · RECIFE</span>
      <h3 className="text-[32px] leading-[1.04] font-semibold tracking-tight text-balance">Marcas com presença de sobra</h3>
      <p className="text-[13px] text-fg-muted">Identidade, site e campanha para negócios que querem ser lembrados.</p>
      <div className="flex gap-2">
        <Pill solid>Ver projetos</Pill>
        <Pill>Falar com a gente</Pill>
      </div>
    </div>
    <div className="absolute inset-x-0 top-3 flex justify-center px-6">{children}</div>
  </div>
))

/** A SaaS landing: pill navigation over the headline and a product preview. */
export const saasScene = scene('balcao.app', ({ children }) => (
  <div className="absolute inset-0 bg-background">
    <div className="absolute inset-x-0 top-3 flex items-center justify-between gap-3 px-6">
      <span className="shrink-0">
        <Mark name="Balcão" />
      </span>
      <div className="flex min-w-0 justify-center">{children}</div>
      <Pill solid className="shrink-0">
        Entrar
      </Pill>
    </div>
    <div className="absolute inset-x-0 top-[74px] flex flex-col items-center gap-2 text-center">
      <h3 className="max-w-md text-[30px] leading-[1.05] font-semibold tracking-tight text-balance">Pedidos, estoque e caixa no mesmo lugar</h3>
      <p className="text-[13px] text-fg-muted">Feito para padarias, cafés e lojas de bairro.</p>
    </div>
    <div className="absolute inset-x-12 top-[168px] bottom-0 rounded-t-2xl border border-b-0 border-border bg-surface shadow-lg">
      <div className="flex h-full gap-3 p-3">
        <div className="flex w-28 flex-col gap-2 border-r border-border pr-3 pt-1">
          <Line w="w-16" />
          <Line w="w-20" />
          <Line w="w-12" />
          <Line w="w-16" />
        </div>
        <div className="grid flex-1 grid-cols-3 gap-2">
          {['R$ 12.480', '184 pedidos', '3 alertas'].map((v) => (
            <div key={v} className="flex flex-col gap-1.5 rounded-lg border border-border bg-background-subtle p-2.5">
              <Line w="w-10" />
              <span className="text-sm font-semibold tabular-nums">{v}</span>
            </div>
          ))}
          <div className="col-span-3 flex items-end gap-1.5 rounded-lg border border-border bg-background-subtle p-3">
            {[40, 62, 48, 80, 66, 92, 74, 100, 84, 96].map((h, i) => (
              <span key={i} className="flex-1 rounded-sm bg-primary/70" style={{ height: `${h * 0.55}px` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  </div>
))

/** A creative agency's full-screen menu: it is the page. */
export const menuPageScene = scene(
  'atelier-norte.com.br/menu',
  ({ children }) => (
    <div className="absolute inset-0 flex flex-col bg-background">
      <div className="flex h-12 shrink-0 items-center justify-between px-6">
        <Mark name="Atelier Norte" />
        <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">MENU</span>
      </div>
      <div className="min-h-0 flex-1 border-t border-border">{children}</div>
    </div>
  ),
  true,
)

/** A portfolio page: avatar, bio and work, with a round menu button in the corner. */
export const portfolioScene = scene('clara.design', ({ children }) => (
  <div className="absolute inset-0 bg-background">
    <div className="absolute top-6 left-8 flex w-56 flex-col gap-3">
      <img src="/fotos/premium/retrato-clara.webp" alt="" className="size-14 rounded-full object-cover outline -outline-offset-1 outline-fg/10" />
      <h3 className="text-2xl leading-tight font-semibold tracking-tight">Clara Moreira</h3>
      <p className="text-[13px] text-fg-muted">Designer de produto em Recife. Interfaces, sistemas de design e identidade.</p>
      <div className="flex gap-5 pt-1">
        {[
          ['42', 'projetos'],
          ['9', 'anos'],
          ['4,9', 'avaliação'],
        ].map(([n, l]) => (
          <div key={l} className="flex flex-col">
            <span className="text-base font-semibold tabular-nums">{n}</span>
            <span className="text-[11px] text-fg-subtle">{l}</span>
          </div>
        ))}
      </div>
      <Pill solid className="mt-1 w-fit">
        Falar comigo
      </Pill>
    </div>
    <div className="absolute inset-y-6 right-6 grid w-[48%] grid-cols-2 grid-rows-2 gap-2.5">
      {['/fotos/premium/claraboia-oval.webp', '/fotos/premium/toquio-neon.webp', '/fotos/premium/relogio-escuro.webp', '/fotos/premium/aurora-montanhas.webp'].map((src) => (
        <div key={src} className="overflow-hidden rounded-xl ring-1 ring-fg/10">
          <Photo src={src} />
        </div>
      ))}
    </div>
    <div className="absolute inset-0">{children}</div>
  </div>
))

/* ----------------------------------------------------------------- cards */

/** A file manager: the folder is the open folder of the screen. */
export const filesScene = scene('arquivos.balcao.app', ({ children }) => (
  <div className="absolute inset-0 flex bg-background">
    <aside className="flex w-36 shrink-0 flex-col gap-3 border-r border-border bg-background-subtle p-4">
      <Mark name="Arquivos" />
      <div className="mt-2 flex flex-col gap-2.5 text-[12px] text-fg-muted">
        {['Recentes', 'Contratos', 'Notas fiscais', 'Fotos', 'Lixeira'].map((t, i) => (
          <span key={t} className={cn('rounded-md px-2 py-1', i === 1 && 'bg-fg/8 font-medium text-fg')}>
            {t}
          </span>
        ))}
      </div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <span className="text-lg font-semibold tracking-tight">Contratos 2026</span>
          <span className="text-[11px] text-fg-subtle">12 arquivos · atualizado hoje às 9h40</span>
        </div>
        <Pill>Enviar arquivo</Pill>
      </div>
      <div className="grid min-h-0 flex-1 grid-cols-[1.1fr_1fr] gap-4">
        <div className="grid place-items-center rounded-xl border border-border bg-surface">{children}</div>
        <ul className="flex flex-col gap-1.5">
          {[
            ['Contrato de aluguel.pdf', '218 KB'],
            ['Proposta Aurora.pdf', '1,2 MB'],
            ['Termo de sigilo.pdf', '94 KB'],
            ['Anexo fiscal.xlsx', '312 KB'],
          ].map(([n, s]) => (
            <li key={n} className="flex items-center gap-2.5 rounded-lg border border-border bg-surface px-3 py-2">
              <span className="grid size-7 place-items-center rounded-md bg-primary/15 text-[9px] font-semibold text-primary-emphasis">{n.split('.').pop()?.toUpperCase()}</span>
              <span className="flex min-w-0 flex-col">
                <span className="truncate text-[12px] font-medium">{n}</span>
                <span className="text-[10px] text-fg-subtle">{s}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </div>
))

/** The lid of a laptop on a desk, with stickers on it. */
export const laptopScene = scene('', ({ children }) => (
  <div className="absolute inset-0 bg-linear-to-b from-background-subtle to-background">
    <div className="absolute top-1/2 left-1/2 h-[250px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-[22px] bg-linear-to-br from-[#d9dce3] via-[#c3c7d1] to-[#9da2b0] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.55)] ring-1 ring-black/10">
      <span aria-hidden className="absolute inset-0 rounded-[22px] bg-linear-to-b from-white/50 to-transparent" />
      <span aria-hidden className="absolute top-3 left-1/2 h-1 w-14 -translate-x-1/2 rounded-full bg-black/10" />
      <div className="absolute top-8 left-9 grid size-[88px] rotate-[-9deg] place-items-center rounded-full bg-linear-to-br from-[#ffd36a] to-[#ff9d3c] text-[28px] shadow-md ring-2 ring-white">
        <span aria-hidden>☕</span>
      </div>
      <div className="absolute right-12 bottom-9 grid h-[70px] w-[110px] rotate-[7deg] place-items-center rounded-xl bg-linear-to-br from-[#1f2430] to-[#0b0d12] text-[12px] font-semibold tracking-widest text-white shadow-md ring-2 ring-white">
        BETA
      </div>
      <div className="absolute right-[88px] top-9 grid size-[58px] rotate-[14deg] place-items-center rounded-2xl bg-linear-to-br from-[#7de3b0] to-[#2fb27a] text-[24px] text-white shadow-md ring-2 ring-white">
        <span aria-hidden>✦</span>
      </div>
      <div className="absolute inset-0 grid place-items-center">{children}</div>
    </div>
  </div>
))

/** A product page: photo on the left, details on the right. The effect is the details. */
export const shopScene = scene('orbe.audio/aurora-pro', ({ children }) => (
  <div className="absolute inset-0 flex gap-6 bg-background p-6">
    <div className="relative w-[44%] shrink-0 overflow-hidden rounded-2xl ring-1 ring-fg/10">
      <Photo src="/fotos/premium/fone-escuro.webp" />
      <span className="absolute top-3 left-3 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-medium text-white">Lançamento</span>
    </div>
    <div className="min-w-0 flex-1">{children}</div>
  </div>
))

/** A features page: a heading and the bento of what the product does. */
export const featuresScene = scene('balcao.app/recursos', ({ children }) => (
  <div className="absolute inset-0 flex flex-col gap-3 bg-background p-5">
    <div className="flex items-center justify-between gap-6">
      <h3 className="text-xl leading-tight font-semibold tracking-tight">Tudo o que a loja precisa</h3>
      <Pill solid>Começar grátis</Pill>
    </div>
    <div className="min-h-0 flex-1">{children}</div>
  </div>
))

/** A team page. */
export const teamScene = scene('atelier-norte.com.br/equipe', ({ children }) => (
  <div className="absolute inset-0 flex flex-col gap-4 bg-background p-6">
    <div className="flex max-w-md flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">EQUIPE</span>
      <h3 className="text-2xl leading-tight font-semibold tracking-tight text-balance">Quem faz o Atelier acontecer</h3>
    </div>
    <div className="min-h-0 flex-1">{children}</div>
  </div>
))

/** A desktop: wallpaper, menu bar and a row of glass app icons. */
export const desktopScene = scene(
  '',
  ({ children }) => (
    <div className="absolute inset-0">
      <Photo src="/fotos/premium/costa-turquesa.webp" />
      <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/45" />
      <div className="absolute inset-x-0 top-0 flex h-6 items-center gap-4 bg-black/25 px-4 text-[11px] font-medium text-white/90">
        <span>Balcão</span>
        <span className="text-white/60">Arquivo</span>
        <span className="text-white/60">Editar</span>
        <span className="ml-auto text-white/70">qui 9:41</span>
      </div>
      <div className="absolute inset-x-0 bottom-6 flex justify-center">{children}</div>
    </div>
  ),
  true,
)

/* -------------------------------------------------------------- controls */

/** A settings screen: the switch is one of its rows. */
export const settingsScene = scene('balcao.app/conta/avisos', ({ children }) => (
  <div className="absolute inset-0 flex bg-background">
    <aside className="flex w-36 shrink-0 flex-col gap-2 border-r border-border bg-background-subtle p-4 text-[12px] text-fg-muted">
      <Mark name="Conta" />
      <div className="mt-2 flex flex-col gap-1">
        {['Perfil', 'Avisos', 'Equipe', 'Cobrança', 'Segurança'].map((t) => (
          <span key={t} className={cn('rounded-md px-2 py-1', t === 'Avisos' && 'bg-fg/8 font-medium text-fg')}>
            {t}
          </span>
        ))}
      </div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col gap-4 p-6">
      <div className="flex flex-col">
        <span className="text-lg font-semibold tracking-tight">Avisos</span>
        <span className="text-[12px] text-fg-muted">Escolha como o Balcão fala com você.</span>
      </div>
      <ul className="flex flex-col divide-y divide-border rounded-xl border border-border bg-surface">
        <li className="px-4 py-3">{children}</li>
        {[
          ['Resumo diário por e-mail', 'Todo dia às 8h, com as vendas de ontem.', true],
          ['Estoque acabando', 'Quando um produto passar de 5 unidades.', true],
          ['Novidades do Balcão', 'No máximo duas por mês.', false],
        ].map(([t, d, on]) => (
          <li key={String(t)} className="flex items-center justify-between gap-4 px-4 py-3">
            <span className="flex flex-col">
              <span className="text-[13px] font-medium">{t}</span>
              <span className="text-[11px] text-fg-subtle">{d}</span>
            </span>
            <span aria-hidden className={cn('flex h-6 w-11 shrink-0 items-center rounded-full p-0.5', on ? 'justify-end bg-primary' : 'justify-start bg-fg/15')}>
              <span className="size-5 rounded-full bg-white shadow-sm" />
            </span>
          </li>
        ))}
      </ul>
    </div>
  </div>
))

/** A music player: the slider is the volume. */
export const playerScene = scene(
  'orbe.audio/player',
  ({ children }) => (
    <div className="absolute inset-0 grid place-items-center bg-background">
      <Photo src="/fotos/premium/lago-alpino.webp" className="absolute inset-0 scale-125 blur-2xl brightness-50" />
      <div className="relative flex w-[400px] flex-col gap-3 rounded-3xl border border-white/10 bg-black/40 p-4 shadow-2xl">
        <div className="flex items-center gap-4">
          <div className="size-20 shrink-0 overflow-hidden rounded-2xl ring-1 ring-white/15">
            <Photo src="/fotos/premium/lago-alpino.webp" />
          </div>
          <div className="flex min-w-0 flex-col gap-0.5">
            <span className="font-mono text-[10px] tracking-[0.2em] text-white/55">TOCANDO AGORA</span>
            <span className="truncate text-lg font-semibold text-white">Bachalpsee, às seis</span>
            <span className="text-[12px] text-white/65">Clara Moreira · Montanhas</span>
          </div>
        </div>
        <div className="flex flex-col gap-1">
          <span className="h-1 rounded-full bg-white/20">
            <span className="block h-full w-[38%] rounded-full bg-white" />
          </span>
          <span className="flex justify-between font-mono text-[10px] text-white/55">
            <span>1:24</span>
            <span>3:42</span>
          </span>
        </div>
        <div className="flex items-center justify-center gap-6 text-white/85">
          <span aria-hidden className="text-lg">
            ⏮
          </span>
          <span aria-hidden className="grid size-10 place-items-center rounded-full bg-white text-lg text-black">
            ▶
          </span>
          <span aria-hidden className="text-lg">
            ⏭
          </span>
        </div>
        <div className="flex items-center justify-center">{children}</div>
      </div>
    </div>
  ),
  true,
)

/** A phone with a wallpaper, where the island sits at the top. */
export const phoneScene = scene('', ({ children }) => (
  <div className="absolute inset-0 bg-linear-to-b from-background-subtle to-background">
    <div className="absolute top-7 left-1/2 h-[420px] w-[336px] -translate-x-1/2 overflow-hidden rounded-[46px] bg-black p-[6px] shadow-[0_30px_60px_-20px_rgba(0,0,0,0.6)] ring-1 ring-fg/20">
      <div className="relative size-full overflow-hidden rounded-[40px]">
        <Photo src="/fotos/premium/aurora-montanhas.webp" position="45% 50%" />
        <span aria-hidden className="absolute inset-0 bg-linear-to-b from-black/35 via-transparent to-black/55" />
        <span className="absolute top-[150px] left-0 w-full text-center text-[60px] leading-none font-light tracking-tight text-white/95 tabular-nums">9:41</span>
        <span className="absolute top-[222px] left-0 w-full text-center text-[13px] text-white/75">quinta, 22 de novembro</span>
        <div className="absolute inset-x-3 top-3 flex justify-center">{children}</div>
      </div>
    </div>
  </div>
))

/** A design editor: tools, a top bar and the canvas the reticle follows. */
export const editorScene = scene(
  'aurora.studio/editor',
  ({ children }) => (
    <div className="absolute inset-0 flex flex-col bg-background-subtle">
      <div className="flex h-9 shrink-0 items-center gap-3 border-b border-border bg-background px-3 text-[11px] text-fg-muted">
        <Mark name="Aurora" />
        <span className="ml-3 text-fg">Cartaz · Festival de inverno</span>
        <span className="ml-auto rounded-md bg-fg/8 px-2 py-0.5 font-mono">100%</span>
      </div>
      <div className="flex min-h-0 flex-1">
        <div className="flex w-10 shrink-0 flex-col items-center gap-3 border-r border-border bg-background py-3">
          {['▢', '○', 'T', '✎', '⌖'].map((g) => (
            <span key={g} className="grid size-6 place-items-center rounded-md text-[13px] text-fg-muted first:bg-fg/10 first:text-fg">
              {g}
            </span>
          ))}
        </div>
        <div className="relative min-w-0 flex-1 overflow-hidden">
          <div className="absolute top-1/2 left-1/2 h-[250px] w-[190px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-md shadow-2xl ring-1 ring-fg/15">
            <Photo src="/fotos/premium/claraboia-oval.webp" />
            <span aria-hidden className="absolute inset-0 bg-linear-to-t from-black/70 via-transparent to-transparent" />
            <span className="absolute bottom-4 left-4 text-xl leading-none font-semibold text-white">
              Festival
              <br />
              de inverno
            </span>
          </div>
          <div className="absolute inset-0">{children}</div>
        </div>
        <div className="hidden w-32 shrink-0 flex-col gap-2 border-l border-border bg-background p-3 sm:flex">
          <Line w="w-12" />
          <Line w="w-full" />
          <Line w="w-20" />
          <Line w="w-full" />
        </div>
      </div>
    </div>
  ),
  true,
)

/* ----------------------------------------------------------------- lists */

/** A social-proof section: who uses it, then numbers. */
export const proofScene = scene('balcao.app/clientes', ({ children }) => (
  <div className="absolute inset-0 flex flex-col justify-center gap-6 bg-background">
    <div className="flex flex-col items-center gap-2 px-8 text-center">
      <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">QUEM USA</span>
      <h3 className="max-w-md text-[26px] leading-tight font-semibold tracking-tight text-balance">Mais de 2.300 negócios vendem pelo Balcão</h3>
    </div>
    <div className="border-y border-border bg-background-subtle py-4">{children}</div>
    <div className="flex justify-center gap-10">
      {[
        ['50 mil', 'negócios'],
        ['R$ 48 mi', 'vendidos por mês'],
        ['4,9', 'nota nas lojas'],
      ].map(([n, l]) => (
        <div key={l} className="flex flex-col items-center">
          <span className="text-xl font-semibold tabular-nums">{n}</span>
          <span className="text-[11px] text-fg-subtle">{l}</span>
        </div>
      ))}
    </div>
  </div>
))

/** An activity panel in an app: the list is the feed. */
export const activityScene = scene('balcao.app/atividade', ({ children }) => (
  <div className="absolute inset-0 flex bg-background">
    <aside className="flex w-36 shrink-0 flex-col gap-2 border-r border-border bg-background-subtle p-4 text-[12px] text-fg-muted">
      <Mark name="Balcão" />
      <div className="mt-2 flex flex-col gap-1">
        {['Painel', 'Atividade', 'Pedidos', 'Estoque', 'Clientes'].map((t) => (
          <span key={t} className={cn('rounded-md px-2 py-1', t === 'Atividade' && 'bg-fg/8 font-medium text-fg')}>
            {t}
          </span>
        ))}
      </div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
      <div className="flex items-end justify-between">
        <div className="flex flex-col">
          <span className="text-lg font-semibold tracking-tight">Atividade</span>
          <span className="text-[12px] text-fg-muted">O que aconteceu na loja agora há pouco.</span>
        </div>
        <Pill>Marcar tudo como lido</Pill>
      </div>
      <div className="min-h-0 flex-1">{children}</div>
    </div>
  </div>
))

/** Pieces of content the scenes hand to the effect as its children. */
export const FILL_BARE = `${FILL} p-0!`

/** What the product page says next to the photo, above the reticle's buttons. */
export function ProductInfo() {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">ORBE ÁUDIO</span>
      <h3 className="text-[26px] leading-tight font-semibold tracking-tight">Fone Aurora Pro</h3>
      <span className="flex items-center gap-1.5 text-[12px] text-fg-muted">
        <span className="text-warning">★★★★★</span> 4,9 · 1.284 avaliações
      </span>
      <p className="mt-1 text-[13px] text-fg-muted">Cancelamento de ruído adaptativo, 40 horas de bateria e som que acompanha a sua cabeça.</p>
      <span className="mt-2 flex items-baseline gap-2">
        <span className="text-2xl font-semibold tabular-nums">R$ 1.290</span>
        <span className="text-[12px] text-fg-subtle line-through">R$ 1.590</span>
        <span className="text-[11px] font-medium text-success">em 10x sem juros</span>
      </span>
    </div>
  )
}

/** The plan the pixel card shows in a pricing page. */
export function ProPlan() {
  return (
    <div className="flex size-full flex-col justify-between gap-2 p-4 text-left">
      <div className="flex flex-col gap-1">
        <span className="flex items-center gap-2">
          <h3 className="text-lg font-semibold">Pro</h3>
          <span className="rounded-full bg-primary/20 px-2 py-0.5 text-[10px] font-semibold text-primary-emphasis">Mais escolhido</span>
        </span>
        <span className="flex items-baseline gap-1">
          <span className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">R$ 49</span>
          <span className="text-[12px] text-fg-muted">/ mês</span>
        </span>
      </div>
      <ul className="m-0 flex list-none flex-col gap-0.5 p-0 text-[12px] text-fg">
        {['Pedidos ilimitados', 'Estoque ao vivo', 'Pix no mesmo dia'].map((t) => (
          <li key={t} className="flex items-center gap-1.5">
            <span className="text-primary-emphasis">✓</span> {t}
          </li>
        ))}
      </ul>
      <span className="grid h-8 place-items-center rounded-lg bg-primary text-[12px] font-medium text-primary-fg">Começar grátis</span>
    </div>
  )
}

const PlanBox = ({ name, price, items }: { name: string; price: string; items: string[] }) => (
  <div className="flex h-full flex-col justify-between gap-2 rounded-2xl border border-border bg-surface p-4">
    <div className="flex flex-col gap-1">
      <h3 className="text-lg font-semibold">{name}</h3>
      <span className="flex items-baseline gap-1">
        <span className="text-[28px] leading-none font-semibold tracking-tight tabular-nums">{price}</span>
        <span className="text-[12px] text-fg-muted">/ mês</span>
      </span>
    </div>
    <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[12px] text-fg-muted">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-1.5">
          <span className="text-fg-subtle">✓</span> {t}
        </li>
      ))}
    </ul>
    <span className="grid h-8 place-items-center rounded-lg border border-border-strong text-[12px] font-medium">Escolher</span>
  </div>
)

/** A pricing page: two plans and, in the middle, the one the pixel card dresses. */
export const pricingScene = scene('balcao.app/precos', ({ children }) => (
  <div className="absolute inset-0 flex flex-col gap-3 bg-background p-5">
    <h3 className="text-center text-xl font-semibold tracking-tight">Um plano para cada tamanho de loja</h3>
    <div className="grid min-h-0 flex-1 grid-cols-3 gap-3">
      <PlanBox name="Essencial" price="R$ 0" items={['Até 50 pedidos', 'Link da loja', 'Suporte por e-mail']} />
      <div className="min-h-0">{children}</div>
      <PlanBox name="Rede" price="R$ 149" items={['Várias lojas', 'Equipe ilimitada', 'Gerente de conta']} />
    </div>
  </div>
))

/** A story page: the steps in words on the left, the stack of cards on the right. */
export const storyScene = scene('balcao.app/como-funciona', ({ children }) => (
  <div className="absolute inset-0 flex items-center gap-8 bg-background px-8">
    <div className="flex w-[38%] shrink-0 flex-col gap-3">
      <span className="font-mono text-[10px] tracking-[0.2em] text-fg-subtle">COMO FUNCIONA</span>
      <h3 className="text-[30px] leading-[1.05] font-semibold tracking-tight text-balance">Do zero ao ar em cinco passos</h3>
      <p className="text-[13px] text-fg-muted">Role ao lado: cada passo gruda no topo e o anterior fica por baixo, como um baralho.</p>
      <Pill solid className="w-fit">
        Ver a demonstração
      </Pill>
    </div>
    <div className="flex min-w-0 flex-1 justify-center">{children}</div>
  </div>
))

/** A live dashboard: a few figures on the left and the team's feed on the right. */
export const dashScene = scene('balcao.app/equipe', ({ children }) => (
  <div className="absolute inset-0 flex gap-5 bg-background p-6">
    <div className="grid w-[42%] shrink-0 grid-cols-2 content-start gap-3">
      <div className="col-span-2 flex flex-col">
        <span className="text-lg font-semibold tracking-tight">Equipe</span>
        <span className="text-[12px] text-fg-muted">O que está acontecendo agora.</span>
      </div>
      {[
        ['12', 'pessoas online'],
        ['38', 'tarefas em andamento'],
        ['94%', 'entregas no prazo'],
        ['4,9', 'nota dos clientes'],
      ].map(([n, l]) => (
        <div key={l} className="flex flex-col gap-0.5 rounded-xl border border-border bg-surface p-3">
          <span className="text-xl font-semibold tabular-nums">{n}</span>
          <span className="text-[11px] text-fg-subtle">{l}</span>
        </div>
      ))}
    </div>
    <div className="flex min-w-0 flex-1 justify-center">{children}</div>
  </div>
))
