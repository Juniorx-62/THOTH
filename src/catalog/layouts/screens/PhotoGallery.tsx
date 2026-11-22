import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowLeft01Icon, ArrowRight01Icon } from '@hugeicons/core-free-icons'
import { AnimatePresence, motion, useReducedMotionConfig, useScroll, useTransform } from 'motion/react'
import { Button } from '../../components/button/Button'
import { Dialog } from '../../components/dialog/Dialog'
import { SegmentedControl } from '../../components/segmented/SegmentedControl'
import { SectionHeading, SectionVariants, cx } from '../sections'

/* Fotos de public/fotos (créditos em public/fotos/CREDITOS.md). */

interface Photo {
  id: string
  src: string
  width: number
  height: number
  alt: string
  title: string
  place: string
  credit: string
}

const photos: Record<string, Photo> = {
  noronha: { id: 'noronha', src: '/fotos/viagens/fernando-de-noronha.webp', width: 1600, height: 900, alt: 'Morro Dois Irmãos visto do mar, em Fernando de Noronha', title: 'Morro Dois Irmãos', place: 'Fernando de Noronha, PE', credit: 'Ze Paulo' },
  lencois: { id: 'lencois', src: '/fotos/viagens/lencois-maranhenses.webp', width: 1600, height: 900, alt: 'Lagoa de água verde entre dunas brancas', title: 'Lagoas entre as dunas', place: 'Lençóis Maranhenses, MA', credit: 'gabriel xu' },
  chapada: { id: 'chapada', src: '/fotos/viagens/chapada-dos-veadeiros.webp', width: 1600, height: 900, alt: 'Cachoeira caindo entre paredões de pedra', title: 'Cachoeira no cerrado', place: 'Chapada dos Veadeiros, GO', credit: 'J. Balla Photography' },
  bonito: { id: 'bonito', src: '/fotos/viagens/bonito.webp', width: 1600, height: 900, alt: 'Rio de água cristalina com o fundo à vista', title: 'Rio de água cristalina', place: 'Bonito, MS', credit: 'Azzedine Rouichi' },
  gramado: { id: 'gramado', src: '/fotos/viagens/gramado.webp', width: 1600, height: 900, alt: 'Lago com pedalinhos em forma de cisne ao entardecer', title: 'Lago ao entardecer', place: 'Gramado, RS', credit: 'Christian Panta' },
  recife: { id: 'recife', src: '/fotos/lugares/recife-mar.webp', width: 1600, height: 400, alt: 'Mar verde e o quebra-mar com esculturas, no Recife', title: 'Quebra-mar e esculturas', place: 'Recife, PE', credit: 'Cristiano Roberto' },
  equipe: { id: 'equipe', src: '/fotos/lugares/equipe-reuniao.webp', width: 960, height: 1080, alt: 'Equipe conversando em volta de uma mesa de madeira', title: 'Roteiro na mesa', place: 'Curitiba, PR', credit: 'Redd Francisco' },
  padaria: { id: 'padaria', src: '/fotos/lugares/padaria-paes.webp', width: 640, height: 360, alt: 'Cesta cheia de pães franceses', title: 'Pão quente de manhã', place: 'Belo Horizonte, MG', credit: 'César Guel' },
  cafe: { id: 'cafe', src: '/fotos/cafe/cafe-coado.webp', width: 1200, height: 900, alt: 'Café sendo passado no coador de pano', title: 'Café passado na hora', place: 'Sul de Minas, MG', credit: 'Jannis Brandt' },
  caneca: { id: 'caneca', src: '/fotos/produtos/caneca.webp', width: 600, height: 450, alt: 'Caneca de cerâmica numa mesa de madeira', title: 'Caneca de cerâmica', place: 'Ateliê em Cunha, SP', credit: 'Annie Spratt' },
  relogio: { id: 'relogio', src: '/fotos/produtos/relogio.webp', width: 600, height: 450, alt: 'Relógio de pulseira de couro', title: 'Relógio de couro', place: 'Loja Maré', credit: 'Jaelynn Castillo' },
  oculos: { id: 'oculos', src: '/fotos/produtos/oculos-de-sol.webp', width: 600, height: 450, alt: 'Óculos de sol de armação dourada', title: 'Óculos de armação dourada', place: 'Loja Maré', credit: 'charlesdeluvio' },
  camiseta: { id: 'camiseta', src: '/fotos/produtos/camiseta-verde-dobrada.webp', width: 1000, height: 1000, alt: 'Camiseta verde-clara dobrada, com ramos de algodão', title: 'Camiseta de algodão', place: 'Loja Maré', credit: 'tian dayong' },
}

const img = (p: Photo, className: string) => (
  <img src={p.src} width={p.width} height={p.height} alt={p.alt} loading="lazy" decoding="async" className={className} />
)

/* ---------------------------------------------------------------------- */
/* 1. Grid with a viewer                                                    */
/* ---------------------------------------------------------------------- */

const gridPhotos = ['bonito', 'chapada', 'noronha', 'gramado', 'lencois', 'equipe', 'padaria', 'recife', 'cafe'].map((id) => photos[id])

/** Grid of nine photos; each opens a viewer with previous, next, ← → and Esc (focus goes back to the photo on screen). */
export function GalleryLightbox() {
  const base = useId()
  const [open, setOpen] = useState(false)
  const [index, setIndex] = useState(0)
  const root = useRef<HTMLElement>(null)
  const thumbs = useRef<Array<HTMLButtonElement | null>>([])
  const current = useRef(0)
  current.current = index
  const photo = gridPhotos[index]
  const go = (step: number) => setIndex((i) => (i + step + gridPhotos.length) % gridPhotos.length)

  useEffect(() => {
    if (!open) return
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  // The Dialog gives focus back to the thumbnail that opened it; after browsing, the one on screen gets it instead.
  useEffect(() => {
    const dialog = root.current?.querySelector('dialog')
    if (!dialog) return
    const onClose = () => thumbs.current[current.current]?.focus()
    dialog.addEventListener('close', onClose)
    return () => dialog.removeEventListener('close', onClose)
  }, [])

  return (
    <section ref={root} aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading id={`${base}-title`} eyebrow="Galeria" title="Viagens pelo Brasil" description="Toque numa foto para ver em tamanho grande. Use as setas do teclado para passar." />
        <ul className="grid gap-5 @xl:grid-cols-2 @3xl:grid-cols-3">
          {gridPhotos.map((p, i) => (
            <li key={p.id}>
              <figure className="m-0 flex flex-col gap-2">
                <button
                  ref={(el) => {
                    thumbs.current[i] = el
                  }}
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => {
                    setIndex(i)
                    setOpen(true)
                  }}
                  className="group overflow-hidden rounded-xl border border-border bg-muted"
                >
                  {img(p, 'aspect-[4/3] w-full object-cover transition-transform duration-300 group-hover:scale-[1.03] motion-reduce:transition-none')}
                </button>
                <figcaption className="flex flex-col">
                  <span className="text-sm font-medium text-fg">{p.title}</span>
                  <span className="text-xs text-fg-muted">{p.place}</span>
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </div>
      <Dialog
        open={open}
        onOpenChange={setOpen}
        size="xl"
        title={photo.title}
        description={`${photo.place} · Foto: ${photo.credit}`}
        footer={
          <div className="flex w-full items-center justify-between gap-3">
            <span aria-live="polite" className="text-sm text-fg-muted tabular-nums">
              {index + 1} de {gridPhotos.length}
            </span>
            <span className="flex gap-2">
              <Button variant="secondary" leftIcon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={() => go(-1)}>
                Anterior
              </Button>
              <Button variant="secondary" rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => go(1)}>
                Próxima
              </Button>
            </span>
          </div>
        }
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.img
            key={photo.src}
            src={photo.src}
            width={photo.width}
            height={photo.height}
            alt={photo.alt}
            decoding="async"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="mx-auto max-h-[60dvh] w-auto max-w-full rounded-lg object-contain"
          />
        </AnimatePresence>
      </Dialog>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 2. Masonry with filters                                                  */
/* ---------------------------------------------------------------------- */

type Filter = 'all' | 'natureza' | 'cidades' | 'objetos'
const masonry: Array<{ photo: Photo; kind: Exclude<Filter, 'all'> }> = [
  { photo: photos.noronha, kind: 'natureza' },
  { photo: photos.equipe, kind: 'cidades' },
  { photo: photos.cafe, kind: 'objetos' },
  { photo: photos.lencois, kind: 'natureza' },
  { photo: photos.camiseta, kind: 'objetos' },
  { photo: photos.recife, kind: 'cidades' },
  { photo: photos.chapada, kind: 'natureza' },
  { photo: photos.caneca, kind: 'objetos' },
  { photo: photos.padaria, kind: 'cidades' },
  { photo: photos.bonito, kind: 'natureza' },
  { photo: photos.relogio, kind: 'objetos' },
  { photo: photos.gramado, kind: 'natureza' },
  { photo: photos.oculos, kind: 'objetos' },
]
const filterLabels: Record<Filter, string> = { all: 'Todas', natureza: 'Natureza', cidades: 'Cidades', objetos: 'Objetos' }

/** Masonry in CSS columns: the filters reorganise it with animation; captions show on hover, focus or always on touch. */
export function GalleryMasonry() {
  const base = useId()
  const [filter, setFilter] = useState<Filter>('all')
  const visible = masonry.filter((m) => filter === 'all' || m.kind === filter)
  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <SectionHeading id={`${base}-title`} eyebrow="Mosaico" title="Fotos do arquivo" description="Filtre por assunto. Passe o mouse ou foque numa foto para ler a legenda." />
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedControl<Filter>
            label="Assunto"
            value={filter}
            onValueChange={setFilter}
            options={(Object.keys(filterLabels) as Filter[]).map((f) => ({ value: f, label: filterLabels[f], count: masonry.filter((m) => f === 'all' || m.kind === f).length }))}
          />
          <p role="status" className="text-sm text-fg-muted">
            {visible.length} fotos
          </p>
        </div>
        <ul className="relative columns-1 gap-4 @xl:columns-2 @4xl:columns-3">
          <AnimatePresence mode="popLayout" initial={false}>
            {visible.map(({ photo: p, kind }) => (
              <motion.li
                key={p.id}
                layout
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="mb-4 break-inside-avoid"
              >
                <a href="#" onClick={(e) => e.preventDefault()} className="group relative block overflow-hidden rounded-xl border border-border bg-muted">
                  <img src={p.src} width={p.width} height={p.height} alt="" loading="lazy" decoding="async" className="block h-auto w-full" />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col bg-linear-to-t from-background/95 via-background/70 to-transparent px-3 pt-8 pb-3 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 pointer-coarse:opacity-100">
                    <span className="text-sm font-medium text-fg">{p.title}</span>
                    <span className="text-xs text-fg-muted">
                      {p.place} · {filterLabels[kind]}
                    </span>
                  </span>
                </a>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
      </div>
    </section>
  )
}

/* ---------------------------------------------------------------------- */
/* 3. Film strip                                                            */
/* ---------------------------------------------------------------------- */

const essay = [
  { photo: photos.equipe, text: 'Antes de sair: o roteiro desenhado na mesa.' },
  { photo: photos.noronha, text: 'O mar mais azul do país, na chegada.' },
  { photo: photos.lencois, text: 'Dunas brancas e lagoas de chuva.' },
  { photo: photos.chapada, text: 'Uma trilha de 6 km até a cachoeira.' },
  { photo: photos.bonito, text: 'Flutuar num rio em que se vê o fundo.' },
  { photo: photos.gramado, text: 'O frio da serra no fim da tarde.' },
  { photo: photos.recife, text: 'A volta, pelo quebra-mar do Recife.' },
]

/** A photo essay on a snapping strip: previous and next scroll the strip itself; the ruler and "Foto 2 de 7" follow. */
export function GalleryFilmstrip() {
  const base = useId()
  const reduce = useReducedMotionConfig() ?? false
  const strip = useRef<HTMLDivElement>(null)
  const frames = useRef<Array<HTMLElement | null>>([])
  const [index, setIndex] = useState(0)
  const { scrollXProgress } = useScroll({ container: strip })
  const left = useTransform(scrollXProgress, (v) => `${v * (100 - 100 / essay.length)}%`)

  useEffect(() => {
    const root = strip.current
    if (!root) return
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setIndex(Number((e.target as HTMLElement).dataset.index))
      },
      { root, threshold: 0.6 },
    )
    frames.current.forEach((f) => f && io.observe(f))
    return () => io.disconnect()
  }, [])

  const goTo = (i: number) => {
    const root = strip.current
    const frame = frames.current[Math.max(0, Math.min(essay.length - 1, i))]
    if (!root || !frame) return
    root.scrollTo({ left: frame.offsetLeft - (root.clientWidth - frame.clientWidth) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const next = e.key === 'ArrowRight' ? index + 1 : e.key === 'ArrowLeft' ? index - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? essay.length - 1 : null
    if (next === null) return
    e.preventDefault()
    goTo(next)
  }
  const atStart = index === 0
  const atEnd = index === essay.length - 1

  return (
    <section aria-labelledby={`${base}-title`} className="@container">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-14 @3xl:px-8 @3xl:py-20">
        <div className="flex flex-col gap-5 @3xl:flex-row @3xl:items-end @3xl:justify-between">
          <SectionHeading id={`${base}-title`} eyebrow="Ensaio" title="Brasil em cinco paisagens" description="Sete quadros de uma viagem de norte a sul, da saída à volta. Arraste, use os botões ou as setas." />
          <div className="flex shrink-0 gap-2">
            <Button variant="secondary" aria-disabled={atStart || undefined} className={cx(atStart && 'opacity-50')} leftIcon={<HugeiconsIcon icon={ArrowLeft01Icon} aria-hidden />} onClick={() => !atStart && goTo(index - 1)}>
              Anterior
            </Button>
            <Button variant="secondary" aria-disabled={atEnd || undefined} className={cx(atEnd && 'opacity-50')} rightIcon={<HugeiconsIcon icon={ArrowRight01Icon} aria-hidden />} onClick={() => !atEnd && goTo(index + 1)}>
              Próxima
            </Button>
          </div>
        </div>
        <div
          ref={strip}
          tabIndex={0}
          role="region"
          aria-label="Quadros do ensaio"
          onKeyDown={onKeyDown}
          className="relative flex snap-x snap-mandatory gap-4 overflow-x-auto scrollbar-none rounded-xl px-[10%] outline-offset-2"
        >
          {essay.map((f, i) => (
            <figure
              key={f.photo.id}
              ref={(el) => {
                frames.current[i] = el
              }}
              data-index={i}
              className="m-0 flex w-4/5 shrink-0 snap-center flex-col gap-3"
            >
              {img(f.photo, 'aspect-video w-full rounded-xl border border-border object-cover')}
              <figcaption className="flex gap-3">
                <span className="font-mono text-xs text-fg-subtle tabular-nums">{String(i + 1).padStart(2, '0')}</span>
                <span className="flex flex-col">
                  <span className="text-sm font-medium text-fg">
                    {f.photo.title} · {f.photo.place}
                  </span>
                  <span className="text-xs text-fg-muted">{f.text}</span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <p aria-live="polite" className="shrink-0 text-sm text-fg-muted tabular-nums">
            Foto {index + 1} de {essay.length}
          </p>
          <span aria-hidden className="relative h-1 flex-1 overflow-hidden rounded-full bg-muted">
            <motion.span className="absolute inset-y-0 rounded-full bg-primary" style={{ left, width: `${100 / essay.length}%` }} />
          </span>
        </div>
      </div>
    </section>
  )
}

/**
 * Photo gallery: a grid that opens a viewer, a filtered masonry that
 * reorganises with animation, and a film strip of a photo essay.
 */
export default function PhotoGalleryLayout() {
  return (
    <SectionVariants
      variants={[
        { id: 'grade', label: 'Visualizador', description: 'Nove fotos; cada uma abre um visualizador com anterior, próxima, setas do teclado e Esc.', Component: GalleryLightbox },
        { id: 'mosaico', label: 'Mosaico com filtros', description: 'Filtros com contagem reorganizam o mosaico com animação; a legenda aparece ao passar o mouse ou focar.', Component: GalleryMasonry },
        { id: 'filme', label: 'Faixa de filme', description: 'Um ensaio de sete quadros que encaixam ao rolar, com anterior, próxima, régua de progresso e contagem.', Component: GalleryFilmstrip },
      ]}
    />
  )
}
