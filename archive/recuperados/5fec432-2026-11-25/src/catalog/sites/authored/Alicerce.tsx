import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Alicerce: construtora e incorporadora. Direção: institucional e sólida,
 * concreto claro com azul-petróleo, tipografia firme, números grandes e uma
 * lista de vagas com filtro por área e detalhes que abrem.
 */
const BG = '#eceeed'
const INK = '#0f1c20'
const MUTED = '#5d6b6f'
const TEAL = '#0e5a66'
const LINE = 'rgba(15,28,32,.14)'

const NUMEROS = [['32 anos', 'de obras entregues'], ['11.400', 'famílias em casa própria'], ['98%', 'das obras no prazo contratado'], ['2.300', 'pessoas trabalham conosco']]
const VALORES = [
  ['Segurança primeiro', 'Nenhuma obra começa sem o plano de segurança aprovado pela equipe que vai executá-la. Zero acidente grave em 3 anos.'],
  ['Prazo é promessa', 'A data do contrato é a data da chave. Quando atrasamos, pagamos o aluguel do cliente até a entrega.'],
  ['Pé no canteiro', 'Toda a diretoria visita uma obra por semana. As decisões se tomam onde o trabalho acontece.'],
]
const VAGAS = [
  { id: 1, t: 'Engenheiro(a) civil de obras', a: 'Engenharia', l: 'Belo Horizonte, MG', d: 'Coordenar a execução de um edifício residencial de 18 andares, com equipe de 80 pessoas. Exige CREA ativo e 4 anos de obra.' },
  { id: 2, t: 'Técnico(a) de segurança do trabalho', a: 'Engenharia', l: 'Contagem, MG', d: 'Acompanhar duas obras, conduzir os diálogos diários de segurança e treinar as equipes. Exige registro no MTE.' },
  { id: 3, t: 'Analista de planejamento', a: 'Planejamento', l: 'Belo Horizonte, MG', d: 'Montar cronogramas físico-financeiros e acompanhar os desvios semanais. Domínio de MS Project ou Primavera.' },
  { id: 4, t: 'Corretor(a) de imóveis', a: 'Comercial', l: 'Belo Horizonte, MG', d: 'Atender clientes no plantão de vendas do novo lançamento. Exige CRECI ativo; comissão acima da média do mercado.' },
  { id: 5, t: 'Assistente administrativo(a) de obra', a: 'Administrativo', l: 'Nova Lima, MG', d: 'Controlar notas, medições e ponto da equipe de uma obra. Ensino médio completo; vale experiência em construção.' },
]
const AREAS = ['Todas', 'Engenharia', 'Planejamento', 'Comercial', 'Administrativo']

export default function Alicerce() {
  const [area, setArea] = useState('Todas')
  const [aberta, setAberta] = useState<number | null>(1)
  const lista = VAGAS.filter((v) => area === 'Todas' || v.a === area)
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 text-lg font-bold tracking-tight"><span aria-hidden className="grid size-7 place-items-center text-sm text-white" style={{ background: TEAL }}>A</span>Alicerce</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#quem">Quem somos</a><a href="#obras">Obras</a><a href="#vagas">Trabalhe conosco</a></nav>
        <a href="#vagas" className="px-4 py-2 text-sm font-semibold text-white" style={{ background: TEAL }}>Ver vagas</a>
      </header>

      <section className="grid gap-8 px-[5cqw] pt-6 pb-16 @3xl:grid-cols-[1.1fr_1fr] @3xl:items-end">
        <Reveal>
          <p className="text-xs font-semibold tracking-[0.16em] uppercase" style={{ color: TEAL }}>Construtora e incorporadora · desde 1994</p>
          <h1 className="mt-4 text-[clamp(2.4rem,7cqw,5.2rem)] leading-[0.98] font-bold tracking-[-0.035em] text-balance">Construímos para durar mais do que o financiamento.</h1>
          <p className="mt-5 max-w-lg text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]" style={{ color: MUTED }}>Edifícios residenciais e comerciais em Minas Gerais, com obra própria, engenharia própria e uma regra simples: entregar na data.</p>
        </Reveal>
        <Reveal delay={120}><img src={photo('premium/claraboia-oval')} alt="Fachada de um edifício moderno com janela oval" className="aspect-[4/3] w-full object-cover" /></Reveal>
      </section>

      <section id="quem" className="border-y px-[5cqw] py-12" style={{ borderColor: LINE }}>
        <ul className="grid grid-cols-2 gap-8 @3xl:grid-cols-4">
          {NUMEROS.map(([n, d]) => <Reveal as="li" key={n}><p className="text-[clamp(1.8rem,4.5cqw,3.4rem)] leading-none font-bold tracking-tight tabular-nums" style={{ color: TEAL }}>{n}</p><p className="mt-2 text-sm" style={{ color: MUTED }}>{d}</p></Reveal>)}
        </ul>
      </section>

      <section id="obras" className="grid gap-10 px-[5cqw] py-20 @4xl:grid-cols-2 @4xl:items-center">
        <Reveal><img src={photo('lugares/equipe-reuniao')} alt="Equipe conversando em volta de uma mesa" loading="lazy" className="aspect-[4/5] w-full object-cover" /></Reveal>
        <Reveal delay={100}>
          <h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-bold tracking-tight">Três regras que a obra inteira conhece.</h2>
          <dl className="mt-8 divide-y" style={{ borderColor: LINE }}>
            {VALORES.map(([t, d]) => <div key={t} className="py-5" style={{ borderColor: LINE }}><dt className="font-semibold">{t}</dt><dd className="mt-1 max-w-md text-sm leading-relaxed" style={{ color: MUTED }}>{d}</dd></div>)}
          </dl>
        </Reveal>
      </section>

      <section id="vagas" className="px-[5cqw] py-20" style={{ background: INK, color: BG }}>
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <div><h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-bold tracking-tight">Vagas abertas</h2><p className="mt-2 text-sm opacity-70">{lista.length} de {VAGAS.length} vagas · todas com vale-refeição, plano de saúde e participação nos resultados</p></div>
          <div role="group" aria-label="Filtrar por área" className="flex flex-wrap gap-2">
            {AREAS.map((a) => <button key={a} type="button" aria-pressed={area === a} onClick={() => setArea(a)} className="border px-3 py-1.5 text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-2" style={area === a ? { background: BG, color: INK, borderColor: BG } : { borderColor: 'rgba(255,255,255,.3)' }}>{a}</button>)}
          </div>
        </Reveal>
        <ul className="mt-8 divide-y divide-white/15 border-y border-white/15">
          {lista.map((v) => (
            <li key={v.id}>
              <button type="button" aria-expanded={aberta === v.id} onClick={() => setAberta(aberta === v.id ? null : v.id)} className="flex w-full items-center justify-between gap-4 py-5 text-left outline-none focus-visible:underline">
                <span><span className="block font-semibold">{v.t}</span><span className="text-sm opacity-60">{v.a} · {v.l}</span></span>
                <span aria-hidden className="text-2xl leading-none">{aberta === v.id ? '−' : '+'}</span>
              </button>
              {aberta === v.id && (
                <div className="pb-6"><p className="max-w-2xl text-sm leading-relaxed opacity-80">{v.d}</p><a href="#vagas" className="mt-4 inline-flex h-10 items-center px-5 text-sm font-semibold" style={{ background: BG, color: INK }}>Candidatar-se</a></div>
              )}
            </li>
          ))}
          {lista.length === 0 && <li className="py-6 text-sm opacity-70">Nenhuma vaga nesta área agora. Deixe seu currículo no banco de talentos.</li>}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 px-[5cqw] py-8 text-sm" style={{ color: MUTED }}>
        <span>© 2026 Alicerce Construtora e Incorporadora S.A. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#vagas">Imprensa</a><a href="#vagas">Privacidade</a><a href="#vagas">Contato</a></span>
      </footer>
    </div>
  )
}
