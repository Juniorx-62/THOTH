import { useRef, useState } from 'react'
import { Faq, Reveal, photo, useScrollVar } from './kit'

/*
 * Sorriso: clínica odontológica. Réplica do desenho e do comportamento do
 * template "Aurea dental studio" (21st.dev): barra flutuante translúcida, abertura
 * só de tipografia em duas camadas, serviços em cartões cinza, equipe em retratos
 * grandes sobre uma seção que escurece com a rolagem, avaliações em faixa
 * horizontal navegável por setas, primeira consulta em 3 passos, tabela de preços
 * e perguntas. Texto, código e fotos são próprios.
 */
const INK = '#171717'
const GREY = '#f3f3f2'
const MUTED = '#6b6b6b'
const LINE = '#e4e4e2'

const SERVICOS = [
  ['Revisão e limpeza', 'Consulta de rotina para olhar a saúde da boca, limpar os dentes e conversar sobre qualquer mudança.'],
  ['Restaurações e coroas', 'Cuidado com dentes quebrados ou cariados. Você conhece as opções antes de decidir o tratamento.'],
  ['Cuidado com as gengivas', 'Avaliação e tratamento de sangramento ou inflamação, com orientação para o dia a dia.'],
  ['Estética do sorriso', 'Clareamento, facetas e ajustes de forma, sempre pesando a saúde do dente junto com a aparência.'],
]
const EQUIPE = [
  { n: 'Dra. Helena Marques', c: 'CRO-SP 84.120', t: 'Clínica geral e restauradora. Explica o que o exame mostra e quais tratamentos combinam com a saúde do seu dente a longo prazo.', f: 'retrato-ana' },
  { n: 'Dr. Gabriel Duarte', c: 'CRO-SP 91.447', t: 'Odontologia estética. Considera função e aparência juntas, de pequenos ajustes a tratamentos restauradores.', f: 'retrato-caio' },
  { n: 'Dra. Alice Moraes', c: 'CRO-SP 77.903', t: 'Dentista de família: cuida de quem tem 5 ou 75 anos, com foco em prevenção e em hábitos simples de casa.', f: 'retrato-clara' },
  { n: 'Dr. Tarcísio Haddad', c: 'CRO-SP 69.318', t: 'Implantes e reabilitação para quem perdeu ou danificou dentes. Mostra cada etapa antes de começar.', f: 'retrato-rafael' },
]
const AVALIACOES = [
  ['Eu estava com medo depois de anos adiando. Todos tiveram calma, explicaram cada passo e me deixaram à vontade.', 'Emília R.', 'Primeira consulta'],
  ['Gostei de ouvir as opções e os valores antes de decidir. Nada foi apressado e eu sabia o que vinha a seguir.', 'Daniel M.', 'Restauração'],
  ['A primeira revisão da minha filha foi tranquila. Responderam às perguntas dela e ela saiu sorrindo.', 'Sofia L.', 'Consulta em família'],
  ['A higienista foi delicada e me deu dicas simples que uso em casa. Saí com o sorriso novo e mais informada.', 'Olívia T.', 'Limpeza'],
  ['Do primeiro contato à colocação final, tudo foi explicado com clareza. A coroa ficou natural e confortável.', 'Maya K.', 'Coroa'],
]
const PASSOS = [
  ['Antes de chegar', 'Avisamos quais formulários preencher e o que trazer. Tem convênio? Fale com a gente antes para conferirmos a cobertura.'],
  ['Vamos nos conhecer', 'Conversamos sobre seu histórico e suas queixas e explicamos o exame e as radiografias indicadas.'],
  ['Um próximo passo claro', 'O dentista mostra os achados, explica o tratamento recomendado e fala de custos e retornos.'],
]
const PRECOS = [
  ['Primeira avaliação', 'Exame da saúde bucal e tempo para conversar sobre suas queixas.', 'R$ 180'],
  ['Limpeza de rotina', 'Profilaxia completa e orientação para o cuidado diário.', 'a partir de R$ 260'],
  ['Restauração em resina', 'Recupera o dente. O valor depende do tamanho do reparo.', 'a partir de R$ 390'],
  ['Coroa de porcelana', 'Peça sob medida, planejada para o seu dente.', 'a partir de R$ 2.400'],
]

export default function Sorriso() {
  const dark = useScrollVar<HTMLElement>(0.9, 1)
  const rail = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState(0)
  const go = (d: number) => {
    const el = rail.current
    if (!el) return
    const next = Math.min(AVALIACOES.length - 1, Math.max(0, slide + d))
    setSlide(next)
    el.scrollTo({ left: (el.children[next] as HTMLElement).offsetLeft - el.offsetLeft, behavior: 'smooth' })
  }
  return (
    <div className="@container relative w-full font-sans" style={{ background: '#fff', color: INK }}>
      <header className="sticky top-3 z-20 px-[3cqw] pt-3">
        <div className="mx-auto flex max-w-6xl items-center justify-between rounded-2xl border px-4 py-3 backdrop-blur-md" style={{ background: 'rgba(250,250,249,.82)', borderColor: LINE }}>
          <a href="#topo" className="flex items-center gap-3 leading-tight">
            <svg width="40" height="20" viewBox="0 0 40 20" fill="none" stroke={INK} strokeWidth="1.5" aria-hidden><path d="M0 12h14M26 8h14M20 0 15 12M22 20l5-12" /></svg>
            <span className="text-sm"><b className="block font-medium">Sorriso</b><span style={{ color: MUTED }}>Odontologia</span></span>
          </a>
          <nav aria-label="Principal" className="hidden gap-6 text-sm @3xl:flex" style={{ color: MUTED }}>
            <a href="#cuidados">Cuidados</a><a href="#equipe">Equipe</a><a href="#avaliacoes">Avaliações</a><a href="#precos">Preços</a><a href="#duvidas">Dúvidas</a>
          </nav>
          <a href="#contato" className="rounded-full px-4 py-2 text-sm font-medium text-white" style={{ background: INK }}>Marcar consulta</a>
        </div>
      </header>

      <section id="topo" className="mx-auto max-w-6xl px-[4cqw] pt-[12cqw] pb-[9cqw] @3xl:pt-[8cqw]">
        <Reveal>
          <h1 className="max-w-4xl text-[clamp(2.4rem,7.4cqw,6rem)] leading-[1.02] font-medium tracking-tight">
            Odontologia que escuta.
            <span className="block" style={{ color: '#9a9a98' }}>Aqui, em Pinheiros.</span>
          </h1>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <a href="#contato" className="rounded-lg px-5 py-3 text-sm font-medium text-white" style={{ background: INK }}>Marcar consulta</a>
            <a href="#equipe" className="px-4 py-3 text-sm">Conhecer a equipe</a>
          </div>
        </Reveal>
      </section>

      <section id="cuidados" className="py-[8cqw]" style={{ background: GREY }}>
        <div className="mx-auto max-w-6xl px-[4cqw]">
          <Reveal className="max-w-2xl">
            <h2 className="text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">Cuidado de todo dia</h2>
            <p className="mt-4 text-lg" style={{ color: MUTED }}>De revisões a tratamentos restauradores e estéticos: entendemos o que você precisa e explicamos as opções.</p>
          </Reveal>
          <ul className="mt-12 grid gap-3 @2xl:grid-cols-2 @5xl:grid-cols-4">
            {SERVICOS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 70} className="group flex min-h-72 flex-col justify-between rounded-2xl bg-white p-6 transition-colors hover:bg-[#171717] hover:text-white">
                <span className="font-mono text-xs" style={{ color: MUTED }}>0{i + 1}</span>
                <div>
                  <h3 className="text-xl font-medium">{t}</h3>
                  <p className="mt-3 text-sm leading-relaxed opacity-70">{d}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="equipe" ref={dark} className="py-[9cqw] [--p:1]" style={{ background: 'color-mix(in srgb, #171717 calc(var(--p) * 100%), #fff)', color: 'color-mix(in srgb, #fff calc(var(--p) * 100%), #171717)' }}>
        <div className="mx-auto max-w-6xl px-[4cqw]">
          <h2 className="text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">Conheça a equipe</h2>
          <ul className="mt-12 grid gap-x-4 gap-y-12 @2xl:grid-cols-2">
            {EQUIPE.map((m) => (
              <Reveal as="li" key={m.n}>
                <img src={photo(`premium/${m.f}`)} alt={`Retrato de ${m.n}`} width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" />
                <h3 className="mt-5 text-xl font-medium">{m.n} <span className="ml-1 font-mono text-xs opacity-60">{m.c}</span></h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed opacity-70">{m.t}</p>
              </Reveal>
            ))}
          </ul>
        </div>
      </section>

      <section id="avaliacoes" className="py-[8cqw]">
        <div className="mx-auto max-w-6xl px-[4cqw]">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">O que dizem os pacientes</h2>
              <p className="mt-3" style={{ color: MUTED }}>Um pouco de tranquilidade antes do primeiro tratamento.</p>
            </div>
            <div className="flex gap-2" role="group" aria-label="Navegar pelas avaliações">
              <button type="button" onClick={() => go(-1)} disabled={slide === 0} aria-label="Avaliação anterior" className="size-10 rounded-full border text-lg outline-none focus-visible:ring-2 disabled:opacity-30" style={{ borderColor: LINE }}>←</button>
              <button type="button" onClick={() => go(1)} disabled={slide === AVALIACOES.length - 1} aria-label="Próxima avaliação" className="size-10 rounded-full border text-lg outline-none focus-visible:ring-2 disabled:opacity-30" style={{ borderColor: LINE }}>→</button>
            </div>
          </div>
          <div
            ref={rail}
            tabIndex={0}
            role="region"
            aria-label="Avaliações, use as setas esquerda e direita"
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') { e.preventDefault(); go(1) }
              if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1) }
            }}
            className="mt-10 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-4 outline-none focus-visible:ring-2 [scrollbar-width:none]"
          >
            {AVALIACOES.map(([q, n, t]) => (
              <figure key={n} className="min-h-64 w-[min(22rem,82%)] shrink-0 snap-start rounded-2xl p-6" style={{ background: GREY }}>
                <blockquote className="text-lg leading-snug">“{q}”</blockquote>
                <figcaption className="mt-6 flex items-center gap-3 text-sm">
                  <span className="grid size-9 place-items-center rounded-full bg-white font-medium">{n.slice(0, 1)}</span>
                  <span><b className="block font-medium">{n}</b><span style={{ color: MUTED }}>{t}</span></span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="py-[8cqw]" style={{ background: GREY }}>
        <div className="mx-auto max-w-6xl px-[4cqw]">
          <h2 className="max-w-xl text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">Um começo claro, antes de sentar na cadeira</h2>
          <ol className="mt-12 grid gap-3 @3xl:grid-cols-3">
            {PASSOS.map(([t, d], i) => (
              <Reveal as="li" key={t} delay={i * 90} className="rounded-2xl bg-white p-7">
                <span className="grid size-9 place-items-center rounded-full text-sm text-white" style={{ background: INK }}>{i + 1}</span>
                <h3 className="mt-8 text-xl font-medium">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: MUTED }}>{d}</p>
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section id="precos" className="py-[8cqw]">
        <div className="mx-auto max-w-4xl px-[4cqw]">
          <h2 className="text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">Preços</h2>
          <p className="mt-3" style={{ color: MUTED }}>Explicamos as opções e damos um orçamento antes de começar qualquer tratamento.</p>
          <table className="mt-10 w-full text-left">
            <caption className="sr-only">Valores dos tratamentos em reais</caption>
            <thead className="text-xs uppercase" style={{ color: MUTED }}><tr><th scope="col" className="pb-3 font-medium">Tratamento</th><th scope="col" className="pb-3 text-right font-medium">Valor</th></tr></thead>
            <tbody>
              {PRECOS.map(([t, d, v]) => (
                <tr key={t} className="border-t align-top" style={{ borderColor: LINE }}>
                  <th scope="row" className="py-5 pr-4 font-medium">{t}<span className="mt-1 block text-sm font-normal" style={{ color: MUTED }}>{d}</span></th>
                  <td className="py-5 text-right whitespace-nowrap">{v}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="duvidas" className="pb-[8cqw]">
        <div className="mx-auto max-w-4xl px-[4cqw]">
          <h2 className="text-[clamp(1.8rem,4cqw,3rem)] font-medium tracking-tight">Dúvidas antes da consulta</h2>
          <div className="mt-8">
            <Faq muted={MUTED} line={LINE} items={[
              ['Estão aceitando novos pacientes?', 'Sim. Ligue ou escreva para combinarmos o melhor horário e explicar como será a primeira visita.'],
              ['Faz anos que não vou ao dentista. Tudo bem?', 'Tudo bem, e é comum. Começamos devagar, sem julgamento, com um exame e uma conversa.'],
              ['Vou saber o valor antes do tratamento?', 'Sempre. Você recebe o orçamento por escrito e só começamos depois do seu aceite.'],
              ['Vocês atendem convênio?', 'Atendemos os principais. Mande o número da carteirinha antes da consulta e conferimos a cobertura.'],
            ]} />
          </div>
        </div>
      </section>

      <footer id="contato" className="px-[4cqw] py-[7cqw] text-white" style={{ background: INK }}>
        <div className="mx-auto grid max-w-6xl gap-10 @3xl:grid-cols-3">
          <p className="max-w-xs text-2xl leading-tight font-medium">Odontologia que escuta.<span className="block text-white/50">Aqui, em Pinheiros.</span></p>
          <div className="text-sm leading-relaxed text-white/70"><b className="block font-medium text-white">Endereço</b>Rua dos Pinheiros, 1200, sala 31<br />São Paulo, SP<br /><br /><b className="block font-medium text-white">Horário</b>Seg a qui, 8h às 17h · Sex, 8h às 14h<br />Sáb e dom, fechado</div>
          <div className="text-sm leading-relaxed text-white/70"><b className="block font-medium text-white">Contato</b>(11) 5550-0123<br />ola@sorriso.example<br /><br />© 2026 Sorriso Odontologia · modelo de demonstração</div>
        </div>
      </footer>
    </div>
  )
}
