/**
 * Trecho de JavaScript que os portes com transição da página incluem no .js exportado: lê a curva (cubic-bezier
 * ou linear(), que é como a mola chega) com o próprio navegador e leva um número até o destino quadro a quadro,
 * para efeitos em que o valor animado também move outras coisas (sombras, a face da frente) a cada quadro.
 */
export const tweenJs = `// A curva da página (cubic-bezier ou linear(), que é como a mola chega), lida pelo próprio navegador em 61 pontos.
function easingOf(css) {
  const effect = new KeyframeEffect(null, null, { duration: 1000, easing: css, fill: 'both' })
  const anim = new Animation(effect, null)
  const table = []
  for (let i = 0; i <= 60; i++) {
    anim.currentTime = (i / 60) * 1000
    table.push(effect.getComputedTiming().progress)
  }
  return (x) => {
    const f = Math.min(1, Math.max(0, x)) * 60
    const i = Math.floor(f)
    return i >= 60 ? table[60] : table[i] + (table[i + 1] - table[i]) * (f - i)
  }
}

// Leva um valor de from até to na curva, chamando set a cada quadro; devolve a função que interrompe.
function tween(from, to, { duration, delay = 0, ease }, set) {
  const start = performance.now() + delay
  let frame = requestAnimationFrame(function step(now) {
    const x = (now - start) / duration
    if (x >= 0) set(from + (to - from) * ease(x))
    frame = x < 1 ? requestAnimationFrame(step) : 0
  })
  return () => cancelAnimationFrame(frame)
}`
