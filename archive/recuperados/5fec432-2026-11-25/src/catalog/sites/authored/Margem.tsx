import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Margem: revista digital de viagens e cultura. Direção: papel quente, tinta
 * escura e títulos serifados grandes. Uma matéria de capa, lista de leitura
 * com filtro por assunto e botão de guardar que conta de verdade.
 */
const BG = '#f4efe6'
const INK = '#1c1a17'
const MUTED = '#776f63'
const RED = '#a8321f'
const SERIF = 'Georgia, "Times New Roman", serif'

const MATERIAS = [
  { id: 'a', tema: 'Viagem', t: 'A lagoa que só existe depois da chuva', d: 'Seis dias entre dunas e vilarejos no Maranhão, a pé e de carona.', min: 12, autor: 'Ana Souza', foto: 'viagens/lencois-maranhenses' },
  { id: 'b', tema: 'Natureza', t: 'O rio mais transparente do Brasil não é o que você imagina', d: 'Em Bonito, o turismo aprendeu a limitar visitantes para o rio continuar claro.', min: 8, autor: 'Rafael Lima', foto: 'viagens/bonito' },
  { id: 'c', tema: 'Viagem', t: 'Inverno em Gramado sem a fila do chocolate', d: 'Onde ficar, o que ver e como fugir das horas de pico na serra gaúcha.', min: 6, autor: 'Mariana Alves', foto: 'viagens/gramado' },
  { id: 'd', tema: 'Natureza', t: 'Uma cachoeira, quatro horas de trilha e nenhum sinal', d: 'Na Chapada dos Veadeiros, o caminho de volta é parte do passeio.', min: 9, autor: 'Ana Souza', foto: 'viagens/chapada-dos-veadeiros' },
  { id: 'e', tema: 'Ilhas', t: 'Noronha tem hora marcada: o que muda com o limite de visitantes', d: 'A ilha vive um experimento de turismo contado, e os moradores opinam.', min: 11, autor: 'Rafael Lima', foto: 'viagens/fernando-de-noronha' },
]
const TEMAS = ['Tudo', 'Viagem', 'Natureza', 'Ilhas']

export default function Margem() {
  const [tema, setTema] = useState('Tudo')
  const [salvas, setSalvas] = useState<string[]>([])
  const [capa, ...resto] = MATERIAS
  const lista = resto.filter((m) => tema === 'Tudo' || m.tema === tema)
  const alternar = (id: string) => setSalvas((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  return (
    <div className="@container w-full" style={{ background: BG, color: INK }}>
      <header className="border-b px-[5cqw] pt-5 pb-3 font-sans" style={{ borderColor: INK }}>
        <div className="flex items-center justify-between text-xs" style={{ color: MUTED }}>
          <span>Quinta-feira, 26 de novembro de 2026</span>
          <span aria-live="polite">Lista de leitura: {salvas.length}</span>
        </div>
        <p className="mt-3 text-center text-[clamp(2.4rem,9cqw,5.5rem)] leading-none tracking-tight" style={{ fontFamily: SERIF }}>Margem</p>
        <nav aria-label="Seções" className="mt-3 flex justify-center gap-6 text-sm">{TEMAS.slice(1).map((t) => <a key={t} href="#leituras">{t}</a>)}<a href="#cartas">Cartas</a></nav>
      </header>

      <section className="grid gap-8 px-[5cqw] py-10 @3xl:grid-cols-[1.4fr_1fr]">
        <Reveal>
          <article>
            <img src={photo(capa!.foto)} alt="" className="aspect-[16/10] w-full object-cover" />
            <p className="mt-4 font-sans text-xs font-semibold tracking-[0.14em] uppercase" style={{ color: RED }}>{capa!.tema} · {capa!.min} min de leitura</p>
            <h1 className="mt-2 text-[clamp(2rem,5.5cqw,3.8rem)] leading-[1.02] tracking-tight text-balance" style={{ fontFamily: SERIF }}>{capa!.t}</h1>
            <p className="mt-3 max-w-xl text-lg leading-snug" style={{ color: MUTED, fontFamily: SERIF }}>{capa!.d}</p>
            <p className="mt-3 font-sans text-sm">Por {capa!.autor}</p>
          </article>
        </Reveal>
        <Reveal delay={100} className="font-sans">
          <aside className="border-t-2 pt-4" style={{ borderColor: INK }}>
            <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Mais lidas da semana</h2>
            <ol className="mt-4 divide-y" style={{ borderColor: 'rgba(28,26,23,.15)' }}>
              {MATERIAS.slice(1, 5).map((m, i) => (
                <li key={m.id} className="flex gap-4 py-4"><span className="text-3xl leading-none" style={{ fontFamily: SERIF, color: RED }}>{i + 1}</span><a href="#leituras" className="leading-snug" style={{ fontFamily: SERIF }}>{m.t}</a></li>
              ))}
            </ol>
          </aside>
        </Reveal>
      </section>

      <section id="leituras" className="px-[5cqw] pb-16 font-sans">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t-2 pt-4" style={{ borderColor: INK }}>
          <h2 className="text-xs font-semibold tracking-[0.14em] uppercase">Leituras</h2>
          <div role="group" aria-label="Filtrar por assunto" className="flex gap-2 text-sm">
            {TEMAS.map((t) => <button key={t} type="button" aria-pressed={tema === t} onClick={() => setTema(t)} className="rounded-full border px-3 py-1 outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={tema === t ? { background: INK, color: BG, borderColor: INK } : { borderColor: 'rgba(28,26,23,.3)' }}>{t}</button>)}
          </div>
        </div>
        <ul className="mt-6 grid gap-x-8 gap-y-10 @2xl:grid-cols-2">
          {lista.map((m, i) => (
            <Reveal as="li" key={m.id} delay={(i % 2) * 80}>
              <article className="grid grid-cols-[1fr_120px] gap-4 @xl:grid-cols-[1fr_160px]">
                <div>
                  <p className="text-xs font-semibold tracking-[0.12em] uppercase" style={{ color: RED }}>{m.tema} · {m.min} min</p>
                  <h3 className="mt-1 text-xl leading-tight" style={{ fontFamily: SERIF }}>{m.t}</h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{m.d}</p>
                  <div className="mt-3 flex items-center gap-4 text-sm"><span>{m.autor}</span>
                    <button type="button" aria-pressed={salvas.includes(m.id)} onClick={() => alternar(m.id)} className="underline underline-offset-4 outline-none focus-visible:outline-2">{salvas.includes(m.id) ? 'Guardada' : 'Guardar'}</button>
                  </div>
                </div>
                <img src={photo(m.foto)} alt="" loading="lazy" className="aspect-square w-full object-cover" />
              </article>
            </Reveal>
          ))}
          {lista.length === 0 && <li className="text-sm" style={{ color: MUTED }}>Nenhuma leitura neste assunto ainda.</li>}
        </ul>
      </section>

      <section id="cartas" className="px-[5cqw] py-14 font-sans" style={{ background: INK, color: BG }}>
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-[clamp(1.8rem,4cqw,3rem)] leading-tight" style={{ fontFamily: SERIF }}>Uma carta por semana, sem pressa.</h2>
          <p className="mt-3 text-sm opacity-70">Toda sexta, uma leitura longa, uma foto e um endereço que a gente visitou. Mais de 38 mil pessoas já recebem.</p>
          <form className="mx-auto mt-6 flex max-w-md flex-col gap-2 @sm:flex-row" onSubmit={(e) => e.preventDefault()}>
            <label className="sr-only" htmlFor="margem-email">E-mail</label>
            <input id="margem-email" type="email" placeholder="seu@email.com" className="h-11 min-w-0 flex-1 rounded-none border border-white/30 bg-transparent px-4 text-sm outline-none placeholder:text-white/50 focus-visible:border-white" />
            <button type="submit" className="h-11 px-6 text-sm font-semibold" style={{ background: BG, color: INK }}>Assinar</button>
          </form>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-[5cqw] py-6 font-sans text-xs" style={{ color: MUTED }}>
        <span>© 2026 Margem Editora Ltda. · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#cartas">Sobre</a><a href="#cartas">Anuncie</a><a href="#cartas">Privacidade</a></span>
      </footer>
    </div>
  )
}
