import { useSceneChrome } from '../scene-mode'

/*
 * Pieces of the demo scenes (lab only): the THOTH logo, a face pile with real
 * portraits and the copy of a hero in miniature. Sizes use container query
 * units (cqw) so the scene reads the same in a gallery card and on the page.
 */

const RING = 'M14 1.5a12.5 12.5 0 1 1 0 25a12.5 12.5 0 0 1 0-25Zm0 4.5a8 8 0 1 0 0 16a8 8 0 0 0 0-16Z'
const STYLUS = 'M23.5 11.75V16.25H15C11.8 16.25 9.55 16.62 7.95 17.35C8.85 13.8 11.4 11.75 15 11.75Z'
const T = (x: number) => `M${x} 0h17v3.2h-6.9V20h-3.2V3.2H${x}Z`
const H = (x: number) => `M${x} 0h3.2v8.45h10V0h3.2v20h-3.2v-8.45h-10V20H${x}Z`
const O = (cx: number) => `M${cx} -0.6a10.6 10.6 0 1 1 0 21.2a10.6 10.6 0 0 1 0-21.2Zm0 3.35a7.25 7.25 0 1 0 0 14.5a7.25 7.25 0 0 0 0-14.5Z`
const WORDMARK = [T(0), H(20.8), O(52.4), T(66.4), H(87.2)].join('')

export function ThothSymbolMini({ size = 14 }: { size?: number }) {
  return (
    <svg viewBox="0 0 28 28" width={size} height={size} aria-hidden className="shrink-0">
      <path d={STYLUS} className="fill-primary-emphasis" />
      <path d={RING} fillRule="evenodd" className="fill-current" />
    </svg>
  )
}

/** The official THOTH logo: symbol and wordmark. */
export function ThothLockup() {
  return (
    <span className="inline-flex items-center gap-[1.4cqw] text-fg">
      <svg viewBox="0 0 28 28" aria-hidden className="size-[4.6cqw] shrink-0">
        <path d={STYLUS} className="fill-primary-emphasis" />
        <path d={RING} fillRule="evenodd" className="fill-current" />
      </svg>
      <svg viewBox="0 -0.6 103.6 21.2" aria-hidden className="h-[2.6cqw] w-auto shrink-0">
        <path d={WORDMARK} fillRule="evenodd" className="fill-current" />
      </svg>
    </span>
  )
}

const FACES = ['retrato-ana', 'retrato-rafael', 'retrato-clara', 'retrato-caio']

export interface HeroCopyProps {
  eyebrow?: string
  title?: string
  text?: string
  primary?: string
  secondary?: string
}

/**
 * The text of a landing hero in miniature: a top bar with the logo, a headline
 * with two buttons and a line of social proof with real portraits. Decoration
 * for the preview, so it ignores the pointer.
 */
export function HeroCopy(props: HeroCopyProps) {
  const chrome = useSceneChrome()
  // A piece made to judge an effect can take the text away, or dress it with another page's copy.
  if (chrome.copy === false) return null
  const {
    eyebrow = 'Edição 2027',
    title = 'Interfaces que se movem com você',
    text = 'Componentes prontos, com código para copiar.',
    primary = 'Começar agora',
    secondary = 'Ver código',
  } = { ...props, ...chrome.copy }
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 flex flex-col px-[4.5cqw] py-[3.6cqw] text-fg">
      <div className="flex items-center justify-between">
        <ThothLockup />
        <div className="flex items-center gap-[3cqw] text-[2.3cqw] font-medium text-fg/80">
          <span>Produto</span>
          <span>Preços</span>
          <span>Blog</span>
          <span className="rounded-full bg-fg/10 px-[2.2cqw] py-[0.9cqw] text-fg ring-1 ring-fg/15">Entrar</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col items-center justify-center gap-[1.8cqw] text-center">
        <span className="inline-flex items-center gap-[1.2cqw] rounded-full bg-fg/10 px-[2.4cqw] py-[0.9cqw] text-[2.1cqw] font-medium tracking-wide text-fg ring-1 ring-fg/15">
          <ThothSymbolMini size={9} /> {eyebrow}
        </span>
        <p className="m-0 max-w-[80%] text-[7.4cqw] leading-[1.05] font-semibold tracking-tight text-balance text-fg">{title}</p>
        <p className="m-0 max-w-[70%] text-[2.7cqw] leading-snug text-fg/75">{text}</p>
        <div className="mt-[1cqw] flex items-center gap-[1.6cqw] text-[2.5cqw] font-medium">
          <span className="rounded-full bg-primary px-[3.4cqw] py-[1.5cqw] text-primary-fg shadow-lg">{primary}</span>
          <span className="rounded-full bg-fg/10 px-[3.4cqw] py-[1.5cqw] text-fg ring-1 ring-fg/20">{secondary}</span>
        </div>
      </div>
      <div className="flex items-center justify-center gap-[1.8cqw] text-[2.2cqw] text-fg/75">
        <span className="flex -space-x-[1.2cqw]">
          {FACES.map((f) => (
            <img key={f} src={`/fotos/premium/${f}.webp`} alt="" width={40} height={50} draggable={false} className="size-[5cqw] rounded-full object-cover ring-2 ring-black/50" />
          ))}
        </span>
        <span>★ 4,9 · usado por 2.300 equipes</span>
      </div>
    </div>
  )
}
