import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Plano: estúdio de pilates. Réplica do desenho e do comportamento do template
 * "Forma pilates studio" (21st.dev, visto na imagem de capa da página do
 * template): página branca e silenciosa, lista de aulas em linhas finas com
 * seta, e "Próximas aulas" com seletor de dias da semana (o dia ativo em verde
 * sálvia) sobre uma tabela de horário, aula, professora, duração e vagas, com
 * filtros por aula e por professora. Reservar muda o estado da linha. Texto,
 * código e fotos são próprios.
 */
const SAGE = '#a9bf8e'
const INK = '#1b1c1a'
const MUTED = '#7b7d78'
const LINE = '#e8e8e4'

const DIAS = [['Seg', 28], ['Ter', 29], ['Qua', 30], ['Qui', 1], ['Sex', 2], ['Sáb', 3], ['Dom', 4]] as const
const PROFS = ['Maya Bento', 'Sofia Martins', 'Chloe Nunes'] as const
interface Aula { h: string; nome: string; prof: (typeof PROFS)[number]; min: number; vagas: number; dia: number }
const GRADE: Aula[] = [
  { h: '06:30', nome: 'Reformer: fluxo', prof: 'Maya Bento', min: 50, vagas: 0, dia: 3 },
  { h: '09:00', nome: 'Reformer: fundamentos', prof: 'Sofia Martins', min: 50, vagas: 4, dia: 3 },
  { h: '12:00', nome: 'Reformer: fluxo', prof: 'Chloe Nunes', min: 50, vagas: 2, dia: 3 },
  { h: '17:30', nome: 'Reformer: esculpir', prof: 'Chloe Nunes', min: 50, vagas: 1, dia: 3 },
  { h: '19:00', nome: 'Solo: mobilidade', prof: 'Sofia Martins', min: 45, vagas: 6, dia: 3 },
  { h: '07:00', nome: 'Reformer: fundamentos', prof: 'Maya Bento', min: 50, vagas: 5, dia: 0 },
  { h: '18:30', nome: 'Reformer: esculpir', prof: 'Chloe Nunes', min: 50, vagas: 3, dia: 0 },
  { h: '08:00', nome: 'Solo: mobilidade', prof: 'Sofia Martins', min: 45, vagas: 7, dia: 1 },
  { h: '19:00', nome: 'Reformer: fluxo', prof: 'Maya Bento', min: 50, vagas: 0, dia: 1 },
  { h: '12:15', nome: 'Reformer: fluxo', prof: 'Chloe Nunes', min: 50, vagas: 4, dia: 2 },
  { h: '18:00', nome: 'Reformer: fundamentos', prof: 'Sofia Martins', min: 50, vagas: 2, dia: 2 },
  { h: '07:30', nome: 'Reformer: esculpir', prof: 'Maya Bento', min: 50, vagas: 3, dia: 4 },
  { h: '17:00', nome: 'Solo: mobilidade', prof: 'Chloe Nunes', min: 45, vagas: 8, dia: 4 },
  { h: '09:00', nome: 'Reformer: fluxo', prof: 'Sofia Martins', min: 50, vagas: 5, dia: 5 },
  { h: '10:30', nome: 'Solo: mobilidade', prof: 'Maya Bento', min: 45, vagas: 9, dia: 5 },
]
const PROGRAMAS = [
  ['Reformer: fluxo', 'Sequências contínuas, intermediário, 50 min'],
  ['Reformer: fundamentos', 'Para começar: respiração, alinhamento e carga leve'],
  ['Solo: mobilidade', 'Todos os níveis, 45 min, só com o tapete'],
  ['Pilates individual', 'Uma professora, uma sessão, feita sob medida, 55 min'],
]

export default function Plano() {
  const [dia, setDia] = useState(3)
  const [prof, setProf] = useState('todas')
  const [tipo, setTipo] = useState('todas')
  const [reservas, setReservas] = useState<string[]>([])
  const tipos = [...new Set(GRADE.map((a) => a.nome))]
  const lista = GRADE.filter((a) => a.dia === dia && (prof === 'todas' || a.prof === prof) && (tipo === 'todas' || a.nome === tipo)).sort((a, b) => a.h.localeCompare(b.h))
  const chave = (a: Aula) => `${a.dia}${a.h}${a.nome}`
  return (
    <div className="@container w-full font-sans" style={{ background: '#fff', color: INK }}>
      <header className="mx-auto flex max-w-5xl items-center justify-between px-[4cqw] py-6">
        <a href="#topo" className="text-lg font-semibold tracking-[0.3em] uppercase">Plano</a>
        <nav aria-label="Principal" className="hidden gap-8 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#programas">Aulas</a><a href="#agenda">Agenda</a><a href="#estudio">Estúdio</a></nav>
        <a href="#agenda" className="rounded-full px-4 py-2 text-sm" style={{ background: SAGE }}>Reservar aula</a>
      </header>

      <section id="topo" className="mx-auto max-w-5xl px-[4cqw] pt-[6cqw] pb-[7cqw]">
        <Reveal>
          <h1 className="max-w-3xl text-[clamp(2.2rem,6cqw,4.6rem)] leading-[1.04] font-light tracking-tight">Pilates em turmas de seis, <span style={{ color: MUTED }}>com o tempo de uma aula particular.</span></h1>
          <p className="mt-6 max-w-md" style={{ color: MUTED }}>Seis aparelhos, uma professora por turma e horários de 6h30 às 20h, em Moema.</p>
        </Reveal>
        <Reveal className="mt-12" delay={80}>
          <img src={photo('colecoes/fitness')} alt="Mulher praticando ioga num tapete" width={320} height={240} className="aspect-[16/8] w-full rounded-3xl object-cover" />
        </Reveal>
      </section>

      <section id="programas" className="mx-auto max-w-5xl px-[4cqw] pb-[7cqw]">
        <h2 className="text-sm tracking-widest uppercase" style={{ color: MUTED }}>Aulas</h2>
        <ul className="mt-4">
          {PROGRAMAS.map(([n, d]) => (
            <li key={n} className="group grid grid-cols-[1fr_auto] items-baseline gap-4 border-t py-5 @xl:grid-cols-[14rem_1fr_auto]" style={{ borderColor: LINE }}>
              <span className="text-lg">{n}</span>
              <span className="order-3 col-span-2 text-sm @xl:order-none @xl:col-span-1" style={{ color: MUTED }}>{d}</span>
              <span aria-hidden className="transition-transform group-hover:translate-x-1">↗</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="agenda" className="mx-auto max-w-5xl px-[4cqw] pb-[8cqw]">
        <h2 className="text-[clamp(1.6rem,3.6cqw,2.6rem)] font-light tracking-tight">Próximas aulas</h2>
        <div className="mt-6 flex flex-wrap items-center gap-3 text-sm">
          <span style={{ color: MUTED }}>28 set – 4 out</span>
          <label className="ml-auto flex items-center gap-2"><span className="sr-only">Aula</span>
            <select value={tipo} onChange={(e) => setTipo(e.target.value)} className="rounded-full border px-3 py-1.5" style={{ borderColor: LINE }}><option value="todas">Todas as aulas</option>{tipos.map((t) => <option key={t}>{t}</option>)}</select></label>
          <label className="flex items-center gap-2"><span className="sr-only">Professora</span>
            <select value={prof} onChange={(e) => setProf(e.target.value)} className="rounded-full border px-3 py-1.5" style={{ borderColor: LINE }}><option value="todas">Todas as professoras</option>{PROFS.map((p) => <option key={p}>{p}</option>)}</select></label>
        </div>
        <div role="tablist" aria-label="Dia da semana" className="mt-5 grid grid-cols-7 gap-1 rounded-2xl p-1" style={{ background: '#f4f4f1' }}>
          {DIAS.map(([d, n], i) => (
            <button key={d} type="button" role="tab" aria-selected={dia === i} onClick={() => setDia(i)} onKeyDown={(e) => { if (e.key === 'ArrowRight') setDia((dia + 1) % 7); if (e.key === 'ArrowLeft') setDia((dia + 6) % 7) }} className="rounded-xl py-3 text-sm outline-none transition-colors focus-visible:ring-2" style={{ background: dia === i ? SAGE : 'transparent' }}>
              <span className="mr-1 hidden text-xs @md:inline" style={{ color: dia === i ? INK : MUTED }}>{d}</span>{n}
            </button>
          ))}
        </div>
        <table className="mt-6 w-full text-left text-sm">
          <caption className="sr-only">Aulas do dia selecionado</caption>
          <thead className="hidden text-xs @lg:table-header-group" style={{ color: MUTED }}><tr><th className="pb-2 font-normal">Horário</th><th className="pb-2 font-normal">Aula</th><th className="pb-2 font-normal">Professora</th><th className="pb-2 font-normal">Duração</th><th className="pb-2 text-right font-normal">Vagas</th></tr></thead>
          <tbody>
            {lista.map((a) => {
              const on = reservas.includes(chave(a))
              const lotada = a.vagas === 0 && !on
              return (
                <tr key={chave(a)} className="border-t" style={{ borderColor: LINE }}>
                  <td className="py-4 pr-3 tabular-nums">{a.h}</td>
                  <td className="py-4 pr-3">{a.nome}</td>
                  <td className="hidden py-4 pr-3 @lg:table-cell">{a.prof}</td>
                  <td className="hidden py-4 pr-3 @lg:table-cell" style={{ color: MUTED }}>{a.min} min</td>
                  <td className="py-4 text-right">
                    <span className="mr-3 hidden text-xs @md:inline" style={{ color: MUTED }}>{a.vagas === 0 ? 'Lotada' : `${a.vagas - (on ? 1 : 0)} vagas`}</span>
                    <button type="button" disabled={lotada} aria-pressed={on} onClick={() => setReservas((r) => (on ? r.filter((x) => x !== chave(a)) : [...r, chave(a)]))} className="rounded-full px-4 py-1.5 text-xs outline-none focus-visible:ring-2 disabled:opacity-40" style={{ background: on ? SAGE : '#ecece8' }}>{lotada ? 'Lista de espera' : on ? 'Reservada ✓' : 'Reservar'}</button>
                  </td>
                </tr>
              )
            })}
            {lista.length === 0 && <tr><td colSpan={5} className="border-t py-10 text-center" style={{ borderColor: LINE, color: MUTED }}>Nenhuma aula com esses filtros neste dia.</td></tr>}
          </tbody>
        </table>
      </section>

      <footer id="estudio" className="px-[4cqw] py-12 text-sm" style={{ background: '#f4f4f1', color: MUTED }}>
        <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-6"><span>Rua dos Pássaros, 410, Moema, São Paulo</span><span>ola@plano.example · (11) 5550-0148</span><span>© 2026 Plano Pilates · modelo de demonstração</span></div>
      </footer>
    </div>
  )
}
