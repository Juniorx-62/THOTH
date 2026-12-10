import type { ComponentType } from 'react'

/* ---------------------------------------------------------------------- */
/* Controls — drive both the Playground props panel and the Animation Lab  */
/* ---------------------------------------------------------------------- */

export interface ControlOption {
  label: string
  value: string
}

export type Control =
  | { type: 'select'; label: string; options: ControlOption[]; description?: string }
  | { type: 'segmented'; label: string; options: ControlOption[]; description?: string }
  | { type: 'boolean'; label: string; description?: string }
  | { type: 'text'; label: string; placeholder?: string; description?: string }
  | { type: 'number'; label: string; min: number; max: number; step?: number; unit?: string; description?: string }
  | { type: 'color'; label: string; options: ControlOption[]; description?: string }

export type ControlSchema<P> = { [K in keyof P]?: Control }

/** A file shown as code. The text loads on demand (see src/catalog/sources.ts). */
export interface SourceFile {
  name: string
  /** Path inside src/catalog, e.g. components/button/Button.tsx. */
  path: string
}

export interface SourceReference {
  label: string
  url: string
}

/* ---------------------------------------------------------------------- */
/* Components                                                              */
/* ---------------------------------------------------------------------- */

export interface ComponentVariant<P> {
  name: string
  description?: string
  props: Partial<P>
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export interface ComponentDefinition<P extends Record<string, any> = Record<string, any>> {
  id: string
  name: string
  /** The usual English name ("Tooltip", "Like burst"): shown next to the Portuguese name and found by the search. */
  term: string
  description: string
  category: string
  tags: string[]
  /** Date the entry joined the library (drives "Recently added"). */
  addedAt: string
  /** Implementation files — real source imported with ?raw. The first is the entry. */
  files: SourceFile[]
  /** Where the pattern comes from — spec, pattern library or product. */
  reference: SourceReference
  defaultProps: P
  controls: ControlSchema<P>
  variants: ComponentVariant<P>[]
  /** Named states rendered side by side in the States view. */
  states?: ComponentVariant<P>[]
  Preview: ComponentType<P>
  usage: (props: P) => string
  /** Placement inside the preview canvas. */
  layout?: 'center' | 'top' | 'fill'
  /**
   * Thumbnail on the library card, for pieces too big to read when the whole
   * demo is shrunk into it (a device frame, a board): props merged over
   * `defaultProps`, the placement, and the smallest scale. Below that scale
   * the piece is cropped behind a fade instead of shrunk further.
   */
  card?: { props?: Partial<P>; layout?: 'center' | 'fill'; minScale?: number }
  /** Accessibility / keyboard notes shown on the detail page. */
  a11y?: string[]
}

/* ---------------------------------------------------------------------- */
/* Animations                                                              */
/* ---------------------------------------------------------------------- */

export type AnimationParamValue = number | string | boolean

export interface AnimationParams {
  duration: number
  delay: number
  easing: string
  [key: string]: AnimationParamValue
}

export interface AnimationDemoProps {
  params: AnimationParams
  /** False when paused. */
  playing: boolean
  /** Increments on restart — demos re-run when it changes. */
  iteration: number
  loop: boolean
  /** A list card at rest: CSS demos show their natural markup (the visible frame) instead of freezing at the first keyframe. */
  parked?: boolean
  /** Lets a demo change a parameter of the page (a switcher inside the preview that also changes the code). */
  setParam?: (name: string, value: AnimationParamValue) => void
}

export type AnimationSetting = 'duration' | 'delay' | 'easing'

/** Something people do to a demo (an animation, a live Orthos UI card): pass the mouse over it, click, drag or scroll it. */
export type Gesture = 'hover' | 'press' | 'drag' | 'scroll'

export interface AnimationDefinition {
  id: string
  name: string
  /** The usual English name ("Tooltip", "Like burst"): shown next to the Portuguese name and found by the search. */
  term: string
  description: string
  category: string
  tags: string[]
  addedAt: string
  engine: 'motion' | 'css'
  /** How the demo is driven: timeline (play/pause/restart) or user interaction. */
  trigger: 'timeline' | Gesture
  /**
   * Gestures a `timeline` demo also answers while it plays (a marquee that
   * slows under the mouse and can be dragged). Required whenever an automatic
   * demo reacts to the pointer: the gallery card hands the mouse only to demos
   * with a gesture, and keeps every other one inert under its link. The first
   * one names the hint on the card.
   */
  gestures?: Gesture[]
  defaults: AnimationParams
  /** Extra parameters beyond duration/delay/easing. */
  controls?: Record<string, Control>
  /**
   * Base settings the code uses (default: all three). One left out is hidden
   * from the panel, so every setting on screen changes the code people copy:
   * a background loop has no delay, a cursor spotlight no curve.
   */
  settings?: AnimationSetting[]
  /** Range of the Duração slider, for an animation whose default is outside 50–3000 ms. */
  durationRange?: { min: number; max: number; step?: number }
  /** Whether a spring easing makes sense for this animation. */
  supportsSpring?: boolean
  /** Length of one run in ms, when it is longer than delay + duration (staggers, typing). */
  cycle?: (params: AnimationParams) => number
  /** Runs non-stop by nature (loaders, backgrounds); cards loop it while visible. */
  continuous?: boolean
  Demo: ComponentType<AnimationDemoProps>
  code: (params: AnimationParams) => string
  /**
   * Example markup in plain HTML that uses the classes of `code` (CSS
   * animations): it turns the CSS into a page that works on its own in the
   * HTML and React exports.
   */
  html?: (params: AnimationParams) => string
  /**
   * JSX that renders the component of `code` with its required props, for the
   * React export's example (only when `code` is a module that needs props).
   */
  example?: (params: AnimationParams) => string
  /** The demo stages the piece in a scene that the page can switch off ("Só o efeito"). */
  hasScene?: boolean
  /**
   * How the gallery card fits the demo (FitStage), only there. Default: the demo's layout box, never
   * enlarged. `visible` measures what is painted at rest; `focus` (a CSS selector) frames one element, for
   * demos that keep a big empty room for their effect (the confetti's flight), which otherwise made the
   * piece tiny in the card.
   */
  cardFit?: { measure?: 'box' | 'visible'; focus?: string; maxScale?: number }
  /**
   * The declarative source of a fromSpec animation (Motion values on one element). The HTML export
   * generates CSS from it (decisão 0027, relation 'generated'), so both formats come from the same values.
   */
  spec?: (params: AnimationParams) => ElementSpecData
  /**
   * Hand port to HTML, CSS and plain JavaScript (decisão 0027, etapa 4; files in animations/vanilla/),
   * with the options of the page's controls. The HTML export ships it as native code.
   */
  vanilla?: VanillaPort
  /** CSS min-height of the preview stage, for a piece that needs more room than the default. */
  previewMinHeight?: string
  reference?: SourceReference
}

/* ---------------------------------------------------------------------- */
/* Layouts                                                               */
/* ---------------------------------------------------------------------- */

declare const animationSource: unique symbol

/** The timing the export computes from the page's settings (a spring already turned into linear()). */
export interface VanillaTiming {
  /** Milliseconds. */
  duration: number
  /** Milliseconds. */
  delay: number
  /** CSS easing: cubic-bezier(), linear() or a keyword. */
  easing: string
}

/** A hand port: the files of the HTML export, built from the page's settings. */
export type VanillaPort = (params: AnimationParams, timing: VanillaTiming) => {
  /** Markup of the example (what goes inside <body>). */
  html: string
  css: string
  /** Plain JavaScript, no library: it finds its elements by class and respects prefers-reduced-motion. */
  js: string
}

/** Motion values on one element, as fromSpec takes them (animations/source.tsx). */
export interface ElementSpecData {
  tag?: 'div' | 'button' | 'span' | 'a' | 'li'
  keyframes?: Record<string, number | string | Array<number | string>>
  whileHover?: Record<string, number | string | Array<number | string>>
  whileTap?: Record<string, number | string | Array<number | string>>
  transition: object
  className?: string
}

/**
 * What fromSpec, fromCss and fromFile (animations/source.tsx) return: the demo
 * and the code made from one source. Only they produce it, so a definition
 * cannot write a Demo and a code string side by side.
 */
export type AnimationSource = Pick<AnimationDefinition, 'Demo' | 'code'> &
  Partial<Pick<AnimationDefinition, 'html' | 'example' | 'hasScene' | 'spec' | 'vanilla'>> & { readonly [animationSource]: true }

/** What defineAnimation takes: everything but the demo and the code, plus one source. */
export type AnimationInput = Omit<AnimationDefinition, 'Demo' | 'code' | 'html' | 'example' | 'hasScene' | 'spec' | 'vanilla'> & AnimationSource

export interface LayoutRegion {
  name: string
  detail: string
}

export interface LayoutDefinition {
  id: string
  name: string
  description: string
  category: string
  tags: string[]
  addedAt: string
  structure: LayoutRegion[]
  /** Grid recipe in one line, e.g. "240px sidebar · fluid content · 12-col grid". */
  grid: string
  Component: ComponentType
  files: SourceFile[]
  /** The screen reads as a page: the lab shows it on the page at its natural height, with no window that scrolls inside. */
  inline?: boolean
}

/* ---------------------------------------------------------------------- */
/* Code examples                                                           */
/* ---------------------------------------------------------------------- */

export interface CodeExample {
  id: string
  title: string
  description: string
  mode: 'html' | 'react'
  tags: string[]
  files: Array<{ name: string; content: string }>
}
