import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Planta: portfólio de uma designer de interfaces para IA. Réplica do desenho e
 * do comportamento do template "Synapse Folio" (21st.dev): tudo em azul-tinta
 * sobre branco-azulado, frase de abertura em serifa leve e enorme com ícones e
 * fotos duotone dentro do texto, etiquetas de arquivo (nome.webp) sobre as
 * imagens, rótulos de "agentes" que apontam para elas, seções numeradas com §,
 * vagas de projeto e lista de clientes, e um interruptor que liga e desliga a
 * trama de projeto ao fundo. Fotos duotone via CSS; texto e código são próprios.
 */
const BLUE = '#2a3ca8'
const PAPER = '#f6f6fc'

const PROJETOS = [
  ['01', '2026', 'Assistente de contratos', 'DESIGN DE PRODUTO · AGENTES', 'Do pedido solto à cláusula revisada: desenhei o fluxo em que o agente mostra o que leu e o jurídico aprova cada troca.'],
  ['02', '2025', 'Busca de prontuários', 'SISTEMAS · RECUPERAÇÃO', 'Uma busca que devolve a página certa do prontuário, com a fonte destacada. A fila de revisão caiu de 3 dias para 4 horas.'],
  ['03', '2024', 'Painel de avaliação de modelos', 'PESQUISA · INTERFACES', 'Um painel onde a equipe compara respostas lado a lado e marca falhas. Virou o jeito padrão de revisar o que o modelo erra.'],
]
const CLIENTES = [['Cais Pagamentos', 'FERRAMENTAS PARA AGENTES E SISTEMA DE DESIGN', '2026'], ['Lume Saúde', 'PLATAFORMA DE BUSCA E RECUPERAÇÃO', '2025'], ['Instituto Aurora', 'PAINEL DE AVALIAÇÃO DE MODELOS', '2024']]
const AGENTES = ['Batedor', 'Tecelão', 'Piloto', 'Relé']

const duo = { filter: 'grayscale(1) contrast(1.15)', mixBlendMode: 'multiply' as const }

function Foto({ nome, src, alt, tag, w = 'w-48' }: { nome: string; src: string; alt: string; tag?: string; w?: string }) {
  return (
    <figure className={`relative ${w} shrink-0 border-2 bg-[#2a3ca8] p-1`} style={{ borderColor: BLUE }}>
      <figcaption className="absolute -top-5 left-[-2px] px-1.5 font-mono text-[10px] leading-5 text-white" style={{ background: BLUE }}>{nome}</figcaption>
      <div className="relative bg-[#3347c9]"><img src={photo(src)} alt={alt} width={800} height={1000} loading="lazy" className="aspect-[4/5] w-full object-cover" style={duo} /></div>
      {tag && <span className="absolute right-3 bottom-3 bg-[#3a52e0] px-2 py-0.5 font-mono text-[10px] text-white">{tag}</span>}
    </figure>
  )
}

export default function Planta() {
  const [trama, setTrama] = useState(true)
  return (
    <div className="@container relative w-full overflow-hidden" style={{ background: PAPER, color: BLUE, fontFamily: 'ui-serif, "Iowan Old Style", Georgia, serif' }}>
      {trama && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundImage: `linear-gradient(${BLUE}14 1px,transparent 1px),linear-gradient(90deg,${BLUE}14 1px,transparent 1px)`, backgroundSize: '32px 32px' }} />}
      <header className="relative flex items-center justify-between px-[3cqw] py-4 font-mono text-[11px] tracking-wider uppercase">
        <b className="font-medium">Dalila Reis</b>
        <a href="#obra" className="border px-3 py-1" style={{ borderColor: BLUE }}>Pular a abertura</a>
        <span className="hidden @md:inline">REC 07:04 PM</span>
      </header>

      <section className="relative px-[3cqw] pt-[3cqw] pb-[6cqw]">
        <Reveal>
          <h1 className="max-w-5xl text-[clamp(2.2rem,7.2cqw,6rem)] leading-[1.02] font-light tracking-tight">
            Eu desenho <span aria-hidden className="inline-block">✦</span> sistemas que definem como pessoas e modelos se conectam. <span className="rounded border px-2" style={{ borderColor: `${BLUE}55` }}>De interfaces de agentes</span> a busca em documentos, meu trabalho vive na interseção entre <span className="inline-block h-[0.8em] w-[1.6em] translate-y-[0.12em] overflow-hidden border align-baseline" style={{ borderColor: BLUE }}><img src={photo('premium/claraboia-oval')} alt="" width={200} height={120} className="size-full object-cover" style={duo} /></span> linguagem e produto.
          </h1>
        </Reveal>
        <div className="mt-14 flex flex-wrap items-center gap-6 pl-2">
          <Foto nome="relogio.webp" src="premium/relogio-escuro" alt="Relógio de aço sobre fundo escuro, em azul" tag="Relé" w="w-52" />
          <span aria-hidden className="font-mono text-xl">→</span>
          <Foto nome="busto.webp" src="premium/retrato-rafael" alt="Retrato em preto e branco, em azul" tag="Tecelão" />
        </div>
        <ul className="mt-10 flex flex-wrap gap-2 font-mono text-[11px]">{AGENTES.map((a, i) => <li key={a} className="px-2 py-1 text-white" style={{ background: i % 2 ? '#1c2670' : BLUE }}>{a}</li>)}</ul>
        <button type="button" role="switch" aria-checked={trama} onClick={() => setTrama((v) => !v)} className="mt-8 flex items-center gap-3 font-mono text-[11px] uppercase outline-none focus-visible:ring-2">
          <span className="relative inline-block h-4 w-8 border" style={{ borderColor: BLUE }}><i className="absolute top-0.5 size-2.5 transition-all" style={{ left: trama ? 18 : 2, background: BLUE }} /></span>trama
        </button>
      </section>

      <section className="relative border-y px-[3cqw] py-[6cqw]" style={{ borderColor: BLUE }}>
        <p className="font-mono text-[11px] uppercase">Em essência</p>
        <p className="mt-4 max-w-4xl text-[clamp(1.4rem,3.6cqw,2.8rem)] leading-tight uppercase">Meu trabalho é ajudar equipes a lançar IA em que dá para confiar: agentes que se explicam, buscas que acham a página certa e interfaces que mantêm as pessoas no comando.</p>
      </section>

      <section id="obra" className="relative px-[3cqw] py-[7cqw]">
        <p className="font-mono text-xs">§01 &nbsp; Trabalhos selecionados</p>
        <ul className="mt-8 border-t" style={{ borderColor: BLUE }}>
          {PROJETOS.map(([n, ano, t, tag, d]) => (
            <Reveal as="li" key={n} className="group grid gap-x-6 gap-y-2 border-b py-6 transition-colors hover:bg-[#2a3ca8] hover:text-white @2xl:grid-cols-[4rem_4rem_1fr_1fr]" >
              <span className="font-mono text-xs" style={{ borderColor: BLUE }}>{n}</span>
              <span className="font-mono text-xs">{ano}</span>
              <div><h2 className="text-2xl font-light">{t}</h2><p className="mt-1 font-mono text-[11px]">{tag}</p></div>
              <p className="max-w-md text-sm leading-relaxed">{d}</p>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="relative px-[3cqw] pb-[7cqw]">
        <p className="font-mono text-xs">§02 &nbsp; Clientes</p>
        <p className="mt-4 text-[clamp(1.6rem,4cqw,3rem)] font-light uppercase">Equipes com quem já construí.</p>
        <ul className="mt-8 border-t" style={{ borderColor: BLUE }}>
          {CLIENTES.map(([n, d, a]) => <li key={n} className="grid grid-cols-[1fr_auto] gap-4 border-b py-4 @xl:grid-cols-[14rem_1fr_auto]" style={{ borderColor: BLUE }}><b className="font-normal">{n}</b><span className="order-3 col-span-2 font-mono text-[11px] @xl:order-none @xl:col-span-1">{d}</span><span className="font-mono text-xs">{a}</span></li>)}
        </ul>
        <p className="mt-16 font-mono text-[11px]">© 2026 Dalila Reis · modelo de demonstração · dalila@planta.example</p>
      </section>
    </div>
  )
}
