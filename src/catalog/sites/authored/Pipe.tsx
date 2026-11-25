import { useState } from 'react'
import { Faq, Reveal, cx } from './kit'

/*
 * Pipe: API de envio de e-mails para desenvolvedores. Direção: grafite
 * com verde de terminal. O código é o protagonista: abas de linguagem que
 * trocam o trecho, botão de copiar e uma calculadora de preço por volume.
 */
const BG = '#0b0d0c'
const PANEL = '#121513'
const LINE = 'rgba(255,255,255,.1)'
const MUTED = 'rgba(232,240,235,.6)'
const GREEN = '#4ade80'

const CODIGO: Record<string, string> = {
  curl: `curl https://api.pipe.example/v1/emails \\
  -H "Authorization: Bearer $PIPE_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "from": "Loja <oi@loja.com.br>",
    "to": ["ana@exemplo.com"],
    "subject": "Seu pedido saiu para entrega",
    "html": "<p>Chega amanhã até as 18h.</p>"
  }'`,
  Node: `import { Pipe } from 'pipe-sdk'

const pipe = new Pipe(process.env.PIPE_KEY)

await pipe.emails.send({
  from: 'Loja <oi@loja.com.br>',
  to: ['ana@exemplo.com'],
  subject: 'Seu pedido saiu para entrega',
  html: '<p>Chega amanhã até as 18h.</p>',
})`,
  Python: `from pipe_sdk import Pipe

pipe = Pipe(os.environ["PIPE_KEY"])

pipe.emails.send(
    from_="Loja <oi@loja.com.br>",
    to=["ana@exemplo.com"],
    subject="Seu pedido saiu para entrega",
    html="<p>Chega amanhã até as 18h.</p>",
)`,
}
const NUMEROS = [['38 ms', 'tempo mediano até a fila'], ['99,99%', 'de entregas aceitas pelos servidores'], ['2 min', 'do cadastro ao primeiro envio']]
const CHANGES = [['12 nov', 'Novo', 'Webhooks de abertura e clique com assinatura HMAC.'], ['28 out', 'Melhoria', 'Reenvio automático com recuo exponencial por até 24 h.'], ['09 out', 'Correção', 'Anexos acima de 10 MB passam a retornar erro 413 com mensagem clara.']]
const PERGUNTAS: Array<[string, string]> = [
  ['Preciso verificar meu domínio?', 'Sim, com três registros DNS (SPF, DKIM e DMARC). O painel mostra cada registro e confere sozinho em até 10 minutos.'],
  ['Onde ficam os dados?', 'Em São Paulo, com cópia em Virgínia. Mensagens e destinatários são apagados em 30 dias; você pode reduzir esse prazo.'],
]

function preco(v: number) {
  if (v <= 3000) return 0
  return Math.round(20 + Math.max(0, v - 50000) * 0.0004 + (Math.min(v, 50000) - 3000) * 0.0004)
}

export default function Pipe() {
  const abas = Object.keys(CODIGO)
  const [aba, setAba] = useState(abas[1]!)
  const [copiado, setCopiado] = useState(false)
  const [vol, setVol] = useState(25000)
  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(CODIGO[aba]!)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 1600)
    } catch {
      /* clipboard blocked */
    }
  }
  const p = preco(vol)
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: '#e8f0eb' }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 font-mono text-lg font-semibold tracking-tight"><span style={{ color: GREEN }}>▸</span>pipe</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#codigo">API</a><a href="#preco">Preços</a><a href="#changelog">Changelog</a></nav>
        <a href="#codigo" className="rounded-md px-4 py-2 text-sm font-semibold text-black" style={{ background: GREEN }}>Obter chave grátis</a>
      </header>

      <section className="grid gap-10 px-[5cqw] pt-10 pb-20 @4xl:grid-cols-[1fr_1.15fr] @4xl:items-center">
        <Reveal>
          <p className="font-mono text-xs" style={{ color: GREEN }}>v1.8 · status: todos os sistemas operando</p>
          <h1 className="mt-4 text-[clamp(2.3rem,6.5cqw,4.6rem)] leading-[1] font-semibold tracking-[-0.035em] text-balance">E-mail transacional que simplesmente chega.</h1>
          <p className="mt-5 max-w-md text-pretty text-[clamp(1rem,1.7cqw,1.15rem)]" style={{ color: MUTED }}>Uma chamada de API, entrega acompanhada e erros que dizem o que fazer. 3.000 e-mails por mês grátis, sem cartão.</p>
          <ul className="mt-8 grid grid-cols-3 gap-4">
            {NUMEROS.map(([n, d]) => <li key={n}><p className="font-mono text-xl font-semibold tabular-nums" style={{ color: GREEN }}>{n}</p><p className="mt-1 text-xs" style={{ color: MUTED }}>{d}</p></li>)}
          </ul>
        </Reveal>

        <Reveal delay={120}>
          <div id="codigo" className="overflow-hidden rounded-xl border" style={{ borderColor: LINE, background: PANEL }}>
            <div className="flex items-center justify-between border-b px-3" style={{ borderColor: LINE }}>
              <div role="tablist" aria-label="Linguagem" className="flex">
                {abas.map((a) => <button key={a} type="button" role="tab" aria-selected={aba === a} onClick={() => setAba(a)} className={cx('px-3 py-3 font-mono text-xs outline-none focus-visible:underline')} style={aba === a ? { color: GREEN, boxShadow: `inset 0 -2px 0 ${GREEN}` } : { color: MUTED }}>{a}</button>)}
              </div>
              <button type="button" onClick={copiar} className="rounded-md px-2.5 py-1 font-mono text-xs outline-none focus-visible:outline-2" style={{ color: MUTED, border: `1px solid ${LINE}` }}>{copiado ? 'copiado' : 'copiar'}</button>
            </div>
            <pre className="overflow-x-auto p-4 font-mono text-[clamp(.7rem,1.35cqw,.85rem)] leading-relaxed" tabIndex={0}><code>{CODIGO[aba]}</code></pre>
          </div>
        </Reveal>
      </section>

      <section id="preco" className="px-[5cqw] py-20" style={{ background: PANEL }}>
        <div className="grid gap-10 @3xl:grid-cols-[1fr_1.1fr] @3xl:items-center">
          <Reveal>
            <h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-semibold tracking-tight">Pague só pelo que enviar.</h2>
            <p className="mt-3 max-w-md text-sm" style={{ color: MUTED }}>Sem plano mínimo e sem taxa por domínio. Arraste para ver o preço do seu volume mensal.</p>
          </Reveal>
          <Reveal delay={100}>
            <div className="rounded-xl border p-6" style={{ borderColor: LINE }}>
              <label htmlFor="pipe-vol" className="flex items-baseline justify-between text-sm"><span style={{ color: MUTED }}>E-mails por mês</span><span className="font-mono text-lg font-semibold tabular-nums">{vol.toLocaleString('pt-BR')}</span></label>
              <input id="pipe-vol" type="range" min={1000} max={500000} step={1000} value={vol} onChange={(e) => setVol(Number(e.target.value))} className="mt-3 w-full" style={{ accentColor: GREEN }} />
              <p className="mt-6 text-5xl font-semibold tracking-tight tabular-nums">{p === 0 ? 'Grátis' : `R$ ${p}`}<span className="text-base font-normal" style={{ color: MUTED }}>{p === 0 ? '' : ' /mês'}</span></p>
              <p className="mt-2 text-xs" style={{ color: MUTED }}>{vol <= 3000 ? 'Dentro do limite gratuito de 3.000 e-mails.' : 'R$ 20 de base e R$ 0,40 a cada mil e-mails extras.'}</p>
            </div>
          </Reveal>
        </div>
      </section>

      <section id="changelog" className="px-[5cqw] py-20">
        <Reveal><h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-semibold tracking-tight">Changelog</h2></Reveal>
        <ol className="mt-8 divide-y" style={{ borderColor: LINE }}>
          {CHANGES.map(([d, t, x]) => (
            <Reveal as="li" key={d} className="grid gap-1 py-5 @2xl:grid-cols-[110px_110px_1fr]"><span className="font-mono text-sm" style={{ color: MUTED }}>{d}</span><span className="font-mono text-xs" style={{ color: GREEN }}>{t}</span><span className="text-sm">{x}</span></Reveal>
          ))}
        </ol>
      </section>

      <section className="px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal><h2 className="text-[clamp(1.8rem,4.2cqw,3rem)] leading-tight font-semibold tracking-tight">Detalhes técnicos.</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={GREEN} /></Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Pipe Infraestrutura Ltda. · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#codigo">Documentação</a><a href="#codigo">Status</a><a href="#codigo">Segurança</a></span>
      </footer>
    </div>
  )
}
