import { useState } from 'react'
import { Reveal, cx } from './kit'

/*
 * Basis: loja de uma camiseta só. Direção: produto em primeiro lugar. Fundo
 * quase branco, preto absoluto, nenhuma cor de interface além das cores da
 * própria camiseta, que mudam a foto e o nome ao escolher.
 */
const BG = '#f7f6f2'
const INK = '#0c0c0c'
const MUTED = '#6b6a66'

const CORES = [
  { id: 'areia', nome: 'Areia', hex: '#d8c7a6', fotos: ['frente', 'barra', 'no-corpo'] },
  { id: 'azul-anil', nome: 'Azul-anil', hex: '#2b3d7a', fotos: ['frente', 'manga', 'no-corpo'] },
  { id: 'cinza', nome: 'Cinza', hex: '#8d8f93', fotos: ['frente', 'costas', 'tecido'] },
  { id: 'verde', nome: 'Verde-musgo', hex: '#5b6b45', fotos: ['algodao', 'dobrada', 'tecido'] },
] as const

const TAMANHOS = ['PP', 'P', 'M', 'G', 'GG']

const FICHA: Array<[string, string]> = [
  ['Tecido', 'Malha 100% algodão orgânico, 220 g/m²'],
  ['Modelagem', 'Reta, com caimento solto nos ombros'],
  ['Costura', 'Pesponto duplo na gola e na barra'],
  ['Lavagem', 'Até 40 °C, sem alvejante. Encolhe menos de 3%'],
  ['Origem', 'Costurada em Americana (SP), com tinta sem metais pesados'],
]

const MEDIDAS = [
  ['PP', '49', '68'], ['P', '52', '70'], ['M', '55', '72'], ['G', '58', '74'], ['GG', '61', '76'],
]

const AVALIACOES = [
  { n: 'Lucas', t: 'Lavei umas trinta vezes e o tamanho não mudou. A gola continua firme.', foto: 'lucas' },
  { n: 'Camila', t: 'O tecido é grosso sem ficar quente. Comprei as quatro cores.', foto: 'camila' },
  { n: 'Pedro', t: 'Pedi M e o caimento é exatamente o da foto. Chegou em três dias.', foto: 'pedro' },
]

export default function Basis() {
  const [cor, setCor] = useState<(typeof CORES)[number]>(CORES[1])
  const [tam, setTam] = useState('M')
  const fotos = cor.fotos.map((f) => `/fotos/produtos/camiseta-${cor.id}-${f}.webp`)

  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="text-lg font-semibold tracking-[0.2em] uppercase">Basis</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}>
          <a href="#produto">Camiseta</a>
          <a href="#ficha">Ficha</a>
          <a href="#medidas">Medidas</a>
          <a href="#avaliacoes">Avaliações</a>
        </nav>
        <span className="text-sm">Sacola (0)</span>
      </header>

      <section id="produto" className="grid gap-8 px-[5cqw] pb-16 @4xl:grid-cols-[1.25fr_1fr] @4xl:gap-14">
        <Reveal className="grid grid-cols-2 gap-3">
          <img src={fotos[0]} alt={`Camiseta ${cor.nome}, vista ${cor.fotos[0]}`} className="col-span-2 aspect-square w-full rounded-2xl object-cover" style={{ background: '#e9e7e1' }} />
          {fotos.slice(1).map((f, i) => (
            <img key={f} src={f} alt={`Camiseta ${cor.nome}, detalhe ${i + 1}`} loading="lazy" className="col-span-1 aspect-square w-full rounded-xl object-cover" style={{ background: '#e9e7e1' }} />
          ))}
        </Reveal>

        <Reveal delay={100} className="flex flex-col @4xl:sticky @4xl:top-6 @4xl:h-fit">
          <p className="text-xs tracking-[0.14em] uppercase" style={{ color: MUTED }}>Algodão orgânico · feita no Brasil</p>
          <h1 className="mt-3 text-[clamp(2rem,5cqw,3.5rem)] leading-[1.02] font-semibold tracking-tight">Uma camiseta. Bem feita.</h1>
          <p className="mt-4 text-pretty" style={{ color: MUTED }}>Só um modelo, em quatro cores. Pesquisamos o tecido por dois anos para ela durar mais do que a próxima moda.</p>
          <p className="mt-5 text-2xl font-semibold tabular-nums">R$ 89<span className="text-sm font-normal" style={{ color: MUTED }}> ou 3x de R$ 29,67 sem juros</span></p>

          <fieldset className="mt-7">
            <legend className="mb-3 text-sm">Cor: <span className="font-medium">{cor.nome}</span></legend>
            <div className="flex gap-3">
              {CORES.map((c) => (
                <label key={c.id} className="cursor-pointer">
                  <input type="radio" name="cor" value={c.id} checked={c.id === cor.id} onChange={() => setCor(c)} className="peer sr-only" />
                  <span className="block size-9 rounded-full border-2 border-transparent ring-1 ring-black/15 ring-offset-2 transition peer-checked:border-[#0c0c0c] peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4" style={{ background: c.hex, ['--tw-ring-offset-color' as string]: BG }} title={c.nome} />
                  <span className="sr-only">{c.nome}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset className="mt-6">
            <legend className="mb-3 text-sm">Tamanho: <span className="font-medium">{tam}</span></legend>
            <div className="flex flex-wrap gap-2">
              {TAMANHOS.map((t) => (
                <label key={t} className="cursor-pointer">
                  <input type="radio" name="tam" value={t} checked={t === tam} onChange={() => setTam(t)} className="peer sr-only" />
                  <span className="grid h-10 min-w-12 place-items-center rounded-lg border px-3 text-sm transition peer-checked:border-[#0c0c0c] peer-checked:bg-[#0c0c0c] peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2" style={{ borderColor: 'rgba(12,12,12,.2)' }}>{t}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <button type="button" className="mt-8 h-12 rounded-full text-sm font-medium text-white" style={{ background: INK }}>Adicionar à sacola · {cor.nome}, {tam}</button>
          <ul className="mt-5 grid gap-1.5 text-sm" style={{ color: MUTED }}>
            <li>Frete grátis acima de R$ 199</li>
            <li>Troca grátis em 30 dias, mesmo lavada</li>
            <li>Chega em 2 a 5 dias úteis</li>
          </ul>
        </Reveal>
      </section>

      <section id="ficha" className="px-[5cqw] py-16" style={{ background: INK, color: BG }}>
        <Reveal>
          <h2 className="max-w-2xl text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Cada decisão cabe em uma linha.</h2>
          <dl className="mt-10 divide-y divide-white/15">
            {FICHA.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-4 @2xl:grid-cols-[200px_1fr]">
                <dt className="text-sm opacity-60">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </Reveal>
      </section>

      <section id="medidas" className="px-[5cqw] py-16">
        <Reveal>
          <h2 className="text-[clamp(1.4rem,3.2cqw,2.2rem)] font-semibold tracking-tight">Medidas, em centímetros</h2>
          <p className="mt-2 text-sm" style={{ color: MUTED }}>Meça uma camiseta que você já gosta e compare. Largura é de axila a axila.</p>
          <table className="mt-6 w-full max-w-xl text-left text-sm">
            <caption className="sr-only">Tabela de medidas</caption>
            <thead>
              <tr className="border-b text-xs uppercase" style={{ color: MUTED, borderColor: 'rgba(12,12,12,.15)' }}>
                <th scope="col" className="py-2 font-medium">Tamanho</th>
                <th scope="col" className="py-2 font-medium">Largura</th>
                <th scope="col" className="py-2 font-medium">Comprimento</th>
              </tr>
            </thead>
            <tbody>
              {MEDIDAS.map(([t, l, c]) => (
                <tr key={t} className={cx('border-b', t === tam && 'font-semibold')} style={{ borderColor: 'rgba(12,12,12,.08)' }}>
                  <th scope="row" className="py-3">{t}</th>
                  <td className="py-3 tabular-nums">{l}</td>
                  <td className="py-3 tabular-nums">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      <section id="avaliacoes" className="px-[5cqw] pb-20">
        <Reveal>
          <h2 className="text-[clamp(1.4rem,3.2cqw,2.2rem)] font-semibold tracking-tight">4,8 em 1.240 avaliações</h2>
        </Reveal>
        <ul className="mt-8 grid gap-4 @3xl:grid-cols-3">
          {AVALIACOES.map((a, i) => (
            <Reveal as="li" key={a.n} delay={i * 80} className="flex">
              <figure className="flex w-full flex-col justify-between gap-5 rounded-2xl border p-5" style={{ borderColor: 'rgba(12,12,12,.12)' }}>
                <blockquote>“{a.t}”</blockquote>
                <figcaption className="flex items-center gap-3 text-sm">
                  <img src={`/fotos/pessoas/${a.foto}.webp`} alt="" className="size-9 rounded-full object-cover" />
                  <span className="font-medium">{a.n}</span>
                  <span style={{ color: MUTED }}>compra verificada</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: 'rgba(12,12,12,.12)', color: MUTED }}>
        <span>© 2026 Basis Vestuário Ltda. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#produto">Trocas</a><a href="#produto">Privacidade</a><a href="#produto">Contato</a></span>
      </footer>
    </div>
  )
}
