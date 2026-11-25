import { useState } from 'react'
import { Faq, Reveal, cx } from './kit'

/*
 * Fluxo: SaaS de relatórios financeiros. Direção: azul-noite com um halo de
 * luz atrás do produto, a própria interface do produto desenhada como
 * abertura, grade de recursos assimétrica e preços com troca mensal/anual.
 */
const BG = '#060a18'
const PANEL = '#0d1326'
const LINE = 'rgba(255,255,255,.09)'
const MUTED = 'rgba(226,232,255,.62)'
const BLUE = '#6d8bff'
const MINT = '#5eead4'

const BARS = [38, 52, 44, 61, 58, 74, 69, 88, 81, 96, 92, 110]
const MESES = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D']

const RECURSOS = [
  { t: 'Conecta o banco em dois minutos', d: 'Open Finance com leitura apenas. Cada entrada do extrato já chega ligada à cobrança certa.', grande: true },
  { t: 'Previsão de caixa de 90 dias', d: 'Considera contas a pagar, a receber e a sazonalidade dos últimos 24 meses.', grande: false },
  { t: 'Relatório pronto na segunda', d: 'Um PDF de duas páginas com o que mudou na semana, enviado para quem você escolher.', grande: false },
  { t: 'Contador com acesso próprio', d: 'Quem fecha o mês entra com o próprio login, vê só o que precisa e exporta tudo em um clique.', grande: true },
]

const PLANOS = [
  { nome: 'Essencial', mensal: 49, itens: ['1 conta bancária', 'Relatório semanal', 'Até 2 pessoas'] },
  { nome: 'Equipe', mensal: 129, itens: ['5 contas bancárias', 'Previsão de 90 dias', 'Contador sem custo', 'Até 10 pessoas'], destaque: true },
  { nome: 'Empresa', mensal: 389, itens: ['Contas ilimitadas', 'Permissões por centro de custo', 'Suporte por WhatsApp', 'Pessoas ilimitadas'] },
]

const PERGUNTAS: Array<[string, string]> = [
  ['Meu dinheiro fica seguro?', 'A conexão é somente leitura, feita pelo Open Finance regulado pelo Banco Central. Ninguém, nem a gente, consegue movimentar a sua conta.'],
  ['Posso testar antes de pagar?', 'São 14 dias com tudo liberado, sem cartão. No fim, você escolhe um plano ou os dados ficam guardados por 60 dias.'],
  ['E se meu banco não estiver na lista?', 'Hoje cobrimos os 22 maiores bancos e cooperativas. Para os outros, importe o extrato em OFX ou CSV, que também fica conciliado.'],
]

export default function Fluxo() {
  const [anual, setAnual] = useState(true)
  return (
    <div className="@container relative w-full overflow-hidden font-sans" style={{ background: BG, color: '#eef1ff' }}>
      <div aria-hidden className="pointer-events-none absolute -top-40 left-1/2 h-[520px] w-[920px] -translate-x-1/2 rounded-full opacity-60 blur-3xl" style={{ background: 'radial-gradient(closest-side, rgba(109,139,255,.55), transparent)' }} />

      <header className="relative flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 text-lg font-semibold tracking-tight">
          <span aria-hidden className="grid size-6 place-items-center rounded-md text-xs font-bold text-[#060a18]" style={{ background: MINT }}>F</span>Fluxo
        </span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}>
          <a href="#recursos">Recursos</a><a href="#precos">Preços</a><a href="#perguntas">Perguntas</a>
        </nav>
        <a href="#precos" className="rounded-full px-4 py-2 text-sm font-medium text-[#060a18]" style={{ background: '#eef1ff' }}>Testar 14 dias</a>
      </header>

      <section className="relative px-[5cqw] pt-14 pb-10 text-center">
        <Reveal>
          <p className="mx-auto inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs" style={{ borderColor: LINE, color: MUTED }}>
            <span className="size-1.5 rounded-full" style={{ background: MINT }} /> Novo: previsão de caixa de 90 dias
          </p>
          <h1 className="mx-auto mt-6 max-w-3xl text-[clamp(2.1rem,7cqw,4.75rem)] leading-[1.02] font-semibold tracking-tight text-balance">
            O fechamento do mês, <span style={{ color: BLUE }}>sem planilha.</span>
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-pretty text-[clamp(1rem,1.8cqw,1.2rem)]" style={{ color: MUTED }}>
            O Fluxo concilia o extrato, prevê o caixa e escreve o relatório da semana. Você só confere.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <a href="#precos" className="inline-flex h-11 items-center rounded-full px-6 text-sm font-semibold text-[#060a18]" style={{ background: MINT }}>Começar grátis</a>
            <a href="#recursos" className="inline-flex h-11 items-center rounded-full border px-6 text-sm" style={{ borderColor: LINE }}>Ver como funciona</a>
          </div>
        </Reveal>

        {/* a interface do produto, desenhada */}
        <Reveal delay={150} className="mx-auto mt-14 max-w-5xl text-left">
          <div className="overflow-hidden rounded-2xl border shadow-[0_40px_120px_-30px_rgba(109,139,255,.45)]" style={{ borderColor: LINE, background: PANEL }}>
            <div className="flex items-center gap-1.5 border-b px-4 py-3" style={{ borderColor: LINE }}>
              <span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" /><span className="size-2.5 rounded-full bg-white/15" />
              <span className="ml-3 text-xs" style={{ color: MUTED }}>Caixa · últimos 12 meses</span>
            </div>
            <div className="grid gap-px @3xl:grid-cols-[200px_1fr]" style={{ background: LINE }}>
              <ul className="hidden gap-1 p-3 text-sm @3xl:grid" style={{ background: PANEL, color: MUTED }}>
                {['Visão geral', 'Contas', 'Cobranças', 'Previsão', 'Relatórios'].map((m, i) => (
                  <li key={m} className={cx('rounded-md px-3 py-2', i === 0 && 'text-white')} style={i === 0 ? { background: 'rgba(109,139,255,.16)' } : undefined}>{m}</li>
                ))}
              </ul>
              <div className="p-5" style={{ background: PANEL }}>
                <div className="grid grid-cols-3 gap-3">
                  {[['Saldo', 'R$ 184.320'], ['A receber', 'R$ 62.900'], ['A pagar', 'R$ 41.150']].map(([k, v]) => (
                    <div key={k} className="rounded-xl border p-3" style={{ borderColor: LINE }}>
                      <p className="text-[11px]" style={{ color: MUTED }}>{k}</p>
                      <p className="mt-1 text-[clamp(.9rem,2cqw,1.4rem)] font-semibold tabular-nums">{v}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex h-36 items-end gap-2 @3xl:h-44" role="img" aria-label="Gráfico de barras do saldo por mês, crescendo de janeiro a dezembro">
                  {BARS.map((b, i) => (
                    <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
                      <div className="w-full rounded-t-sm" style={{ height: `${b}%`, background: i === BARS.length - 1 ? MINT : 'rgba(109,139,255,.55)' }} />
                      <span className="text-[10px]" style={{ color: MUTED }}>{MESES[i]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="recursos" className="relative px-[5cqw] py-20">
        <Reveal><h2 className="max-w-xl text-[clamp(1.7rem,4cqw,2.8rem)] leading-tight font-semibold tracking-tight">Tudo o que o financeiro faz na sexta, feito na segunda.</h2></Reveal>
        <ul className="mt-10 grid gap-4 @3xl:grid-cols-5">
          {RECURSOS.map((r, i) => (
            <Reveal as="li" key={r.t} delay={i * 70} className={cx('flex', r.grande ? '@3xl:col-span-3' : '@3xl:col-span-2')}>
              <article className="flex w-full flex-col justify-between gap-10 rounded-2xl border p-6" style={{ borderColor: LINE, background: PANEL }}>
                <span className="grid size-9 place-items-center rounded-lg text-sm font-semibold" style={{ background: 'rgba(94,234,212,.12)', color: MINT }}>{i + 1}</span>
                <div>
                  <h3 className="text-lg font-semibold">{r.t}</h3>
                  <p className="mt-2 max-w-md text-sm leading-relaxed" style={{ color: MUTED }}>{r.d}</p>
                </div>
              </article>
            </Reveal>
          ))}
        </ul>
      </section>

      <section className="relative border-y px-[5cqw] py-14" style={{ borderColor: LINE }}>
        <ul className="grid gap-8 text-center @2xl:grid-cols-3">
          {[['4.200', 'empresas fecham o mês no Fluxo'], ['−11 h', 'por mês, em média, no fechamento'], ['99,98%', 'de disponibilidade nos últimos 12 meses']].map(([n, d]) => (
            <Reveal as="li" key={n}><p className="text-[clamp(2.2rem,5cqw,3.5rem)] font-semibold tracking-tight tabular-nums" style={{ color: MINT }}>{n}</p><p className="mt-1 text-sm" style={{ color: MUTED }}>{d}</p></Reveal>
          ))}
        </ul>
      </section>

      <section id="precos" className="relative px-[5cqw] py-20">
        <Reveal className="flex flex-wrap items-end justify-between gap-5">
          <h2 className="max-w-md text-[clamp(1.7rem,4cqw,2.8rem)] leading-tight font-semibold tracking-tight">Preço por empresa, não por pessoa que consulta.</h2>
          <div role="group" aria-label="Cobrança" className="inline-flex rounded-full border p-1 text-sm" style={{ borderColor: LINE }}>
            {[[false, 'Mensal'], [true, 'Anual · 2 meses grátis']].map(([v, l]) => (
              <button key={String(l)} type="button" aria-pressed={anual === v} onClick={() => setAnual(v as boolean)} className={cx('rounded-full px-4 py-1.5 outline-none focus-visible:outline-2', anual === v ? 'text-[#060a18]' : '')} style={anual === v ? { background: '#eef1ff' } : { color: MUTED }}>{l as string}</button>
            ))}
          </div>
        </Reveal>
        <ul className="mt-10 grid gap-4 @3xl:grid-cols-3">
          {PLANOS.map((p, i) => {
            const preco = anual ? Math.round((p.mensal * 10) / 12) : p.mensal
            return (
              <Reveal as="li" key={p.nome} delay={i * 80} className="flex">
                <article className="flex w-full flex-col gap-6 rounded-2xl border p-6" style={{ borderColor: p.destaque ? BLUE : LINE, background: p.destaque ? 'rgba(109,139,255,.08)' : PANEL }}>
                  <div>
                    <h3 className="font-semibold">{p.nome}</h3>
                    <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums">R$ {preco}<span className="text-sm font-normal" style={{ color: MUTED }}> /mês</span></p>
                    <p className="mt-1 text-xs" style={{ color: MUTED }}>{anual ? `Cobrado R$ ${p.mensal * 10} por ano` : 'Cobrado todo mês'}</p>
                  </div>
                  <ul className="grid gap-2 text-sm" style={{ color: MUTED }}>{p.itens.map((it) => <li key={it} className="flex gap-2"><span style={{ color: MINT }}>✓</span>{it}</li>)}</ul>
                  <a href="#precos" className="mt-auto inline-flex h-10 items-center justify-center rounded-full text-sm font-semibold" style={p.destaque ? { background: BLUE, color: '#060a18' } : { border: `1px solid ${LINE}` }}>Testar 14 dias</a>
                </article>
              </Reveal>
            )
          })}
        </ul>
      </section>

      <section id="perguntas" className="relative px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.5fr]">
          <Reveal><h2 className="text-[clamp(1.7rem,4cqw,2.8rem)] leading-tight font-semibold tracking-tight">Antes de conectar o banco.</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={MINT} /></Reveal>
        </div>
      </section>

      <footer className="relative flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Fluxo Tecnologia Ltda. · CNPJ 00.000.000/0001-00 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#precos">Segurança</a><a href="#precos">Privacidade</a><a href="#precos">Contato</a></span>
      </footer>
    </div>
  )
}
