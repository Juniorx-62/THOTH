import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Mosaico: assistente de IA para equipes. Réplica do desenho e do comportamento
 * do template "Mosa AI" (21st.dev): abertura em tela cheia sobre foto escura de
 * paisagem com título grande à esquerda, dois botões em caixa alta, linha de
 * apoiadores; depois cenas de produto em cartões (automação com passos, escrita
 * com rascunho, foco com lembrete) e casos de uso em abas. Texto, código e
 * ilustrações dos cartões são próprios.
 */
const BG = '#0a0b0c'
const PANEL = '#131517'
const LINE = 'rgba(255,255,255,.1)'
const MUTED = 'rgba(255,255,255,.62)'

const APOIO = ['Fundo Cais', 'Rui Valente', 'Helena Prado', 'Otávio Lins', 'Sara Lacerda']
const CASOS = [
  { n: 'Criação de conteúdo', t: 'Rascunhos de artigos, e-mails e legendas no tom da sua equipe. O Mosaico lê o que você já publicou e escreve parecido, sem inventar dados.', ex: 'Escreva a introdução do post sobre o balanço do trimestre, em três parágrafos curtos.' },
  { n: 'Ajuda com código', t: 'Explica trechos, sugere correções e escreve testes. Trabalha com o repositório aberto, e cada mudança vem como proposta que você aprova.', ex: 'Por que o teste de cobrança falha só nas segundas-feiras?' },
  { n: 'Pesquisa e análises', t: 'Reúne fontes, resume documentos longos e mostra de onde cada afirmação veio, para você conferir em um clique.', ex: 'Resuma os 12 contratos de fornecedores e liste as cláusulas de reajuste.' },
  { n: 'Foco e produtividade', t: 'Lembretes e sugestões na hora certa, sem notificação o dia todo. Você define os horários de silêncio.', ex: 'Me lembre de revisar a proposta antes da reunião das 15h.' },
]

export default function Mosaico() {
  const [caso, setCaso] = useState(0)
  const atual = CASOS[caso]!
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: '#fff' }}>
      <section className="relative isolate flex min-h-[100svh] flex-col overflow-hidden">
        <img src={photo('premium/lago-alpino-noite')} alt="" width={1600} height={900} className="absolute inset-0 -z-10 size-full object-cover opacity-80" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-t from-black via-black/30 to-black/50" />
        <header className="flex items-center justify-between px-[4cqw] py-5">
          <span className="flex items-center gap-2 font-mono text-sm tracking-wider uppercase"><span className="grid size-5 place-items-center rounded-full border border-white/70"><i className="size-2 rounded-full bg-white" /></span>Mosaico IA</span>
          <nav aria-label="Principal" className="hidden gap-7 text-sm text-white/70 @2xl:flex"><a href="#produto">Produto</a><a href="#casos">Casos de uso</a><a href="#comecar">Preços</a></nav>
          <a href="#comecar" className="font-mono text-xs uppercase underline underline-offset-4 @2xl:hidden">Menu</a>
        </header>
        <div className="mt-auto px-[4cqw] pb-[5cqw]">
          <Reveal>
            <h1 className="max-w-[14ch] text-[clamp(2.4rem,7.2cqw,5.6rem)] leading-[1.02] font-normal tracking-tight">A pilha completa para assistentes mais inteligentes</h1>
            <p className="mt-5 max-w-lg text-[clamp(.95rem,1.6cqw,1.1rem)] text-white/75">Crie, publique e escale assistentes de IA com fluxos integrados de memória, raciocínio, automação, busca e interação em tempo real.</p>
            <div className="mt-7 flex flex-wrap gap-2 font-mono text-xs uppercase">
              <a href="#comecar" className="bg-white px-5 py-3 text-black">Começar a conversar ›</a>
              <a href="#produto" className="border border-white/25 bg-white/10 px-5 py-3 backdrop-blur">Saiba mais ›</a>
            </div>
            <p className="mt-10 text-xs text-white/60">Apoiado por</p>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">{APOIO.map((a, i) => <li key={a} className="flex gap-3">{i > 0 && <span aria-hidden className="text-white/30">/</span>}{a}</li>)}</ul>
          </Reveal>
        </div>
      </section>

      <section id="produto" className="px-[4cqw] py-[9cqw]">
        <Reveal className="mx-auto max-w-3xl text-center">
          <p className="font-mono text-xs tracking-widest text-white/50 uppercase">Apresentando o Mensagem</p>
          <h2 className="mt-4 text-[clamp(1.8rem,4.6cqw,3.4rem)] leading-tight">Experimente o poder de um assistente inteligente.</h2>
        </Reveal>
        <div className="mx-auto mt-14 grid max-w-6xl gap-3 @3xl:grid-cols-3">
          <Reveal className="rounded-2xl border p-6" delay={0}>
            <div style={{ borderColor: LINE }}>
              <p className="font-mono text-xs text-white/50">08:00 · Gatilho</p>
              <ol className="mt-4 flex flex-col gap-2 text-sm">
                {['Buscar o resumo de treinos', 'IA escreve o resumo', 'Enviar por e-mail'].map((s, i) => (
                  <li key={s} className="flex items-center gap-3 rounded-lg px-3 py-2" style={{ background: PANEL }}><span className="grid size-5 place-items-center rounded-full bg-white/10 text-xs">{i + 1}</span>{s}</li>
                ))}
              </ol>
            </div>
            <h3 className="mt-6 text-xl">Tempo desdobrado</h3>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>Automatize tarefas e recupere horas: seu assistente transforma a rotina em segundos para você cuidar do crescimento.</p>
          </Reveal>
          <Reveal className="rounded-2xl border p-6" delay={90}>
            <div className="rounded-lg p-4 text-sm leading-relaxed" style={{ background: PANEL, color: MUTED }}>
              <b className="mb-2 block text-white">Mosaico IA</b>
              Aqui vai um rascunho para a abertura do seu post: “No mundo acelerado de hoje, encontrar a própria voz importa, seja para contar histórias, construir uma marca ou inspirar outras pessoas…”
              <span aria-hidden className="ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-white motion-safe:animate-pulse" />
            </div>
            <h3 className="mt-6 text-xl">Palavras que fluem</h3>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>Rascunhos, textos de blog e e-mails escritos com clareza e velocidade, sem o sofrimento da página em branco.</p>
          </Reveal>
          <Reveal className="rounded-2xl border p-6" delay={180}>
            <div className="rounded-lg p-4 text-sm" style={{ background: PANEL }}>
              <p className="text-white/50">Quer registrar este momento?</p>
              <button type="button" className="mt-3 rounded-full bg-white px-4 py-1.5 text-xs font-medium text-black outline-none focus-visible:ring-2">Registrar</button>
            </div>
            <h3 className="mt-6 text-xl">Um guia silencioso</h3>
            <p className="mt-2 text-sm" style={{ color: MUTED }}>Sempre por perto para manter o foco: sugestões, lembretes e insights na hora em que você precisa.</p>
          </Reveal>
        </div>
      </section>

      <section id="casos" className="border-t px-[4cqw] py-[9cqw]" style={{ borderColor: LINE }}>
        <div className="mx-auto max-w-6xl">
          <p className="font-mono text-xs tracking-widest text-white/50 uppercase">Casos de uso</p>
          <h2 className="mt-4 max-w-2xl text-[clamp(1.8rem,4.2cqw,3.2rem)] leading-tight">Um assistente inteligente, possibilidades sem fim.</h2>
          <div className="mt-10 grid gap-6 @3xl:grid-cols-[18rem_1fr]">
            <div role="tablist" aria-label="Casos de uso" className="flex gap-2 overflow-x-auto @3xl:flex-col">
              {CASOS.map((c, i) => (
                <button key={c.n} type="button" role="tab" aria-selected={i === caso} onClick={() => setCaso(i)} onKeyDown={(e) => { if (e.key === 'ArrowDown' || e.key === 'ArrowRight') setCaso((caso + 1) % CASOS.length); if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') setCaso((caso + CASOS.length - 1) % CASOS.length) }} className="shrink-0 rounded-lg border px-4 py-3 text-left text-sm whitespace-nowrap outline-none transition-colors focus-visible:ring-2" style={{ borderColor: i === caso ? '#fff' : LINE, background: i === caso ? 'rgba(255,255,255,.08)' : 'transparent' }}>{c.n}</button>
              ))}
            </div>
            <div role="tabpanel" className="rounded-2xl border p-6 @xl:p-8" style={{ borderColor: LINE, background: PANEL }}>
              <p className="max-w-lg" style={{ color: MUTED }}>{atual.t}</p>
              <div className="mt-8 rounded-xl border p-4 text-sm" style={{ borderColor: LINE }}><span className="font-mono text-xs text-white/40">Você</span><p className="mt-1">{atual.ex}</p></div>
            </div>
          </div>
        </div>
      </section>

      <footer id="comecar" className="px-[4cqw] py-[8cqw] text-center">
        <h2 className="mx-auto max-w-xl text-[clamp(1.8rem,4.6cqw,3.4rem)] leading-tight">Pronto para transformar ideias em assistentes?</h2>
        <a href="#topo" className="mt-8 inline-block bg-white px-6 py-3 font-mono text-xs text-black uppercase">Começar de graça ›</a>
        <p className="mt-10 text-xs text-white/40">© 2026 Mosaico IA · modelo de demonstração</p>
      </footer>
    </div>
  )
}
