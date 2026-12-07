import type { VanillaPort } from '../../types'

const NAV = ['Início', 'Pedidos', 'Produtos', 'Clientes', 'Relatórios']
const KPIS = [
  ['Receita', 'R$ 48,3 mil', '+18%'],
  ['Pedidos', '1.284', '+9%'],
  ['Ticket médio', 'R$ 37,60', '+4%'],
]
const SALES = [38, 52, 45, 61, 58, 72, 66, 80, 74, 88, 83, 95]

/**
 * Tela em perspectiva em HTML, CSS e JavaScript puro (porte de ContainerScroll.tsx): a tela começa deitada para
 * trás e se endireita conforme a página rola, enquanto o título sobe; rolar de volta desfaz. Com atraso, uma mola
 * criticamente amortecida (resolvida em passos fixos de 1/120 s) faz a tela alcançar a rolagem em cerca desse tempo.
 * Em espaços estreitos a tela começa menor e cresce. Com movimento reduzido, a tela fica reta e o título parado.
 */
export const containerScrollPort: VanillaPort = (p, t) => {
  const tilt = Number(p.tilt ?? 20)
  const rise = Number(p.rise ?? 100)
  return {
    html: `<p class="container-scroll__hint">Role a página para endireitar a tela.</p>
<div class="container-scroll" data-container-scroll>
  <div class="container-scroll__area">
    <div class="container-scroll__view">
      <div class="container-scroll__title" data-container-scroll-title>
        <h2>Conheça o poder das<span>animações com rolagem</span></h2>
      </div>
      <div class="container-scroll__device" data-container-scroll-device>
        <div class="container-scroll__screen">
          <div class="dash" role="img" aria-label="Painel de uma loja: receita, pedidos e vendas por mês">
            <div class="dash__nav">
              <span class="dash__store"><span class="dash__logo"></span> Loja Aurora</span>
${NAV.map((label, i) => `              <span class="dash__link${i === 0 ? ' is-current' : ''}">${label}</span>`).join('\n')}
            </div>
            <div class="dash__main">
              <div>
                <p class="dash__greeting">Bom dia, Ana</p>
                <p class="dash__muted">Resumo de novembro</p>
              </div>
              <div class="dash__kpis">
${KPIS.map(([label, value, delta]) => `                <div class="dash__kpi"><p class="dash__muted">${label}</p><p class="dash__value">${value}</p><p class="dash__delta">${delta}</p></div>`).join('\n')}
              </div>
              <div class="dash__chart">
                <p class="dash__muted">Vendas por mês</p>
                <div class="dash__bars">
${SALES.map((h) => `                  <span style="height: ${h}%; opacity: ${(0.45 + (h / 100) * 0.55).toFixed(3)}"></span>`).join('\n')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</div>`,
    css: `.container-scroll__hint {
  margin: 24px 0 0;
  text-align: center;
  font: 14px/1.5 system-ui, sans-serif;
  color: #9a9a94;
}
.container-scroll {
  container-type: inline-size;
  width: 100%;
  font-family: system-ui, sans-serif;
}
.container-scroll__area {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 960px;
  padding: 8px;
  box-sizing: border-box;
}
.container-scroll__view {
  position: relative;
  width: 100%;
  padding: 40px 0;
  perspective: 1000px;
}
.container-scroll__title {
  max-width: 1024px;
  margin: 0 auto;
  text-align: center;
}
.container-scroll__title h2 {
  margin: 0;
  padding-bottom: 48px;
  font-size: 24px;
  font-weight: 600;
  color: #bdbdb6;
}
.container-scroll__title span {
  display: block;
  margin-top: 4px;
  font-size: 36px;
  letter-spacing: -0.025em;
  color: #f6f6f0;
}
.container-scroll__device {
  box-sizing: border-box;
  width: 100%;
  max-width: 1024px;
  height: 480px;
  margin: -48px auto 0;
  padding: 8px;
  border: 4px solid #7a7a7a;
  border-radius: 30px;
  background: #2a2a2a;
  box-shadow: 0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003;
}
.container-scroll__screen {
  box-sizing: border-box;
  width: 100%;
  height: 100%;
  overflow: hidden;
  border-radius: 16px;
  background: #333;
}
@container (min-width: 48rem) {
  .container-scroll__area { height: 1280px; padding: 80px; }
  .container-scroll__view { padding: 160px 0; }
  .container-scroll__device { height: 640px; padding: 24px; }
  .container-scroll__screen { padding: 16px; }
}
.dash {
  container-type: inline-size;
  box-sizing: border-box;
  display: flex;
  gap: 16px;
  width: 100%;
  height: 100%;
  padding: 16px;
  background: #141414;
  color: #f6f6f0;
  text-align: left;
}
.dash p { margin: 0; }
.dash__nav { display: none; flex-direction: column; gap: 4px; width: 160px; flex-shrink: 0; }
.dash__store { display: flex; align-items: center; gap: 8px; margin-bottom: 12px; font-size: 14px; font-weight: 600; }
.dash__logo { width: 24px; height: 24px; border-radius: 6px; background: #fff21a; }
.dash__link { padding: 6px 8px; border-radius: 6px; font-size: 14px; color: #bdbdb6; }
.dash__link.is-current { background: #333; color: #f6f6f0; font-weight: 500; }
.dash__main { display: flex; flex: 1; flex-direction: column; gap: 12px; min-width: 0; }
.dash__greeting { font-size: 18px; font-weight: 600; }
.dash__muted { font-size: 12px; color: #bdbdb6; }
.dash__kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: 12px; }
.dash__kpi, .dash__chart { padding: 12px; border: 1px solid #3a3a3a; border-radius: 12px; background: #1f1f1f; }
.dash__kpi:nth-child(3) { display: none; }
.dash__value { margin-top: 4px !important; font-size: 18px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dash__delta { font-size: 12px; color: #5cc48f; }
.dash__chart { display: flex; flex: 1; flex-direction: column; min-height: 0; }
.dash__bars { display: flex; flex: 1; align-items: flex-end; gap: 6px; min-height: 0; margin-top: 12px; }
.dash__bars span { flex: 1; border-radius: 2px 2px 0 0; background: #fff21a; }
@container (min-width: 36rem) {
  .dash__kpis { grid-template-columns: repeat(3, 1fr); }
  .dash__kpi:nth-child(3) { display: block; }
}
@container (min-width: 42rem) {
  .dash__nav { display: flex; }
}`,
    js: `// Tela em perspectiva: a rolagem da página endireita a tela e sobe o título, quadro a quadro, sem biblioteca.
const options = {
  tilt: ${tilt}, // graus que a tela começa deitada para trás
  rise: ${rise}, // px que o título sobe ao longo da rolagem
  lag: ${t.delay}, // ms que a tela leva para alcançar a rolagem; 0 acompanha na hora
}

const STEP = 1 / 120 // passo fixo da mola, em segundos

function containerScroll(section, opts = options) {
  const title = section.querySelector('[data-container-scroll-title]')
  const device = section.querySelector('[data-container-scroll-device]')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  // Mola criticamente amortecida que assenta em cerca de lag ms (frequência natural de 5,8 por segundo).
  const w = 5800 / Math.max(opts.lag, 1)
  let target = 0
  let value = 0
  let velocity = 0
  let acc = 0
  let last = 0
  let frame = 0

  // 0 com o topo da seção no topo da vista; 1 quando o fim dela chega ao fim da vista.
  function read() {
    const r = section.getBoundingClientRect()
    const span = r.height - innerHeight
    return span > 0 ? Math.min(1, Math.max(0, -r.top / span)) : r.top < 0 ? 1 : 0
  }
  function paint(p) {
    const still = reduce.matches
    const narrow = section.clientWidth <= 768
    const [s0, s1] = still ? [1, 1] : narrow ? [0.7, 0.9] : [1.05, 1]
    device.style.transform = 'rotateX(' + (still ? 0 : opts.tilt * (1 - p)) + 'deg) scale(' + (s0 + (s1 - s0) * p) + ')'
    title.style.transform = 'translateY(' + (still ? 0 : -opts.rise * p) + 'px)'
  }
  // Um passo exato da mola criticamente amortecida: estável com qualquer frequência.
  function step(h) {
    const x = value - target
    const e = Math.exp(-w * h)
    const nx = (x + (velocity + w * x) * h) * e
    velocity = (velocity - w * (velocity + w * x) * h) * e
    value = target + nx
  }
  function tick(now) {
    frame = 0
    acc += Math.min(0.064, Math.max(0, (now - last) / 1000))
    last = now
    while (acc >= STEP) {
      step(STEP)
      acc -= STEP
    }
    if (Math.abs(value - target) < 0.0005 && Math.abs(velocity) < 0.0005) {
      value = target
      velocity = 0
    } else frame = requestAnimationFrame(tick)
    paint(value)
  }
  function update() {
    target = read()
    if (opts.lag <= 0 || reduce.matches) {
      value = target
      velocity = 0
      paint(value)
      return
    }
    if (!frame) {
      last = performance.now()
      acc = 0
      frame = requestAnimationFrame(tick)
    }
  }

  value = target = read()
  paint(value)
  addEventListener('scroll', update, { passive: true })
  addEventListener('resize', update)
  reduce.addEventListener('change', update)
}

document.querySelectorAll('[data-container-scroll]').forEach((section) => containerScroll(section))
`,
  }
}
