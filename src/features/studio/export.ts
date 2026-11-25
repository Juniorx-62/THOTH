/**
 * What the studio hands out: the code of a background in each format it makes
 * sense for. Pure (the sources of the two shader components come in as
 * arguments, because the page reads them with `?raw` and the tests with fs), so
 * the same strings are shown, copied and compiled by the tests.
 */
import { withDefaults } from '../../catalog/animations/definitions/code-defaults'
import { animationOf, buildCss, defaultSpot, gradientValue, grainRule, keyframesCss, type BgKind, type StudioState } from './model'

export type ExportFormat = 'css' | 'react' | 'tailwind' | 'svg'
export interface ExportFile {
  name: string
  code: string
}
export interface ShaderSources {
  flow: string
  glsl: string
}

export const FORMATS: Array<{ id: ExportFormat; label: string }> = [
  { id: 'react', label: 'React' },
  { id: 'css', label: 'CSS' },
  { id: 'tailwind', label: 'Tailwind' },
  { id: 'svg', label: 'SVG' },
]

/** Which formats a kind can leave as. A shader only exists as a component; a conic gradient has no SVG form. */
export function formatsFor(kind: BgKind): ExportFormat[] {
  if (kind === 'shader' || kind === 'glsl') return ['react']
  if (kind === 'conic') return ['react', 'css', 'tailwind']
  return ['react', 'css', 'tailwind', 'svg']
}

const sortedStops = (s: StudioState) => [...s.stops].sort((a, b) => a.at - b.at)

const USO = (name: string) =>
  `import { ${name} } from './${name}'\n\nexport function Hero() {\n  return (\n    <section className="relative isolate min-h-dvh overflow-hidden">\n      <div className="absolute inset-0 -z-10">\n        <${name} />\n      </div>\n      {/* seu conteúdo aqui */}\n    </section>\n  )\n}\n`

/** The shader source as the body of a template string. */
export const escapeTemplate = (text: string) => text.replace(/\\/g, '\\\\').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')

/* --------------------------------------------------------------------- SVG */

const pct = (n: number) => `${Math.round(n * 10) / 10}%`

/** A static SVG of the background (no motion), or null when the kind has none. Linear gradients ignore the aspect ratio. */
export function buildSvg(s: StudioState): string | null {
  if (s.kind !== 'linear' && s.kind !== 'radial' && s.kind !== 'mesh') return null
  const head = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900" preserveAspectRatio="none" role="img" aria-label="Fundo em degradê">`
  const stopTags = (list: Array<{ color: string; at: number }>) => list.map((st) => `      <stop offset="${pct(st.at)}" stop-color="${st.color}"/>`).join('\n')
  const defs: string[] = []
  const body: string[] = []
  if (s.kind === 'linear') {
    const a = (s.angle * Math.PI) / 180
    const dx = Math.sin(a) / 2
    const dy = -Math.cos(a) / 2
    defs.push(`    <linearGradient id="g" x1="${(0.5 - dx).toFixed(3)}" y1="${(0.5 - dy).toFixed(3)}" x2="${(0.5 + dx).toFixed(3)}" y2="${(0.5 + dy).toFixed(3)}">\n${stopTags(sortedStops(s))}\n    </linearGradient>`)
    body.push(`  <rect width="1600" height="900" fill="url(#g)"/>`)
  } else if (s.kind === 'radial') {
    defs.push(`    <radialGradient id="g" cx="${pct(s.x)}" cy="${pct(s.y)}" r="75%">\n${stopTags(sortedStops(s))}\n    </radialGradient>`)
    body.push(`  <rect width="1600" height="900" fill="url(#g)"/>`)
  } else {
    const [base, ...blobs] = s.stops
    body.push(`  <rect width="1600" height="900" fill="${base!.color}"/>`)
    blobs.forEach((st, i) => {
      const [dx, dy] = defaultSpot(i)
      defs.push(`    <radialGradient id="m${i}" cx="${pct(st.x ?? dx)}" cy="${pct(st.y ?? dy)}" r="58%">\n      <stop offset="0%" stop-color="${st.color}"/>\n      <stop offset="100%" stop-color="${st.color}" stop-opacity="0"/>\n    </radialGradient>`)
      body.push(`  <rect width="1600" height="900" fill="url(#m${i})"/>`)
    })
  }
  if (s.grain > 0) {
    defs.push(`    <filter id="grao" x="0" y="0" width="100%" height="100%">\n      <feTurbulence type="fractalNoise" baseFrequency=".8" numOctaves="3" stitchTiles="stitch"/>\n    </filter>`)
    body.push(`  <rect width="1600" height="900" filter="url(#grao)" opacity="${s.grain.toFixed(2)}" style="mix-blend-mode:overlay"/>`)
  }
  return `${head}\n  <defs>\n${defs.join('\n')}\n  </defs>\n${body.join('\n')}\n</svg>\n`
}

/* ---------------------------------------------------------------- Tailwind */

const underscored = (v: string) => v.replace(/\s+/g, '_')

/** The classes of the background for Tailwind 4, plus the CSS Tailwind cannot express (keyframes, grain). */
export function buildTailwind(s: StudioState): ExportFile[] {
  const rot = s.motion === 'rotate' && (s.kind === 'linear' || s.kind === 'conic')
  const classes = ['relative', 'isolate', 'overflow-hidden']
  if (s.kind === 'mesh') {
    const [base, ...blobs] = s.stops
    const layers = blobs.map((st, i) => {
      const [dx, dy] = defaultSpot(i)
      return `radial-gradient(at ${Math.round(st.x ?? dx)}% ${Math.round(st.y ?? dy)}%, ${st.color} 0, transparent 58%)`
    })
    classes.push(`bg-[${base!.color}]`, `bg-[image:${underscored(layers.join(','))}]`)
  } else {
    classes.push(`bg-[image:${underscored(gradientValue(s, rot))}]`)
  }
  const { animation, size } = animationOf(s)
  if (size) classes.push(`bg-[size:${underscored(size)}]`)
  if (animation) classes.push(`motion-safe:[animation:${underscored(animation)}]`)
  if (s.grain > 0) classes.push('fundo-grao')
  const css = [...keyframesCss(s), ...(s.grain > 0 ? [grainRule(s, '.fundo-grao')] : [])]
  const files: ExportFile[] = [
    {
      name: 'Fundo.tsx',
      code: `import type { ReactNode } from 'react'\n\nexport function Fundo({ children, className = '' }: { children?: ReactNode; className?: string }) {\n  return (\n    <section className={\`${classes.join(' ')} \${className}\`}>\n      {children}\n    </section>\n  )\n}\n`,
    },
  ]
  if (css.length) files.push({ name: 'fundo.css', code: `/* Importe depois do Tailwind: @import './fundo.css'; */\n${css.join('\n\n')}\n` })
  return files
}

/* ------------------------------------------------------------------- React */

/** A component with the CSS inside (React 19 hoists the <style>), for the kinds that are CSS. */
export function buildReactCss(s: StudioState): ExportFile[] {
  const css = escapeTemplate(buildCss(s, '.fundo'))
  return [
    {
      name: 'Fundo.tsx',
      code: `import type { ReactNode } from 'react'\n\nconst CSS = \`\n${css}\n\`\n\nexport function Fundo({ children, className = '' }: { children?: ReactNode; className?: string }) {\n  return (\n    <section className={\`fundo \${className}\`}>\n      <style>{CSS}</style>\n      {children}\n    </section>\n  )\n}\n`,
    },
    { name: 'Uso.tsx', code: `import { Fundo } from './Fundo'\n\nexport function Hero() {\n  return (\n    <Fundo className="min-h-dvh">\n      {/* seu conteúdo aqui */}\n    </Fundo>\n  )\n}\n` },
  ]
}

/** The files of a format. Falls back to React when the kind has no such format. */
export function buildFiles(s: StudioState, format: ExportFormat, sources: ShaderSources): ExportFile[] {
  if (s.kind === 'glsl') {
    const code = withDefaults(sources.glsl, { colors: s.stops.map((c) => c.color), speed: s.speed, grain: s.grain }).replace(/\/\*GLSL_START\*\/[\s\S]*?\/\*GLSL_END\*\//, () => `/*GLSL_START*/ \`${escapeTemplate(s.glsl)}\` /*GLSL_END*/`)
    return [{ name: 'GlslShader.tsx', code }, { name: 'Uso.tsx', code: USO('GlslShader') }]
  }
  if (s.kind === 'shader') {
    const colors = sortedStops(s).map((c) => c.color)
    return [{ name: 'FlowShader.tsx', code: withDefaults(sources.flow, { colors, speed: s.speed, scale: s.scale, warp: s.warp, grain: s.grain }) }, { name: 'Uso.tsx', code: USO('FlowShader') }]
  }
  const allowed = formatsFor(s.kind)
  const f = allowed.includes(format) ? format : 'react'
  if (f === 'css') return [{ name: 'fundo.css', code: buildCss(s) }, { name: 'index.html', code: `<section class="fundo">\n  <!-- seu conteúdo aqui -->\n</section>\n` }]
  if (f === 'tailwind') return buildTailwind(s)
  if (f === 'svg') return [{ name: 'fundo.svg', code: buildSvg(s)! }]
  return buildReactCss(s)
}

export const COPY_NOTE: Record<ExportFormat, string> = {
  react: 'Componente do fundo, pronto para usar.',
  css: 'CSS do fundo com os valores do estúdio.',
  tailwind: 'Classes do Tailwind 4 e o CSS complementar.',
  svg: 'SVG do fundo, sem movimento.',
}
