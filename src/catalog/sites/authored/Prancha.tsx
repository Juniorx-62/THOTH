import { useEffect, useState } from 'react'
import { Reveal } from './kit'

/*
 * Prancha: loja de shapes de skate. Réplica do desenho e do comportamento do
 * template "Slab skate shop" (21st.dev): tela de entrada com contador de
 * carregamento em porcentagem, fundo rosado, shape preto com filete dourado
 * flutuando sobre a marca em pincelada gigante e translúcida, legenda em caixa
 * alta no canto e, na vitrine, troca de shape com preço e o botão "ver na parede"
 * que gira o shape. O shape é SVG próprio; texto e código também.
 */
const BG = '#faeeee'
const INK = '#161616'

const SHAPES = [
  { id: 'onix', nome: 'ÔNIX', preco: 340, desc: 'Laca preta, filete dourado.', cor: '#111', filete: '#c9a24b' },
  { id: 'marfim', nome: 'MARFIM', preco: 340, desc: 'Laca marfim, filete preto.', cor: '#ece5d6', filete: '#1b1b1b' },
  { id: 'cobalto', nome: 'COBALTO', preco: 360, desc: 'Azul profundo, filete prata.', cor: '#1f3a8a', filete: '#cfd5e8' },
  { id: 'rubi', nome: 'RUBI', preco: 360, desc: 'Vermelho queimado, filete creme.', cor: '#8b1e2d', filete: '#f0e1c4' },
]

function Shape({ cor, filete, vertical }: { cor: string; filete: string; vertical?: boolean }) {
  return (
    <svg viewBox="0 0 320 90" role="img" aria-label="Shape de skate" className="w-full transition-transform duration-700 ease-out motion-reduce:transition-none" style={{ transform: vertical ? 'rotate(90deg) scale(.58)' : 'none' }}>
      <rect x="4" y="6" width="312" height="78" rx="39" fill={cor} />
      <rect x="12" y="14" width="296" height="62" rx="31" fill="none" stroke={filete} strokeWidth="1.5" opacity=".8" />
      <text x="160" y="52" textAnchor="middle" fontSize="9" letterSpacing="9" fill={filete} opacity=".85">P R A N C H A</text>
    </svg>
  )
}

export default function Prancha() {
  const [pct, setPct] = useState(0)
  const [sel, setSel] = useState(0)
  const [parede, setParede] = useState(false)
  const [sacola, setSacola] = useState(0)
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('[inert]')) {
      setPct(100)
      return
    }
    let p = 0
    const t = setInterval(() => {
      p = Math.min(100, p + 2 + Math.round(Math.random() * 6))
      setPct(p)
      if (p >= 100) clearInterval(t)
    }, 55)
    return () => clearInterval(t)
  }, [])
  const s = SHAPES[sel]!
  const pronto = pct >= 100
  return (
    <div className="@container relative w-full overflow-hidden font-sans" style={{ background: BG, color: INK }}>
      {!pronto && (
        <div role="status" aria-label={`Carregando ${pct}%`} className="absolute inset-0 z-30 flex flex-col justify-between p-6" style={{ background: BG }}>
          <p className="text-xs tracking-[0.2em] uppercase">Encerando a borda</p>
          <p className="self-end text-[clamp(2.5rem,12cqw,6rem)] leading-none font-black tabular-nums">{String(pct).padStart(3, '0')}%</p>
        </div>
      )}
      <header className="flex items-center justify-between px-[4cqw] py-5 text-xs tracking-[0.18em] uppercase">
        <a href="#topo" className="text-base font-black tracking-tight italic">PRANCHA</a>
        <nav aria-label="Principal" className="hidden gap-8 @2xl:flex"><a href="#vitrine">Shapes</a><a href="#parede">Parede</a><a href="#loja">Loja</a></nav>
        <span aria-live="polite">Sacola ({sacola})</span>
      </header>

      <section id="topo" className="relative flex min-h-[640px] flex-col items-center justify-center px-[4cqw] pb-24">
        <h1 className="sr-only">Prancha, shapes de skate feitos à mão</h1>
        <div className="w-[min(30rem,72%)] motion-safe:animate-[prancha-flutua_5s_ease-in-out_infinite]"><Shape cor={s.cor} filete={s.filete} /></div>
        <div aria-hidden className="mt-3 h-3 w-[min(24rem,58%)] rounded-[50%] bg-black/15 blur-md" />
        <p aria-hidden className="pointer-events-none mt-[-1rem] text-[clamp(5rem,26cqw,17rem)] leading-[0.85] font-black tracking-tighter italic select-none" style={{ color: 'rgba(233,120,140,.22)', transform: 'skewX(-8deg)' }}>PRANCHA</p>
        <p className="absolute bottom-6 left-[4cqw] text-[10px] tracking-[0.2em] uppercase">Encerando a borda</p>
        <p className="absolute right-[4cqw] bottom-5 text-3xl font-black tabular-nums">100%</p>
      </section>
      <style>{'@keyframes prancha-flutua{50%{transform:translateY(-10px) rotate(-1deg)}}'}</style>

      <section id="vitrine" className="px-[4cqw] py-[8cqw]" style={{ background: '#fff' }}>
        <Reveal className="mx-auto grid max-w-5xl items-center gap-10 @3xl:grid-cols-[1.3fr_1fr]">
          <div id="parede" className="relative grid min-h-72 place-items-center rounded-3xl p-8 transition-colors" style={{ background: parede ? '#e8dccf' : '#f6e5e5' }}>
            <div className={parede ? 'w-24' : 'w-full'}><Shape cor={s.cor} filete={s.filete} vertical={false} /></div>
            <button type="button" aria-pressed={parede} onClick={() => setParede((v) => !v)} className="absolute bottom-4 left-4 rounded-full border border-black/70 px-4 py-2 text-[11px] tracking-[0.15em] uppercase outline-none focus-visible:ring-2">{parede ? 'Ver de lado' : 'Veja na parede'}</button>
          </div>
          <div>
            <p className="text-xs tracking-[0.2em] uppercase" style={{ color: '#8a7a7a' }}>Shape 7,9"</p>
            <h2 className="mt-2 text-5xl font-black tracking-tight">{s.nome}</h2>
            <p className="mt-2 text-3xl">R$ {s.preco}</p>
            <p className="mt-4" style={{ color: '#6a5f5f' }}>{s.desc} Seis lâminas de bordo canadense, prensadas e lixadas à mão em São Paulo.</p>
            <div role="radiogroup" aria-label="Cor do shape" className="mt-6 flex gap-3">
              {SHAPES.map((o, i) => (
                <button key={o.id} type="button" role="radio" aria-checked={i === sel} aria-label={o.nome} onClick={() => setSel(i)} className="size-9 rounded-full border-2 outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: o.cor, borderColor: i === sel ? INK : 'transparent', boxShadow: i === sel ? '0 0 0 2px #fff inset' : 'none' }} />
              ))}
            </div>
            <button type="button" onClick={() => setSacola((n) => n + 1)} className="mt-8 w-full py-4 text-xs tracking-[0.2em] text-white uppercase outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: INK }}>Adicionar à sacola</button>
          </div>
        </Reveal>
      </section>

      <section id="loja" className="px-[4cqw] py-[7cqw]">
        <ul className="mx-auto grid max-w-5xl gap-6 text-sm @2xl:grid-cols-3">
          {[['Entrega em 3 dias', 'Para a capital e a Grande São Paulo, em caixa rígida.'], ['Lixa grátis', 'Todo shape sai com a lixa e a graxa do eixo na caixa.'], ['Troca de 30 dias', 'Não rolou? Devolvemos o valor, sem pergunta.']].map(([t, d]) => (
            <li key={t}><b className="text-xs tracking-[0.18em] uppercase">{t}</b><p className="mt-2" style={{ color: '#6a5f5f' }}>{d}</p></li>
          ))}
        </ul>
        <p className="mt-16 text-center text-xs" style={{ color: '#8a7a7a' }}>© 2026 Prancha · modelo de demonstração</p>
      </section>
    </div>
  )
}
