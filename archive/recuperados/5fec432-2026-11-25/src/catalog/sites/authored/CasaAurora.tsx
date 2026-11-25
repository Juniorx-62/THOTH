import { useState } from 'react'
import { Reveal, cx, photo } from './kit'

/*
 * Casa Aurora: loja de objetos para casa e dia a dia. Direção: bege quente,
 * terracota e preto, fotos de produto em quadros iguais, filtro por categoria
 * e sacola que soma de verdade.
 */
const BG = '#f2ece2'
const INK = '#231f1a'
const MUTED = '#7b7367'
const TERRA = '#b4532a'

const PRODUTOS = [
  { id: 'caneca', n: 'Caneca de cerâmica', c: 'Cozinha', p: 69, foto: 'produtos/caneca', d: 'Esmaltada à mão, 320 ml' },
  { id: 'mochila', n: 'Mochila de lona', c: 'Dia a dia', p: 289, foto: 'produtos/mochila', d: 'Lona encerada, 18 litros' },
  { id: 'oculos', n: 'Óculos de sol Praia', c: 'Dia a dia', p: 219, foto: 'produtos/oculos-de-sol', d: 'Acetato e lente polarizada' },
  { id: 'relogio', n: 'Relógio Horizonte', c: 'Dia a dia', p: 459, foto: 'produtos/relogio', d: 'Aço escovado, 38 mm' },
]
const COLECOES = [
  ['Básicos', 'colecoes/basicos'], ['Verão 2027', 'colecoes/verao-2027'], ['Acessórios', 'colecoes/acessorios'], ['Linha praia', 'colecoes/linha-praia'],
]
const FILTROS = ['Tudo', 'Cozinha', 'Dia a dia']
const brl = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

export default function CasaAurora() {
  const [filtro, setFiltro] = useState('Tudo')
  const [sacola, setSacola] = useState<Record<string, number>>({})
  const itens = Object.entries(sacola).filter(([, q]) => q > 0)
  const qtd = itens.reduce((a, [, q]) => a + q, 0)
  const total = itens.reduce((a, [id, q]) => a + (PRODUTOS.find((p) => p.id === id)?.p ?? 0) * q, 0)
  const lista = PRODUTOS.filter((p) => filtro === 'Tudo' || p.c === filtro)
  const adicionar = (id: string) => setSacola((s) => ({ ...s, [id]: (s[id] ?? 0) + 1 }))

  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <p className="px-4 py-2 text-center text-xs" style={{ background: INK, color: BG }}>Frete grátis acima de R$ 299 · 5% de desconto no Pix</p>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="text-xl font-semibold tracking-tight">Casa Aurora</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#colecoes">Coleções</a><a href="#loja">Loja</a><a href="#cuidado">Cuidado</a></nav>
        <span className="text-sm" aria-live="polite">Sacola ({qtd}){qtd > 0 && ` · ${brl(total)}`}</span>
      </header>

      <section className="grid gap-8 px-[5cqw] pb-16 @3xl:grid-cols-2 @3xl:items-center">
        <Reveal>
          <p className="text-xs font-medium tracking-[0.16em] uppercase" style={{ color: TERRA }}>Novidades de novembro</p>
          <h1 className="mt-4 text-[clamp(2.3rem,6.5cqw,4.5rem)] leading-[1] font-semibold tracking-tight text-balance">Objetos que a gente usa todo dia, feitos para durar.</h1>
          <p className="mt-5 max-w-md text-pretty" style={{ color: MUTED }}>Peças simples, de materiais honestos e feitas em oficinas pequenas do Brasil. Poucas por vez, bem acabadas.</p>
          <a href="#loja" className="mt-7 inline-flex h-12 items-center rounded-full px-7 text-sm font-medium" style={{ background: INK, color: BG }}>Ver a loja</a>
        </Reveal>
        <Reveal delay={120}>
          <img src={photo('cafe/cafe-coado')} alt="Café passado no coador, numa mesa de madeira" className="aspect-[4/3] w-full rounded-3xl object-cover" />
        </Reveal>
      </section>

      <section id="colecoes" className="px-[5cqw] pb-16">
        <Reveal><h2 className="mb-6 text-sm font-medium tracking-[0.14em] uppercase">Coleções</h2></Reveal>
        <ul className="grid grid-cols-2 gap-3 @3xl:grid-cols-4">
          {COLECOES.map(([n, f], i) => (
            <Reveal as="li" key={n} delay={i * 60}>
              <a href="#loja" className="group relative block overflow-hidden rounded-2xl">
                <img src={photo(f)} alt="" loading="lazy" className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-105" />
                <span className="absolute bottom-3 left-3 rounded-full px-3 py-1 text-xs font-medium" style={{ background: BG }}>{n}</span>
              </a>
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="loja" className="px-[5cqw] pb-20">
        <Reveal className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-[clamp(1.6rem,3.5cqw,2.4rem)] font-semibold tracking-tight">A loja</h2>
          <div role="group" aria-label="Filtrar por categoria" className="flex gap-2">
            {FILTROS.map((f) => (
              <button key={f} type="button" aria-pressed={filtro === f} onClick={() => setFiltro(f)} className="rounded-full border px-4 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={filtro === f ? { background: INK, color: BG, borderColor: INK } : { borderColor: 'rgba(35,31,26,.25)' }}>{f}</button>
            ))}
          </div>
        </Reveal>
        <ul className="grid gap-x-4 gap-y-10 @xl:grid-cols-2 @4xl:grid-cols-4">
          {lista.map((p, i) => (
            <Reveal as="li" key={p.id} delay={i * 60}>
              <article>
                <img src={photo(p.foto)} alt={p.n} loading="lazy" className="aspect-[4/3] w-full rounded-2xl object-cover" style={{ background: '#e7e0d4' }} />
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div><h3 className="font-medium">{p.n}</h3><p className="text-sm" style={{ color: MUTED }}>{p.d}</p></div>
                  <p className="font-semibold tabular-nums">{brl(p.p)}</p>
                </div>
                <button type="button" onClick={() => adicionar(p.id)} className={cx('mt-3 h-10 w-full rounded-full border text-sm font-medium outline-none transition focus-visible:outline-2 focus-visible:outline-offset-2')} style={{ borderColor: INK }}>
                  {sacola[p.id] ? `Na sacola (${sacola[p.id]}) · adicionar mais` : 'Adicionar à sacola'}
                </button>
              </article>
            </Reveal>
          ))}
        </ul>
      </section>

      <section id="cuidado" className="px-[5cqw] py-16" style={{ background: INK, color: BG }}>
        <ul className="grid gap-8 @3xl:grid-cols-3">
          {[['Feito em oficinas pequenas', 'Trabalhamos com 14 oficinas de seis estados e visitamos cada uma uma vez por ano.'], ['Troca em 30 dias', 'Não serviu ou não gostou? Troca sem custo, e a gente paga o frete de volta.'], ['Conserto vitalício', 'Alça solta, fecho quebrado? Consertamos peças da Casa Aurora pelo custo do material.']].map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 80}><h3 className="font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed opacity-70">{d}</p></Reveal>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-[5cqw] py-8 text-sm" style={{ color: MUTED }}>
        <span>© 2026 Casa Aurora Comércio Ltda. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#loja">Trocas</a><a href="#loja">Privacidade</a><a href="#loja">Contato</a></span>
      </footer>
    </div>
  )
}
