/**
 * Generates every brand artefact from the single sources of truth:
 *   brand/geometry.ts      → brand/logo/*.svg, brand/icons/*.svg, public/*.svg
 *   brand/tokens/source.ts → brand/tokens/{colors,typography,design-tokens,tailwind}.css + tokens.json
 *
 * Run with: npm run brand. With --check it writes nothing and fails when a
 * generated file is out of date with its source (part of npm run verify).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  MARK_BODY_PATH,
  MARK_BODY_PATH_SMALL,
  MARK_ACCENT_PATH,
  MARK_ACCENT_PATH_SMALL,
  SYMBOL_VIEWBOX,
  WORDMARK_HEIGHT,
  WORDMARK_PATH,
  WORDMARK_WIDTH,
} from '../brand/geometry'
import {
  borders,
  colorTokenMeta,
  colorTokenNames,
  colors,
  controlSizes,
  elevation,
  fonts,
  logoColors,
  motion,
  opacity,
  radius,
  shadows,
  spaceScale,
  spaceUnit,
  syntax,
  syntaxTokenNames,
  tracking,
  typeScale,
  zIndex,
} from '../brand/tokens/source'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const check = process.argv.includes('--check')
const stale: string[] = []
const lf = (text: string) => text.replace(/\r\n/g, '\n')
const out = (rel: string, content: string) => {
  const file = join(root, rel)
  if (check) {
    if (!existsSync(file) || lf(readFileSync(file, 'utf8')) !== lf(content)) stale.push(rel)
    return
  }
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
  console.log('  ✓', rel)
}

/* ------------------------------------------------------------------------ */
/* Logos                                                                     */
/* ------------------------------------------------------------------------ */

interface Palette {
  ring: string
  stylus: string
  word: string
}

const palettes = {
  /** Full colour for light backgrounds. */
  color: { ring: logoColors.ink, stylus: logoColors.blueOnLight, word: logoColors.ink },
  /** Full colour for dark backgrounds. */
  inverse: { ring: logoColors.papyrus, stylus: logoColors.blueOnDark, word: logoColors.papyrus },
  /** Single colour, dark ink — for light backgrounds, print, fax-grade output. */
  'mono-dark': { ring: logoColors.ink, stylus: logoColors.ink, word: logoColors.ink },
  /** Single colour, white — for dark and photographic backgrounds. */
  'mono-light': { ring: logoColors.white, stylus: logoColors.white, word: logoColors.white },
} satisfies Record<string, Palette>

const svgDoc = (viewBox: string, w: number, h: number, title: string, body: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}" width="${w}" height="${h}" role="img" aria-label="${title}">\n  <title>${title}</title>\n${body}\n</svg>\n`

const symbolBody = (p: Palette, indent = '  ') =>
  // The stylus is painted first; its root sits inside the ring stroke, so the
  // ring covers the joint and the seam follows the inner circle exactly.
  `${indent}<path fill="${p.stylus}" d="${MARK_ACCENT_PATH}"/>\n${indent}<path fill="${p.ring}" fill-rule="evenodd" d="${MARK_BODY_PATH}"/>`

const wordmarkBody = (p: Palette, indent = '  ') =>
  `${indent}<path fill="${p.word}" fill-rule="evenodd" d="${WORDMARK_PATH}"/>`

// Horizontal lockup: symbol 34 high, 12 gap, wordmark cap height 20 centred.
const H_SYMBOL = 34
const H_GAP = 12
const H_WIDTH = +(H_SYMBOL + H_GAP + WORDMARK_WIDTH).toFixed(2)
const horizontalBody = (p: Palette) =>
  `  <g transform="scale(${H_SYMBOL / 28})">\n${symbolBody(p, '    ')}\n  </g>\n  <g transform="translate(${H_SYMBOL + H_GAP} 7)">\n${wordmarkBody(p, '    ')}\n  </g>`

// Vertical lockup: symbol 56 centred above the wordmark, 14 gap.
const V_SYMBOL = 56
const V_GAP = 14
const V_HEIGHT = +(V_SYMBOL + V_GAP + WORDMARK_HEIGHT).toFixed(2)
const verticalBody = (p: Palette) =>
  `  <g transform="translate(${(WORDMARK_WIDTH - V_SYMBOL) / 2} 0) scale(${V_SYMBOL / 28})">\n${symbolBody(p, '    ')}\n  </g>\n  <g transform="translate(0 ${V_SYMBOL + V_GAP + 0.6})">\n${wordmarkBody(p, '    ')}\n  </g>`

function generateLogos() {
  console.log('Logos')
  for (const [name, p] of Object.entries(palettes)) {
    const suffix = name === 'color' ? '' : `-${name}`
    out(`brand/logo/thoth-symbol${suffix}.svg`, svgDoc(SYMBOL_VIEWBOX, 28, 28, 'THOTH', symbolBody(p)))
    out(
      `brand/logo/thoth-horizontal${suffix}.svg`,
      svgDoc(`0 0 ${H_WIDTH} ${H_SYMBOL}`, H_WIDTH, H_SYMBOL, 'THOTH', horizontalBody(p)),
    )
    out(
      `brand/logo/thoth-vertical${suffix}.svg`,
      svgDoc(`0 0 ${WORDMARK_WIDTH} ${V_HEIGHT}`, WORDMARK_WIDTH, V_HEIGHT, 'THOTH', verticalBody(p)),
    )
    out(
      `brand/logo/thoth-wordmark${suffix}.svg`,
      svgDoc(`0 -0.6 ${WORDMARK_WIDTH} ${WORDMARK_HEIGHT}`, WORDMARK_WIDTH, WORDMARK_HEIGHT, 'THOTH', wordmarkBody(p)),
    )
  }

  // On-colour: white mark on an Egyptian Blue field (the field is part of the asset).
  const white = palettes['mono-light']
  const pad = 22
  const w = H_WIDTH + pad * 2
  const h = H_SYMBOL + pad * 2
  out(
    'brand/logo/thoth-on-color.svg',
    svgDoc(
      `0 0 ${w} ${h}`,
      w,
      h,
      'THOTH',
      `  <rect width="${w}" height="${h}" rx="14" fill="${logoColors.blueOnLight}"/>\n  <g transform="translate(${pad} ${pad})">\n${horizontalBody(white)
        .split('\n')
        .map((l) => '  ' + l)
        .join('\n')}\n  </g>`,
    ),
  )
  const sq = 96
  out(
    'brand/logo/thoth-symbol-on-color.svg',
    svgDoc(
      `0 0 ${sq} ${sq}`,
      sq,
      sq,
      'THOTH',
      `  <rect width="${sq}" height="${sq}" rx="22" fill="${logoColors.blueOnLight}"/>\n  <g transform="translate(20 20) scale(${56 / 28})">\n${symbolBody(white, '    ')}\n  </g>`,
    ),
  )
}

/* ------------------------------------------------------------------------ */
/* Icons                                                                     */
/* ------------------------------------------------------------------------ */

function generateIcons() {
  console.log('Icons')
  // Favicon: heavier small-size geometry, adapts to the browser colour scheme.
  const favicon = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${SYMBOL_VIEWBOX}" width="32" height="32">
  <style>.r{fill:${logoColors.ink}}.s{fill:${logoColors.blueOnLight}}@media (prefers-color-scheme:dark){.r{fill:${logoColors.papyrus}}.s{fill:${logoColors.blueOnDark}}}</style>
  <path class="s" d="${MARK_ACCENT_PATH_SMALL}"/>
  <path class="r" fill-rule="evenodd" d="${MARK_BODY_PATH_SMALL}"/>
</svg>
`
  out('brand/icons/favicon.svg', favicon)
  out('public/favicon.svg', favicon)

  // App icon: carbon tile, papyrus ring, Egyptian Blue stylus. 512 grid.
  const tile = (size: number, symbol: number, rx: number) => {
    const offset = (size - symbol) / 2
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
  <rect width="${size}" height="${size}" rx="${rx}" fill="${logoColors.carbon}"/>
  <rect x="1" y="1" width="${size - 2}" height="${size - 2}" rx="${rx - 1}" fill="none" stroke="#FFFFFF" stroke-opacity="0.07" stroke-width="2"/>
  <g transform="translate(${offset} ${offset}) scale(${symbol / 28})">
    <path fill="${logoColors.blueOnDark}" d="${MARK_ACCENT_PATH}"/>
    <path fill="${logoColors.papyrus}" fill-rule="evenodd" d="${MARK_BODY_PATH}"/>
  </g>
</svg>
`
  }
  const appIcon = tile(512, 300, 112)
  out('brand/icons/app-icon.svg', appIcon)
  out('public/icon.svg', appIcon)
  // Maskable: full-bleed square, symbol inside the 80% safe zone.
  const maskable = tile(512, 260, 0)
  out('brand/icons/app-icon-maskable.svg', maskable)
  out('public/icon-maskable.svg', maskable)
}

/* ------------------------------------------------------------------------ */
/* Tokens                                                                    */
/* ------------------------------------------------------------------------ */

const HEADER = `/* Generated by scripts/generate-brand.ts from brand/tokens/source.ts — do not edit by hand. */\n`
const controlLines = Object.entries(controlSizes)
  .map(([k, v]) => `  --spacing-control-${k}: ${v};`)
  .join('\n')

function colorBlock(theme: 'dark' | 'light') {
  const lines = colorTokenNames.map((n) => `  --color-${n}: ${colors[theme][n]};`)
  const sh = Object.entries(shadows[theme]).map(([k, v]) => `  --shadow-${k}: ${v};`)
  const sx = syntaxTokenNames.map((n) => `  --syntax-${n}: ${syntax[theme][n]};`)
  return [`  color-scheme: ${theme};`, ...lines, '', ...sh, '', ...sx].join('\n')
}

function generateTokens() {
  console.log('Tokens')
  out(
    'brand/tokens/colors.css',
    `${HEADER}
/* Dark is the default experience; [data-theme] can scope either theme to any subtree. */
:root,
[data-theme='dark'] {
${colorBlock('dark')}
}

[data-theme='light'] {
${colorBlock('light')}
}
`,
  )

  const type = Object.entries(typeScale)
    .map(
      ([k, v]) =>
        `  --text-${k}: ${v.size};\n  --text-${k}--line-height: ${v.lineHeight};\n  --text-${k}--letter-spacing: ${v.tracking};`,
    )
    .join('\n')
  const tr = Object.entries(tracking)
    .map(([k, v]) => `  --tracking-${k}: ${v};`)
    .join('\n')
  out(
    'brand/tokens/typography.css',
    `${HEADER}
:root {
  --font-sans: ${fonts.sans};
  --font-mono: ${fonts.mono};

${type}

  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

${tr}
}
`,
  )

  const rad = Object.entries(radius)
    .map(([k, v]) => `  --radius-${k}: ${v};`)
    .join('\n')
  const dur = Object.entries(motion.duration)
    .map(([k, v]) => `  --duration-${k}: ${v};`)
    .join('\n')
  const ease = Object.entries(motion.easing)
    .map(([k, v]) => `  --ease-${k}: ${v};`)
    .join('\n')
  const z = Object.entries(zIndex)
    .map(([k, v]) => `  --z-${k}: ${v};`)
    .join('\n')
  const op = Object.entries(opacity)
    .map(([k, v]) => `  --opacity-${k}: ${v};`)
    .join('\n')
  const br = Object.entries(borders)
    .map(([k, v]) => `  --border-${k}: ${v};`)
    .join('\n')

  out(
    'brand/tokens/design-tokens.css',
    `${HEADER}
@import './colors.css';
@import './typography.css';

:root {
  /* Space — 4px unit. Spacing step n = n × unit. */
  --spacing: ${spaceUnit};

  /* Control heights */
${controlLines}

  /* Shape */
${rad}

  /* Borders */
${br}

  /* Opacity */
${op}

  /* Motion */
${dur}
${ease}

  /* Layering */
${z}

  /* Layout */
  --layout-sidebar: 248px;
  --layout-sidebar-collapsed: 60px;
  --layout-header: 52px;
  --layout-content-max: 1320px;
}
`,
  )

  // Tailwind registration: declares the token keys so utilities exist
  // (bg-surface, text-fg-muted, rounded-lg, shadow-md, ease-emphasized …).
  // Default palettes are reset — only brand colours are available.
  const twColors = colorTokenNames.map((n) => `  --color-${n}: ${colors.dark[n]};`).join('\n')
  const twType = Object.entries(typeScale)
    .map(
      ([k, v]) =>
        `  --text-${k}: ${v.size};\n  --text-${k}--line-height: ${v.lineHeight};\n  --text-${k}--letter-spacing: ${v.tracking};`,
    )
    .join('\n')
  const twShadow = Object.entries(shadows.dark)
    .map(([k, v]) => `  --shadow-${k}: ${v};`)
    .join('\n')
  out(
    'brand/tokens/tailwind.css',
    `${HEADER}
/* Registers brand tokens with Tailwind CSS 4. Runtime values come from design-tokens.css. */
@theme {
  --color-*: initial;
  --color-white: #ffffff;
  --color-black: #000000;
${twColors}

  --font-sans: ${fonts.sans};
  --font-mono: ${fonts.mono};

  --text-*: initial;
${twType}

${tr}

  --spacing: ${spaceUnit};
${controlLines}

${rad}

  --shadow-*: initial;
${twShadow}

${ease}
}
`,
  )

  const json = {
    $schema: 'https://thoth.local/tokens.schema.json',
    name: 'THOTH',
    color: Object.fromEntries(
      colorTokenNames.map((n) => [
        n,
        { ...colorTokenMeta[n], dark: colors.dark[n], light: colors.light[n] },
      ]),
    ),
    typography: { fonts, scale: typeScale, tracking },
    spacing: { unit: spaceUnit, scale: spaceScale, controls: controlSizes },
    radius,
    shadows,
    borders,
    opacity,
    motion,
    elevation,
    zIndex,
  }
  out('brand/tokens/tokens.json', JSON.stringify(json, null, 2) + '\n')
}

/** The app manifest keeps its own text; only the colours come from the tokens (dark is the default theme). */
function generateManifest() {
  console.log('Manifest')
  const rel = 'public/manifest.webmanifest'
  const current = readFileSync(join(root, rel), 'utf8').replace(/\r\n/g, '\n')
  const next = current
    .replace(/("background_color":\s*")#[0-9A-Fa-f]{6}(")/, `$1${colors.dark.background}$2`)
    .replace(/("theme_color":\s*")#[0-9A-Fa-f]{6}(")/, `$1${colors.dark.background}$2`)
  out(rel, next)
}

if (check) console.log = () => {}
generateLogos()
generateIcons()
generateTokens()
generateManifest()
if (check) {
  if (stale.length) {
    console.error(`Arquivos de marca desatualizados em relação à fonte (rode npm run brand):\n  ${stale.join('\n  ')}`)
    process.exit(1)
  }
  process.stdout.write('Marca: arquivos gerados em dia com brand/geometry.ts e brand/tokens/source.ts.\n')
} else console.log('Done.')
