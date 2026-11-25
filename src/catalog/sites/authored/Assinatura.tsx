import { useState } from 'react'
import { Reveal } from './kit'

/*
 * Assinatura: portfólio pessoal mínimo. Réplica do desenho e do comportamento do
 * template "Glass portfolio" (21st.dev): página branca, nome em assinatura
 * manuscrita centralizada, uma linha cinza de apresentação e seções numeradas numa
 * única coluna estreita (número à esquerda, título, texto), linhas de experiência
 * em três colunas e links "em outros lugares". Texto e código são próprios.
 */
const INK = '#161616'
const MUTED = '#8a8a88'
const LINE = '#ececea'

const TRABALHOS = [
  ['Instituto Aurora', 'Engenharia de avaliação de modelos', 'Monto conjuntos de testes e rotinas que medem se um modelo de linguagem raciocina, usa ferramentas e se recupera de um passo errado. Reviso as respostas uma a uma e ajusto as notas até o placar refletir a qualidade real.'],
  ['Laboratório Cais', 'Modelos abertos e reprodutibilidade', 'Escrevi ferramentas para rodar comparações de modelos abertos com os mesmos dados e a mesma semente, e documentei as falhas mais comuns para que outras equipes adaptem os modelos ao próprio problema.'],
]
const EXPERIENCIA = [
  ['2025 – hoje', 'Pesquisadora aplicada, Instituto Aurora', 'Recife, PE'],
  ['2022 – 2025', 'Engenheira de pesquisa, Laboratório Cais', 'Remoto'],
  ['2020 – 2022', 'Engenheira de aprendizado de máquina, Fábrica Norte', 'Porto Alegre, RS'],
]
const LINKS = ['Mastodon', 'GitHub', 'Spotify', 'Are.na']
const FORMACAO = [
  ['2018 – 2020', 'Mestrado em Ciência da Computação', 'Aprendizado de máquina · Campinas, SP'],
  ['2014 – 2018', 'Bacharelado em Ciência da Computação', 'Universidade Federal de Pernambuco'],
]

function Secao({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <Reveal as="section" className="grid grid-cols-[2rem_1fr] gap-x-3 py-12 @xl:grid-cols-[3rem_1fr]">
      <span className="pt-0.5 text-sm tabular-nums" style={{ color: MUTED }}>{n}</span>
      <div>
        <h2 className="text-sm font-medium">{titulo}</h2>
        <div className="mt-5">{children}</div>
      </div>
    </Reveal>
  )
}

export default function Assinatura() {
  const [foco, setFoco] = useState<number | null>(null)
  return (
    <div className="@container min-h-screen w-full font-sans" style={{ background: '#fff', color: INK }}>
      <main className="mx-auto max-w-xl px-6 pb-24">
        <header className="flex min-h-[78vh] flex-col items-center justify-center text-center">
          <h1 aria-label="Mariana Teixeira" className="text-[clamp(3rem,13cqw,5rem)] leading-none" style={{ fontFamily: '"Segoe Script","Bradley Hand","Brush Script MT",cursive', fontStyle: 'italic', fontWeight: 400, letterSpacing: '-0.02em' }}>
            Mariana
          </h1>
          <p className="mt-5 max-w-60 text-sm leading-relaxed text-balance" style={{ color: MUTED }}>
            Pesquisadora aplicada no Instituto Aurora. Estudo como modelos de linguagem raciocinam, agem e aprendem.
          </p>
        </header>

        <Secao n={1} titulo="Sobre">
          <p className="text-sm leading-relaxed" style={{ color: MUTED }}>Sou pesquisadora aplicada e trabalho com aprendizado por reforço e agentes de linguagem.</p>
          <p className="mt-4 text-sm leading-relaxed" style={{ color: MUTED }}>Construo ambientes de teste, desenho avaliações e rodo experimentos para entender como os modelos raciocinam, usam ferramentas e aprendem com o retorno que recebem.</p>
        </Secao>

        <Secao n={2} titulo="Trabalhos selecionados">
          <ul className="flex flex-col gap-8">
            {TRABALHOS.map(([org, papel, texto]) => (
              <li key={org}>
                <h3 className="text-sm font-medium">{org}</h3>
                <p className="mt-0.5 text-sm" style={{ color: MUTED }}>{papel}</p>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: MUTED }}>{texto}</p>
              </li>
            ))}
          </ul>
        </Secao>

        <Secao n={3} titulo="Experiência">
          <ul onMouseLeave={() => setFoco(null)}>
            {EXPERIENCIA.map(([ano, papel, lugar], i) => (
              <li
                key={ano}
                tabIndex={0}
                onMouseEnter={() => setFoco(i)}
                onFocus={() => setFoco(i)}
                onBlur={() => setFoco(null)}
                className="grid gap-x-4 border-t py-4 text-sm outline-none transition-opacity duration-200 first:border-t-0 @md:grid-cols-[7rem_1fr_auto]"
                style={{ borderColor: LINE, opacity: foco === null || foco === i ? 1 : 0.38 }}
              >
                <span className="tabular-nums" style={{ color: MUTED }}>{ano}</span>
                <span>{papel}</span>
                <span style={{ color: MUTED }}>{lugar}</span>
              </li>
            ))}
          </ul>
        </Secao>

        <Secao n={4} titulo="Em outros lugares">
          <p className="text-sm leading-relaxed" style={{ color: MUTED }}>Alguns outros cantos da internet onde guardo coisas.</p>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {LINKS.map((l) => (
              <li key={l}><a href="#topo" className="underline decoration-[#d5d5d2] underline-offset-4 transition-colors hover:decoration-current">{l}</a></li>
            ))}
          </ul>
        </Secao>

        <Secao n={5} titulo="Formação">
          <ul>
            {FORMACAO.map(([ano, curso, onde]) => (
              <li key={ano} className="grid gap-x-4 border-t py-4 text-sm first:border-t-0 @md:grid-cols-[7rem_1fr]" style={{ borderColor: LINE }}>
                <span className="tabular-nums" style={{ color: MUTED }}>{ano}</span>
                <span>{curso}<span className="block" style={{ color: MUTED }}>{onde}</span></span>
              </li>
            ))}
          </ul>
        </Secao>
        <p className="pt-8 text-xs" style={{ color: MUTED }}>© 2026 Mariana Teixeira · modelo de demonstração</p>
      </main>
    </div>
  )
}
