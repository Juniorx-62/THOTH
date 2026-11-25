/*
 * UI LAB · laboratório de componentes com seletor de identidades visuais.
 * Arquivo único, auto-contido: React + Tailwind CSS + lucide-react. Sem outras dependências.
 *
 * Contém 26 identidades: as 10 direções do briefing e as 16 geradas no THOTH
 * (propostas iniciais, ADR 0012, ADR 0013 e as variações A a L).
 * Atalhos: [ e ] trocam de identidade, M alterna claro/escuro, ⌘K / Ctrl+K foca o seletor.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent as RKeyboardEvent, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { Check, ChevronLeft, ChevronRight, Command, Copy, Moon, Sun } from 'lucide-react'

/* ───────────────────────── Dados das identidades ───────────────────────── */

type Mode = 'dark' | 'light'
type Palette = { bg: string; card: string; border: string; accent: string }
type Fx = 'cross' | 'terminal' | 'blueprint' | 'mono' | 'oscillo' | 'pcb' | 'braun' | 'raycast' | 'terracotta' | 'linear' | 'plain' | 'ruler'
type TitleStyle = 'tight' | 'heavy' | 'serif'
type Identity = {
  id: string
  group: 'brief' | 'thoth'
  name: string
  ref: string
  dark: Palette
  light: Palette
  fx: Fx
  radius: number
  title: TitleStyle
}

const p = (bg: string, card: string, border: string, accent: string): Palette => ({ bg, card, border, accent })

const IDENTITIES: Identity[] = [
  // ── As 10 direções do briefing ──
  { id: 'B01', group: 'brief', name: 'Grafite & Laranja Internacional', ref: 'Teenage Engineering', dark: p('#111113', '#18181B', '#27272A', '#FF4F00'), light: p('#F5F5F4', '#FFFFFF', '#E4E4E7', '#E04400'), fx: 'cross', radius: 0, title: 'tight' },
  { id: 'B02', group: 'brief', name: 'Ardósia & Verde Fósforo', ref: 'Swiss Terminal', dark: p('#0C0E12', '#13161C', '#1F242D', '#10B981'), light: p('#F8FAFC', '#FFFFFF', '#E2E8F0', '#059669'), fx: 'terminal', radius: 4, title: 'tight' },
  { id: 'B03', group: 'brief', name: 'Papel Editorial & Azul Cobalto', ref: 'Blueprint', dark: p('#121417', '#191C21', '#282C34', '#3B82F6'), light: p('#F7F6F2', '#FFFFFF', '#E5E3DC', '#1D4ED8'), fx: 'blueprint', radius: 2, title: 'tight' },
  { id: 'B04', group: 'brief', name: 'Monocromático Absoluto', ref: 'Brutalismo refinado', dark: p('#09090B', '#121214', '#27272A', '#FAFAFA'), light: p('#FAFAFA', '#FFFFFF', '#E4E4E7', '#09090B'), fx: 'mono', radius: 0, title: 'tight' },
  { id: 'B05', group: 'brief', name: 'Carvão Quente & Âmbar Industrial', ref: 'Osciloscópio', dark: p('#141210', '#1C1917', '#292524', '#F59E0B'), light: p('#FAF8F5', '#FFFFFF', '#E7E5E4', '#D97706'), fx: 'oscillo', radius: 6, title: 'tight' },
  { id: 'B06', group: 'brief', name: 'Verde Musgo & Creme', ref: 'PCB / KiCad', dark: p('#0E1310', '#151C18', '#222E27', '#84CC16'), light: p('#F3F5F2', '#FFFFFF', '#DCE2DA', '#4D7C0F'), fx: 'pcb', radius: 4, title: 'tight' },
  { id: 'B07', group: 'brief', name: 'Aço Escovado & Carmesim', ref: 'Braun / Dieter Rams', dark: p('#16171A', '#1E2024', '#2E3138', '#EF4444'), light: p('#EFEFF1', '#F9F9FB', '#D8D9DF', '#DC2626'), fx: 'braun', radius: 3, title: 'tight' },
  { id: 'B08', group: 'brief', name: 'Índigo Profundo & Ciano Gelo', ref: 'Raycast Night', dark: p('#0B0D14', '#121520', '#1E2336', '#38BDF8'), light: p('#F4F7FB', '#FFFFFF', '#DCE4F0', '#0284C7'), fx: 'raycast', radius: 10, title: 'tight' },
  { id: 'B09', group: 'brief', name: 'Terracota & Areia', ref: 'Estúdio editorial', dark: p('#171413', '#211D1B', '#332D2A', '#E07A5F'), light: p('#F6F3EE', '#FCFBF9', '#E6E0D6', '#C85A3B'), fx: 'terracotta', radius: 12, title: 'serif' },
  { id: 'B10', group: 'brief', name: 'Obsidiana & Índigo Dessaturado', ref: 'Linear Classic', dark: p('#0D0D10', '#141419', '#23232C', '#818CF8'), light: p('#F9F9FB', '#FFFFFF', '#E4E4EC', '#4F46E5'), fx: 'linear', radius: 8, title: 'tight' },
  // ── As 16 geradas no THOTH, em ordem cronológica ──
  { id: 'T01', group: 'thoth', name: 'Obsidiana & Âmbar', ref: 'Proposta inicial B', dark: p('#0B0E13', '#12161D', '#283040', '#E8A93B'), light: p('#FAF8F3', '#FFFFFF', '#DDD6C7', '#E8A93B'), fx: 'plain', radius: 8, title: 'tight' },
  { id: 'T02', group: 'thoth', name: 'Verdigris & Coral', ref: 'Proposta inicial C', dark: p('#08110F', '#0F1C19', '#243B36', '#3DD6A3'), light: p('#F3F8F6', '#FFFFFF', '#C9DBD4', '#0B7A58'), fx: 'plain', radius: 8, title: 'tight' },
  { id: 'T03', group: 'thoth', name: 'Grafite & Índigo', ref: 'ADR 0012', dark: p('#0B0C10', '#15171F', '#2B303D', '#5B7CFA'), light: p('#F6F7FB', '#FFFFFF', '#DCE0EC', '#3550D6'), fx: 'plain', radius: 8, title: 'tight' },
  { id: 'T04', group: 'thoth', name: 'Violeta & Ouro', ref: 'ADR 0013', dark: p('#141316', '#1E1B20', '#35303A', '#8E7CF8'), light: p('#F6F1E6', '#FFFDF8', '#DDD5C2', '#5B43D6'), fx: 'plain', radius: 8, title: 'tight' },
  { id: 'T05', group: 'thoth', name: 'A · Editorial', ref: 'Grafite, marfim, violeta', dark: p('#141416', '#1C1C20', '#2E2E34', '#8E7CF8'), light: p('#F6F1E6', '#FFFDF8', '#DDD5C2', '#5B43D6'), fx: 'plain', radius: 4, title: 'serif' },
  { id: 'T06', group: 'thoth', name: 'B · Clara', ref: 'Areia, carvão, verde ácido', dark: p('#141510', '#1D1F17', '#33372A', '#C5F135'), light: p('#EEE8DA', '#F8F4EA', '#D6CDB6', '#C5F135'), fx: 'plain', radius: 14, title: 'tight' },
  { id: 'T07', group: 'thoth', name: 'C · Técnica', ref: 'Preto azulado, branco, ciano', dark: p('#070B12', '#0E1420', '#1F2A3E', '#22D3EE'), light: p('#F4F7FB', '#FFFFFF', '#D4DCE8', '#0E7490'), fx: 'plain', radius: 4, title: 'tight' },
  { id: 'T08', group: 'thoth', name: 'D · Ouro moderno', ref: 'Tinta quente, ouro, violeta', dark: p('#141210', '#1E1A16', '#38312A', '#E3B25C'), light: p('#F7F2E8', '#FFFDF8', '#DDD4C0', '#E3B25C'), fx: 'plain', radius: 6, title: 'tight' },
  { id: 'T09', group: 'thoth', name: 'E · Aurora', ref: 'Tinta violeta, menta', dark: p('#0E0B18', '#181429', '#2D2648', '#9B7BFF'), light: p('#F6F3FF', '#FFFFFF', '#D9D2EE', '#5B3FD9'), fx: 'plain', radius: 10, title: 'tight' },
  { id: 'T10', group: 'thoth', name: 'F · Neutro suave', ref: 'Pedra quente, violeta contido', dark: p('#1C1A18', '#252320', '#3C3832', '#A798F5'), light: p('#F3EFE8', '#FBF9F5', '#D9D2C4', '#6F5BD8'), fx: 'plain', radius: 12, title: 'tight' },
  { id: 'T11', group: 'thoth', name: 'G · Escriba', ref: 'Padrão do THOTH', dark: p('#12110E', '#1B1915', '#34302A', '#FF7A55'), light: p('#F4F0E6', '#FBF9F3', '#D8D0BD', '#C23A1D'), fx: 'ruler', radius: 2, title: 'serif' },
  { id: 'T12', group: 'thoth', name: 'H · Lima', ref: 'Lima, verde-floresta, menta', dark: p('#0A1A09', '#112C0F', '#24521F', '#C9FA64'), light: p('#F4F7E9', '#FCFDF7', '#D3DCB8', '#C9FA64'), fx: 'plain', radius: 14, title: 'heavy' },
  { id: 'T13', group: 'thoth', name: 'I · Violeta e amarelo', ref: 'Violeta profundo, amarelo', dark: p('#0F0620', '#1B0D38', '#34206A', '#FDEB14'), light: p('#F3F0FA', '#FFFFFF', '#D6CDEA', '#6410C9'), fx: 'plain', radius: 12, title: 'heavy' },
  { id: 'T14', group: 'thoth', name: 'J · Ciano e rosa', ref: 'Ciano gelado, rosa vivo', dark: p('#061418', '#0E252B', '#1F4852', '#EC3F97'), light: p('#EEFAFC', '#FFFFFF', '#C3E3E9', '#EC3F97'), fx: 'plain', radius: 16, title: 'heavy' },
  { id: 'T15', group: 'thoth', name: 'K · Magenta e preto', ref: 'Preto puro, magenta', dark: p('#000000', '#0E0E0E', '#2A2A2A', '#FF169C'), light: p('#FFFFFF', '#FFFFFF', '#DCDCDC', '#D6007F'), fx: 'plain', radius: 3, title: 'heavy' },
  { id: 'T16', group: 'thoth', name: 'L · Laranja vivo', ref: 'Laranja-vermelho, preto', dark: p('#0A0A0A', '#171717', '#2E2E2E', '#FF422A'), light: p('#FFFAF7', '#FFFFFF', '#F2D3C5', '#FF422A'), fx: 'plain', radius: 8, title: 'heavy' },
]

/* ───────────────────────── Cor: contraste e derivados ───────────────────────── */

const toRgb = (h: string): [number, number, number] => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
const toHex = (c: number[]) => '#' + c.map((v) => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('').toUpperCase()
const mix = (a: string, b: string, t: number) => {
  const x = toRgb(a)
  const y = toRgb(b)
  return toHex(x.map((v, i) => v + (y[i] - v) * t))
}
const luminance = (h: string) => {
  const [r, g, b] = toRgb(h).map((v) => {
    const s = v / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((m, n) => n - m)
  return (hi + 0.05) / (lo + 0.05)
}
/** Empurra a cor na direção do texto até atingir o contraste mínimo contra o fundo. */
const ensure = (color: string, against: string, min: number, toward: string) => {
  let c = color
  for (let i = 0; i < 24 && contrast(c, against) < min; i++) c = mix(c, toward, 0.08)
  return c
}

type Tokens = {
  bg: string
  surface: string
  border: string
  text1: string
  text2: string
  accent: string
  accentInk: string
  onAccent: string
  hover: string
  min: number
}

function derive(pal: Palette, mode: Mode): Tokens {
  const dark = mode === 'dark'
  const text1 = dark ? mix(pal.bg, '#FFFFFF', 0.93) : mix(pal.bg, '#000000', 0.93)
  const text2 = dark ? mix(pal.bg, '#FFFFFF', 0.64) : mix(pal.bg, '#000000', 0.68)
  const accentInk = ensure(pal.accent, pal.card, 4.5, dark ? '#FFFFFF' : '#000000')
  const onAccent = contrast('#000000', pal.accent) >= contrast('#FFFFFF', pal.accent) ? '#000000' : '#FFFFFF'
  const hover = mix(pal.card, dark ? '#FFFFFF' : '#000000', 0.045)
  const min = Math.min(contrast(text1, pal.bg), contrast(text2, pal.card), contrast(accentInk, pal.card), contrast(onAccent, pal.accent))
  return { bg: pal.bg, surface: pal.card, border: pal.border, text1, text2, accent: pal.accent, accentInk, onAccent, hover, min }
}

/* ───────────────────────── Estilos (efeitos por identidade) ───────────────────────── */

const NOISE = "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .8 0'/></filter><rect width='160' height='160' filter='url(%23n)'/></svg>\")"

const CSS = `
:root{--bg-canvas:#111113;--bg-surface:#18181B;--border-subtle:#27272A;--text-primary:#EDEDEF;--text-secondary:#A1A1AA;--accent:#FF4F00;--accent-ink:#FF8A55;--on-accent:#000;--hover-surface:#1E1E21;--radius:0px;--hl:rgba(255,255,255,.06)}
html,body{margin:0;background:var(--bg-canvas);color:var(--text-primary);font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
*{box-sizing:border-box}
.mono{font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;font-size:11px;text-transform:uppercase;letter-spacing:.08em}
.lab-root{position:relative;min-height:100vh;background:var(--bg-canvas);color:var(--text-primary)}
.lab-bg{position:fixed;inset:0;pointer-events:none;z-index:0}
.lab-root>*:not(.lab-bg){position:relative;z-index:1}
.t-serif{font-family:"Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif;font-weight:400;letter-spacing:-.02em}
.t-heavy{font-weight:800;letter-spacing:-.04em}
.t-tight{font-weight:600;letter-spacing:-.03em}
:focus-visible{outline:2px solid var(--accent-ink);outline-offset:2px}

/* Cartão: superfície fosca, borda de 1px, sem sombra pesada */
.lab-card{position:relative;isolation:isolate;overflow:hidden;background:var(--bg-surface);border:1px solid var(--border-subtle);border-radius:var(--radius);transition:background-color .2s,border-color .2s;box-shadow:none}
.lab-card::after{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:0;transition:opacity .25s;border-radius:inherit;background:radial-gradient(22rem circle at var(--mx,50%) var(--my,50%),var(--spot,color-mix(in oklab,var(--accent) 9%,transparent)),transparent 62%)}
.lab-card:hover::after{opacity:1}
.btn{border-radius:calc(var(--radius) * .6);transition:transform .12s,background-color .15s,border-color .15s}
.btn:active{transform:scale(.98)}

/* 01 · Teenage Engineering: divisórias contínuas e cruzes de mira */
[data-fx='cross'] .lab-grid{gap:1px;background:var(--border-subtle);border:1px solid var(--border-subtle)}
[data-fx='cross'] .lab-card{--spot:color-mix(in oklab,var(--text-primary) 5%,transparent);border:0;border-radius:0;overflow:visible}
.xm{position:absolute;width:13px;height:13px;pointer-events:none;color:var(--text-secondary);z-index:3}
.xm::before,.xm::after{content:'';position:absolute;background:currentColor}
.xm::before{left:6px;top:0;width:1px;height:13px}
.xm::after{top:6px;left:0;height:1px;width:13px}
.xm.tl{top:-7px;left:-7px}.xm.tr{top:-7px;right:-7px}.xm.bl{bottom:-7px;left:-7px}.xm.br{bottom:-7px;right:-7px}
/* 02 · Swiss Terminal: linha superior acesa no hover */
[data-fx='terminal'] .lab-card::before{content:'';position:absolute;left:0;right:0;top:0;height:1px;background:var(--accent);opacity:0;transition:opacity .2s;z-index:2}
[data-fx='terminal'] .lab-card:hover::before{opacity:1}
/* 03 · Blueprint: grade de pontos de 1px a cada 24px */
[data-fx='blueprint'] .lab-bg{background-image:radial-gradient(color-mix(in oklab,var(--text-primary) 16%,transparent) 1px,transparent 1.2px);background-size:24px 24px}
/* 04 · Monocromático: diagonal ultra-sutil que fica sólida no hover */
[data-fx='mono'] .lab-card::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;transition:opacity .25s;background-image:repeating-linear-gradient(45deg,color-mix(in oklab,var(--text-primary) 3%,transparent) 0 1px,transparent 1px 6px)}
[data-fx='mono'] .lab-card:hover::before{opacity:0}
/* 05 · Osciloscópio: radial âmbar a 6% e ruído granulado nos cartões */
[data-fx='oscillo'] .lab-bg{background:radial-gradient(60rem 34rem at 82% -12%,color-mix(in oklab,var(--accent) 6%,transparent),transparent 70%)}
[data-fx='oscillo'] .lab-card::before{content:'';position:absolute;inset:0;z-index:-1;pointer-events:none;opacity:.07;background-image:${NOISE};background-size:160px 160px}
/* 06 · PCB: grade que só aparece em volta do cursor */
[data-fx='pcb'] .lab-bg{background-image:linear-gradient(to right,color-mix(in oklab,var(--accent) 26%,transparent) 1px,transparent 1px),linear-gradient(to bottom,color-mix(in oklab,var(--accent) 26%,transparent) 1px,transparent 1px);background-size:28px 28px;-webkit-mask-image:radial-gradient(240px circle at var(--px,-999px) var(--py,-999px),#000,transparent);mask-image:radial-gradient(240px circle at var(--px,-999px) var(--py,-999px),#000,transparent)}
/* 07 · Braun: aresta superior usinada e botões mecânicos */
[data-fx='braun'] .lab-card{box-shadow:inset 0 1px 0 var(--hl)}
[data-fx='braun'] .btn-mech{box-shadow:inset 0 1px 0 var(--hl),0 2px 0 var(--border-subtle);border:1px solid var(--border-subtle)}
[data-fx='braun'] .btn-mech:active{box-shadow:inset 0 1px 0 var(--hl),0 0 0 var(--border-subtle);transform:translateY(2px) scale(.98)}
/* 08 · Raycast Night: borda reativa que acende junto ao cursor */
[data-fx='raycast'] .lab-card::before{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:inherit;padding:1px;opacity:0;transition:opacity .2s;background:radial-gradient(210px circle at var(--mx,50%) var(--my,50%),var(--accent),transparent 70%);-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
[data-fx='raycast'] .lab-card:hover::before{opacity:1}
/* 09 · Estúdio editorial: diagonal de 135° a 4% */
[data-fx='terracotta'] .lab-bg{background:linear-gradient(135deg,color-mix(in oklab,var(--accent) 4%,transparent),transparent 62%)}
/* 10 · Linear Classic: feixe vertical no topo; elevação por tom no hover */
[data-fx='linear'] .lab-bg{background:radial-gradient(ellipse 13% 72% at 50% 0,color-mix(in oklab,var(--accent) 17%,transparent),transparent 72%)}
[data-fx='linear'] .lab-card:hover{background:var(--hover-surface)}
/* G · Escriba: régua graduada sob o título */
.ruler{height:10px;border-top:1px solid var(--text-primary);background-image:linear-gradient(to right,color-mix(in oklab,var(--text-primary) 55%,transparent) 1px,transparent 1px),linear-gradient(to right,var(--text-primary) 1px,transparent 1px);background-size:8px 5px,56px 10px;background-repeat:repeat-x}

@media (prefers-reduced-motion:reduce){.lab-card,.lab-card::after,.btn,.knob,.mag{transition:none!important}}
`

/* ───────────────────────── Peças reutilizáveis ───────────────────────── */

function trackPointer(e: RPointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

function Card({ code, title, meta, led, cross, className = '', children }: { code: string; title: string; meta: string; led?: boolean; cross?: boolean; className?: string; children: ReactNode }) {
  return (
    <section onPointerMove={trackPointer} className={`lab-card flex min-w-0 flex-col ${className}`} aria-label={title}>
      {cross && (
        <>
          <i className="xm tl" aria-hidden />
          <i className="xm tr" aria-hidden />
          <i className="xm bl" aria-hidden />
          <i className="xm br" aria-hidden />
        </>
      )}
      <header className="mono flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-2.5 text-[var(--text-secondary)]">
        <span>{code}</span>
        <span className="flex items-center gap-2">
          {led && <i aria-hidden className="inline-block size-1.5 rounded-full" style={{ background: 'var(--accent)', boxShadow: '0 0 0 3px color-mix(in oklab,var(--accent) 22%,transparent)' }} />}
          {meta}
        </span>
      </header>
      <div className="flex flex-1 flex-col gap-4 p-4">
        <h2 className="text-lg leading-tight tracking-[-0.03em] text-[var(--text-primary)]">{title}</h2>
        {children}
      </div>
    </section>
  )
}

/* 1 · Botão magnético */
function MagneticButton({ mech }: { mech: boolean }) {
  const wrap = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const [clicks, setClicks] = useState(0)
  const move = (e: RPointerEvent<HTMLDivElement>) => {
    const b = btn.current
    if (!b) return
    const r = b.getBoundingClientRect()
    const dx = e.clientX - (r.left + r.width / 2)
    const dy = e.clientY - (r.top + r.height / 2)
    const dist = Math.hypot(dx, dy)
    const reach = 140
    const pull = dist < reach ? (1 - dist / reach) * 0.42 : 0
    b.style.transition = 'transform .08s linear'
    b.style.transform = `translate3d(${(dx * pull).toFixed(1)}px, ${(dy * pull).toFixed(1)}px, 0)`
  }
  const leave = () => {
    const b = btn.current
    if (!b) return
    b.style.transition = 'transform .5s cubic-bezier(.34,1.56,.64,1)'
    b.style.transform = 'translate3d(0,0,0)'
  }
  return (
    <div ref={wrap} onPointerMove={move} onPointerLeave={leave} className="mag grid h-40 place-items-center rounded-[var(--radius)] border border-dashed border-[var(--border-subtle)]">
      <div className="flex flex-col items-center gap-3">
        <button
          ref={btn}
          type="button"
          onClick={() => setClicks((n) => n + 1)}
          className={`btn mono h-11 px-6 font-semibold ${mech ? 'btn-mech' : ''}`}
          style={{ background: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Confirmar
        </button>
        <span className="mono text-[var(--text-secondary)]">Acionamentos {String(clicks).padStart(3, '0')}</span>
      </div>
    </div>
  )
}

/* 2 · Switch com mola e LED */
function SpringSwitch({ id, label, initial }: { id: string; label: string; initial: boolean }) {
  const [on, setOn] = useState(initial)
  return (
    <div className="flex items-center justify-between gap-4 border-b border-[var(--border-subtle)] py-3 last:border-b-0">
      <div className="flex min-w-0 items-center gap-3">
        <i
          aria-hidden
          className="inline-block size-1.5 shrink-0 rounded-full transition-[background-color,box-shadow] duration-200"
          style={{ background: on ? 'var(--accent)' : 'var(--border-subtle)', boxShadow: on ? '0 0 0 3px color-mix(in oklab,var(--accent) 24%,transparent)' : 'none' }}
        />
        <label htmlFor={id} className="mono truncate text-[var(--text-primary)]">
          {label}
        </label>
      </div>
      <div className="flex items-center gap-3">
        <span className="mono w-6 text-right text-[var(--text-secondary)]" aria-hidden>
          {on ? 'On' : 'Off'}
        </span>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => setOn((v) => !v)}
          className="btn relative h-7 w-12 shrink-0 border border-[var(--border-subtle)] p-0.5"
          style={{ background: on ? 'color-mix(in oklab,var(--accent) 22%,var(--bg-surface))' : 'var(--bg-canvas)', borderRadius: 'min(var(--radius), 14px)' }}
        >
          <span
            className="knob block h-[22px] w-[22px]"
            style={{
              borderRadius: 'min(calc(var(--radius) - 2px), 11px)',
              background: on ? 'var(--accent)' : 'var(--text-secondary)',
              transform: `translateX(${on ? 20 : 0}px)`,
              transition: 'transform .5s cubic-bezier(.34,1.7,.5,1), background-color .2s',
            }}
          />
        </button>
      </div>
    </div>
  )
}

/* 3 · Slider de precisão com escala graduada */
function PrecisionSlider() {
  const [value, setValue] = useState(42)
  const track = useRef<HTMLDivElement>(null)
  const drag = useRef(false)
  const clamp = (v: number) => Math.max(0, Math.min(100, Math.round(v * 10) / 10))
  const set = useCallback((v: number) => setValue(clamp(v)), [])
  const nudge = useCallback((d: number) => setValue((v) => clamp(v + d)), [])
  const fromX = (x: number) => {
    const r = track.current?.getBoundingClientRect()
    if (r) set(((x - r.left) / r.width) * 100)
  }
  const onKey = (e: RKeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 10 : e.altKey ? 0.1 : 1
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') nudge(step)
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') nudge(-step)
    else if (e.key === 'Home') set(0)
    else if (e.key === 'End') set(100)
    else return
    e.preventDefault()
  }
  const ticks = Array.from({ length: 51 }, (_, i) => i * 2)
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-end justify-between">
        <span className="mono text-[var(--text-secondary)]">Ganho</span>
        <span className="text-3xl leading-none tracking-[-0.03em] tabular-nums text-[var(--text-primary)]">
          {value.toFixed(1).padStart(5, '0')}
          <span className="mono ml-1 text-[var(--text-secondary)]">dB</span>
        </span>
      </div>
      <div
        ref={track}
        role="slider"
        tabIndex={0}
        aria-label="Ganho"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-valuetext={`${value.toFixed(1)} decibéis`}
        onKeyDown={onKey}
        onPointerDown={(e) => {
          drag.current = true
          e.currentTarget.setPointerCapture(e.pointerId)
          fromX(e.clientX)
        }}
        onPointerMove={(e) => drag.current && fromX(e.clientX)}
        onPointerUp={() => (drag.current = false)}
        onPointerCancel={() => (drag.current = false)}
        className="relative h-16 cursor-ew-resize touch-none select-none border border-[var(--border-subtle)] bg-[var(--bg-canvas)]"
        style={{ borderRadius: 'min(var(--radius), 6px)' }}
      >
        <div className="absolute inset-x-3 top-3 bottom-5">
          {ticks.map((t) => {
            const major = t % 10 === 0
            return (
              <i key={t} aria-hidden className="absolute top-0 w-px bg-[var(--text-secondary)]" style={{ left: `${t}%`, height: major ? 20 : t % 4 === 0 ? 12 : 7, opacity: major ? 0.9 : 0.5 }} />
            )
          })}
          {ticks
            .filter((t) => t % 20 === 0)
            .map((t) => (
              <span key={t} aria-hidden className="mono absolute -translate-x-1/2 text-[9px] text-[var(--text-secondary)]" style={{ left: `${t}%`, top: 24 }}>
                {t}
              </span>
            ))}
          <i aria-hidden className="absolute top-0 bottom-[-6px] w-0.5 -translate-x-1/2" style={{ left: `${value}%`, background: 'var(--accent)' }} />
          <i aria-hidden className="absolute -top-1.5 size-2.5 -translate-x-1/2 rotate-45" style={{ left: `${value}%`, background: 'var(--accent)' }} />
        </div>
      </div>
      <p className="mono text-[var(--text-secondary)]">← → 1 · Shift 10 · Alt 0,1</p>
    </div>
  )
}

/* 4 · Copiador de token com feedback */
function TokenCopier({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle')
  const timer = useRef<number | undefined>(undefined)
  const codeRef = useRef<HTMLElement>(null)
  useEffect(() => () => window.clearTimeout(timer.current), [])
  const copy = async () => {
    let ok = false
    try {
      await navigator.clipboard.writeText(text)
      ok = true
    } catch {
      const ta = document.createElement('textarea')
      ta.value = text
      ta.setAttribute('readonly', '')
      ta.style.position = 'fixed'
      ta.style.opacity = '0'
      document.body.appendChild(ta)
      ta.select()
      try {
        ok = document.execCommand('copy')
      } catch {
        ok = false
      }
      ta.remove()
    }
    if (!ok && codeRef.current) {
      // Sem permissão de área de transferência: deixa o texto selecionado para copiar com Ctrl+C.
      const range = document.createRange()
      range.selectNodeContents(codeRef.current)
      const sel = window.getSelection()
      sel?.removeAllRanges()
      sel?.addRange(range)
    }
    setState(ok ? 'copied' : 'failed')
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setState('idle'), 1800)
  }
  return (
    <div className="flex flex-col gap-3">
      <pre className="mono m-0 overflow-x-auto border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 normal-case leading-6 tracking-normal text-[var(--text-primary)]" style={{ borderRadius: 'min(var(--radius), 6px)', fontSize: 12 }}>
        <code ref={codeRef}>{text}</code>
      </pre>
      <div className="flex items-center justify-between gap-3">
        <span className="mono text-[var(--text-secondary)]" role="status" aria-live="polite">
          {state === 'copied' ? 'Copiado para a área de transferência' : state === 'failed' ? 'Sem acesso à área de transferência: texto selecionado, use Ctrl+C' : label}
        </span>
        <button
          type="button"
          onClick={copy}
          className="btn mono relative flex h-9 w-28 items-center justify-center gap-2 border border-[var(--border-subtle)] text-[var(--text-primary)] hover:border-[var(--accent)]"
          style={{ background: state === 'copied' ? 'var(--accent)' : 'transparent', color: state === 'copied' ? 'var(--on-accent)' : undefined, transition: 'background-color .2s,color .2s,border-color .15s,transform .12s' }}
          aria-label="Copiar tokens"
        >
          <span className="relative grid size-4 place-items-center">
            <Copy className="absolute size-4 transition-[opacity,transform] duration-200" style={{ opacity: state === 'copied' ? 0 : 1, transform: state === 'copied' ? 'scale(.5) rotate(-30deg)' : 'none' }} aria-hidden />
            <Check className="absolute size-4 transition-[opacity,transform] duration-200" style={{ opacity: state === 'copied' ? 1 : 0, transform: state === 'copied' ? 'none' : 'scale(.5) rotate(30deg)' }} aria-hidden />
          </span>
          {state === 'copied' ? 'Copiado' : 'Copiar'}
        </button>
      </div>
    </div>
  )
}

/* ───────────────────────── Aplicação ───────────────────────── */

const readStored = (key: string): string | null => {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}
const store = (key: string, value: string) => {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* sem armazenamento: segue sem lembrar */
  }
}

export default function App() {
  const [index, setIndex] = useState(() => {
    const saved = readStored('uilab.identity')
    const i = IDENTITIES.findIndex((x) => x.id === saved)
    return i >= 0 ? i : 0
  })
  const [mode, setMode] = useState<Mode>(() => {
    const saved = readStored('uilab.mode')
    if (saved === 'dark' || saved === 'light') return saved
    return typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: light)').matches ? 'light' : 'dark'
  })
  const selectRef = useRef<HTMLSelectElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const identity = IDENTITIES[index]
  const t = useMemo(() => derive(identity[mode], mode), [identity, mode])

  useEffect(() => {
    store('uilab.identity', identity.id)
  }, [identity.id])
  useEffect(() => {
    store('uilab.mode', mode)
  }, [mode])

  const go = useCallback((d: number) => setIndex((i) => (i + d + IDENTITIES.length) % IDENTITIES.length), [])
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        selectRef.current?.focus()
      } else if (tag !== 'INPUT' && tag !== 'TEXTAREA' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        if (e.key === '[') go(-1)
        else if (e.key === ']') go(1)
        else if (e.key.toLowerCase() === 'm') setMode((m) => (m === 'dark' ? 'light' : 'dark'))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [go])

  const vars = {
    '--bg-canvas': t.bg,
    '--bg-surface': t.surface,
    '--border-subtle': t.border,
    '--text-primary': t.text1,
    '--text-secondary': t.text2,
    '--accent': t.accent,
    '--accent-ink': t.accentInk,
    '--on-accent': t.onAccent,
    '--hover-surface': t.hover,
    '--radius': `${identity.radius}px`,
    '--hl': mode === 'dark' ? 'rgba(255,255,255,.06)' : 'rgba(255,255,255,.85)',
  } as CSSProperties

  // Variáveis também na raiz do documento: o fundo da página acompanha a identidade.
  useEffect(() => {
    const el = document.documentElement
    for (const [k, v] of Object.entries(vars)) el.style.setProperty(k, String(v))
    el.style.colorScheme = mode
  })

  const fx = identity.fx
  const onRootMove = (e: RPointerEvent<HTMLDivElement>) => {
    if (fx !== 'pcb') return
    rootRef.current?.style.setProperty('--px', `${e.clientX}px`)
    rootRef.current?.style.setProperty('--py', `${e.clientY}px`)
  }
  const titleClass = identity.title === 'serif' ? 't-serif' : identity.title === 'heavy' ? 't-heavy' : 't-tight'
  const tokenText = `--bg-canvas: ${t.bg};\n--bg-surface: ${t.surface};\n--border-subtle: ${t.border};\n--text-primary: ${t.text1};\n--text-secondary: ${t.text2};\n--accent: ${t.accent};`
  const asym = fx === 'terracotta'
  const brief = IDENTITIES.filter((x) => x.group === 'brief')
  const thoth = IDENTITIES.filter((x) => x.group === 'thoth')

  const swatches: [string, string][] = [
    ['Canvas', t.bg],
    ['Surface', t.surface],
    ['Borda', t.border],
    ['Texto 1', t.text1],
    ['Texto 2', t.text2],
    ['Accent', t.accent],
  ]
  const checks: [string, number][] = [
    ['Texto 1 / canvas', contrast(t.text1, t.bg)],
    ['Texto 2 / surface', contrast(t.text2, t.surface)],
    ['Accent (texto) / surface', contrast(t.accentInk, t.surface)],
    ['Rótulo / accent', contrast(t.onAccent, t.accent)],
  ]

  return (
    <div ref={rootRef} className="lab-root" data-fx={fx} style={vars} onPointerMove={onRootMove}>
      <style>{CSS}</style>
      <div className="lab-bg" aria-hidden />

      {/* Console técnico */}
      <div className="sticky top-0 z-20 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)]/92 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-4 gap-y-2 px-4 py-2.5 sm:px-6">
          <span className="mono flex items-center gap-2 text-[var(--text-primary)]">
            <i aria-hidden className="inline-block size-1.5 rounded-full" style={{ background: 'var(--accent)' }} />
            UI·Lab
          </span>
          {fx === 'terminal' && <span className="mono hidden text-[var(--accent-ink)] sm:inline">Sys nominal · 60 fps</span>}
          <div className="ml-auto flex min-w-0 flex-wrap items-center gap-2">
            <button type="button" aria-label="Identidade anterior" onClick={() => go(-1)} className="btn grid size-8 place-items-center border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <label className="sr-only" htmlFor="identity-select">
              Identidade visual
            </label>
            <select
              id="identity-select"
              ref={selectRef}
              value={identity.id}
              onChange={(e) => setIndex(Math.max(0, IDENTITIES.findIndex((x) => x.id === e.target.value)))}
              className="mono h-8 min-w-0 max-w-[15rem] border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[var(--text-primary)] sm:max-w-[22rem]"
              style={{ borderRadius: 'min(var(--radius), 6px)', textTransform: 'none', letterSpacing: 0, fontSize: 12 }}
            >
              <optgroup label="Direções do briefing (10)">
                {brief.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.id} · {x.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Geradas no THOTH (16)">
                {thoth.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.id} · {x.name}
                  </option>
                ))}
              </optgroup>
            </select>
            <button type="button" aria-label="Próxima identidade" onClick={() => go(1)} className="btn grid size-8 place-items-center border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
              <ChevronRight className="size-4" aria-hidden />
            </button>
            <span className="mono hidden tabular-nums text-[var(--text-secondary)] md:inline">
              {String(index + 1).padStart(2, '0')}/{IDENTITIES.length}
            </span>
            {fx === 'raycast' && (
              <button type="button" onClick={() => selectRef.current?.focus()} className="btn mono hidden h-8 items-center gap-1 border border-[var(--border-subtle)] px-2 text-[var(--text-secondary)] md:flex" aria-label="Focar o seletor (Command K)">
                <Command className="size-3" aria-hidden />K
              </button>
            )}
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'dark' ? 'light' : 'dark'))}
              aria-label={mode === 'dark' ? 'Mudar para modo claro' : 'Mudar para modo escuro'}
              aria-pressed={mode === 'light'}
              className={`btn mono flex h-8 items-center gap-2 border border-[var(--border-subtle)] px-2.5 text-[var(--text-primary)] ${fx === 'braun' ? 'btn-mech' : ''}`}
              style={{ borderRadius: 'min(var(--radius), 6px)' }}
            >
              {mode === 'dark' ? <Moon className="size-3.5" aria-hidden /> : <Sun className="size-3.5" aria-hidden />}
              {mode === 'dark' ? 'Escuro' : 'Claro'}
            </button>
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-[1400px] px-4 pb-20 sm:px-6">
        {/* Título */}
        <header className="flex flex-col gap-4 pt-12 pb-8 sm:pt-16">
          <div className="mono flex flex-wrap items-center gap-x-3 gap-y-1 text-[var(--text-secondary)]">
            <span>{identity.id}</span>
            <span aria-hidden>—</span>
            <span>{identity.ref}</span>
            <span aria-hidden>—</span>
            <span>Modo {mode === 'dark' ? 'escuro' : 'claro'}</span>
            {fx === 'blueprint' && <span>№ 001 / 004</span>}
          </div>
          <h1 className={`${titleClass} max-w-4xl text-balance text-4xl leading-[1.02] sm:text-6xl`} style={{ letterSpacing: identity.title === 'serif' ? undefined : '-0.03em' }}>
            Laboratório de componentes
          </h1>
          <p className="max-w-2xl text-pretty text-base text-[var(--text-secondary)]">
            {identity.name}. Quatro instrumentos reais para sentir a identidade na mão: ponteiro, interruptor, escala e cópia de token. Troque a direção no console acima e compare no mesmo ambiente.
          </p>
          {fx === 'ruler' && <div className="ruler max-w-4xl" aria-hidden />}
        </header>

        {/* Experimentos */}
        <div className={`lab-grid grid gap-4 md:grid-cols-2 xl:grid-cols-3 ${asym ? 'grid-flow-dense' : ''}`}>
          <Card code="EXP—01" title="Botão magnético" meta="Ponteiro" cross={fx === 'cross'} led={fx === 'braun'} className={asym ? 'md:col-span-2' : ''}>
            <MagneticButton mech={fx === 'braun'} />
          </Card>
          <Card code="EXP—02" title="Interruptor com mola" meta="Atuador" cross={fx === 'cross'} led={fx === 'braun'}>
            <div className="flex flex-col">
              <SpringSwitch id="sw-sinal" label="Sinal" initial />
              <SpringSwitch id="sw-saida" label="Saída" initial={false} />
              <SpringSwitch id="sw-trava" label="Trava" initial />
            </div>
          </Card>
          <Card code="EXP—03" title="Slider de precisão" meta="Instrumento" cross={fx === 'cross'} led={fx === 'braun'}>
            <PrecisionSlider />
          </Card>
          <Card code="EXP—04" title="Copiador de token" meta="Utilitário" cross={fx === 'cross'} led={fx === 'braun'} className={asym ? 'md:col-span-2' : ''}>
            <TokenCopier text={tokenText} label="6 tokens · CSS" />
          </Card>
          <Card code="REF—05" title="Paleta e contraste" meta={`Mín ${t.min.toFixed(1)}:1`} cross={fx === 'cross'} led={fx === 'braun'} className="md:col-span-2 xl:col-span-2">
            <div className="grid grid-cols-3 gap-px border border-[var(--border-subtle)] bg-[var(--border-subtle)] sm:grid-cols-6">
              {swatches.map(([name, hex]) => (
                <div key={name} className="flex min-w-0 flex-col gap-2 bg-[var(--bg-surface)] p-2.5">
                  <i aria-hidden className="block h-9 border border-[var(--border-subtle)]" style={{ background: hex, borderRadius: 'min(var(--radius), 4px)' }} />
                  <span className="mono text-[10px] text-[var(--text-secondary)]">{name}</span>
                  <span className="mono text-[10px] normal-case tracking-normal text-[var(--text-primary)]">{hex}</span>
                </div>
              ))}
            </div>
            <ul className="m-0 grid list-none gap-x-6 gap-y-1.5 p-0 sm:grid-cols-2">
              {checks.map(([name, ratio]) => (
                <li key={name} className="mono flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] py-1.5 text-[var(--text-secondary)]">
                  <span>{name}</span>
                  <span className="tabular-nums text-[var(--text-primary)]">
                    {ratio.toFixed(1)}:1 <span style={{ color: ratio >= 4.5 ? 'var(--accent-ink)' : 'var(--text-secondary)' }}>{ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : 'abaixo'}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>

        {/* Índice */}
        <section aria-label="Índice de identidades" className="mt-12 flex flex-col gap-8">
          {[
            ['Direções do briefing', brief],
            ['Geradas no THOTH', thoth],
          ].map(([title, list]) => (
            <div key={title as string} className="flex flex-col gap-3">
              <h2 className="mono flex items-center gap-3 text-[var(--text-secondary)]">
                {title as string}
                <span aria-hidden className="h-px flex-1 bg-[var(--border-subtle)]" />
                <span>{(list as Identity[]).length}</span>
              </h2>
              <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {(list as Identity[]).map((x) => {
                  const pal = x[mode]
                  const active = x.id === identity.id
                  return (
                    <button
                      key={x.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setIndex(IDENTITIES.indexOf(x))}
                      className="btn flex min-w-0 items-center gap-3 border p-2.5 text-left"
                      style={{ background: 'var(--bg-surface)', borderColor: active ? 'var(--accent)' : 'var(--border-subtle)', borderRadius: 'min(var(--radius), 8px)' }}
                    >
                      <span aria-hidden className="grid h-10 w-12 shrink-0 grid-cols-[1fr_1fr] grid-rows-2 overflow-hidden border border-[var(--border-subtle)]" style={{ borderRadius: 4 }}>
                        <i style={{ background: pal.bg, gridRow: 'span 2' }} />
                        <i style={{ background: pal.card }} />
                        <i style={{ background: pal.accent }} />
                      </span>
                      <span className="flex min-w-0 flex-col gap-0.5">
                        <span className="mono text-[10px] text-[var(--text-secondary)]">{x.id}</span>
                        <span className="truncate text-sm tracking-[-0.01em] text-[var(--text-primary)]">{x.name}</span>
                      </span>
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </section>

        <footer className="mono mt-14 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-4 text-[var(--text-secondary)]">
          <span>UI·Lab · {IDENTITIES.length} identidades</span>
          <span>[ ] troca · M claro/escuro · ⌘K seletor</span>
        </footer>
      </main>
    </div>
  )
}
