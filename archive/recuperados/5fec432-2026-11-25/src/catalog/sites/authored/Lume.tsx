import { useState } from 'react'
import { Reveal, cx, photo } from './kit'

/*
 * Lume: estúdio de design e movimento. Direção: tipografia gigante em preto
 * sobre off-white, o trabalho em fotos de ponta a ponta, uma lista de
 * serviços numerada e um filtro de projetos que de fato filtra.
 */
const BG = '#ecebe6'
const INK = '#0d0d0d'
const MUTED = '#6f6e69'

const PROJETOS = [
  { n: 'Neon Bank', t: 'Identidade e aplicativo', a: 'Marca', foto: 'premium/cidade-neon', ano: 2026, d: 'Marca, sistema de interface e 40 telas do primeiro banco digital feito para a noite.' },
  { n: 'Tóquio Sessions', t: 'Site e direção de arte', a: 'Site', foto: 'premium/toquio-neon', ano: 2026, d: 'Site de uma série de shows, com cartazes animados a partir de fotos de rua.' },
  { n: 'Casa Claraboia', t: 'Identidade e site', a: 'Marca', foto: 'premium/claraboia-oval', ano: 2025, d: 'Identidade de um escritório de arquitetura, construída a partir de uma janela oval.' },
  { n: 'Costa', t: 'Campanha e filme', a: 'Movimento', foto: 'premium/costa-turquesa', ano: 2025, d: 'Campanha de verão de uma pousada, com vinhetas de 6 segundos para redes sociais.' },
  { n: 'Aurora', t: 'Site de produto', a: 'Site', foto: 'premium/aurora-montanhas', ano: 2025, d: 'Site de lançamento com fundo em shader e rolagem guiada por uma linha do tempo.' },
  { n: 'Dolomitas', t: 'Livro e exposição', a: 'Movimento', foto: 'premium/lago-dolomitas', ano: 2024, d: 'Livro fotográfico e instalação com projeção sobre três paredes.' },
]
const FILTROS = ['Tudo', 'Marca', 'Site', 'Movimento']
const SERVICOS = [
  ['Identidade', 'Nome, marca, tipografia e regras de uso que a equipe consegue seguir sozinha.'],
  ['Sites e produtos digitais', 'Do desenho ao código, com animação feita para o conteúdo e não por enfeite.'],
  ['Movimento', 'Vinhetas, filmes curtos e sistemas de animação para interface.'],
]

export default function Lume() {
  const [filtro, setFiltro] = useState('Tudo')
  const lista = PROJETOS.filter((p) => filtro === 'Tudo' || p.a === filtro)
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5 text-sm">
        <span className="text-lg font-semibold tracking-tight">Lume®</span>
        <nav aria-label="Principal" className="hidden gap-7 @2xl:flex"><a href="#trabalhos">Trabalhos</a><a href="#servicos">Serviços</a><a href="#contato">Contato</a></nav>
        <a href="#contato" className="rounded-full border px-4 py-2" style={{ borderColor: INK }}>Vamos conversar</a>
      </header>

      <section className="px-[5cqw] pt-10 pb-16">
        <Reveal>
          <h1 className="text-[clamp(2.8rem,13cqw,11rem)] leading-[0.86] font-semibold tracking-[-0.045em]">
            Design que<br />
            <span style={{ color: MUTED }}>se faz notar.</span>
          </h1>
        </Reveal>
        <Reveal delay={120} className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <p className="max-w-md text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]">Estúdio independente de Belo Horizonte. Fazemos identidade, sites e movimento para marcas que preferem ser lembradas a ser aceitas.</p>
          <p className="text-sm" style={{ color: MUTED }}>Agenda aberta para<br />abril e maio de 2027</p>
        </Reveal>
      </section>

      <section id="trabalhos" className="px-[5cqw] pb-20">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-sm font-medium tracking-[0.14em] uppercase">Trabalhos selecionados · {lista.length}</h2>
          <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
            {FILTROS.map((f) => (
              <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)} className={cx('rounded-full border px-4 py-1.5 text-sm outline-none transition focus-visible:outline-2 focus-visible:outline-offset-2')} style={filtro === f ? { background: INK, color: BG, borderColor: INK } : { borderColor: 'rgba(13,13,13,.25)' }}>{f}</button>
            ))}
          </div>
        </Reveal>
        <ul className="grid gap-x-5 gap-y-12 @2xl:grid-cols-2">
          {lista.map((p, i) => (
            <Reveal as="li" key={p.n} delay={(i % 2) * 90} className={cx(i % 4 === 1 && '@2xl:mt-16')}>
              <article className="group">
                <div className="overflow-hidden">
                  <img src={photo(p.foto)} alt={`${p.n}: ${p.t}`} loading="lazy" className="aspect-[4/5] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]" />
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="text-2xl font-semibold tracking-tight">{p.n}</h3>
                  <span className="text-sm tabular-nums" style={{ color: MUTED }}>{p.ano}</span>
                </div>
                <p className="mt-1 text-sm" style={{ color: MUTED }}>{p.t}</p>
                <p className="mt-3 max-w-sm text-sm leading-relaxed">{p.d}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="servicos" className="px-[5cqw] py-20" style={{ background: INK, color: BG }}>
        <Reveal><h2 className="max-w-xl text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-semibold tracking-tight">O que fazemos, sem rodeio.</h2></Reveal>
        <ol className="mt-12 divide-y divide-white/15">
          {SERVICOS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 80} className="grid gap-3 py-8 @3xl:grid-cols-[80px_1fr_1.2fr]">
              <span className="text-sm tabular-nums opacity-50">0{i + 1}</span>
              <h3 className="text-[clamp(1.4rem,3cqw,2.2rem)] font-semibold tracking-tight">{t}</h3>
              <p className="max-w-md text-sm leading-relaxed opacity-70">{d}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className="px-[5cqw] py-24">
        <Reveal>
          <blockquote className="max-w-4xl text-[clamp(1.5rem,4cqw,3rem)] leading-[1.12] font-semibold tracking-tight text-balance">
            “Em seis semanas, a Lume entendeu o banco melhor do que a gente. O lançamento teve o dobro da expectativa.”
          </blockquote>
          <p className="mt-6 text-sm" style={{ color: MUTED }}>Renata Duarte, diretora de marca · Neon Bank</p>
        </Reveal>
      </section>

      <footer id="contato" className="px-[5cqw] pt-10 pb-8" style={{ background: INK, color: BG }}>
        <Reveal>
          <p className="text-sm opacity-60">Tem um projeto?</p>
          <a href="mailto:oi@lume.example" className="mt-3 block text-[clamp(2rem,9cqw,7rem)] leading-[0.95] font-semibold tracking-[-0.04em] underline-offset-8 hover:underline">oi@lume.example</a>
        </Reveal>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs opacity-60">
          <span>© 2026 Lume Estúdio Ltda. · Belo Horizonte · Exemplo para demonstração</span>
          <span className="flex gap-5"><a href="#contato">Instagram</a><a href="#contato">Behance</a><a href="#contato">LinkedIn</a></span>
        </div>
      </footer>
    </div>
  )
}
