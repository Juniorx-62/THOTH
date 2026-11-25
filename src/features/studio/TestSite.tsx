import type { CSSProperties, ReactNode } from 'react'
import { FlowShader } from './FlowShader'
import { GlslShader } from './GlslShader'
import { buildCss, textColor, type StudioState } from './model'

/** The background itself: the CSS kinds as a styled box, the shader as a canvas. Fills its parent. */
export function Backdrop({ state, paused = false, onGlslError }: { state: StudioState; paused?: boolean; onGlslError?: (message: string) => void }) {
  if (state.kind === 'glsl') {
    return (
      <div className="absolute inset-0 -z-10">
        <GlslShader source={state.glsl} colors={state.stops.map((s) => s.color)} speed={state.speed} grain={state.grain} paused={paused} onError={onGlslError} />
      </div>
    )
  }
  if (state.kind === 'shader') {
    return (
      <div className="absolute inset-0 -z-10">
        <FlowShader colors={[...state.stops].sort((a, b) => a.at - b.at).map((s) => s.color)} speed={state.speed} scale={state.scale} warp={state.warp} grain={state.grain} paused={paused} />
      </div>
    )
  }
  const css = buildCss(state, '.studio-bg')
  return (
    <>
      <style>{paused ? `${css}\n.studio-bg { animation-play-state: paused; }` : css}</style>
      {/* The generated CSS sets position: relative on the class, so the layer sits inside a container that is absolute. */}
      <div aria-hidden className="absolute inset-0 -z-10">
        <div className="studio-bg size-full" />
      </div>
    </>
  )
}

const inverse = (c: string) => (c === '#ffffff' ? '#0b0b12' : '#ffffff')

function Button({ children, solid, ink }: { children: ReactNode; solid?: boolean; ink: string }) {
  const style: CSSProperties = solid ? { background: ink, color: inverse(ink) } : { border: `1px solid color-mix(in srgb, ${ink} 40%, transparent)`, color: ink }
  return (
    <span className="inline-flex h-10 items-center rounded-full px-5 text-sm font-medium" style={style}>
      {children}
    </span>
  )
}

function Card({ ink, children }: { ink: string; children: ReactNode }) {
  return (
    <div className="rounded-2xl p-4 backdrop-blur-md" style={{ background: `color-mix(in srgb, ${ink} 10%, transparent)`, border: `1px solid color-mix(in srgb, ${ink} 18%, transparent)` }}>
      {children}
    </div>
  )
}

const COPY = {
  saas: { brand: 'Aurora', eyebrow: 'Novo · versão 2.0', title: 'Relatórios que se escrevem sozinhos', text: 'Conecte suas fontes e receba o resumo da semana toda segunda, sem planilha.', primary: 'Começar grátis', secondary: 'Ver demonstração', cards: ['Conecta em minutos', 'Alertas que importam', 'Equipe inteira junta'] },
  loja: { brand: 'Casa Nova', eyebrow: 'Coleção de verão', title: 'Peças leves para dias longos', text: 'Algodão orgânico e frete grátis acima de R$ 199.', primary: 'Ver coleção', secondary: 'Mais vendidos', cards: ['Camiseta Essencial · R$ 89', 'Calça Linho · R$ 189', 'Bolsa Tecido · R$ 129', 'Boné Sol · R$ 59'] },
  portfolio: { brand: 'Estúdio Lume', eyebrow: 'Design e movimento', title: 'Marcas e produtos com personalidade', text: 'Identidade, interface e animação para quem quer ser lembrado.', primary: 'Ver trabalhos', secondary: 'Falar conosco', cards: ['Banco Verde · identidade', 'Voa · aplicativo', 'Café Sol · embalagem'] },
}

/**
 * A small test site laid over the background: bar, hero, buttons and cards in
 * translucent glass, to judge the background with real text on it. "vazio"
 * shows the background alone.
 */
export function TestSite({ state, paused, onGlslError }: { state: StudioState; paused?: boolean; onGlslError?: (message: string) => void }) {
  const ink = textColor(state)
  const copy = state.site === 'vazio' ? null : COPY[state.site]
  return (
    <div className="@container relative isolate size-full overflow-hidden" style={{ color: ink }}>
      <Backdrop state={state} paused={paused} onGlslError={onGlslError} />
      {copy && (
        <div className="flex size-full flex-col overflow-y-auto px-[5cqw] py-[3cqw]">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold tracking-tight">{copy.brand}</span>
            <nav aria-hidden className="hidden items-center gap-6 text-sm opacity-80 @xl:flex">
              <span>Produto</span>
              <span>Preços</span>
              <span>Blog</span>
            </nav>
            <Button ink={ink}>Entrar</Button>
          </div>
          <div className="mx-auto flex max-w-2xl flex-1 flex-col items-center justify-center gap-5 py-10 text-center">
            <span className="rounded-full px-3 py-1 text-xs" style={{ border: `1px solid color-mix(in srgb, ${ink} 30%, transparent)` }}>
              {copy.eyebrow}
            </span>
            <h2 className="text-balance text-[clamp(1.75rem,6cqw,3.5rem)] leading-[1.05] font-semibold tracking-tight">{copy.title}</h2>
            <p className="max-w-lg text-pretty text-[clamp(0.9rem,1.8cqw,1.125rem)] opacity-85">{copy.text}</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button ink={ink} solid>
                {copy.primary}
              </Button>
              <Button ink={ink}>{copy.secondary}</Button>
            </div>
          </div>
          <div className="grid gap-3 @xl:grid-cols-3 @4xl:grid-cols-4">
            {copy.cards.map((c) => (
              <Card key={c} ink={ink}>
                <p className="text-sm font-medium">{c}</p>
                <p className="mt-1 text-xs opacity-75">Texto de exemplo sobre o fundo, para ver a leitura.</p>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
