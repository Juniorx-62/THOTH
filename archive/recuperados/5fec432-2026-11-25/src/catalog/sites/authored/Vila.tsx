import { useState } from 'react'
import { Faq, Reveal, photo } from './kit'

/*
 * Clínica Vila: clínica de saúde da família. Direção: calma e confiável,
 * branco-gelo com verde-sálvia, tipografia amigável, rostos e registros
 * profissionais da equipe, e um agendamento que valida e confirma.
 */
const BG = '#f5f8f5'
const INK = '#17261f'
const MUTED = '#5f7468'
const SAGE = '#2f7d5b'
const SOFT = '#e3eee6'
const LINE = 'rgba(23,38,31,.13)'

const ESPECIALIDADES = [['Clínica geral', 'Consulta de rotina, exames e acompanhamento de pressão e diabetes.', 'R$ 220'], ['Pediatria', 'Do recém-nascido ao adolescente, com vacinas e puericultura.', 'R$ 260'], ['Ginecologia', 'Preventivo, pré-natal e saúde da mulher em todas as fases.', 'R$ 280'], ['Nutrição', 'Plano alimentar sem dieta da moda, com retorno em 30 dias.', 'R$ 190']]
const EQUIPE = [['Dra. Helena Prado', 'Clínica geral · CRM-MG 00000', 'premium/retrato-ana'], ['Dr. Caio Moreira', 'Pediatria · CRM-MG 00001', 'premium/retrato-caio'], ['Dra. Clara Nunes', 'Ginecologia · CRM-MG 00002', 'premium/retrato-clara']]
const PASSOS = [['Você escolhe', 'Especialidade, profissional e horário, direto no site ou pelo WhatsApp.'], ['Lembramos', 'Um aviso na véspera e outro duas horas antes, para você não perder a consulta.'], ['Você é atendido', 'Sem fila na recepção: chegando, o consultório já está pronto.']]
const CONVENIOS = ['Unimed', 'Bradesco Saúde', 'SulAmérica', 'Amil', 'Particular']
const PERGUNTAS: Array<[string, string]> = [
  ['Vocês atendem por convênio?', 'Atendemos os principais convênios listados acima. Para consulta particular, o valor aparece em cada especialidade e dá para pagar no Pix ou em 3 vezes.'],
  ['Posso remarcar a consulta?', 'Pode, sem custo, até 4 horas antes, pelo mesmo link da confirmação. Faltas sem aviso são cobradas somente em consulta particular.'],
  ['Meus dados de saúde ficam seguros?', 'Sim. O prontuário é eletrônico, com acesso restrito a quem atende você, e segue a LGPD. Você pode pedir uma cópia a qualquer momento.'],
]

export default function Vila() {
  const [esp, setEsp] = useState(ESPECIALIDADES[0]![0])
  const [dia, setDia] = useState('')
  const [nome, setNome] = useState('')
  const [tel, setTel] = useState('')
  const [erro, setErro] = useState('')
  const [ok, setOk] = useState(false)
  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (nome.trim().length < 3) return setErro('Informe o nome completo.')
    if (tel.replace(/\D/g, '').length < 10) return setErro('Informe um telefone com DDD.')
    if (!dia) return setErro('Escolha o dia da consulta.')
    setErro('')
    setOk(true)
  }
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: INK }}>
      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="flex items-center gap-2 text-lg font-bold tracking-tight"><span aria-hidden className="grid size-7 place-items-center rounded-full text-white" style={{ background: SAGE }}>+</span>Clínica Vila</span>
        <nav aria-label="Principal" className="hidden gap-7 text-sm @2xl:flex" style={{ color: MUTED }}><a href="#especialidades">Especialidades</a><a href="#equipe">Equipe</a><a href="#agendar">Agendar</a></nav>
        <a href="#agendar" className="rounded-full px-4 py-2 text-sm font-semibold text-white" style={{ background: SAGE }}>Agendar consulta</a>
      </header>

      <section className="grid gap-8 px-[5cqw] pt-6 pb-16 @3xl:grid-cols-[1.1fr_1fr] @3xl:items-center">
        <Reveal>
          <p className="inline-block rounded-full px-3 py-1 text-xs font-semibold" style={{ background: SOFT, color: SAGE }}>Saúde da família · Pampulha, Belo Horizonte</p>
          <h1 className="mt-5 text-[clamp(2.3rem,6.5cqw,4.8rem)] leading-[1.02] font-bold tracking-[-0.03em] text-balance">Cuidado que começa ouvindo.</h1>
          <p className="mt-5 max-w-md text-pretty text-[clamp(1rem,1.7cqw,1.2rem)]" style={{ color: MUTED }}>Consultas de 40 minutos, com o mesmo profissional a cada retorno. Marque em um minuto e seja atendido sem fila.</p>
          <div className="mt-7 flex flex-wrap items-center gap-4"><a href="#agendar" className="inline-flex h-12 items-center rounded-full px-7 text-sm font-semibold text-white" style={{ background: SAGE }}>Marcar consulta</a><span className="text-sm" style={{ color: MUTED }}>Segunda a sábado · 7h às 19h</span></div>
        </Reveal>
        <Reveal delay={120}><img src={photo('premium/retrato-ana')} alt="Dra. Helena Prado, clínica geral" className="aspect-[4/5] w-full max-w-md rounded-[2rem] object-cover @3xl:ml-auto" /></Reveal>
      </section>

      <section id="especialidades" className="px-[5cqw] py-16" style={{ background: SOFT }}>
        <Reveal><h2 className="text-[clamp(1.8rem,4cqw,3rem)] leading-tight font-bold tracking-tight">Especialidades</h2></Reveal>
        <ul className="mt-8 grid gap-4 @2xl:grid-cols-2">
          {ESPECIALIDADES.map(([n, d, p], i) => (
            <Reveal as="li" key={n} delay={i * 60} className="flex"><div className="flex w-full flex-col justify-between gap-5 rounded-2xl bg-white p-6"><div><h3 className="text-lg font-semibold">{n}</h3><p className="mt-1 text-sm leading-relaxed" style={{ color: MUTED }}>{d}</p></div><div className="flex items-center justify-between text-sm"><span style={{ color: MUTED }}>Consulta particular</span><span className="font-semibold tabular-nums">{p}</span></div></div></Reveal>
          ))}
        </ul>
        <div className="mt-8"><p className="text-sm font-medium">Convênios aceitos</p><ul className="mt-3 flex flex-wrap gap-2">{CONVENIOS.map((c) => <li key={c} className="rounded-full bg-white px-4 py-1.5 text-sm">{c}</li>)}</ul></div>
      </section>

      <section id="equipe" className="px-[5cqw] py-16">
        <Reveal><h2 className="text-[clamp(1.8rem,4cqw,3rem)] leading-tight font-bold tracking-tight">Quem cuida de você</h2></Reveal>
        <ul className="mt-8 grid gap-4 @2xl:grid-cols-3">
          {EQUIPE.map(([n, c, f], i) => (
            <Reveal as="li" key={n} delay={i * 70}><img src={photo(f!)} alt={n} loading="lazy" className="aspect-[4/5] w-full rounded-2xl object-cover" /><h3 className="mt-3 font-semibold">{n}</h3><p className="text-sm" style={{ color: MUTED }}>{c}</p></Reveal>
          ))}
        </ul>
      </section>

      <section className="px-[5cqw] pb-16">
        <ol className="grid gap-6 @3xl:grid-cols-3">
          {PASSOS.map(([t, d], i) => <Reveal as="li" key={t} delay={i * 70} className="border-t-2 pt-4" ><span className="text-sm font-bold tabular-nums" style={{ color: SAGE }}>0{i + 1}</span><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-sm leading-relaxed" style={{ color: MUTED }}>{d}</p></Reveal>)}
        </ol>
      </section>

      <section id="agendar" className="px-[5cqw] pb-20">
        <Reveal>
          <div className="mx-auto max-w-xl rounded-3xl p-7" style={{ background: SAGE, color: '#fff' }}>
            <h2 className="text-3xl font-bold tracking-tight">Agendar consulta</h2>
            {ok ? (
              <p role="status" className="mt-6 rounded-xl bg-white/15 p-4 text-sm">Recebemos, <b>{nome}</b>. Vamos ligar em até 1 hora útil para confirmar a consulta de <b>{esp}</b> no dia <b>{new Date(`${dia}T12:00`).toLocaleDateString('pt-BR')}</b>.</p>
            ) : (
              <form onSubmit={enviar} noValidate className="mt-5 grid gap-4">
                <label className="grid gap-1 text-sm font-medium">Especialidade<select value={esp} onChange={(e) => setEsp(e.target.value)} className="h-11 rounded-lg px-3 text-base font-normal text-[#17261f] outline-none focus-visible:outline-2">{ESPECIALIDADES.map(([n]) => <option key={n}>{n}</option>)}</select></label>
                <label className="grid gap-1 text-sm font-medium">Nome completo<input value={nome} onChange={(e) => setNome(e.target.value)} className="h-11 rounded-lg px-3 text-base font-normal text-[#17261f] outline-none focus-visible:outline-2" /></label>
                <div className="grid gap-4 @sm:grid-cols-2">
                  <label className="grid gap-1 text-sm font-medium">Telefone com DDD<input inputMode="tel" value={tel} onChange={(e) => setTel(e.target.value)} className="h-11 rounded-lg px-3 text-base font-normal text-[#17261f] outline-none focus-visible:outline-2" /></label>
                  <label className="grid gap-1 text-sm font-medium">Melhor dia<input type="date" value={dia} onChange={(e) => setDia(e.target.value)} className="h-11 rounded-lg px-3 text-base font-normal text-[#17261f] outline-none focus-visible:outline-2" /></label>
                </div>
                {erro && <p role="alert" className="rounded-lg bg-white/15 px-3 py-2 text-sm">{erro}</p>}
                <button type="submit" className="h-12 rounded-full bg-white text-sm font-bold" style={{ color: SAGE }}>Pedir confirmação</button>
                <p className="text-xs opacity-80">Usamos seus dados só para agendar. Veja a política de privacidade.</p>
              </form>
            )}
          </div>
        </Reveal>
      </section>

      <section className="px-[5cqw] pb-20">
        <div className="grid gap-10 @4xl:grid-cols-[1fr_1.4fr]">
          <Reveal><h2 className="text-[clamp(1.8rem,4cqw,3rem)] leading-tight font-bold tracking-tight">Perguntas comuns</h2></Reveal>
          <Reveal delay={80}><Faq items={PERGUNTAS} muted={MUTED} line={LINE} accent={SAGE} /></Reveal>
        </div>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-4 border-t px-[5cqw] py-8 text-sm" style={{ borderColor: LINE, color: MUTED }}>
        <span>© 2026 Clínica Vila Saúde Ltda. · CNPJ 00.000.000/0001-00 · Responsável técnica: Dra. Helena Prado, CRM-MG 00000 · Exemplo para demonstração</span>
        <span className="flex gap-5"><a href="#agendar">Privacidade</a><a href="#agendar">Contato</a></span>
      </footer>
    </div>
  )
}
