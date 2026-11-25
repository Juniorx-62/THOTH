import { useState } from 'react'
import { Faq, Reveal, cx, photo } from './kit'

/*
 * Maré Viva: ONG de limpeza e proteção do litoral. Direção: azul-marinho e
 * turquesa sobre branco, fotos do mar em tela cheia, números de impacto
 * com fonte e uma doação que explica o que cada valor paga.
 */
const BG = '#f4f9fa'
const INK = '#06232f'
const MUTED = '#52707b'
const SEA = '#0a7c8f'
const CORAL = '#ff6b4a'
const LINE = 'rgba(6,35,47,.14)'

const IMPACTO = [['148 t', 'de lixo retiradas das praias desde 2019'], ['62', 'mutirões em 9 cidades do litoral'], ['5.800', 'voluntárias e voluntários'], ['91%', 'de cada real vai direto para o trabalho de campo']]
const VALORES = [
  { v: 30, o: 'Paga luvas, sacos e transporte de 6 voluntários em um mutirão.' },
  { v: 60, o: 'Financia a análise de uma amostra de água e areia de uma praia.' },
  { v: 120, o: 'Mantém uma equipe de monitoramento de tartarugas por uma semana.' },
  { v: 300, o: 'Equipa um posto de coleta seletiva em uma colônia de pescadores.' },
]
const PERGUNTAS: Array<[string, string]> = [
  ['Para onde vai o meu dinheiro?', '91% vai direto para os projetos de campo e 9% para a administração. Publicamos o relatório com cada nota, todo semestre, em maréviva.example/contas.'],
  ['Posso doar todo mês e cancelar quando quiser?', 'Pode. A doação mensal é debitada no cartão e você cancela em dois cliques, sem ligar para ninguém. O recibo anual vem pronto para o imposto de renda.'],
  ['Como participo sem dinheiro?', 'Vem para um mutirão. A agenda é aberta, não precisa de experiência e nós levamos o material. Basta se inscrever e chegar às 8h.'],
]
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export default function MareViva() {
  const [valor, setValor] = useState(60)
  const [mensal, setMensal] = useState(true)
  const nota = VALORES.find((x) => x.v === valor)?.o ?? 'Cada real vira trabalho de campo: material, transporte e monitoramento.'
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <section className="relative isolate overflow-hidden text-white">
        <img src={photo('premium/costa-turquesa')} alt="Costa de águas turquesa vista de cima" className="absolute inset-0 -z-10 size-full object-cover" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#06232f]/70 via-[#06232f]/30 to-[#06232f]/85" />
        <header className="flex items-center justify-between px-[5cqw] py-5">
          <span className="flex items-center gap-2 text-lg font-bold tracking-tight"><span aria-hidden className="size-3 rounded-full" style={{ background: CORAL }} />Maré Viva</span>
          <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: 'rgba(255,255,255,.8)' }}><a href="#impacto">Impacto</a><a href="#doar">Doar</a><a href="#voluntariado">Voluntariado</a></nav>
          <a href="#doar" className="rounded-full px-4 py-2 text-sm font-semibold" style={{ background: CORAL }}>Doar</a>
        </header>
        <Reveal className="px-[5cqw] pt-[10vh] pb-[12vh]">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase opacity-80">Organização sem fins lucrativos · desde 2019</p>
          <h1 className="mt-5 max-w-3xl text-[clamp(2.5rem,8cqw,6rem)] leading-[0.96] font-bold tracking-[-0.035em] text-balance">O mar devolve o que a gente deixa nele.</h1>
          <p className="mt-6 max-w-lg text-pretty text-[clamp(1rem,1.8cqw,1.2rem)] opacity-85">Tiramos lixo das praias, monitoramos tartarugas e ensinamos comunidades pesqueiras a separar o que o mar não aceita. Com a sua ajuda, fazemos mais.</p>
          <div className="mt-8 flex flex-wrap gap-3"><a href="#doar" className="inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold" style={{ background: CORAL }}>Doar agora</a><a href="#voluntariado" className="inline-flex h-12 items-center rounded-full border border-white/40 px-7 text-sm font-semibold">Ser voluntário</a></div>
        </Reveal>
      </section>

      <section id="impacto" className="px-[5cqw] py-16">
        <ul className="grid grid-cols-2 gap-8 @3xl:grid-cols-4">
          {IMPACTO.map(([n, d]) => <Reveal as="li" key={n}><p className="text-[clamp(2rem,5cqw,3.6rem)] leading-none font-bold tracking-tight tabular-nums" style={{ color: SEA }}>{n}</p><p className="mt-2 text-sm" style={{ color: MUTED }}>{d}</p></Reveal>)}
        </ul>
      </section>

      <section id="doar" className="px-[5cqw] pb-20">
        <div className="grid gap-8 rounded-3xl p-[clamp(1.25rem,4cqw,3rem)] @3xl:grid-cols-[1fr_1fr]" style={{ background: INK, color: '#fff' }}>
          <Reveal>
            <h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-bold tracking-tight">Quanto você quer doar?</h2>
            <p className="mt-3 max-w-sm text-sm opacity-75">Escolha um valor e veja o que ele paga. Você recebe o recibo para o imposto de renda.</p>
            <div role="group" aria-label="Frequência" className="mt-6 inline-flex rounded-full border border-white/25 p-1 text-sm">
              {[[true, 'Todo mês'], [false, 'Uma vez']].map(([v, l]) => <button key={String(l)} type="button" aria-pressed={mensal === v} onClick={() => setMensal(v as boolean)} className={cx('rounded-full px-4 py-1.5 outline-none focus-visible:outline-2')} style={mensal === v ? { background: '#fff', color: INK } : undefined}>{l as string}</button>)}
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div role="radiogroup" aria-label="Valor da doação" className="grid grid-cols-2 gap-3">
              {VALORES.map(({ v }) => (
                <button key={v} type="button" role="radio" aria-checked={valor === v} onClick={() => setValor(v)} className="h-14 rounded-xl border text-lg font-bold tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={valor === v ? { background: CORAL, borderColor: CORAL } : { borderColor: 'rgba(255,255,255,.25)' }}>{brl(v)}</button>
              ))}
            </div>
            <p className="mt-5 min-h-12 text-sm opacity-85" aria-live="polite">{nota}</p>
            <a href="#doar" className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-bold" style={{ background: '#fff', color: INK }}>Doar {brl(valor)}{mensal ? ' por mês' : ''}</a>
          </Reveal>
        </div>
      </section>

      <section id="voluntariado" className="grid gap-8 px-[5cqw] pb-20 @3xl:grid-cols-2 @3xl:items-center">
        <Reveal><img src={photo('lugares/recife-mar')} alt="Mar e quebra-mar em Recife" loading="lazy" className="aspect-[16/9] w-full rounded-2xl object-cover" /></Reveal>
        <Reveal delay={100}>
          <h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-bold tracking-tight">Todo sábado, às 8h, em uma praia diferente.</h2>
          <p className="mt-4 max-w-md text-pretty leading-relaxed" style={{ color: MUTED }}>Não precisa de experiência. Levamos luvas, sacos e água. Você leva protetor solar e vontade de caminhar na areia por três horas.</p>
          <a href="#voluntariado" className="mt-6 inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold text-white" style={{ background: SEA }}>Ver a agenda de mutirões</a>
        </Reveal>
      </section>

      <section className="px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal><h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-bold tracking-tight">Transparência.</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={CORAL} /></Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Associação Maré Viva · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#doar">Prestação de contas</a><a href="#doar">Privacidade</a><a href="#doar">Contato</a></span>
      </footer>
    </div>
  )
}
