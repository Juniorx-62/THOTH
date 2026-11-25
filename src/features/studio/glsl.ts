/**
 * Pure helpers for the "Shader em código" kind: reading the compiler's log into
 * lines, splitting the source into highlight tokens and the example shaders.
 * No DOM, so it runs under node:test.
 */

export interface GlslError {
  /** 1-based line of the source, or 0 when the log gives none. */
  line: number
  message: string
}

/**
 * The compiler's log as a list of errors. Browsers print lines like
 * `ERROR: 0:12: 'x' : undeclared identifier` (ANGLE) or `0:12(5): error: ...` (Mesa).
 */
export function parseGlslErrors(log: string): GlslError[] {
  const out: GlslError[] = []
  for (const raw of log.split('\n')) {
    const text = raw.replace(/\0/g, '').trim()
    if (!text) continue
    const angle = /^(?:ERROR|WARNING):\s*\d+:(\d+):\s*(.*)$/i.exec(text)
    const mesa = /^\d+:(\d+)(?:\(\d+\))?:\s*(?:error|warning):?\s*(.*)$/i.exec(text)
    const hit = angle ?? mesa
    if (hit) out.push({ line: Number(hit[1]), message: hit[2]!.trim() })
    else if (!/^ERROR: \d+ compilation errors?/i.test(text)) out.push({ line: 0, message: text.replace(/^ERROR:\s*/i, '') })
  }
  return out
}

/** The lines the editor marks (1-based, unique, inside the source). */
export const errorLines = (errors: GlslError[], source: string) => {
  const total = source.split('\n').length
  return [...new Set(errors.map((e) => e.line).filter((l) => l >= 1 && l <= total))]
}

export type GlslTokenClass = 'tok-keyword' | 'tok-type' | 'tok-function' | 'tok-number' | 'tok-comment' | 'tok-variable' | 'tok-operator'
export interface GlslToken {
  from: number
  to: number
  cls: GlslTokenClass
}

const KEYWORDS = new Set('if else for while do break continue return discard struct const uniform varying attribute in out inout precision highp mediump lowp true false'.split(' '))
const TYPES = new Set('void bool int uint float vec2 vec3 vec4 ivec2 ivec3 ivec4 bvec2 bvec3 bvec4 mat2 mat3 mat4 sampler2D samplerCube'.split(' '))
const BUILTINS = new Set(
  'radians degrees sin cos tan asin acos atan pow exp log exp2 log2 sqrt inversesqrt abs sign floor ceil fract mod min max clamp mix step smoothstep length distance dot cross normalize reflect refract texture2D'.split(' '),
)

const TOKEN = /(\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$))|(#[ \t]*\w+[^\n]*)|(\b(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?\b)|(\b[A-Za-z_]\w*\b)|(gl_\w+)/g

/** Highlight tokens of a GLSL ES 1.00 source, in order, with offsets into the text. */
export function glslTokens(text: string): GlslToken[] {
  const out: GlslToken[] = []
  for (const m of text.matchAll(TOKEN)) {
    const from = m.index!
    const to = from + m[0].length
    if (m[1]) out.push({ from, to, cls: 'tok-comment' })
    else if (m[2]) out.push({ from, to, cls: 'tok-keyword' })
    else if (m[3]) out.push({ from, to, cls: 'tok-number' })
    else if (m[5]) out.push({ from, to, cls: 'tok-variable' })
    else {
      const w = m[4]!
      if (KEYWORDS.has(w)) out.push({ from, to, cls: 'tok-keyword' })
      else if (TYPES.has(w)) out.push({ from, to, cls: 'tok-type' })
      else if (BUILTINS.has(w)) out.push({ from, to, cls: 'tok-function' })
      else if (/^u_[a-z0-9_]+$/i.test(w)) out.push({ from, to, cls: 'tok-variable' })
    }
  }
  return out
}

/** The uniforms every shader of the studio receives (and the exported component keeps). */
export const GLSL_UNIFORMS: Array<{ name: string; type: string; doc: string }> = [
  { name: 'u_res', type: 'vec2', doc: 'tamanho do desenho, em pixels' },
  { name: 'u_time', type: 'float', doc: 'tempo em segundos, já com a velocidade' },
  { name: 'u_mouse', type: 'vec2', doc: 'ponteiro em pixels (origem embaixo à esquerda, como gl_FragCoord), suavizado' },
  { name: 'u_grain', type: 'float', doc: 'granulado, de 0 a 0.3' },
  { name: 'u_c0', type: 'vec3', doc: 'cores do estúdio, em ordem: u_c0 a u_c3' },
]

const HEADER = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

// Disponíveis: u_res (px), u_time (s), u_mouse (px, suavizado), u_grain (0 a 0.3)
// e as quatro cores do estúdio u_c0 a u_c3.
uniform vec2 u_res, u_mouse;
uniform float u_time, u_grain;
uniform vec3 u_c0, u_c1, u_c2, u_c3;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
`

const ramp = `vec3 ramp(float k) {
  vec3 col = mix(u_c0, u_c1, smoothstep(0.0, 1.0, k));
  col = mix(col, u_c2, smoothstep(1.0, 2.0, k));
  return mix(col, u_c3, smoothstep(2.0, 3.0, k));
}
`

export const GLSL_EXAMPLES: Array<{ name: string; source: string }> = [
  {
    name: 'Ondas',
    source: `${HEADER}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float t = u_time;
  float w = sin(uv.x * 6.0 + t) + sin(uv.y * 8.0 - t * 1.3) + sin((uv.x + uv.y) * 5.0 + t * 0.7);
  float k = clamp(w / 6.0 + 0.5, 0.0, 1.0) * 3.0;
  vec3 col = mix(u_c0, u_c1, smoothstep(0.0, 1.0, k));
  col = mix(col, u_c2, smoothstep(1.0, 2.0, k));
  col = mix(col, u_c3, smoothstep(2.0, 3.0, k));
  col += (hash(gl_FragCoord.xy + t) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}
`,
  },
  {
    name: 'Lanterna (segue o mouse)',
    source: `${HEADER}${ramp}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res;
  float aspect = u_res.x / u_res.y;
  vec2 d = (gl_FragCoord.xy - u_mouse) / u_res.y;
  float glow = exp(-dot(d, d) * 9.0);
  float drift = 0.5 + 0.5 * sin(uv.x * 3.0 + u_time) * cos(uv.y * 3.0 - u_time * 0.8);
  float k = clamp(glow * 1.0 + drift * 0.45, 0.0, 1.0) * 3.0;
  vec3 col = ramp(k);
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}
`,
  },
  {
    name: 'Anéis',
    source: `${HEADER}${ramp}
void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float r = length(p);
  float rings = 0.5 + 0.5 * sin(r * 24.0 - u_time * 2.0);
  float k = clamp(rings * (1.0 - r * 0.9), 0.0, 1.0) * 3.0;
  vec3 col = ramp(k);
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}
`,
  },
  {
    name: 'Grade de pontos',
    source: `${HEADER}${ramp}
void main() {
  vec2 uv = gl_FragCoord.xy / u_res.y;
  vec2 cell = fract(uv * 18.0) - 0.5;
  vec2 id = floor(uv * 18.0);
  float pulse = 0.5 + 0.5 * sin(u_time * 2.0 + id.x * 0.6 + id.y * 0.4);
  float dotMask = smoothstep(0.34, 0.28, length(cell) / (0.4 + 0.5 * pulse));
  float k = (0.2 + 0.8 * dotMask * pulse) * 3.0;
  vec3 col = ramp(k);
  col += (hash(gl_FragCoord.xy + u_time) - 0.5) * u_grain;
  gl_FragColor = vec4(col, 1.0);
}
`,
  },
]
