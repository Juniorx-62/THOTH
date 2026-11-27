import { useRef, useState, type CSSProperties } from 'react'

/*
 * Pluma: estúdio criativo independente em cenas 3D. Réplica do desenho e do
 * comportamento do template "Kora, 3D creative agency" (21st.dev, demonstração em
 * kora-3d-agency.vercel.app): cenas de tela cheia sobre fundo roxo-escuro com
 * piso em grade em perspectiva, uma mascote lustrosa que acompanha o ponteiro,
 * letras gigantes extrudadas, botão circular "Explorar", marca no topo,
 * navegação por pontos, teclado e rolagem, e uma cena final escura com forma
 * iridescente e formulário de contato. O original usa Three.js; esta réplica usa
 * CSS 3D e SVG próprios, sem dependências. Mascote, texto e código são próprios.
 */
const CENAS = ['Abertura', 'Trabalhos', 'Método', 'Contato'] as const
const LETRAS = '3px 3px 0 #b9b9c8, 6px 6px 0 #9a9ab0, 9px 9px 0 #7a7a98, 12px 12px 18px rgba(0,0,0,.45)'

function Mascote({ x, y }: { x: number; y: number }) {
  const olho: CSSProperties = { transform: `translate(${x * 5}px, ${y * 4}px)` }
  return (
    <svg viewBox="0 0 220 220" role="img" aria-label="Pluma, a mascote do estúdio: um fantasminha lilás de orelhas compridas" className="w-[min(20rem,62vw)] drop-shadow-[0_30px_30px_rgba(10,0,40,.55)]" style={{ transform: `rotate(${x * 6}deg) translate(${x * 8}px, ${y * 6}px)`, transition: 'transform .25s ease-out' }}>
      <defs>
        <radialGradient id="pluma-brilho" cx=".35" cy=".28" r=".85"><stop offset="0" stopColor="#f2ecff" /><stop offset=".45" stopColor="#b9a4f2" /><stop offset="1" stopColor="#6a52c2" /></radialGradient>
      </defs>
      <path d="M62 52c-10-28 4-44 16-40s16 28 12 42zM118 54c-4-18 4-42 18-42s16 24 6 44z" fill="url(#pluma-brilho)" />
      <path d="M30 150c-4-62 28-100 80-100s84 38 80 100c-1 24-12 38-26 38-8 0-10-12-22-12s-14 12-32 12-20-12-32-12-14 12-22 12c-14 0-26-14-26-38z" fill="url(#pluma-brilho)" />
      <ellipse cx="80" cy="124" rx="9" ry="14" fill="#14102b" style={olho} /><ellipse cx="128" cy="124" rx="9" ry="14" fill="#14102b" style={olho} />
      <ellipse cx="76" cy="118" rx="3" ry="4" fill="#fff" opacity=".8" style={olho} /><ellipse cx="124" cy="118" rx="3" ry="4" fill="#fff" opacity=".8" style={olho} />
    </svg>
  )
}

const Piso = () => (
  <div aria-hidden className="absolute inset-x-0 bottom-0 h-[46%] [perspective:420px]">
    <div className="absolute inset-x-[-40%] bottom-0 h-[220%] origin-bottom [transform:rotateX(68deg)]" style={{ backgroundImage: 'linear-gradient(#9b6bff66 1px,transparent 1px),linear-gradient(90deg,#9b6bff66 1px,transparent 1px)', backgroundSize: '56px 56px', maskImage: 'linear-gradient(to top,#000 20%,transparent 85%)' }} />
  </div>
)

export default function Pluma() {
  const raiz = useRef<HTMLDivElement>(null)
  const [cena, setCena] = useState(0)
  const [p, setP] = useState({ x: 0, y: 0 })
  const [enviado, setEnviado] = useState(false)
  const ir = (i: number) => {
    const n = Math.min(CENAS.length - 1, Math.max(0, i))
    setCena(n)
    raiz.current?.querySelector<HTMLElement>(`[data-cena="${n}"]`)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' })
  }
  return (
    <div
      ref={raiz}
      tabIndex={0}
      aria-label="Site do estúdio Pluma. Use as setas para trocar de cena."
      onKeyDown={(e) => {
        if (['ArrowDown', 'PageDown', 'ArrowRight'].includes(e.key)) { e.preventDefault(); ir(cena + 1) }
        if (['ArrowUp', 'PageUp', 'ArrowLeft'].includes(e.key)) { e.preventDefault(); ir(cena - 1) }
      }}
      onPointerMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setP({ x: ((e.clientX - r.left) / r.width - 0.5) * 2, y: ((e.clientY - r.top) / r.height - 0.5) * 2 }) }}
      className="@container relative w-full font-sans text-white outline-none focus-visible:ring-2 focus-visible:ring-[#b9a4f2]"
      style={{ background: '#150b2e' }}
    >
      <header className="pointer-events-none absolute inset-x-0 top-0 z-20 flex flex-col items-center pt-4 text-center">
        <b className="text-3xl font-black tracking-tight lowercase">pluma</b>
        <span className="text-[8px] tracking-[0.3em] uppercase opacity-70">estúdio criativo independente</span>
      </header>
      <nav aria-label="Cenas" className="fixed bottom-6 left-6 z-30 flex gap-3 mix-blend-difference">
        {CENAS.map((c, i) => <button key={c} type="button" aria-label={`Ir para a cena ${c}`} aria-current={i === cena} onClick={() => ir(i)} className="size-2.5 rounded-full outline-none focus-visible:ring-2" style={{ background: '#fff', opacity: i === cena ? 1 : 0.4, transform: i === cena ? 'scale(1.5)' : 'none' }} />)}
      </nav>

      <section data-cena="0" aria-label="Abertura" className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden" style={{ background: 'radial-gradient(ellipse at 50% 35%,#3a1c7a,#150b2e 70%)' }}>
        <Piso />
        <h1 className="sr-only">Pluma, estúdio criativo independente</h1>
        <span aria-hidden className="pointer-events-none absolute top-[18%] left-[-3%] text-[clamp(7rem,28cqw,18rem)] leading-none font-black text-white/95" style={{ textShadow: LETRAS, transform: `translate(${p.x * -14}px,${p.y * -8}px) rotate(-8deg)` }}>PL</span>
        <span aria-hidden className="pointer-events-none absolute right-[-3%] bottom-[20%] text-[clamp(6rem,24cqw,15rem)] leading-none font-black text-white/95" style={{ textShadow: LETRAS, transform: `translate(${p.x * 16}px,${p.y * 10}px) rotate(6deg)` }}>MA</span>
        <div className="relative z-10 mt-8"><Mascote x={p.x} y={p.y} /></div>
        <i aria-hidden className="absolute bottom-[14%] left-[8%] size-24 rounded-full bg-[radial-gradient(circle_at_30%_30%,#e6fff3,#7fd9b4_55%,#2a7d62)] shadow-2xl" style={{ transform: `translate(${p.x * 20}px,${p.y * 12}px)` }} />
        <button type="button" onClick={() => ir(1)} className="absolute bottom-10 z-10 grid size-20 place-items-center rounded-full border border-white/50 text-[10px] tracking-[0.25em] uppercase outline-none transition-colors hover:bg-white/10 focus-visible:ring-2">Explorar</button>
        <p className="absolute right-6 bottom-4 hidden text-[9px] tracking-wider uppercase opacity-60 @md:block">© 2026 Pluma. Mentes independentes, trabalho com personalidade.</p>
      </section>

      <section data-cena="1" aria-label="Trabalhos" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-[6cqw] py-24" style={{ background: 'linear-gradient(160deg,#241046,#0d0620)' }}>
        <p className="text-xs tracking-[0.3em] uppercase opacity-60">02 · Trabalhos</p>
        <h2 className="mt-3 max-w-3xl text-[clamp(2.4rem,8cqw,6rem)] leading-[0.95] font-black tracking-tight">Marcas que se mexem.</h2>
        <ul className="mt-12 grid gap-4 @2xl:grid-cols-3">
          {[['Cais Pagamentos', 'Identidade em movimento e filme de lançamento', '#7f5cf0'], ['Lume Saúde', 'Aplicativo e sistema visual para 40 clínicas', '#34c3a0'], ['Banda Fuga', 'Capa viva e palco virtual para o novo disco', '#ff7ab6']].map(([t, d, c], i) => (
            <li key={t} className="group relative aspect-[4/5] overflow-hidden rounded-3xl p-6 transition-transform duration-300 hover:-translate-y-2 motion-reduce:transition-none" style={{ background: `linear-gradient(150deg,${c},#1a0c3a)` }}>
              <span className="font-mono text-xs opacity-70">0{i + 1}</span>
              <span aria-hidden className="absolute -right-6 -bottom-10 size-48 rounded-full bg-white/20 blur-xl transition-transform duration-500 group-hover:scale-125" />
              <h3 className="absolute bottom-16 text-2xl font-bold">{t}</h3><p className="absolute right-6 bottom-6 left-6 text-sm opacity-80">{d}</p>
            </li>
          ))}
        </ul>
      </section>

      <section data-cena="2" aria-label="Método" className="relative flex min-h-[100svh] flex-col justify-center overflow-hidden px-[6cqw] py-24" style={{ background: 'radial-gradient(ellipse at 80% 20%,#3a1c7a,#150b2e 65%)' }}>
        <p className="text-xs tracking-[0.3em] uppercase opacity-60">03 · Método</p>
        <h2 className="mt-3 max-w-3xl text-[clamp(2.4rem,8cqw,6rem)] leading-[0.95] font-black tracking-tight">Pouca gente. Muito cuidado.</h2>
        <ol className="mt-12 grid gap-6 @3xl:grid-cols-3">
          {[['Ouvir', 'Uma semana de conversa com quem usa o produto, antes de abrir qualquer arquivo de design.'], ['Montar', 'Protótipos em cena real, com movimento, para você ver a marca funcionando e não só parada no slide.'], ['Entregar', 'Arquivos prontos para a equipe de código, com guia de uso e um mês de acompanhamento.']].map(([t, d], i) => (
            <li key={t} className="border-t border-white/25 pt-4"><span className="font-mono text-xs opacity-60">0{i + 1}</span><h3 className="mt-2 text-2xl font-bold">{t}</h3><p className="mt-2 max-w-xs text-white/70">{d}</p></li>
          ))}
        </ol>
      </section>

      <section data-cena="3" aria-label="Contato" className="relative isolate flex min-h-[100svh] flex-col items-center justify-center overflow-hidden px-[6cqw] py-24" style={{ background: '#05030c' }}>
        <i aria-hidden className="absolute top-[12%] right-[12%] -z-10 size-56 rounded-[42%_58%_60%_40%/50%_40%_60%_50%] opacity-80 blur-[1px] motion-safe:animate-[pluma-gira_14s_linear_infinite]" style={{ background: 'conic-gradient(from 0deg,#ff7ab6,#7f5cf0,#34c3a0,#f2d54a,#ff7ab6)', transform: `translate(${p.x * 18}px,${p.y * 12}px)` }} />
        <h2 className="text-center text-[clamp(2.4rem,9cqw,7rem)] leading-[0.95] font-black tracking-tight">Vamos fazer<br />algo juntos?</h2>
        {enviado ? (
          <p role="status" className="mt-10 rounded-2xl border border-white/25 px-6 py-4">Recebido! Respondemos em até dois dias úteis.</p>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setEnviado(true) }} className="mt-10 grid w-full max-w-md gap-3">
            <label className="text-xs tracking-wider uppercase">Nome<input required className="mt-1 w-full rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-base normal-case outline-none focus:border-[#b9a4f2]" /></label>
            <label className="text-xs tracking-wider uppercase">E-mail<input required type="email" className="mt-1 w-full rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-base normal-case outline-none focus:border-[#b9a4f2]" /></label>
            <label className="text-xs tracking-wider uppercase">O que você quer criar?<textarea rows={3} className="mt-1 w-full rounded-xl border border-white/25 bg-white/5 px-4 py-3 text-base normal-case outline-none focus:border-[#b9a4f2]" /></label>
            <button className="mt-2 rounded-full bg-white py-3 font-semibold text-black outline-none focus-visible:ring-2 focus-visible:ring-[#b9a4f2]">Enviar</button>
          </form>
        )}
        <p className="mt-12 text-[10px] tracking-wider uppercase opacity-50">© 2026 Pluma · modelo de demonstração</p>
      </section>
      <style>{'@keyframes pluma-gira{to{transform:rotate(360deg)}}'}</style>
    </div>
  )
}
