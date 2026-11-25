import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Casa Pão: padaria e cafeteria de bairro. Direção: marrom-café e creme,
 * título serifado grande, fotos de comida ocupando a página e um cardápio por
 * categoria com preços. A reserva de mesa valida e confirma no lugar.
 */
const BG = '#f5ecdf'
const INK = '#2a1d14'
const MUTED = '#86705c'
const CRUST = '#b8651b'
const SERIF = 'Georgia, "Times New Roman", serif'
const LINE = 'rgba(42,29,20,.16)'

const CARDAPIO: Record<string, Array<[string, string, string]>> = {
  Pães: [['Pão francês', 'Fermentação de 18 horas, crosta fina', 'R$ 1,80'], ['Pão de fermentação natural', 'Miolo úmido, 700 g', 'R$ 24'], ['Focaccia de alecrim', 'Azeite e sal em flocos, a fatia', 'R$ 9'], ['Brioche', 'Manteiga e ovos caipiras', 'R$ 7']],
  Cafés: [['Café coado', 'Grãos da Mantiqueira, torra média', 'R$ 8'], ['Espresso duplo', 'Duas doses, 36 g', 'R$ 9'], ['Cappuccino', 'Leite integral vaporizado na hora', 'R$ 13'], ['Chocolate quente', 'Cacau 70%, sem açúcar refinado', 'R$ 15']],
  Doces: [['Pão de queijo', 'Queijo da Canastra, quentinho', 'R$ 6'], ['Torta de limão', 'Massa amanteigada e merengue', 'R$ 16'], ['Cookie de chocolate', 'Com flor de sal', 'R$ 10'], ['Bolo do dia', 'Pergunte no balcão', 'R$ 12']],
}
const HORARIOS = [['Segunda a sexta', '6h30 às 19h'], ['Sábado', '7h às 18h'], ['Domingo', '7h às 13h']]

export default function CasaPao() {
  const cats = Object.keys(CARDAPIO)
  const [cat, setCat] = useState(cats[0]!)
  const [nome, setNome] = useState('')
  const [data, setData] = useState('')
  const [pessoas, setPessoas] = useState('2')
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState(false)
  const reservar = (e: React.FormEvent) => {
    e.preventDefault()
    if (nome.trim().length < 2) return setErro('Diga o nome para a reserva.')
    if (!data) return setErro('Escolha o dia e o horário.')
    setErro('')
    setOk(true)
  }
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="text-2xl tracking-tight" style={{ fontFamily: SERIF }}>Casa Pão</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#cardapio">Cardápio</a><a href="#casa">A casa</a><a href="#reserva">Reservar</a></nav>
        <a href="#reserva" className="rounded-full px-4 py-2 text-sm font-medium" style={{ background: INK, color: BG }}>Reservar mesa</a>
      </header>

      <section className="grid gap-8 px-[5cqw] pt-4 pb-16 @3xl:grid-cols-[1.1fr_1fr] @3xl:items-center">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase" style={{ color: CRUST }}>Padaria e cafeteria · Santa Tereza, BH</p>
          <h1 className="mt-4 text-[clamp(2.6rem,8cqw,6rem)] leading-[0.95] tracking-tight text-balance" style={{ fontFamily: SERIF }}>Pão quente, todo dia, às 6h30.</h1>
          <p className="mt-5 max-w-md text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]" style={{ color: MUTED }}>Fermentamos a massa por 18 horas e assamos em lotes pequenos ao longo do dia. O que não se vende até as 19h vira doação.</p>
        </Reveal>
        <Reveal delay={120}><img src={photo('lugares/padaria-paes')} alt="Cesta de pães franceses recém-assados" className="aspect-[4/3] w-full rounded-t-[999px] rounded-b-2xl object-cover" /></Reveal>
      </section>

      <section id="cardapio" className="px-[5cqw] py-16" style={{ background: INK, color: BG }}>
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="text-[clamp(2rem,5cqw,3.6rem)] leading-tight tracking-tight" style={{ fontFamily: SERIF }}>Cardápio</h2>
          <div role="tablist" aria-label="Categorias do cardápio" className="flex gap-2">
            {cats.map((c) => <button key={c} type="button" role="tab" aria-selected={cat === c} onClick={() => setCat(c)} className="rounded-full border px-4 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={cat === c ? { background: BG, color: INK, borderColor: BG } : { borderColor: 'rgba(245,236,223,.3)' }}>{c}</button>)}
          </div>
        </Reveal>
        <ul role="tabpanel" className="mt-8 divide-y" style={{ borderColor: 'rgba(245,236,223,.18)' }}>
          {CARDAPIO[cat]!.map(([n, d, p]) => (
            <li key={n} className="flex items-baseline justify-between gap-6 py-5" style={{ borderColor: 'rgba(245,236,223,.18)' }}>
              <div><h3 className="text-xl" style={{ fontFamily: SERIF }}>{n}</h3><p className="text-sm opacity-60">{d}</p></div>
              <span className="shrink-0 tabular-nums" style={{ color: '#e8a76a' }}>{p}</span>
            </li>
          ))}
        </ul>
      </section>

      <section id="casa" className="grid gap-8 px-[5cqw] py-20 @3xl:grid-cols-2 @3xl:items-center">
        <Reveal><img src={photo('cafe/cafe-coado')} alt="Café sendo passado no coador de pano" loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" /></Reveal>
        <Reveal delay={100}>
          <h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight tracking-tight" style={{ fontFamily: SERIF }}>Um balcão, doze mesas, nenhuma pressa.</h2>
          <p className="mt-4 max-w-md text-pretty leading-relaxed" style={{ color: MUTED }}>Aqui o café sai do coador de pano e o pão sai do forno a lenha. Traga o notebook, o livro ou a conversa: ninguém vai pedir a mesa de volta.</p>
          <dl className="mt-8 grid gap-3 text-sm">
            {HORARIOS.map(([d, h]) => <div key={d} className="flex justify-between border-b pb-3" style={{ borderColor: LINE }}><dt style={{ color: MUTED }}>{d}</dt><dd className="font-medium">{h}</dd></div>)}
          </dl>
        </Reveal>
      </section>

      <section id="reserva" className="px-[5cqw] pb-20">
        <Reveal className="mx-auto max-w-xl rounded-3xl p-7" >
          <div className="rounded-3xl p-7" style={{ background: '#fff' }}>
            <h2 className="text-3xl tracking-tight" style={{ fontFamily: SERIF }}>Reservar uma mesa</h2>
            <p className="mt-1 text-sm" style={{ color: MUTED }}>Aceitamos reservas de sexta a domingo, para até 8 pessoas.</p>
            {ok ? (
              <p role="status" className="mt-6 rounded-xl p-4 text-sm" style={{ background: '#efe3cf' }}>Pronto, <b>{nome}</b>! Mesa para {pessoas} no dia <b>{new Date(data).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</b>. Enviamos a confirmação por WhatsApp.</p>
            ) : (
              <form onSubmit={reservar} noValidate className="mt-6 grid gap-4">
                <label className="grid gap-1 text-sm font-medium">Nome<input value={nome} onChange={(e) => setNome(e.target.value)} className="h-11 rounded-lg border px-3 text-base font-normal outline-none focus-visible:outline-2" style={{ borderColor: LINE }} /></label>
                <div className="grid grid-cols-2 gap-4">
                  <label className="grid gap-1 text-sm font-medium">Dia e horário<input type="datetime-local" value={data} onChange={(e) => setData(e.target.value)} className="h-11 rounded-lg border px-3 text-base font-normal outline-none focus-visible:outline-2" style={{ borderColor: LINE }} /></label>
                  <label className="grid gap-1 text-sm font-medium">Pessoas<select value={pessoas} onChange={(e) => setPessoas(e.target.value)} className="h-11 rounded-lg border bg-white px-3 text-base font-normal outline-none focus-visible:outline-2" style={{ borderColor: LINE }}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n}>{n}</option>)}</select></label>
                </div>
                {erro && <p role="alert" className="text-sm" style={{ color: '#a8321f' }}>{erro}</p>}
                <button type="submit" className="h-12 rounded-full text-sm font-semibold" style={{ background: INK, color: BG }}>Confirmar reserva</button>
              </form>
            )}
          </div>
        </Reveal>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-[5cqw] py-8 text-sm" style={{ color: MUTED }}>
        <span>© 2026 Casa Pão Alimentos Ltda. · Rua dos Pães, 120 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#cardapio">Instagram</a><a href="#reserva">WhatsApp</a></span>
      </footer>
    </div>
  )
}
