import { useState } from 'react'
import { Reveal } from './kit'

/*
 * Prensa: catálogo de uma editora de livros. Réplica do desenho e do
 * comportamento do site "Stripe Press" (press.stripe.com): barra com
 * rótulos mono entre colchetes ("[ LANÇAMENTOS ]", "[ CARRINHO 0 ]"), grade de
 * capas tipográficas com cores sólidas e título dentro, capas que levantam ao
 * passar o mouse, filtro por tema e painel do livro com preço e botão de
 * comprar. As capas são desenhadas em CSS, os títulos são inventados; nada do
 * original (livros, capas, textos) foi copiado.
 */
interface Livro { id: string; t: string; a: string; tema: string; cor: string; tinta: string; preco: number; sinopse: string; fonte: string }
const LIVROS: Livro[] = [
  { id: 'cartas', t: 'Cartas de um Nômade', a: 'Irene Valadares', tema: 'Ensaios', cor: '#e7d9bf', tinta: '#2b2113', preco: 89, sinopse: 'Quarenta cartas escritas em cidades onde a autora ficou pouco tempo e aprendeu muito, sobre trabalho, casa e pertencimento.', fonte: 'serif' },
  { id: 'crescer', t: 'Feito para Crescer', a: 'Marcelo Antunes', tema: 'Negócios', cor: '#1d3b2f', tinta: '#e9f2dc', preco: 94, sinopse: 'Como três fábricas do interior viraram referência em eficiência sem trocar de dono nem de cidade.', fonte: 'sans' },
  { id: 'manutencao', t: 'Manutenção de Tudo, Parte Um', a: 'Lia Quintanilha', tema: 'Ensaios', cor: '#c8442b', tinta: '#fff1e6', preco: 109, sinopse: 'Uma história do cuidado invisível: quem conserta pontes, redes e prédios para que o resto do mundo funcione.', fonte: 'sans' },
  { id: 'ciencia', t: 'A Arte de Fazer Ciência e Engenharia', a: 'Otávio Brandão', tema: 'Ciência', cor: '#2d4a8a', tinta: '#f3f1e6', preco: 119, sinopse: 'Aulas de um professor que ensinou duas gerações de engenheiros a fazer boas perguntas antes de fazer contas.', fonte: 'serif' },
  { id: 'eficiencia', t: 'As Origens da Eficiência', a: 'Bruna Salgado', tema: 'Negócios', cor: '#f2d54a', tinta: '#1b1700', preco: 99, sinopse: 'Do ábaco à planilha: a história dos pequenos truques que fizeram o trabalho render mais.', fonte: 'sans' },
  { id: 'almanaque', t: 'O Almanaque de Dona Cida', a: 'Cida Fontoura', tema: 'Ensaios', cor: '#6b2b3a', tinta: '#f6e3d3', preco: 129, sinopse: 'Provérbios, contas de cabeça e conselhos de uma comerciante de feira, reunidos pelos netos em ordem alfabética.', fonte: 'serif' },
  { id: 'prince', t: 'Como Fizemos um Jogo em Casa', a: 'Davi Pellegrino', tema: 'Tecnologia', cor: '#0f1a2e', tinta: '#8cc4ff', preco: 84, sinopse: 'O diário de dois anos de um programador que desenhou, animou e programou um jogo sozinho no quarto dos fundos.', fonte: 'mono' },
  { id: 'escala', t: 'A Era da Escala', a: 'Helena Moura', tema: 'Tecnologia', cor: '#d9d9d6', tinta: '#111', preco: 104, sinopse: 'Conversas com quem treina os maiores modelos de linguagem sobre o que muda quando tudo fica cem vezes maior.', fonte: 'sans' },
  { id: 'boom', t: 'Boom', a: 'Rui Cavalcante', tema: 'Negócios', cor: '#ff7a3d', tinta: '#1e0d02', preco: 79, sinopse: 'Cinco grandes alvoradas econômicas, o que as sustentou e o que foi embora quando acabaram.', fonte: 'sans' },
  { id: 'pessoas', t: 'Escalar Pessoas', a: 'Sara Monteiro', tema: 'Negócios', cor: '#e9e0f5', tinta: '#2a1d4a', preco: 92, sinopse: 'Guia de uma gestora para contratar, orientar e se despedir bem enquanto a empresa sai de 10 para 300 pessoas.', fonte: 'serif' },
  { id: 'carro', t: 'Cadê o Meu Carro Voador?', a: 'Tadeu Lins', tema: 'Ciência', cor: '#35a7b5', tinta: '#00262b', preco: 99, sinopse: 'Por que o futuro prometido nos anos 60 demorou tanto e o que ainda dá para recuperar.', fonte: 'sans' },
  { id: 'publico', t: 'Trabalhando em Público', a: 'Joana Pessoa', tema: 'Tecnologia', cor: '#f4f0e8', tinta: '#1a1a1a', preco: 89, sinopse: 'Como mantenedores de software livre vivem, cobram e se cansam, contado por quem sustenta os projetos.', fonte: 'mono' },
]
const TEMAS = ['Todos', 'Ensaios', 'Negócios', 'Ciência', 'Tecnologia']
const FONTE = { serif: 'ui-serif, Georgia, serif', sans: 'ui-sans-serif, system-ui, sans-serif', mono: 'ui-monospace, Menlo, monospace' }

export default function Prensa() {
  const [tema, setTema] = useState('Todos')
  const [aberto, setAberto] = useState<Livro | null>(null)
  const [carrinho, setCarrinho] = useState<string[]>([])
  const lista = LIVROS.filter((l) => tema === 'Todos' || l.tema === tema)
  return (
    <div className="@container relative w-full font-mono text-[11px] tracking-wider uppercase" style={{ background: '#f1eee7', color: '#171717' }}>
      <header className="sticky top-0 z-20 flex items-center justify-between gap-3 px-[3cqw] py-4 backdrop-blur" style={{ background: 'rgba(241,238,231,.88)' }}>
        <span className="font-semibold">Prensa</span>
        <a href="#catalogo" className="hidden @md:inline">[ Lançamentos e destaques ]</a>
        <span aria-live="polite">[ Carrinho {carrinho.length} ]</span>
      </header>

      <section className="px-[3cqw] pt-[4cqw] pb-[3cqw]">
        <h1 className="max-w-4xl text-[clamp(1.6rem,4.6cqw,3.4rem)] leading-[1.05] font-normal tracking-tight normal-case" style={{ fontFamily: FONTE.serif }}>Livros sobre as ideias que movem o trabalho, a técnica e o progresso, feitos com o cuidado de quem ainda acredita em papel.</h1>
        <div role="group" aria-label="Filtrar por tema" className="mt-8 flex flex-wrap gap-2">
          {TEMAS.map((t) => <button key={t} type="button" aria-pressed={tema === t} onClick={() => setTema(t)} className="border px-3 py-1.5 uppercase outline-none focus-visible:ring-2" style={{ borderColor: '#171717', background: tema === t ? '#171717' : 'transparent', color: tema === t ? '#f1eee7' : 'inherit' }}>[ {t} ]</button>)}
        </div>
      </section>

      <section id="catalogo" className="px-[3cqw] pb-[7cqw]">
        <ul className="grid grid-cols-2 gap-x-4 gap-y-10 @2xl:grid-cols-3 @5xl:grid-cols-4">
          {lista.map((l, i) => (
            <Reveal as="li" key={l.id} delay={(i % 4) * 60}>
              <button type="button" onClick={() => setAberto(l)} aria-label={`${l.t}, de ${l.a}. Abrir detalhes`} className="group block w-full text-left outline-none">
                <span className="relative block aspect-[2/3] overflow-hidden shadow-[0_1px_2px_rgba(0,0,0,.15)] transition-transform duration-300 group-hover:-translate-y-2 group-focus-visible:-translate-y-2 group-focus-visible:ring-2 group-focus-visible:ring-offset-2 motion-reduce:transition-none" style={{ background: l.cor, color: l.tinta, fontFamily: FONTE[l.fonte as keyof typeof FONTE] }}>
                  <span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-black/10" />
                  <span aria-hidden className="absolute inset-x-5 top-6 text-[clamp(.95rem,2.4cqw,1.6rem)] leading-[1.02] font-bold tracking-tight normal-case">{l.t}</span>
                  <span aria-hidden className="absolute bottom-5 left-5 text-[10px] tracking-widest uppercase">{l.a}</span>
                </span>
                <span className="mt-3 block normal-case">{l.t}</span>
                <span className="block opacity-60">R$ {l.preco}</span>
              </button>
            </Reveal>
          ))}
        </ul>
      </section>

      {aberto && (
        <div role="dialog" aria-modal="true" aria-label={aberto.t} className="absolute inset-0 z-30 grid place-items-center p-4" style={{ background: 'rgba(20,18,14,.55)' }} onKeyDown={(e) => e.key === 'Escape' && setAberto(null)}>
          <div className="grid max-h-full w-full max-w-3xl gap-6 overflow-auto p-6 @xl:grid-cols-[14rem_1fr]" style={{ background: '#f1eee7' }}>
            <div aria-hidden className="relative aspect-[2/3] p-5" style={{ background: aberto.cor, color: aberto.tinta, fontFamily: FONTE[aberto.fonte as keyof typeof FONTE] }}><span className="block text-xl leading-tight font-bold normal-case">{aberto.t}</span><span className="absolute bottom-4 left-5 text-[10px] uppercase">{aberto.a}</span></div>
            <div className="normal-case">
              <p className="font-mono text-[11px] uppercase opacity-60">{aberto.tema}</p>
              <h2 className="mt-2 text-3xl leading-tight font-normal" style={{ fontFamily: FONTE.serif }}>{aberto.t}</h2>
              <p className="mt-1 opacity-70">{aberto.a}</p>
              <p className="mt-5 max-w-md text-sm leading-relaxed">{aberto.sinopse}</p>
              <p className="mt-5 text-2xl">R$ {aberto.preco}</p>
              <div className="mt-5 flex gap-2 font-mono text-[11px] uppercase">
                <button type="button" autoFocus onClick={() => { setCarrinho((c) => (c.includes(aberto.id) ? c : [...c, aberto.id])); setAberto(null) }} className="px-4 py-3 text-[#f1eee7] outline-none focus-visible:ring-2 focus-visible:ring-offset-2" style={{ background: '#171717' }}>[ Adicionar ao carrinho ]</button>
                <button type="button" onClick={() => setAberto(null)} className="border border-black/60 px-4 py-3 outline-none focus-visible:ring-2">[ Fechar ]</button>
              </div>
            </div>
          </div>
        </div>
      )}
      <footer className="border-t px-[3cqw] py-8" style={{ borderColor: 'rgba(0,0,0,.2)' }}>© 2026 Prensa · modelo de demonstração · livros e capas fictícios</footer>
    </div>
  )
}
