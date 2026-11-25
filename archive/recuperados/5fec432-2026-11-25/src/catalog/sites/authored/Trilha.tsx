import { useState } from 'react'
import { Faq, Reveal, photo } from './kit'

/*
 * Trilha: curso online de design de interfaces. Direção: papel azulado e
 * tinta marinho com um laranja de destaque; currículo em módulos que abrem,
 * cartão de matrícula fixo ao lado e instrutores com rosto.
 */
const BG = '#f1f4fa'
const INK = '#121a33'
const MUTED = '#5f6a88'
const ORANGE = '#ff6a2b'
const LINE = 'rgba(18,26,51,.13)'

const MODULOS = [
  { n: 'Fundamentos visuais', h: '6 h', a: ['Hierarquia, contraste e ritmo', 'Tipografia que funciona na tela', 'Cor e acessibilidade (WCAG)', 'Exercício: reprojetar uma tela real'] },
  { n: 'Componentes e sistemas', h: '9 h', a: ['Botões, campos e estados', 'Tokens e escalas no Figma', 'Do sistema ao código em React', 'Exercício: montar seu primeiro sistema'] },
  { n: 'Fluxos e telas completas', h: '8 h', a: ['Cadastro, pagamento e vazios', 'Responsivo de 375 a 1440 px', 'Testes de usabilidade em 1 tarde', 'Exercício: fluxo de ponta a ponta'] },
  { n: 'Movimento e entrega', h: '5 h', a: ['Microinterações que ajudam', 'Movimento reduzido e acessibilidade', 'Handoff para desenvolvedores', 'Projeto final com banca'] },
]
const PROFS = [['Renata Duarte', 'Diretora de design · 14 anos de produto', 'premium/retrato-bia'], ['Lucas Prado', 'Design systems · ex-Neon Bank', 'premium/retrato-leo']]
const DEPOS = [
  { n: 'Ana Souza', t: 'Entrei sem saber abrir o Figma. Em 7 semanas montei o portfólio que me deu a primeira vaga.', f: 'ana' },
  { n: 'Pedro Silva', t: 'O projeto final tem banca de verdade. Saí com crítica honesta, não com elogio.', f: 'pedro' },
]
const PERGUNTAS: Array<[string, string]> = [
  ['Preciso saber desenhar?', 'Não. O curso começa do zero. Se você já usa o Figma, o primeiro módulo serve como revisão rápida.'],
  ['Quanto tempo por semana?', 'Em média 5 horas. As aulas são gravadas e você assiste quando puder; há um encontro ao vivo por semana, com gravação.'],
  ['E se eu não gostar?', 'Você tem 14 dias para pedir o dinheiro de volta, sem perguntas e sem burocracia.'],
]

export default function Trilha() {
  const [aberto, setAberto] = useState<number | null>(0)
  const [parcelas, setParcelas] = useState(12)
  const total = 1188
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 text-lg font-bold tracking-tight"><span aria-hidden className="size-3 rotate-45" style={{ background: ORANGE }} />Trilha</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#curriculo">Currículo</a><a href="#professores">Professores</a><a href="#matricula">Matrícula</a></nav>
        <a href="#matricula" className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: INK }}>Matricular-se</a>
      </header>

      <div className="grid gap-10 px-[5cqw] pt-8 pb-20 @4xl:grid-cols-[1.4fr_1fr]">
        <div>
          <Reveal>
            <p className="inline-block rounded-full px-3 py-1 text-xs font-bold text-white" style={{ background: ORANGE }}>Turma 12 · começa em 8 de fevereiro</p>
            <h1 className="mt-5 text-[clamp(2.3rem,6.5cqw,4.8rem)] leading-[1] font-bold tracking-[-0.035em] text-balance">Design de interfaces, do zero ao primeiro portfólio.</h1>
            <p className="mt-5 max-w-xl text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]" style={{ color: MUTED }}>28 horas de aula, quatro projetos e uma banca final com profissionais da área. Para quem quer trocar de carreira ou sair do “faço de tudo” e virar designer de produto.</p>
          </Reveal>

          <section id="curriculo" className="mt-16">
            <Reveal><h2 className="text-2xl font-bold tracking-tight">O que você vai aprender</h2></Reveal>
            <ul className="mt-6 divide-y border-y" style={{ borderColor: LINE }}>
              {MODULOS.map((m, i) => (
                <li key={m.n} style={{ borderColor: LINE }}>
                  <button type="button" aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-5 text-left outline-none focus-visible:underline">
                    <span className="flex gap-4"><span className="text-sm tabular-nums" style={{ color: ORANGE }}>0{i + 1}</span><span className="font-semibold">{m.n}</span></span>
                    <span className="flex items-center gap-4 text-sm" style={{ color: MUTED }}>{m.h}<span aria-hidden className="text-xl leading-none">{aberto === i ? '−' : '+'}</span></span>
                  </button>
                  {aberto === i && <ul className="grid gap-2 pb-6 pl-9 text-sm" style={{ color: MUTED }}>{m.a.map((x) => <li key={x} className="flex gap-2"><span style={{ color: ORANGE }}>→</span>{x}</li>)}</ul>}
                </li>
              ))}
            </ul>
          </section>

          <section id="professores" className="mt-16">
            <Reveal><h2 className="text-2xl font-bold tracking-tight">Quem ensina</h2></Reveal>
            <ul className="mt-6 grid gap-4 @2xl:grid-cols-2">
              {PROFS.map(([n, c, f], i) => (
                <Reveal as="li" key={n} delay={i * 80} className="flex"><div className="flex w-full items-center gap-4 rounded-2xl bg-white p-4"><img src={photo(f!)} alt={n} loading="lazy" className="size-20 rounded-xl object-cover" /><div><h3 className="font-semibold">{n}</h3><p className="text-sm" style={{ color: MUTED }}>{c}</p></div></div></Reveal>
              ))}
            </ul>
          </section>

          <section className="mt-16">
            <Reveal><h2 className="text-2xl font-bold tracking-tight">Quem já fez</h2></Reveal>
            <ul className="mt-6 grid gap-4 @2xl:grid-cols-2">
              {DEPOS.map((d, i) => (
                <Reveal as="li" key={d.n} delay={i * 80} className="flex"><figure className="flex w-full flex-col justify-between gap-5 rounded-2xl p-6" style={{ background: i === 0 ? INK : '#fff', color: i === 0 ? BG : INK }}>
                  <blockquote className="leading-snug">“{d.t}”</blockquote>
                  <figcaption className="flex items-center gap-3 text-sm"><img src={photo(`pessoas/${d.f}`)} alt="" className="size-9 rounded-full object-cover" /><span className="font-semibold">{d.n}</span></figcaption>
                </figure></Reveal>
              ))}
            </ul>
          </section>

          <section className="mt-16">
            <Reveal><h2 className="text-2xl font-bold tracking-tight">Perguntas</h2></Reveal>
            <Reveal delay={60} className="mt-4"><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={ORANGE} /></Reveal>
          </section>
        </div>

        <aside id="matricula" className="@4xl:sticky @4xl:top-6 @4xl:h-fit">
          <Reveal delay={100}>
            <div className="rounded-3xl bg-white p-6 shadow-[0_24px_60px_-30px_rgba(18,26,51,.4)]">
              <p className="text-sm" style={{ color: MUTED }}>Investimento</p>
              <p className="mt-1 text-4xl font-bold tracking-tight tabular-nums">{parcelas}x de R$ {(total / parcelas).toFixed(2).replace('.', ',')}</p>
              <p className="mt-1 text-sm" style={{ color: MUTED }}>ou R$ {total.toLocaleString('pt-BR')} à vista, no Pix, com 10% de desconto</p>
              <label className="mt-5 block text-sm font-medium" htmlFor="trilha-parcelas">Parcelas: {parcelas}</label>
              <input id="trilha-parcelas" type="range" min={1} max={12} value={parcelas} onChange={(e) => setParcelas(Number(e.target.value))} className="mt-2 w-full" style={{ accentColor: ORANGE }} />
              <a href="#matricula" className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-full text-sm font-bold text-white" style={{ background: ORANGE }}>Garantir minha vaga</a>
              <ul className="mt-5 grid gap-2 text-sm" style={{ color: MUTED }}><li>✓ 14 dias de garantia</li><li>✓ Certificado reconhecido</li><li>✓ Acesso às gravações por 1 ano</li><li>✓ Comunidade fechada de ex-alunos</li></ul>
            </div>
          </Reveal>
        </aside>
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Trilha Educação Ltda. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#matricula">Termos</a><a href="#matricula">Privacidade</a><a href="#matricula">Contato</a></span>
      </footer>
    </div>
  )
}
