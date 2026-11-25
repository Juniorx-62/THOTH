import { useEffect, useRef, useState } from 'react'
import { Reveal, useScrollVar } from './kit'

/*
 * Zênite: agência de marketing com fundo em WebGL. Réplica do desenho e do
 * comportamento do template "ZEN, customizable WebGL shader agency" (21st.dev):
 * fundo preto com uma mancha verde-neon gerada por shader que acompanha o ponteiro,
 * título gigante em caixa alta, parágrafo "sobre" que acende letra por letra com a
 * rolagem, faixa de serviços em movimento contínuo e lista de serviços que abre.
 * O shader, o texto e o código são próprios.
 */
const GREEN = '#9bff3c'
const BG = '#050505'

const FRAG = `precision mediump float;
uniform vec2 r; uniform float t; uniform vec2 m;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){
  vec2 uv=gl_FragCoord.xy/r; vec2 p=(uv-.5)*vec2(r.x/r.y,1.);
  float a=n(p*2.2+vec2(t*.12,-t*.08))+.5*n(p*4.5-vec2(t*.1,t*.14));
  vec2 c=(m-.5)*vec2(r.x/r.y,1.);
  float d=length(p-c*.6-vec2(0.,-.22));
  float blob=smoothstep(.62,.0,d+.32*a-.16);
  float rim=smoothstep(.0,.5,blob)*(1.-smoothstep(.5,1.,blob));
  vec3 col=vec3(.04,.09,.02)*a+vec3(.45,1.,.12)*blob*.55+vec3(.7,1.,.5)*rim*.25;
  col+=vec3(.02,.0,.05)*smoothstep(.9,.0,length(p+vec2(.5,.4)));
  gl_FragColor=vec4(col,1.);
}`

function Shader() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, powerPreference: 'low-power' })
    if (!gl) return
    const sh = (type: number, src: string) => {
      const s = gl.createShader(type)!
      gl.shaderSource(s, src)
      gl.compileShader(s)
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'))
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const loc = gl.getAttribLocation(prog, 'a')
    gl.enableVertexAttribArray(loc)
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
    const ur = gl.getUniformLocation(prog, 'r')
    const ut = gl.getUniformLocation(prog, 't')
    const um = gl.getUniformLocation(prog, 'm')
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!canvas.closest('[inert]')
    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 }
    let raf = 0
    let visible = true
    const draw = (ms: number) => {
      const w = Math.max(2, Math.floor(canvas.clientWidth / 2))
      const hgt = Math.max(2, Math.floor(canvas.clientHeight / 2))
      if (canvas.width !== w || canvas.height !== hgt) {
        canvas.width = w
        canvas.height = hgt
        gl.viewport(0, 0, w, hgt)
      }
      mouse.x += (mouse.tx - mouse.x) * 0.05
      mouse.y += (mouse.ty - mouse.y) * 0.05
      gl.uniform2f(ur, w, hgt)
      gl.uniform1f(ut, still ? 4 : ms / 1000)
      gl.uniform2f(um, mouse.x, mouse.y)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      if (!still && visible) raf = requestAnimationFrame(draw)
    }
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.tx = (e.clientX - r.left) / r.width
      mouse.ty = 1 - (e.clientY - r.top) / r.height
    }
    const io = new IntersectionObserver(([e]) => {
      visible = !!e?.isIntersecting
      if (visible && !still) raf = requestAnimationFrame(draw)
    })
    io.observe(canvas)
    window.addEventListener('pointermove', move)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      window.removeEventListener('pointermove', move)
      // Free the program but keep the context: React may mount this effect twice on the same canvas.
      gl.deleteProgram(prog)
      gl.deleteBuffer(buf)
    }
  }, [])
  return <canvas ref={ref} aria-hidden className="absolute inset-0 size-full" />
}

const SOBRE = 'A ZÊNITE cria uma direção clara para marcas, um posicionamento digital forte e uma estratégia de crescimento que une ideia, sistema e resultado.'

/** Each letter lights up as the paragraph rises through the screen. */
function Acende({ texto }: { texto: string }) {
  const ref = useScrollVar<HTMLParagraphElement>(1.1, 1)
  const total = texto.length
  return (
    <p ref={ref} aria-label={texto} className="text-[clamp(1.5rem,4.2cqw,3.2rem)] leading-[1.15] font-medium tracking-tight uppercase [--p:0]">
      {Array.from(texto).map((ch, i) => (
        <span key={i} aria-hidden style={{ opacity: `clamp(.16, calc((var(--p) * 1.6 - ${(i / total).toFixed(3)}) * 6), 1)` }}>{ch}</span>
      ))}
    </p>
  )
}

const FAIXA = ['Marca e identidade', 'Design de sites e UX', 'Estratégia de campanha', 'Criação de conteúdo', 'Gestão de redes sociais', 'Foto e vídeo', 'Roteiro e redação']
const SERVICOS = [
  ['Redes sociais', 'Análise de mercado e concorrentes, estratégia para cada rede, planejamento editorial, reels e stories, publicação e gestão da comunicação.'],
  ['Marca e identidade', 'Posicionamento, nome, sistema visual e manual de uso. Entregamos a marca pronta para aplicar em qualquer lugar.'],
  ['Sites e produto digital', 'Design de interface e desenvolvimento de sites rápidos, com medição de resultado desde o primeiro dia.'],
  ['Foto e vídeo', 'Produção própria em estúdio e em campo, com roteiro, direção e edição em formatos para cada canal.'],
]

export default function Zenite() {
  const [aberto, setAberto] = useState<number | null>(0)
  return (
    <div className="@container w-full font-sans" style={{ background: BG, color: '#fff' }}>
      <section className="relative isolate min-h-[100svh] overflow-hidden">
        <Shader />
        <header className="relative z-10 flex items-center justify-between px-[4cqw] py-5">
          <span className="text-2xl font-black tracking-[-0.08em]" style={{ color: GREEN }}>ZÊNITE</span>
          <nav aria-label="Principal" className="hidden gap-8 text-sm text-white/70 @2xl:flex"><a href="#sobre">Sobre</a><a href="#servicos">Serviços</a><a href="#contato">Contato</a></nav>
          <a href="#contato" className="rounded-full border border-white/25 px-4 py-2 text-xs backdrop-blur">Falar com a gente</a>
        </header>
        <div className="relative z-10 flex min-h-[calc(100svh-5rem)] flex-col justify-end px-[4cqw] pb-[6cqw]">
          <Reveal>
            <h1 className="max-w-[16ch] text-[clamp(2.6rem,10.5cqw,9rem)] leading-[0.9] font-black tracking-[-0.04em] uppercase">Ideias feitas para se mover.</h1>
            <p className="mt-6 max-w-md text-base text-white/70">Da estratégia ao conteúdo, construímos marcas modernas com clareza, velocidade e impacto.</p>
            <a href="#contato" className="mt-8 inline-block rounded-full px-6 py-3 text-sm font-semibold text-black" style={{ background: GREEN }}>Começar a crescer</a>
          </Reveal>
        </div>
      </section>

      <section id="sobre" className="px-[4cqw] py-[12cqw]">
        <p className="mb-8 text-xs tracking-[0.2em] text-white/50 uppercase">Sobre nós</p>
        <div className="max-w-5xl"><Acende texto={SOBRE} /></div>
      </section>

      <div aria-hidden className="overflow-hidden border-y border-white/15 py-5">
        <div className="flex w-max gap-10 whitespace-nowrap motion-safe:animate-[zenite-faixa_38s_linear_infinite]">
          {[...FAIXA, ...FAIXA].map((s, i) => (
            <span key={i} className="flex items-center gap-10 text-[clamp(1.2rem,2.6cqw,2rem)] font-semibold uppercase">{s}<i className="size-2 rounded-full" style={{ background: GREEN }} /></span>
          ))}
        </div>
      </div>
      <style>{'@keyframes zenite-faixa{to{transform:translateX(-50%)}}'}</style>

      <section id="servicos" className="px-[4cqw] py-[10cqw]">
        <h2 className="max-w-xl text-[clamp(1.8rem,4cqw,3rem)] leading-tight font-bold tracking-tight">Tudo o que a sua marca precisa para ter clareza, posicionamento e crescimento estável.</h2>
        <ul className="mt-12 border-t border-white/15">
          {SERVICOS.map(([t, d], i) => (
            <li key={t} className="border-b border-white/15">
              <h3>
                <button type="button" aria-expanded={aberto === i} onClick={() => setAberto(aberto === i ? null : i)} className="flex w-full items-center justify-between gap-4 py-6 text-left text-[clamp(1.4rem,3.4cqw,2.6rem)] font-bold uppercase outline-none transition-colors hover:text-[#9bff3c] focus-visible:text-[#9bff3c]">
                  <span><span className="mr-4 font-mono text-sm text-white/40">0{i + 1}</span>{t}</span>
                  <span aria-hidden className="text-3xl transition-transform" style={{ transform: aberto === i ? 'rotate(45deg)' : 'none' }}>+</span>
                </button>
              </h3>
              <div className="grid transition-[grid-template-rows] duration-300 motion-reduce:transition-none" style={{ gridTemplateRows: aberto === i ? '1fr' : '0fr' }}>
                <p className="overflow-hidden text-white/65"><span className="block max-w-xl pb-6">{d}</span></p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <footer id="contato" className="px-[4cqw] pt-[6cqw] pb-10">
        <p className="text-[clamp(2rem,8cqw,6.5rem)] leading-[0.95] font-black tracking-[-0.04em] uppercase">Vamos <span style={{ color: GREEN }}>conversar?</span></p>
        <div className="mt-8 flex flex-wrap justify-between gap-4 text-sm text-white/60"><a href="#topo" className="underline underline-offset-4">ola@zenite.example</a><span>© 2026 Zênite · modelo de demonstração</span></div>
      </footer>
    </div>
  )
}
