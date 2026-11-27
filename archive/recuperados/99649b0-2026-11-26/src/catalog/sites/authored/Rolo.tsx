import { useEffect, useState } from 'react'
import { Reveal } from './kit'

/*
 * Rolo: aplicativo de câmera que simula um filme de 36 poses. Réplica do desenho
 * e do comportamento do template "Shutter Roll" (21st.dev): tela de entrada com
 * número em pontos laranja ("carregando o rolo"), fundo oliva em degradê,
 * título condensado em caixa alta, seletor de filme (Dourado 200, Cromo 400,
 * Instantâneo 600, Descartável) que muda a cor da câmera, seção de álbum por QR
 * e um assistente de três passos para dar nome ao rolo. Números em pontos,
 * telas e código são próprios.
 */
const ORANGE = '#f5a524'
const FILMES = [
  { n: 'DOURADO 200', cor: '#c98a2b', nota: 'Quente, grão fino, sombras suaves' },
  { n: 'CROMO 400', cor: '#4a8f9a', nota: 'Frio, contraste alto, bom no flash' },
  { n: 'INSTANTÂNEO 600', cor: '#b85c7a', nota: 'Borda branca e cores lavadas' },
  { n: 'DESCARTÁVEL', cor: '#7a8f3c', nota: 'Flash duro, estourado, divertido' },
]
const GLIFO: Record<string, string[]> = {
  '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'], '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
  '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'], '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
  '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
}

/** A number drawn as a grid of dots, like the loading screen of the original. */
function Pontos({ valor, tam = 9 }: { valor: string; tam?: number }) {
  return (
    <span role="img" aria-label={valor} className="inline-flex gap-[1.1em]" style={{ fontSize: tam }}>
      {valor.split('').map((ch, i) => (
        <span key={i} aria-hidden className="grid grid-cols-3 gap-[.35em]">
          {(GLIFO[ch] ?? GLIFO['0']!).flatMap((lin, r) => lin.split('').map((b, c) => <i key={`${r}${c}`} className="size-[1.1em] rounded-full" style={{ background: b === '1' ? ORANGE : 'transparent' }} />))}
        </span>
      ))}
    </span>
  )
}

export default function Rolo() {
  const [n, setN] = useState(1)
  const [filme, setFilme] = useState(0)
  const [passo, setPasso] = useState(0)
  const [nome, setNome] = useState('Sábado na laje')
  const f = FILMES[filme]!
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.querySelector('[inert]')) {
      setN(36)
      return
    }
    let i = 1
    const t = setInterval(() => {
      i += 1
      setN(i)
      if (i >= 36) clearInterval(t)
    }, 55)
    return () => clearInterval(t)
  }, [])
  const pronto = n >= 36
  return (
    <div className="@container relative w-full overflow-hidden font-sans text-white" style={{ background: 'linear-gradient(120deg,#5a5c3a,#2e2f20 70%)' }}>
      {!pronto && (
        <div role="status" aria-label="Carregando o rolo" className="absolute inset-0 z-30 grid place-items-center" style={{ background: 'linear-gradient(120deg,#5a5c3a,#2e2f20 70%)' }}>
          <div className="text-center"><Pontos valor={String(n).padStart(2, '0')} tam={7} /><p className="mt-6 text-sm font-bold tracking-wide uppercase" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif' }}>Carregando o rolo</p></div>
        </div>
      )}
      <header className="flex items-center justify-between px-[4cqw] py-5 text-sm">
        <b className="text-lg font-black tracking-tight uppercase">rolo</b>
        <a href="#rolo" className="rounded-full border border-white/40 px-4 py-1.5">Dizer oi</a>
      </header>

      <section className="px-[4cqw] pt-[5cqw] pb-[8cqw]">
        <Reveal>
          <h1 className="max-w-3xl text-[clamp(3rem,11cqw,8.5rem)] leading-[0.88] font-black tracking-tight uppercase" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif', color: ORANGE }}>Mire.<br />Clique.<br /><span className="text-white">Guarde.</span></h1>
          <p className="mt-8 max-w-lg text-lg text-white/80">O Rolo transforma o celular numa câmera de 36 poses: fotografe agora, escolha o visual depois, e cada foto tremida e estourada de flash dos seus amigos cai no mesmo rolo.</p>
        </Reveal>

        <div className="mt-14 grid items-center gap-10 @3xl:grid-cols-[1fr_1.1fr]">
          <div role="radiogroup" aria-label="Filme" className="grid grid-cols-2 gap-2">
            {FILMES.map((o, i) => (
              <button key={o.n} type="button" role="radio" aria-checked={i === filme} onClick={() => setFilme(i)} onKeyDown={(e) => { if (e.key === 'ArrowRight') setFilme((filme + 1) % 4); if (e.key === 'ArrowLeft') setFilme((filme + 3) % 4) }} className="rounded-xl border-2 p-4 text-left text-xl leading-none font-black uppercase outline-none focus-visible:ring-2 focus-visible:ring-white" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif', borderColor: i === filme ? ORANGE : 'rgba(255,255,255,.2)', background: i === filme ? 'rgba(245,165,36,.12)' : 'transparent' }}>{o.n}</button>
            ))}
          </div>
          <div className="mx-auto w-full max-w-72">
            <div className="rounded-[2.2rem] border-4 border-black bg-[#101010] p-3 shadow-2xl">
              <div className="relative aspect-[3/4] overflow-hidden rounded-[1.6rem] transition-colors duration-500" style={{ background: `linear-gradient(160deg,${f.cor},#1a1a14)` }}>
                <div className="absolute inset-0 grid place-items-center" aria-hidden><div className="size-24 rounded-full border border-white/50" /><i className="absolute h-px w-8 bg-white/70" /><i className="absolute h-8 w-px bg-white/70" /></div>
                <div className="absolute top-3 right-3 left-3 flex justify-between text-[10px] font-semibold"><span>▦ Rolo 01</span><span>⚡ Auto</span><span>1×</span><span>◷ {36 - 12}</span></div>
                <p className="absolute right-3 bottom-3 left-3 text-center text-xs font-bold tracking-wider uppercase">{f.n} · carregado</p>
              </div>
            </div>
            <p className="mt-4 text-center text-sm text-white/70">{f.nota}</p>
          </div>
        </div>
      </section>

      <section className="border-t border-white/15 px-[4cqw] py-[8cqw]">
        <div className="grid items-center gap-10 @3xl:grid-cols-2">
          <Reveal>
            <h2 className="text-[clamp(2.4rem,7cqw,5.5rem)] leading-[0.9] font-black uppercase" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif', color: ORANGE }}>Uma leitura.<br /><span className="text-white">A turma toda.</span></h2>
            <p className="mt-6 max-w-md text-white/80">Crie um álbum para a festa, a viagem ou o verão inteiro. Os amigos apontam o celular para o código e já começam a fotografar. Sem baixar nada.</p>
          </Reveal>
          <Reveal delay={100} className="mx-auto w-full max-w-xs rounded-2xl bg-white p-5 text-black">
            <div aria-hidden className="mx-auto grid size-40 grid-cols-9 gap-px">{Array.from({ length: 81 }, (_, i) => <i key={i} style={{ background: ((i * 7 + (i >> 3) * 3) % 5 < 2 || [0, 1, 9, 10, 7, 8, 16, 17, 63, 64, 72, 73].includes(i)) ? '#111' : '#fff' }} />)}</div>
            <p className="mt-4 text-center font-mono text-xs">ROLO 2611</p>
            <p className="text-center text-sm font-semibold">36 poses · 14 amigos</p>
          </Reveal>
        </div>
      </section>

      <section id="rolo" className="border-t border-white/15 px-[4cqw] py-[8cqw]">
        <div className="grid items-start gap-10 @3xl:grid-cols-2">
          <h2 className="text-[clamp(2.4rem,7cqw,5.5rem)] leading-[0.9] font-black uppercase" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif', color: ORANGE }}>Dê um nome<br /><span className="text-white">ao rolo.</span></h2>
          <form onSubmit={(e) => { e.preventDefault(); setPasso((p) => Math.min(3, p + 1)) }} className="rounded-2xl bg-[#14140e] p-5" aria-label="Criar rolo">
            <p className="font-mono text-xs text-white/50">Passo {Math.min(passo + 1, 3)} de 3</p>
            {passo === 0 && (<label className="mt-3 block text-lg font-bold">Como o rolo se chama?<input value={nome} onChange={(e) => setNome(e.target.value)} className="mt-3 w-full rounded-lg border border-white/25 bg-transparent px-3 py-2 text-base font-normal outline-none focus:border-[#f5a524]" /></label>)}
            {passo === 1 && (<div className="mt-3 text-sm"><p className="text-lg font-bold">Quem entra?</p>{['Ana', 'Rafa', 'Bia', 'Caio'].map((c) => <label key={c} className="mt-3 flex items-center gap-3"><input type="checkbox" defaultChecked className="size-4 accent-[#f5a524]" />{c}</label>)}</div>)}
            {passo === 2 && (<div className="mt-3 text-sm"><p className="text-lg font-bold">Quando abre e revela?</p><p className="mt-3 flex justify-between border-b border-white/15 py-2"><span>Abre</span><b>sáb, 19h</b></p><p className="flex justify-between py-2"><span>Revela</span><b>dom, 9h</b></p></div>)}
            {passo === 3 && (<p role="status" className="mt-3 text-lg font-bold">Pronto! “{nome || 'Rolo sem nome'}” abre sábado às 19h.</p>)}
            <div className="mt-5 flex gap-2">
              {passo > 0 && passo < 3 && <button type="button" onClick={() => setPasso(passo - 1)} className="rounded-full border border-white/30 px-4 py-2 text-sm">Voltar</button>}
              {passo < 3 ? <button type="submit" className="rounded-full px-5 py-2 text-sm font-bold text-black" style={{ background: ORANGE }}>Continuar</button> : <button type="button" onClick={() => setPasso(0)} className="rounded-full border border-white/30 px-4 py-2 text-sm">Criar outro</button>}
            </div>
          </form>
        </div>
        <p className="mt-20 text-center text-2xl font-black uppercase" style={{ fontFamily: 'Impact,"Arial Narrow",sans-serif' }}>Quer um app com cara de filme?</p>
        <p className="mt-6 text-center text-xs text-white/50">© 2026 Rolo · modelo de demonstração</p>
      </section>
    </div>
  )
}
