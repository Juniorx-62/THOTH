import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Brisa: loja de suplementos e cuidado das mãos. Réplica do desenho e do
 * comportamento do template "YukoHealth storefront" (21st.dev): barra com
 * "Menu" e "Carrinho" em pílulas e marca no centro, título centralizado com
 * degradê de texto sobre uma foto grande de cantos redondos, aviso flutuante que
 * se dispensa, três produtos com preço, bloco "saiba o que entra" em sanfona,
 * notas de cuidado e perguntas. Frascos em SVG próprio; texto e código são próprios.
 */
const BG = '#fafafa'
const INK = '#18181b'
const MUTED = '#71717a'
const GREY = '#efeff1'

const PRODUTOS = [
  { id: 'prob', tag: 'Intestino', nome: 'Probióticos', desc: 'Culturas de Lactobacillus e Bifidobacterium.', preco: 119, cor: '#cfe3f3', tampa: '#3b4f66' },
  { id: 'maos', tag: 'Mãos', nome: 'Creme para as mãos', desc: 'Cuidado diário. Bergamota e baunilha.', preco: 79, cor: '#f4d9dc', tampa: '#8d4c58' },
  { id: 'cabelo', tag: 'Cabelo', nome: 'Cabelo forte', desc: 'Suplemento diário para cabelo.', preco: 139, cor: '#e3dcf3', tampa: '#54457a', esgotado: true },
]
const PERGUNTAS = [
  ['Por que esse ingrediente?', 'Estudos sobre um ingrediente isolado não garantem o que um produto pronto faz. Mantemos essa diferença clara em cada rótulo.'],
  ['Por que essa combinação?', 'Mostramos a quantidade de cada ativo e a razão de estarem juntos, para você comparar com o que já toma.'],
  ['O que posso esperar?', 'Efeitos variam de pessoa para pessoa. Dizemos o que a pesquisa mostra e o que ela ainda não mostra.'],
]
const DUVIDAS = [
  ['O que tem na linha Brisa?', 'Três produtos de uso diário: probióticos, creme para as mãos e um suplemento para o cabelo. Cada um tem página própria com os detalhes.'],
  ['Onde vejo os ingredientes?', 'Na lista do rótulo. Nas notas de cuidado explicamos como ler um rótulo e onde buscar mais informação.'],
  ['O frete é grátis?', 'Para pedidos acima de R$ 250, em todo o Brasil. Abaixo disso, o valor aparece antes de pagar.'],
]

function Frasco({ cor, tampa }: { cor: string; tampa: string }) {
  return (
    <svg viewBox="0 0 120 150" role="img" aria-label="Frasco do produto" className="h-44 w-auto drop-shadow-[0_14px_14px_rgba(0,0,0,.12)]">
      <rect x="38" y="6" width="44" height="26" rx="6" fill={tampa} />
      <rect x="24" y="30" width="72" height="112" rx="16" fill={cor} />
      <rect x="34" y="62" width="52" height="48" rx="6" fill="#fff" opacity=".85" />
      <rect x="40" y="72" width="30" height="4" rx="2" fill={tampa} opacity=".7" />
      <rect x="40" y="82" width="40" height="3" rx="1.5" fill={tampa} opacity=".35" />
    </svg>
  )
}

export default function Brisa() {
  const [aviso, setAviso] = useState(true)
  const [carrinho, setCarrinho] = useState<string[]>([])
  const [aberta, setAberta] = useState<number | null>(0)
  return (
    <div className="@container relative w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="sticky top-0 z-20 grid grid-cols-3 items-center px-[3cqw] py-3 backdrop-blur" style={{ background: 'rgba(250,250,250,.85)' }}>
        <button type="button" className="w-fit rounded-full px-4 py-1.5 text-xs outline-none focus-visible:ring-2" style={{ background: GREY }}>Menu</button>
        <a href="#topo" className="text-center text-base font-semibold tracking-tight">Brisa<span style={{ color: '#6d8fb3' }}>·</span>Saúde</a>
        <div className="justify-self-end">
          <button type="button" aria-live="polite" className="rounded-full px-4 py-1.5 text-xs outline-none focus-visible:ring-2" style={{ background: GREY }}>
            Carrinho <span className="ml-1 inline-grid size-5 place-items-center rounded-full bg-white">{carrinho.length}</span>
          </button>
        </div>
      </header>

      <section id="topo" className="px-[3cqw] pt-[6cqw] pb-[4cqw]">
        <Reveal>
          <h1 className="text-center text-[clamp(1.8rem,5.2cqw,3.4rem)] font-normal tracking-tight">
            <span className="bg-linear-to-r from-[#3f62a0] via-[#7b58a3] to-[#b5506f] bg-clip-text text-transparent">Para os dias que você vive</span>
          </h1>
        </Reveal>
        <div className="relative mx-auto mt-[3cqw] max-w-6xl overflow-hidden rounded-[28px]">
          <img src={photo('premium/recife-aereo')} alt="Formas orgânicas em tons de azul e areia vistas de cima" width={1600} height={900} className="aspect-[4/3] w-full object-cover @2xl:aspect-[16/9]" />
          {aviso && (
            <div role="status" className="absolute top-4 left-4 flex max-w-64 items-start gap-3 rounded-2xl px-4 py-3 text-xs backdrop-blur-md" style={{ background: 'rgba(255,255,255,.78)' }}>
              <span>Frete grátis em todo o Brasil para pedidos acima de R$ 250.</span>
              <button type="button" aria-label="Fechar aviso" onClick={() => setAviso(false)} className="-mt-0.5 text-base leading-none outline-none focus-visible:ring-2">×</button>
            </div>
          )}
        </div>
        <p className="mx-auto mt-10 max-w-md text-center text-lg leading-snug" style={{ color: MUTED }}>Suplementos e cuidado das mãos para o dia a dia. Saiba o que há em cada fórmula e escolha o que combina com a sua rotina.</p>
      </section>

      <section aria-label="Produtos" className="mx-auto max-w-6xl px-[3cqw] pb-[7cqw]">
        <ul className="grid gap-3 @2xl:grid-cols-3">
          {PRODUTOS.map((p, i) => {
            const dentro = carrinho.includes(p.id)
            return (
              <Reveal as="li" key={p.id} delay={i * 80} className="flex flex-col rounded-3xl p-5" >
                <div className="grid aspect-[4/5] place-items-center rounded-2xl" style={{ background: GREY }}>
                  <Frasco cor={p.cor} tampa={p.tampa} />
                </div>
                <div className="mt-4 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs" style={{ color: MUTED }}>{p.tag}</p>
                    <h3 className="text-lg font-medium">{p.nome}</h3>
                    <p className="mt-1 text-sm" style={{ color: MUTED }}>{p.desc}</p>
                  </div>
                  <span className="text-lg">R$ {p.preco}</span>
                </div>
                <button
                  type="button"
                  disabled={p.esgotado}
                  aria-pressed={dentro}
                  onClick={() => setCarrinho((c) => (c.includes(p.id) ? c.filter((x) => x !== p.id) : [...c, p.id]))}
                  className="mt-4 rounded-full py-2.5 text-sm font-medium outline-none transition-colors focus-visible:ring-2 disabled:opacity-40"
                  style={{ background: dentro ? '#e4e4e7' : INK, color: dentro ? INK : '#fff' }}
                >
                  {p.esgotado ? 'Esgotado' : dentro ? 'No carrinho · remover' : 'Adicionar ao carrinho'}
                </button>
              </Reveal>
            )
          })}
        </ul>
      </section>

      <section className="mx-auto max-w-6xl px-[3cqw] pb-[7cqw]">
        <div className="grid gap-10 rounded-[28px] p-[5cqw] @3xl:grid-cols-2" style={{ background: GREY }}>
          <div>
            <h2 className="text-[clamp(1.8rem,4cqw,3rem)] leading-tight tracking-tight">Saiba o que entra.</h2>
            <p className="mt-4 max-w-sm" style={{ color: MUTED }}>O nome do ingrediente é só o começo. A quantidade, a fórmula e a pesquisa também contam.</p>
          </div>
          <div>
            {PERGUNTAS.map(([q, a], i) => (
              <div key={q} className="border-t py-4 first:border-t-0" style={{ borderColor: '#d9d9dd' }}>
                <h3>
                  <button type="button" aria-expanded={aberta === i} onClick={() => setAberta(aberta === i ? null : i)} className="flex w-full items-center justify-between text-left font-medium outline-none focus-visible:underline">
                    {q}<span aria-hidden>{aberta === i ? '−' : '+'}</span>
                  </button>
                </h3>
                {aberta === i && <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{a}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-[3cqw] pb-[7cqw]">
        <h2 className="text-[clamp(1.8rem,4cqw,3rem)] tracking-tight">Notas de cuidado.</h2>
        <div className="mt-8 grid gap-3 @2xl:grid-cols-2">
          {[
            ['O que o rótulo de um probiótico diz', 'Procure gênero, espécie e cepa, além da validade e de como guardar. Esses dados mostram o que você está comprando e como conservar.', 'Fonte: Ministério da Saúde'],
            ['O cuidado das mãos começa depois de lavar', 'Seque com leve pressão e passe o creme com a pele ainda úmida: o hidratante ajuda a segurar essa água. Deixar o frasco perto da pia ajuda a lembrar.', 'Fonte: Sociedade Brasileira de Dermatologia'],
          ].map(([t, d, f]) => (
            <Reveal as="article" key={t} className="rounded-3xl p-6" >
              <div className="rounded-2xl p-6" style={{ background: GREY }}>
                <h3 className="text-lg font-medium">{t}</h3>
                <p className="mt-3 text-sm leading-relaxed" style={{ color: MUTED }}>{d}</p>
                <p className="mt-4 text-xs" style={{ color: MUTED }}>{f}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-[3cqw] pb-[7cqw]">
        <h2 className="text-[clamp(1.6rem,3.6cqw,2.6rem)] leading-tight tracking-tight">Você deve ter algumas perguntas.</h2>
        <div className="mt-6">
          {DUVIDAS.map(([q, a]) => (
            <details key={q} className="group border-t py-4" style={{ borderColor: '#e4e4e7' }}>
              <summary className="flex cursor-pointer list-none items-center justify-between font-medium outline-none focus-visible:underline">{q}<span aria-hidden className="transition-transform group-open:rotate-45">+</span></summary>
              <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{a}</p>
            </details>
          ))}
        </div>
      </section>
      <footer className="px-[3cqw] pb-10 text-center text-xs" style={{ color: MUTED }}>© 2026 Brisa Saúde · modelo de demonstração. Não substitui orientação médica.</footer>
    </div>
  )
}
