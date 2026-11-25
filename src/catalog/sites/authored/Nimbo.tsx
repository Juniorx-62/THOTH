import { useState } from 'react'
import { Reveal, photo } from './kit'

/*
 * Nimbo: página de lista de espera. Direção: uma foto de céu noturno em tela
 * cheia, texto centralizado e um único campo. Nada compete com o cadastro:
 * o formulário valida, confirma no lugar e mostra a posição na fila.
 */
const INK = '#f4f6ff'
const MUTED = 'rgba(244,246,255,.7)'

const PROMESSAS = [
  ['Acesso antes de todo mundo', 'Quem entra agora recebe o convite na primeira semana de março, antes da abertura geral.'],
  ['Preço de fundador, para sempre', 'R$ 19 por mês enquanto a conta existir. Depois da abertura, o plano custa R$ 39.'],
  ['Sem spam', 'Dois e-mails até o lançamento: a confirmação e o convite. A gente não vende a lista.'],
]

export default function Nimbo() {
  const [email, setEmail] = useState('')
  const [erro, setErro] = useState('')
  const [posicao, setPosicao] = useState<number | null>(null)

  const enviar = (e: React.FormEvent) => {
    e.preventDefault()
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      setErro('Use um e-mail válido, como nome@empresa.com.')
      return
    }
    setErro('')
    setPosicao(2841 + (email.length % 17) + 1)
  }

  return (
    <div className="@container relative isolate w-full overflow-hidden font-sans" style={{ color: INK, background: '#050712' }}>
      <img src={photo('premium/aurora-montanhas')} alt="" className="absolute inset-0 -z-10 size-full object-cover opacity-80" />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-[#050712]/60 via-[#050712]/20 to-[#050712]" />

      <header className="flex items-center justify-between px-[5cqw] py-5">
        <span className="text-lg font-semibold tracking-[0.18em] uppercase">Nimbo</span>
        <span className="text-sm" style={{ color: MUTED }}>2.841 pessoas na fila</span>
      </header>

      <section className="mx-auto flex min-h-[78vh] max-w-2xl flex-col items-center justify-center px-6 py-16 text-center">
        <Reveal>
          <p className="text-xs font-medium tracking-[0.2em] uppercase" style={{ color: MUTED }}>Abertura em março de 2027</p>
          <h1 className="mt-5 text-[clamp(2.4rem,8cqw,5.5rem)] leading-[0.98] font-semibold tracking-tight text-balance">O caderno que organiza sozinho.</h1>
          <p className="mx-auto mt-6 max-w-md text-pretty text-[clamp(1rem,1.9cqw,1.2rem)]" style={{ color: MUTED }}>
            Escreva do jeito que vier. O Nimbo separa em projetos, datas e pendências e te lembra no dia certo.
          </p>
        </Reveal>

        <Reveal delay={120} className="mt-10 w-full max-w-md">
          {posicao === null ? (
            <form onSubmit={enviar} noValidate aria-label="Entrar na lista de espera">
              <div className="flex flex-col gap-2 rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-md @sm:flex-row">
                <label className="sr-only" htmlFor="nimbo-email">E-mail</label>
                <input
                  id="nimbo-email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="seu@email.com"
                  value={email}
                  aria-invalid={!!erro}
                  aria-describedby={erro ? 'nimbo-erro' : undefined}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 min-w-0 flex-1 rounded-xl bg-transparent px-4 text-base outline-none placeholder:text-white/50 focus-visible:bg-white/10"
                />
                <button type="submit" className="h-11 rounded-xl bg-white px-5 text-sm font-semibold text-[#050712] outline-none focus-visible:outline-2 focus-visible:outline-offset-2">Entrar na fila</button>
              </div>
              {erro && <p id="nimbo-erro" role="alert" className="mt-3 text-sm text-[#ffb4b4]">{erro}</p>}
              <p className="mt-3 text-xs" style={{ color: MUTED }}>Sem cartão. Você sai quando quiser, com um clique.</p>
            </form>
          ) : (
            <div role="status" className="rounded-2xl border border-white/20 bg-white/10 p-6 text-left backdrop-blur-md">
              <p className="text-sm" style={{ color: MUTED }}>Você está na lista</p>
              <p className="mt-1 text-4xl font-semibold tabular-nums">#{posicao}</p>
              <p className="mt-3 text-sm" style={{ color: MUTED }}>Mandamos um e-mail para <b className="text-white">{email}</b>. Confirme para garantir a vaga. Quem indica um amigo sobe 50 posições.</p>
            </div>
          )}
        </Reveal>
      </section>

      <section className="px-[5cqw] pb-16">
        <ul className="mx-auto grid max-w-5xl gap-4 @3xl:grid-cols-3">
          {PROMESSAS.map(([t, d], i) => (
            <Reveal as="li" key={t} delay={i * 80} className="flex">
              <div className="w-full rounded-2xl border border-white/15 bg-white/[0.06] p-5 backdrop-blur-md">
                <h2 className="font-semibold">{t}</h2>
                <p className="mt-2 text-sm leading-relaxed" style={{ color: MUTED }}>{d}</p>
              </div>
            </Reveal>
          ))}
        </ul>
      </section>

      <footer className="flex flex-wrap items-center justify-between gap-3 px-[5cqw] py-6 text-xs" style={{ color: MUTED }}>
        <span>© 2026 Nimbo Software Ltda. · Exemplo para demonstração</span>
        <span className="flex gap-4"><a href="#">Privacidade</a><a href="#">Termos</a></span>
      </footer>
    </div>
  )
}
