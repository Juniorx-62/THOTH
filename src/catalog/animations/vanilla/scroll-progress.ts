import type { VanillaPort } from '../../types'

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
 * Progresso da rolagem em HTML, CSS e JavaScript puro (porte de ScrollProgress.tsx): um leitor de artigo cuja
 * barra acompanha quanto já foi lido; o cabeçalho mostra a porcentagem e os minutos que faltam, e o fim do texto
 * avisa que acabou. Com "Suavizar", uma mola (rigidez 200, amortecimento 30, como no React) tira os trancos da
 * roda do mouse. Com movimento reduzido, a barra segue a rolagem exatamente.
 */
export const scrollProgressPort: VanillaPort = (p) => ({
  html: `<article class="scroll-progress" data-scroll-progress data-minutes="${MINUTES}">
  <header class="scroll-progress__head">
    <div class="scroll-progress__titles">
      <span class="scroll-progress__eyebrow">Guia · ${MINUTES} min de leitura</span>
      <h3>Como receber pagamentos por Pix</h3>
    </div>
    <p class="scroll-progress__count" aria-hidden="true"><strong data-percent>0%</strong><span data-left>faltam ${MINUTES} min</span></p>
    <div class="scroll-progress__track" role="progressbar" aria-label="Progresso da leitura" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
      <div class="scroll-progress__bar"></div>
    </div>
  </header>
  <div class="scroll-progress__article" tabindex="0" role="region" aria-label="Texto do guia">
${ARTICLE.map((s) => `    <section>
      <h4>${s.heading}</h4>
${s.body.map((t) => `      <p>${t}</p>`).join('\n')}
    </section>`).join('\n')}
    <p class="scroll-progress__end"><span aria-hidden="true">✓</span>Fim do guia</p>
  </div>
</article>`,
  css: `.scroll-progress {
  box-sizing: border-box;
  width: min(420px, 100%);
  max-width: 100%;
  overflow: hidden;
  border: 1px solid #3a3a3a;
  border-radius: 16px;
  background: #212121;
  box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.3), 0 2px 4px -2px rgb(0 0 0 / 0.3);
  font: 14px/1.4 system-ui, sans-serif;
  color: #fafafa;
}
.scroll-progress__head {
  position: relative;
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 20px 14px;
  border-bottom: 1px solid #3a3a3a;
}
.scroll-progress__titles {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 4px;
}
.scroll-progress__eyebrow {
  font: 10px/1.4 ui-monospace, monospace;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: #8a8a8a;
}
.scroll-progress__head h3 {
  margin: 0;
  font-size: 16px;
  line-height: 1.35;
  font-weight: 600;
  text-wrap: balance;
}
.scroll-progress__count {
  display: flex;
  flex-shrink: 0;
  flex-direction: column;
  align-items: flex-end;
  margin: 0;
  text-align: right;
}
.scroll-progress__count strong {
  font-size: 18px;
  line-height: 1;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
}
.scroll-progress__count span {
  margin-top: 4px;
  font-size: 10px;
  color: #8a8a8a;
}
.scroll-progress__track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: -1px;
  height: 3px;
}
.scroll-progress__bar {
  height: 100%;
  border-radius: 0 999px 999px 0;
  background: #fff21a;
  transform: scaleX(0);
  transform-origin: left;
}
.scroll-progress__article {
  height: 256px;
  overflow-y: auto;
  padding: 16px 20px;
}
.scroll-progress__article:focus-visible {
  outline: 2px solid #fff21a;
  outline-offset: -2px;
}
.scroll-progress__article section {
  margin-bottom: 20px;
}
.scroll-progress__article h4 {
  margin: 0 0 6px;
  font-size: 14px;
  font-weight: 600;
}
.scroll-progress__article section p {
  margin: 0 0 8px;
  line-height: 1.625;
  color: #b5b5b5;
}
.scroll-progress__end {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding-top: 12px;
  border-top: 1px solid #3a3a3a;
  font-size: 12px;
  color: #8a8a8a;
}
.scroll-progress__end span {
  display: grid;
  place-items: center;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  background: #2a2a2a;
  font-size: 10px;
}
.scroll-progress[data-done] .scroll-progress__end span {
  background: #fff21a;
  color: #171717;
}`,
  js: `// Progresso da rolagem: a barra acompanha quanto do artigo foi lido (sem biblioteca).
const options = {
  smooth: ${Boolean(p.smooth)}, // suaviza com uma mola
  spring: { stiffness: 200, damping: 30, mass: 1 },
}

function scrollProgress(root, opts = options) {
  const article = root.querySelector('.scroll-progress__article')
  const bar = root.querySelector('.scroll-progress__bar')
  const track = root.querySelector('[role="progressbar"]')
  const label = root.querySelector('[data-percent]')
  const left = root.querySelector('[data-left]')
  const minutes = Number(root.dataset.minutes) || 4
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let shown = 0
  let velocity = 0
  let target = 0
  let frame = 0
  let last = 0

  const paint = (v) => {
    bar.style.transform = 'scaleX(' + v.toFixed(4) + ')'
  }
  const step = (now) => {
    const dt = Math.min((now - last) / 1000, 1 / 30)
    last = now
    const { stiffness, damping, mass } = opts.spring
    velocity += ((-stiffness * (shown - target) - damping * velocity) / mass) * dt
    shown += velocity * dt
    if (Math.abs(shown - target) < 0.0005 && Math.abs(velocity) < 0.0005) {
      shown = target
      frame = 0
      paint(shown)
      return
    }
    paint(shown)
    frame = requestAnimationFrame(step)
  }
  const update = () => {
    const max = article.scrollHeight - article.clientHeight
    target = max > 0 ? article.scrollTop / max : 0
    const percent = Math.round(target * 100)
    track.setAttribute('aria-valuenow', String(percent))
    label.textContent = percent + '%'
    const rest = Math.ceil(minutes * (1 - percent / 100))
    left.textContent = rest > 0 ? 'faltam ' + rest + ' min' : 'lido'
    root.toggleAttribute('data-done', percent >= 100)
    // Sem suavização, ou com movimento reduzido, a barra segue a rolagem exatamente.
    if (!opts.smooth || reduce.matches) {
      shown = target
      velocity = 0
      paint(shown)
      return
    }
    if (!frame) {
      last = performance.now()
      frame = requestAnimationFrame(step)
    }
  }
  article.addEventListener('scroll', update, { passive: true })
  update()
}

document.querySelectorAll('[data-scroll-progress]').forEach((root) => scrollProgress(root))
`,
})
