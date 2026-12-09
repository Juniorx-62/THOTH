import { useRef, useState } from 'react'
import { motion, useMotionValueEvent, useReducedMotionConfig, useScroll, useSpring } from 'motion/react'

export interface ScrollProgressProps {
  /** Smooths the bar with a spring, taking the jolts out of the mouse wheel. */
  smooth?: boolean
  className?: string
}

/** Minutes the whole article takes to read: the header counts down what is left. */
const MINUTES = 4

const ARTICLE = [
  {
    heading: 'Cadastre uma chave',
    body: [
      'A chave é o endereço do seu Pix. Pode ser o CNPJ, o celular, o e-mail ou uma chave aleatória, que não mostra nenhum dado seu.',
      'Para uma loja, o CNPJ passa mais confiança: quem paga vê o nome da empresa antes de confirmar.',
    ],
  },
  {
    heading: 'Gere o QR Code da venda',
    body: [
      'No painel, escolha Cobrar, digite o valor e mostre o código na tela ou imprima. O cliente aponta a câmera do banco e confirma.',
      'O código com valor fixo evita erro de digitação e já identifica o pedido no extrato.',
    ],
  },
  {
    heading: 'Confira o recebimento',
    body: [
      'O dinheiro cai na hora, a qualquer dia e horário. O aviso chega no celular e a venda aparece como paga.',
      'Se o cliente pedir devolução, use Devolver Pix na própria venda: o valor volta para a mesma conta, sem tarifa.',
    ],
  },
]

/**
 * An article reader whose bar follows how far it has been read, with useScroll: the header counts the percent
 * and the minutes left, and the end of the text says it is done. Here the article scrolls inside its own box;
 * for the whole page, call useScroll() without a container and pin the bar to the top of the screen. The bar
 * is a transform (scaleX), so following the scroll costs no layout.
 */
export function ScrollProgress({
  smooth = true,
  className = '',
}: ScrollProgressProps) {
  const container = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ container })
  const spring = useSpring(scrollYProgress, { stiffness: 200, damping: 30 })
  // Reduced motion: the bar follows the scroll exactly, without the spring.
  const reduce = useReducedMotionConfig()
  const [percent, setPercent] = useState(0)
  useMotionValueEvent(scrollYProgress, 'change', (v) => setPercent(Math.round(v * 100)))
  const left = Math.ceil(MINUTES * (1 - percent / 100))

  return (
    <article className={`w-[min(420px,100%)] max-w-full overflow-hidden rounded-2xl border border-border bg-surface shadow-md ${className}`}>
      <header className="relative flex items-end justify-between gap-4 border-b border-border px-5 pt-4 pb-3.5">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="font-mono text-2xs tracking-[0.16em] text-fg-subtle uppercase">Guia · {MINUTES} min de leitura</span>
          <h3 className="text-md leading-snug font-semibold text-balance text-fg">Como receber pagamentos por Pix</h3>
        </div>
        <p className="flex shrink-0 flex-col items-end text-right" aria-hidden>
          <span className="text-lg leading-none font-semibold text-fg tabular-nums">{percent}%</span>
          <span className="mt-1 text-2xs text-fg-subtle">{left > 0 ? `faltam ${left} min` : 'lido'}</span>
        </p>
        <div
          role="progressbar"
          aria-label="Progresso da leitura"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          className="absolute inset-x-0 -bottom-px h-[3px] bg-transparent"
        >
          <motion.div className="h-full origin-left rounded-r-full bg-primary" style={{ scaleX: smooth && !reduce ? spring : scrollYProgress }} />
        </div>
      </header>
      <div ref={container} tabIndex={0} role="region" aria-label="Texto do guia" className="h-64 overflow-y-auto px-5 py-4 outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring">
        {ARTICLE.map((s) => (
          <section key={s.heading} className="mb-5">
            <h4 className="mb-1.5 text-sm font-semibold text-fg">{s.heading}</h4>
            {s.body.map((t) => (
              <p key={t} className="mb-2 text-sm leading-relaxed text-fg-muted">
                {t}
              </p>
            ))}
          </section>
        ))}
        <p className="flex items-center gap-2 border-t border-border pt-3 text-xs text-fg-subtle">
          <span aria-hidden className={`grid size-4 place-items-center rounded-full text-[10px] ${percent >= 100 ? 'bg-primary text-primary-fg' : 'bg-muted'}`}>
            ✓
          </span>
          Fim do guia
        </p>
      </div>
    </article>
  )
}
