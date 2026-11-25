import { Reveal, cx } from './kit'

/*
 * Volta: página de lançamento de um fone de ouvido. Direção: escura e de
 * produto. Fundo preto, uma única cor viva (amarelo) que vem da própria foto,
 * números grandes, fotos de produto de ponta a ponta e blocos que entram
 * com a rolagem.
 */
const BG = '#08080a'
const PANEL = '#111114'
const LINE = 'rgba(255,255,255,.1)'
const MUTED = 'rgba(255,255,255,.62)'
const YELLOW = '#facc15'

const NUMEROS = [
  ['40 h', 'de bateria com o cancelamento ligado'],
  ['−38 dB', 'de ruído externo, medido em laboratório'],
  ['248 g', 'com almofadas de espuma de memória'],
  ['5 min', 'de carga para mais 5 horas de uso'],
]

const RECURSOS = [
  { t: 'Silêncio que você ajusta', d: 'Três níveis de cancelamento e um modo de transparência que deixa a voz entrar sem tirar o fone. A troca é por um botão físico, sem aplicativo.', foto: 'fone-escuro', alt: 'Fone de ouvido prateado sobre fundo preto' },
  { t: 'Dobra e cabe no bolso do casaco', d: 'A haste de aço desliza e o arco gira 90°. Vem com um estojo rígido de 14 cm que cabe em qualquer mochila.', foto: 'fone-amarelo', alt: 'Fone de ouvido preto sobre fundo amarelo' },
]

const PRECOS = [
  { nome: 'Grafite', preco: 'R$ 1.490', nota: 'Estojo rígido e cabo USB-C', destaque: false },
  { nome: 'Amarelo-sol', preco: 'R$ 1.590', nota: 'Edição limitada de 500 unidades, numerada', destaque: true },
]

const PERGUNTAS = [
  ['Funciona com iPhone e Android?', 'Sim. Conecta por Bluetooth 5.4 e lembra de até dois aparelhos ao mesmo tempo. O áudio sem perda funciona em aparelhos com LDAC ou AAC.'],
  ['Quanto tempo dura a bateria de verdade?', 'Em uso misto, 40 horas com cancelamento ligado e 60 horas desligado. A bateria é trocável pelo suporte, com custo de R$ 189.'],
  ['Tem garantia?', 'São 24 meses contra defeito, e 30 dias para devolver sem explicação. O frete de devolução é por nossa conta.'],
]

export default function Volta() {
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: '#fff' }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="text-lg font-semibold tracking-tight">Volta<span style={{ color: YELLOW }}>.</span></span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}>
          <a href="#recursos">Recursos</a>
          <a href="#numeros">Números</a>
          <a href="#comprar">Comprar</a>
        </nav>
        <a href="#comprar" className="rounded-full px-4 py-2 text-sm font-medium text-black" style={{ background: YELLOW }}>Pré-venda</a>
      </header>

      {/* abertura */}
      <section className="relative overflow-hidden px-[5cqw] pt-6 pb-0">
        <Reveal className="mx-auto max-w-4xl text-center">
          <p className="text-xs font-medium tracking-[0.18em] uppercase" style={{ color: YELLOW }}>Volta One · pré-venda até 12/12</p>
          <h1 className="mt-4 text-[clamp(2.4rem,9cqw,6.5rem)] leading-[0.95] font-semibold tracking-tight">
            Silêncio,
            <span className="block" style={{ color: MUTED }}>com volume.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-lg text-pretty text-[clamp(1rem,1.8cqw,1.2rem)]" style={{ color: MUTED }}>
            Um fone fechado de 40 horas, feito para quem trabalha no som: grave firme, voz limpa e nada entre você e a música.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a href="#comprar" className="inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold text-black" style={{ background: YELLOW }}>Reservar por R$ 1.490</a>
            <a href="#recursos" className="text-sm underline underline-offset-4" style={{ color: MUTED }}>Ver como funciona</a>
          </div>
        </Reveal>
        <Reveal delay={150} className="mx-auto mt-12 max-w-5xl">
          <img src="/fotos/premium/fone-escuro.webp" alt="Fone de ouvido Volta One sobre fundo preto" className="aspect-[16/9] w-full rounded-t-3xl object-cover object-center" />
        </Reveal>
      </section>

      {/* números */}
      <section id="numeros" className="px-[5cqw] py-20">
        <ul className="grid gap-x-8 gap-y-12 @2xl:grid-cols-2 @5xl:grid-cols-4">
          {NUMEROS.map(([n, d], i) => (
            <Reveal as="li" key={n} delay={i * 80} className="border-t pt-5">
              <p className="text-[clamp(2.4rem,5cqw,4rem)] leading-none font-semibold tracking-tight tabular-nums" style={{ color: YELLOW }}>{n}</p>
              <p className="mt-3 max-w-[16rem] text-sm" style={{ color: MUTED }}>{d}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* recursos */}
      <section id="recursos" className="px-[5cqw] pb-20">
        {RECURSOS.map((r, i) => (
          <div key={r.t} className={cx('grid items-center gap-8 py-10 @4xl:grid-cols-2 @4xl:gap-16', i === 1 && '@4xl:[&>*:first-child]:order-2')}>
            <Reveal>
              <img src={`/fotos/premium/${r.foto}.webp`} alt={r.alt} loading="lazy" className="aspect-[4/3] w-full rounded-3xl object-cover" />
            </Reveal>
            <Reveal delay={100}>
              <p className="text-xs font-medium tracking-[0.18em] uppercase" style={{ color: YELLOW }}>0{i + 1}</p>
              <h2 className="mt-3 text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">{r.t}</h2>
              <p className="mt-4 max-w-md text-pretty" style={{ color: MUTED }}>{r.d}</p>
            </Reveal>
          </div>
        ))}
      </section>

      {/* comprar */}
      <section id="comprar" className="px-[5cqw] py-20" style={{ background: PANEL }}>
        <Reveal>
          <h2 className="max-w-2xl text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Duas cores. O mesmo som.</h2>
          <p className="mt-3 max-w-lg text-sm" style={{ color: MUTED }}>Entrega a partir de 20/01. Você só é cobrado quando o fone sai da fábrica.</p>
        </Reveal>
        <ul className="mt-10 grid gap-4 @3xl:grid-cols-2">
          {PRECOS.map((p, i) => (
            <Reveal as="li" key={p.nome} delay={i * 90} className="flex">
              <div className="flex w-full flex-col justify-between gap-8 rounded-3xl border p-7" style={{ borderColor: p.destaque ? YELLOW : LINE }}>
                <div>
                  <p className="text-sm" style={{ color: p.destaque ? YELLOW : MUTED }}>{p.destaque ? 'Edição limitada' : 'Linha regular'}</p>
                  <h3 className="mt-2 text-2xl font-semibold">{p.nome}</h3>
                  <p className="mt-1 text-sm" style={{ color: MUTED }}>{p.nota}</p>
                </div>
                <div className="flex items-end justify-between gap-4">
                  <p className="text-3xl font-semibold tabular-nums">{p.preco}</p>
                  <button type="button" className="h-11 rounded-full px-6 text-sm font-semibold" style={p.destaque ? { background: YELLOW, color: '#000' } : { border: `1px solid ${LINE}`, color: '#fff' }}>Reservar</button>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* perguntas */}
      <section className="px-[5cqw] py-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <h2 className="text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Antes de reservar.</h2>
          </Reveal>
          <Reveal delay={80}>
            <div className="divide-y" style={{ borderColor: LINE }}>
              {PERGUNTAS.map(([q, a]) => (
                <details key={q} className="group py-5">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium outline-none focus-visible:underline">
                    {q}
                    <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45" style={{ color: YELLOW }}>+</span>
                  </summary>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: MUTED }}>{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Volta Áudio Ltda. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#comprar">Garantia</a><a href="#comprar">Privacidade</a><a href="#comprar">Suporte</a></span>
      </footer>
    </div>
  )
}
