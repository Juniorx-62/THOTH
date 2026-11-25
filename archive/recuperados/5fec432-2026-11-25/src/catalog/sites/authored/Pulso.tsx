import { useState } from 'react'
import { Faq, Reveal, cx, photo } from './kit'

/*
 * Pulso: aplicativo de corrida e saúde. Direção: creme com um verde-limão
 * vivo e tinta quase preta; o celular desenhado em CSS é o protagonista e
 * troca de tela de verdade (três abas), com texto grande e arredondado.
 */
const BG = '#f6f4ec'
const INK = '#121510'
const MUTED = '#6a6f63'
const LIME = '#c8f03c'
const LINE = 'rgba(18,21,16,.12)'

const TELAS = [
  { id: 'hoje', nome: 'Hoje', titulo: 'Hoje', sub: 'Meta: 8 km', big: '5,4 km', barra: 67, linhas: [['Ritmo médio', "5'42\" /km"], ['Tempo', '30:46'], ['Calorias', '412 kcal']] },
  { id: 'semana', nome: 'Semana', titulo: 'Esta semana', sub: '4 de 5 treinos', big: '23,1 km', barra: 80, linhas: [['Maior corrida', '8,2 km'], ['Dias seguidos', '3'], ['Descanso', 'Sexta']] },
  { id: 'plano', nome: 'Plano', titulo: 'Plano de 10 km', sub: 'Semana 3 de 8', big: 'Série 4×800', barra: 38, linhas: [['Aquecimento', '10 min'], ['Intervalo', '2 min'], ['Soltura', '8 min']] },
]
const RECURSOS = [
  ['Plano que se ajusta', 'Perdeu um treino? O Pulso refaz a semana sem você precisar escolher o que cortar.'],
  ['Sem GPS no bolso', 'Funciona com o relógio ou só com o celular, e guarda a rota mesmo sem sinal.'],
  ['Seus dados, no seu aparelho', 'Saúde e localização ficam criptografadas. Exportar tudo leva um toque.'],
]
const AVALIA = [
  { n: 'Camila', t: 'Terminei minha primeira 10 km em 8 semanas. O plano pegou no meu pé sem ser chato.', f: 'camila' },
  { n: 'Lucas', t: 'Troquei três aplicativos por esse. A tela de hoje mostra só o que importa.', f: 'lucas' },
]
const PERGUNTAS: Array<[string, string]> = [
  ['É grátis?', 'O básico é grátis para sempre: registrar corridas e ver o histórico. O plano personalizado custa R$ 14,90 por mês, com 14 dias para testar.'],
  ['Funciona com relógio?', 'Sim, com Apple Watch, Garmin e relógios Wear OS. A sincronização é automática ao fim do treino.'],
  ['Posso cancelar quando quiser?', 'Pode, direto no aplicativo, em dois toques. O que você registrou continua com você.'],
]

export default function Pulso() {
  const [tela, setTela] = useState(TELAS[0]!)
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 text-xl font-semibold tracking-tight"><span aria-hidden className="size-3 rounded-full" style={{ background: INK }} />Pulso</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#recursos">Recursos</a><a href="#avaliacoes">Avaliações</a><a href="#perguntas">Perguntas</a></nav>
        <a href="#baixar" className="rounded-full px-4 py-2 text-sm font-semibold" style={{ background: INK, color: BG }}>Baixar</a>
      </header>

      <section className="grid items-center gap-10 px-[5cqw] pt-8 pb-20 @4xl:grid-cols-[1.1fr_0.9fr]">
        <Reveal>
          <p className="inline-block rounded-full px-3 py-1 text-xs font-semibold" style={{ background: LIME }}>Aplicativo de corrida · 4,8 ★ em 21 mil avaliações</p>
          <h1 className="mt-5 text-[clamp(2.6rem,8cqw,6rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-balance">Corra mais longe, sem pensar no plano.</h1>
          <p className="mt-6 max-w-md text-pretty text-[clamp(1rem,1.8cqw,1.2rem)]" style={{ color: MUTED }}>O Pulso monta o seu treino da semana, ajusta quando a vida atrapalha e mostra só o que importa na hora de correr.</p>
          <div id="baixar" className="mt-8 flex flex-wrap gap-3">
            {['App Store', 'Google Play'].map((s) => <a key={s} href="#baixar" className="inline-flex h-12 items-center rounded-xl px-5 text-sm font-semibold" style={{ background: INK, color: BG }}>Baixar na {s}</a>)}
          </div>
        </Reveal>

        <Reveal delay={120} className="mx-auto w-full max-w-[300px]">
          <div className="rounded-[2.6rem] p-2.5 shadow-[0_30px_80px_-30px_rgba(18,21,16,.5)]" style={{ background: INK }}>
            <div className="overflow-hidden rounded-[2.1rem]" style={{ background: BG }}>
              <div className="flex justify-center pt-2"><span className="h-1.5 w-16 rounded-full" style={{ background: INK, opacity: 0.85 }} /></div>
              <div className="px-5 pt-4 pb-5">
                <p className="text-xs" style={{ color: MUTED }}>{tela.sub}</p>
                <h2 className="text-lg font-semibold">{tela.titulo}</h2>
                <p className="mt-3 text-4xl font-semibold tracking-tight tabular-nums">{tela.big}</p>
                <div className="mt-4 h-2 overflow-hidden rounded-full" style={{ background: LINE }} role="img" aria-label={`Progresso: ${tela.barra}%`}><div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${tela.barra}%`, background: INK }} /></div>
                <dl className="mt-5 grid gap-2.5 text-sm">
                  {tela.linhas.map(([k, v]) => <div key={k} className="flex justify-between border-b pb-2" style={{ borderColor: LINE }}><dt style={{ color: MUTED }}>{k}</dt><dd className="font-medium tabular-nums">{v}</dd></div>)}
                </dl>
              </div>
              <div role="tablist" aria-label="Telas do aplicativo" className="grid grid-cols-3 border-t text-xs" style={{ borderColor: LINE }}>
                {TELAS.map((t) => (
                  <button key={t.id} type="button" role="tab" aria-selected={tela.id === t.id} onClick={() => setTela(t)} className={cx('py-3 font-semibold outline-none focus-visible:underline')} style={tela.id === t.id ? { background: LIME } : { color: MUTED }}>{t.nome}</button>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="recursos" className="px-[5cqw] py-20" style={{ background: INK, color: BG }}>
        <Reveal><h2 className="max-w-xl text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-semibold tracking-tight">Feito para quem corre de segunda a segunda.</h2></Reveal>
        <ul className="mt-10 grid gap-4 @3xl:grid-cols-3">
          {RECURSOS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 80} className="flex"><div className="w-full rounded-2xl border border-white/15 p-6"><span className="inline-grid size-8 place-items-center rounded-full text-sm font-bold text-black" style={{ background: LIME }}>{i + 1}</span><h3 className="mt-6 text-lg font-semibold">{t}</h3><p className="mt-2 text-sm leading-relaxed opacity-70">{d}</p></div></Reveal>
          ))}
        </ul>
      </section>

      <section id="avaliacoes" className="px-[5cqw] py-20">
        <Reveal><h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-semibold tracking-tight">Quem corre com a gente.</h2></Reveal>
        <ul className="mt-10 grid gap-4 @3xl:grid-cols-2">
          {AVALIA.map((a, i) => (
            <Reveal as="li" key={a.n} delay={i * 80} className="flex"><figure className="flex w-full flex-col justify-between gap-6 rounded-3xl p-7" style={{ background: i === 0 ? LIME : '#fff' }}>
              <blockquote className="text-[clamp(1.1rem,2cqw,1.4rem)] leading-snug font-medium">“{a.t}”</blockquote>
              <figcaption className="flex items-center gap-3 text-sm"><img src={photo(`pessoas/${a.f}`)} alt="" className="size-10 rounded-full object-cover" /><span className="font-semibold">{a.n}</span></figcaption>
            </figure></Reveal>
          ))}
        </ul>
      </section>

      <section id="perguntas" className="px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal><h2 className="text-[clamp(1.8rem,4.5cqw,3.2rem)] leading-tight font-semibold tracking-tight">Dúvidas rápidas.</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} /></Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Pulso Saúde Digital Ltda. · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#baixar">Privacidade</a><a href="#baixar">Termos</a><a href="#baixar">Suporte</a></span>
      </footer>
    </div>
  )
}
