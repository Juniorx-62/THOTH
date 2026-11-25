import { Eyebrow, Reveal, cx } from './kit'

/*
 * Cais: agência de viagens autoral. Direção: editorial e quente. Papel claro,
 * tinta quase preta, um único acento terracota; fotos grandes com cantos
 * redondos; títulos em duas camadas (frase firme + continuação cinza).
 */
const PAPER = '#f3eee4'
const INK = '#1b1a17'
const MUTED = '#7a7468'
const ACCENT = '#c2512b'

const DESTINOS = [
  { nome: 'Lençóis Maranhenses', lugar: 'Maranhão', dias: 5, preco: 'R$ 4.890', foto: 'lencois-maranhenses', nota: 'Lagoas de água doce entre dunas, de junho a setembro.' },
  { nome: 'Fernando de Noronha', lugar: 'Pernambuco', dias: 6, preco: 'R$ 7.350', foto: 'fernando-de-noronha', nota: 'Mergulho e trilhas numa ilha que limita o número de visitantes.' },
  { nome: 'Chapada dos Veadeiros', lugar: 'Goiás', dias: 4, preco: 'R$ 3.180', foto: 'chapada-dos-veadeiros', nota: 'Cachoeiras de cerrado e o céu mais limpo do interior.' },
  { nome: 'Bonito', lugar: 'Mato Grosso do Sul', dias: 5, preco: 'R$ 4.420', foto: 'bonito', nota: 'Flutuação em rios transparentes, com grupos de até 8 pessoas.' },
  { nome: 'Gramado', lugar: 'Rio Grande do Sul', dias: 4, preco: 'R$ 3.640', foto: 'gramado', nota: 'Inverno de lareira, chocolate e vales cobertos de névoa.' },
]

const PASSOS = [
  { t: 'Uma conversa, não um formulário', d: 'Você conta o que busca (descanso, aventura, uma data especial) e com quem vai. Uma pessoa de verdade responde em até um dia útil.' },
  { t: 'Um roteiro com folga', d: 'Montamos o plano com horários que respeitam o seu ritmo, hospedagens que visitamos e um dia sem nada marcado em cada viagem.' },
  { t: 'Alguém do outro lado da linha', d: 'Durante a viagem, a mesma pessoa responde no WhatsApp, das 7h às 22h. Se algo mudar, ela resolve antes de você perceber.' },
]

const FALAM = [
  { nome: 'Ana Souza', quando: 'Lençóis Maranhenses, julho', foto: 'ana', texto: 'Era a primeira vez que eu viajava sozinha. Cada detalhe foi explicado antes, e no dia da trilha longa o guia ajustou o passo ao meu.' },
  { nome: 'Rafael Lima', quando: 'Fernando de Noronha, março', foto: 'rafael', texto: 'Ninguém empurrou pacote. Mostraram duas opções, o que cada uma custava e o que ficava de fora. Escolhi com calma e foi acertado.' },
  { nome: 'Mariana Alves', quando: 'Gramado, agosto', foto: 'mariana', texto: 'Levamos nossos pais, e o roteiro tinha pausas de verdade. Voltaram dizendo que foi a melhor viagem em anos.' },
]

const PERGUNTAS = [
  ['Posso mudar a data depois de fechar?', 'Pode, sem custo, até 30 dias antes da saída. Depois disso, cobramos só o que os fornecedores cobrarem de nós, com o comprovante.'],
  ['O preço inclui passagem aérea?', 'Não. Os preços são de hospedagem, traslados, passeios e guias. Ajudamos a comprar a passagem e mostramos o valor separado, sem margem.'],
  ['Viajo sozinho. Há suplemento?', 'Em hospedagens que cobram por quarto, sim, e ele aparece no orçamento antes de você decidir. Em Bonito e na Chapada, temos saídas em grupo sem suplemento.'],
  ['E se chover?', 'Todo roteiro tem uma alternativa para dia de chuva, combinada antes. Passeios cancelados pelo tempo são remarcados ou devolvidos.'],
]

export default function Cais() {
  return (
    <div className="@container w-full font-sans" style={{ background: PAPER, color: INK }}>
      {/* barra flutuante */}
      <header className="sticky top-3 z-20 flex justify-center px-4 pt-3">
        <div className="flex items-center gap-4 rounded-full border px-4 py-2 text-sm backdrop-blur" style={{ background: 'color-mix(in srgb, #f3eee4 88%, transparent)', borderColor: 'rgba(27,26,23,.12)' }}>
          <span aria-hidden className="grid size-6 place-items-center rounded-full text-xs font-semibold" style={{ background: INK, color: PAPER }}>C</span>
          <span className="font-semibold tracking-tight">Cais</span>
          <span className="hidden text-xs @lg:inline" style={{ color: MUTED }}>viagens autorais pelo Brasil</span>
          <a href="#destinos" className="hidden text-xs underline-offset-4 hover:underline @lg:inline">Destinos</a>
          <a href="#contato" className="rounded-full px-3 py-1 text-xs font-medium" style={{ background: INK, color: PAPER }}>Planejar</a>
        </div>
      </header>

      {/* abertura */}
      <section className="px-[5cqw] pt-8 pb-16">
        <Reveal>
          <div className="relative overflow-hidden rounded-3xl">
            <img src="/fotos/viagens/lencois-maranhenses.webp" alt="Lagoas e dunas nos Lençóis Maranhenses" className="aspect-[16/10] w-full object-cover @3xl:aspect-[21/9]" />
            <span className="absolute bottom-4 left-4 rounded-full px-3 py-1 text-xs" style={{ background: 'rgba(243,238,228,.9)' }}>Lençóis Maranhenses · MA</span>
          </div>
        </Reveal>
        <Reveal delay={100} className="mt-10 max-w-3xl">
          <h1 className="text-[clamp(2rem,6.4cqw,4.5rem)] leading-[1.02] font-semibold tracking-tight">
            Viagens que começam antes
            <span className="block" style={{ color: MUTED }}>de você sair de casa.</span>
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]" style={{ color: MUTED }}>
            Cinco destinos que conhecemos de perto, roteiros com folga e uma pessoa que responde por você do primeiro contato ao voo de volta.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <a href="#contato" className="inline-flex h-11 items-center rounded-full px-6 text-sm font-medium" style={{ background: INK, color: PAPER }}>Planejar minha viagem</a>
            <a href="#destinos" className="text-sm underline underline-offset-4">Ver os destinos</a>
          </div>
        </Reveal>
      </section>

      {/* destinos */}
      <section id="destinos" className="px-[5cqw] pb-20">
        <Reveal>
          <Eyebrow className="mb-3"><span style={{ color: MUTED }}>01 · Destinos</span></Eyebrow>
          <h2 className="max-w-2xl text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Poucos lugares, escolhidos a dedo.</h2>
        </Reveal>
        <ul className="mt-10 grid gap-x-5 gap-y-10 @2xl:grid-cols-2 @5xl:grid-cols-3">
          {DESTINOS.map((d, i) => (
            <Reveal as="li" key={d.nome} delay={(i % 3) * 80} className={cx(i === 0 && '@5xl:col-span-2')}>
              <article>
                <div className="overflow-hidden rounded-2xl">
                  <img src={`/fotos/viagens/${d.foto}.webp`} alt={`${d.nome}, ${d.lugar}`} loading="lazy" className={cx('w-full object-cover transition-transform duration-700 hover:scale-[1.03]', 'aspect-[4/3]', i === 0 && '@5xl:aspect-[16/9]')} />
                </div>
                <div className="mt-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold tracking-tight">{d.nome}</h3>
                    <p className="text-sm" style={{ color: MUTED }}>{d.lugar} · {d.dias} dias</p>
                  </div>
                  <p className="shrink-0 text-right text-sm"><span style={{ color: MUTED }}>a partir de </span><span className="font-semibold">{d.preco}</span></p>
                </div>
                <p className="mt-2 max-w-md text-sm" style={{ color: MUTED }}>{d.nota}</p>
              </article>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* como planejamos */}
      <section className="px-[5cqw] py-20" style={{ background: INK, color: PAPER }}>
        <div className="grid gap-12 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase" style={{ color: ACCENT }}>02 · Como planejamos</p>
            <h2 className="text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Um começo claro, antes de você pagar qualquer coisa.</h2>
          </Reveal>
          <ol className="flex flex-col gap-8">
            {PASSOS.map((p, i) => (
              <Reveal as="li" key={p.t} delay={i * 90} className="flex gap-5 border-t border-white/15 pt-6">
                <span className="text-sm tabular-nums" style={{ color: ACCENT }}>0{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{p.t}</h3>
                  <p className="mt-2 max-w-lg text-sm leading-relaxed opacity-75">{p.d}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      {/* preços */}
      <section className="px-[5cqw] py-20">
        <Reveal>
          <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase" style={{ color: MUTED }}>03 · Preços</p>
          <h2 className="max-w-2xl text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">O valor aparece antes da conversa.</h2>
          <p className="mt-3 max-w-xl text-sm" style={{ color: MUTED }}>Por pessoa, em quarto duplo. Inclui hospedagem, traslados, passeios e guias. Não inclui passagem aérea.</p>
        </Reveal>
        <Reveal delay={80}>
          <table className="mt-8 w-full text-left text-sm">
            <caption className="sr-only">Preço por destino</caption>
            <thead>
              <tr className="border-b text-xs uppercase" style={{ color: MUTED, borderColor: 'rgba(27,26,23,.15)' }}>
                <th scope="col" className="py-3 font-medium">Destino</th>
                <th scope="col" className="hidden py-3 font-medium @lg:table-cell">Duração</th>
                <th scope="col" className="py-3 text-right font-medium">Por pessoa</th>
              </tr>
            </thead>
            <tbody>
              {DESTINOS.map((d) => (
                <tr key={d.nome} className="border-b" style={{ borderColor: 'rgba(27,26,23,.1)' }}>
                  <th scope="row" className="py-4 font-medium">{d.nome}</th>
                  <td className="hidden py-4 @lg:table-cell" style={{ color: MUTED }}>{d.dias} dias</td>
                  <td className="py-4 text-right tabular-nums">a partir de {d.preco}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>
      </section>

      {/* depoimentos */}
      <section className="px-[5cqw] pb-20">
        <Reveal>
          <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase" style={{ color: MUTED }}>04 · Quem foi</p>
          <h2 className="max-w-2xl text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">Um pouco de tranquilidade antes da primeira viagem.</h2>
        </Reveal>
        <ul className="mt-10 grid gap-5 @3xl:grid-cols-3">
          {FALAM.map((f, i) => (
            <Reveal as="li" key={f.nome} delay={i * 90} className="flex">
              <figure className="flex w-full flex-col justify-between gap-6 rounded-2xl p-6" style={{ background: 'rgba(27,26,23,.05)' }}>
                <blockquote className="text-pretty leading-relaxed">“{f.texto}”</blockquote>
                <figcaption className="flex items-center gap-3 text-sm">
                  <img src={`/fotos/pessoas/${f.foto}.webp`} alt="" className="size-10 rounded-full object-cover" />
                  <span>
                    <span className="block font-medium">{f.nome}</span>
                    <span style={{ color: MUTED }}>{f.quando}</span>
                  </span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </ul>
      </section>

      {/* perguntas */}
      <section className="px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal>
            <p className="mb-3 text-xs font-medium tracking-[0.14em] uppercase" style={{ color: MUTED }}>05 · Perguntas</p>
            <h2 className="text-[clamp(1.6rem,4cqw,2.75rem)] leading-tight font-semibold tracking-tight">O que costumam perguntar.</h2>
          </Reveal>
          <Reveal delay={80}>
            <div className="divide-y" style={{ borderColor: 'rgba(27,26,23,.12)' }}>
              {PERGUNTAS.map(([q, a]) => (
                <details key={q} className="group py-5" style={{ borderColor: 'rgba(27,26,23,.12)' }}>
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium outline-none focus-visible:underline">
                    {q}
                    <span aria-hidden className="text-xl leading-none transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-xl text-sm leading-relaxed" style={{ color: MUTED }}>{a}</p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* contato */}
      <footer id="contato" className="px-[5cqw] py-20" style={{ background: INK, color: PAPER }}>
        <Reveal>
          <p className="text-xs font-medium tracking-[0.14em] uppercase" style={{ color: ACCENT }}>Vamos conversar</p>
          <p className="mt-4 max-w-3xl text-[clamp(1.75rem,5.5cqw,4rem)] leading-[1.05] font-semibold tracking-tight">
            Conte para onde, e com quem.
            <span className="block opacity-50">A gente cuida do resto.</span>
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a href="mailto:oi@cais.example" className="inline-flex h-11 items-center rounded-full px-6 text-sm font-medium" style={{ background: PAPER, color: INK }}>oi@cais.example</a>
            <span className="text-sm opacity-60">WhatsApp (31) 90000-0000 · seg a sáb, das 8h às 20h</span>
          </div>
        </Reveal>
        <p className="mt-16 text-xs opacity-45">© 2026 Cais Viagens Ltda. · CNPJ 00.000.000/0001-00 · Cadastur nº 00.000.000.00-0 · Exemplo para demonstração.</p>
      </footer>
    </div>
  )
}
