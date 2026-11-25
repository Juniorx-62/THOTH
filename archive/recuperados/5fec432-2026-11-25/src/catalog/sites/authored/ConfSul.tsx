import { useState } from 'react'
import { Faq, Reveal, cx, photo } from './kit'

/*
 * Conf Sul 2027: conferência de design e tecnologia. Direção: noturna, foto
 * de rua com neon em tela cheia, magenta e ciano sobre preto. Programação
 * com troca de dia e de trilha, palestrantes com rosto e três ingressos.
 */
const BG = '#07060d'
const PANEL = '#100e1a'
const LINE = 'rgba(255,255,255,.12)'
const MUTED = 'rgba(240,238,255,.66)'
const MAG = '#ff3d9a'
const CYAN = '#38e1ff'

const PROGRAMA: Record<string, Array<{ h: string; t: string; q: string; trilha: string }>> = {
  'Sexta, 19/03': [
    { h: '09:00', t: 'Abertura: o que a interface vai ser em 2030', q: 'Renata Duarte', trilha: 'Palco principal' },
    { h: '10:30', t: 'Sistemas de design que sobrevivem à equipe que os criou', q: 'Lucas Prado', trilha: 'Design' },
    { h: '10:30', t: 'WebGL sem dor de cabeça: shaders em produção', q: 'Camila Rocha', trilha: 'Código' },
    { h: '14:00', t: 'Acessibilidade como método, não como checklist', q: 'Pedro Silva', trilha: 'Design' },
    { h: '16:00', t: 'Animar sem enjoar: movimento reduzido na prática', q: 'Mariana Alves', trilha: 'Código' },
  ],
  'Sábado, 20/03': [
    { h: '09:30', t: 'IA e o ofício: o que delegar e o que não', q: 'Rafael Lima', trilha: 'Palco principal' },
    { h: '11:00', t: 'Do protótipo ao produto em 6 semanas', q: 'Ana Souza', trilha: 'Design' },
    { h: '14:00', t: 'Desempenho que o usuário sente', q: 'Thiago Reis', trilha: 'Código' },
    { h: '16:30', t: 'Mesa: carreira longa em tecnologia', q: 'Com 4 convidados', trilha: 'Palco principal' },
  ],
}
const FALANTES = [['Renata Duarte', 'Diretora de design, Neon Bank', 'premium/retrato-ana'], ['Lucas Prado', 'Design systems, Fluxo', 'premium/retrato-caio'], ['Camila Rocha', 'Engenheira gráfica', 'premium/retrato-clara'], ['Rafael Lima', 'Pesquisa em IA', 'premium/retrato-rafael']]
const INGRESSOS = [
  { n: 'Estudante', p: 'R$ 190', i: ['Os dois dias', 'Trilhas livres', 'Almoço não incluso'] },
  { n: 'Individual', p: 'R$ 490', i: ['Os dois dias', 'Almoço e café inclusos', 'Gravações por 1 ano'], d: true },
  { n: 'Equipe (5)', p: 'R$ 2.100', i: ['5 ingressos individuais', 'Sala de reunião reservada', 'Gravações por 1 ano'] },
]
const PERGUNTAS: Array<[string, string]> = [
  ['Posso transferir meu ingresso?', 'Pode, até 7 dias antes, para outra pessoa, sem custo. É só avisar pelo e-mail da conferência.'],
  ['Tem acessibilidade no local?', 'Sim: rampas, intérprete de Libras no palco principal, legenda ao vivo nas duas trilhas e sala de descanso silenciosa.'],
]

export default function ConfSul() {
  const dias = Object.keys(PROGRAMA)
  const [dia, setDia] = useState(dias[0]!)
  const [trilha, setTrilha] = useState('Todas')
  const trilhas = ['Todas', 'Palco principal', 'Design', 'Código']
  const lista = PROGRAMA[dia]!.filter((s) => trilha === 'Todas' || s.trilha === trilha)

  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: '#f4f2ff' }}>
      <section className="relative isolate overflow-hidden">
        <img src={photo('premium/toquio-neon')} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-70" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#07060d]/70 via-transparent to-[#07060d]" />
        <header className="flex items-center justify-between px-[5cqw] py-5">
          <span className="text-lg font-bold tracking-tight">CONF<span style={{ color: MAG }}>/</span>SUL</span>
          <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#programa">Programação</a><a href="#palestrantes">Palestrantes</a><a href="#ingressos">Ingressos</a></nav>
          <a href="#ingressos" className="rounded-full px-4 py-2 text-sm font-semibold text-black" style={{ background: MAG }}>Garantir ingresso</a>
        </header>
        <Reveal className="px-[5cqw] pt-[8vh] pb-[10vh]">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase" style={{ color: CYAN }}>19 e 20 de março de 2027 · Porto Alegre</p>
          <h1 className="mt-5 max-w-4xl text-[clamp(2.6rem,10cqw,8rem)] leading-[0.9] font-bold tracking-[-0.045em]">Design e tecnologia, depois do pôr do sol.</h1>
          <p className="mt-6 max-w-lg text-pretty text-[clamp(1rem,1.8cqw,1.2rem)]" style={{ color: MUTED }}>Dois dias, três trilhas, 32 palestras e uma festa de encerramento. Para quem faz produtos digitais no Sul e quer trocar ideia com quem faz também.</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <a href="#ingressos" className="inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold text-black" style={{ background: CYAN }}>Ver ingressos</a>
            <span className="text-sm" style={{ color: MUTED }}>Restam 212 de 800 lugares</span>
          </div>
        </Reveal>
      </section>

      <section id="programa" className="px-[5cqw] py-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-bold tracking-tight">Programação</h2>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrar a programação">
            {dias.map((d) => <button key={d} type="button" aria-pressed={dia === d} onClick={() => setDia(d)} className="rounded-full border px-4 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={dia === d ? { background: '#f4f2ff', color: BG, borderColor: '#f4f2ff' } : { borderColor: LINE }}>{d}</button>)}
          </div>
        </Reveal>
        <div className="mt-4 flex flex-wrap gap-2 text-xs" role="group" aria-label="Trilha">
          {trilhas.map((t) => <button key={t} type="button" aria-pressed={trilha === t} onClick={() => setTrilha(t)} className="rounded-full px-3 py-1 outline-none focus-visible:outline-2" style={trilha === t ? { background: MAG, color: '#000' } : { background: PANEL, color: MUTED }}>{t}</button>)}
        </div>
        <ol className="mt-6 divide-y" style={{ borderColor: LINE }}>
          {lista.map((s) => (
            <li key={s.h + s.t} className="grid gap-1 py-5 @2xl:grid-cols-[100px_1fr_200px] @2xl:items-baseline" style={{ borderColor: LINE }}>
              <span className="text-sm tabular-nums" style={{ color: CYAN }}>{s.h}</span>
              <div><h3 className="text-lg font-semibold tracking-tight">{s.t}</h3><p className="text-sm" style={{ color: MUTED }}>{s.q}</p></div>
              <span className={cx('text-xs @2xl:text-right')} style={{ color: MUTED }}>{s.trilha}</span>
            </li>
          ))}
          {lista.length === 0 && <li className="py-6 text-sm" style={{ color: MUTED }}>Nenhuma palestra nesta trilha neste dia.</li>}
        </ol>
      </section>

      <section id="palestrantes" className="px-[5cqw] pb-20">
        <Reveal><h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-bold tracking-tight">Quem sobe ao palco</h2></Reveal>
        <ul className="mt-8 grid grid-cols-2 gap-4 @3xl:grid-cols-4">
          {FALANTES.map(([n, c, f], i) => (
            <Reveal as="li" key={n} delay={i * 70}>
              <img src={photo(f!)} alt={n} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
              <h3 className="mt-3 font-semibold">{n}</h3><p className="text-sm" style={{ color: MUTED }}>{c}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="ingressos" className="px-[5cqw] py-20" style={{ background: PANEL }}>
        <Reveal><h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-bold tracking-tight">Ingressos</h2><p className="mt-2 text-sm" style={{ color: MUTED }}>Lote 2 até 31 de janeiro. Parcelamos em até 6 vezes.</p></Reveal>
        <ul className="mt-8 grid gap-4 @3xl:grid-cols-3">
          {INGRESSOS.map((g, i) => (
            <Reveal as="li" key={g.n} delay={i * 80} className="flex">
              <div className="flex w-full flex-col gap-6 rounded-3xl border p-6" style={{ borderColor: g.d ? MAG : LINE }}>
                <div><h3 className="font-semibold">{g.n}</h3><p className="mt-3 text-4xl font-bold tracking-tight tabular-nums">{g.p}</p></div>
                <ul className="grid gap-2 text-sm" style={{ color: MUTED }}>{g.i.map((x) => <li key={x} className="flex gap-2"><span style={{ color: CYAN }}>✓</span>{x}</li>)}</ul>
                <a href="#ingressos" className="mt-auto inline-flex h-11 items-center justify-center rounded-full text-sm font-semibold" style={g.d ? { background: MAG, color: '#000' } : { border: `1px solid ${LINE}` }}>Comprar</a>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="px-[5cqw] py-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal><h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-bold tracking-tight">Antes de comprar</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={MAG} /></Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Conf Sul Eventos Ltda. · Exemplo para demonstração · Código de conduta em confsul.example/conduta</span>
        <span className="flex gap-5"><a href="#ingressos">Patrocine</a><a href="#ingressos">Imprensa</a><a href="#ingressos">Contato</a></span>
      </footer>
    </div>
  )
}
