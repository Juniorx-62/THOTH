import { createContext, useContext } from 'react'
import { defineAnimation } from '../../define'
import type { AnimationDefinition, AnimationDemoProps, AnimationParamValue, AnimationParams, Control } from '../../types'
import type { AnimationSource } from '../source'
import { SceneChromeContext, SceneModeContext, type SceneChrome } from '../scene-mode'
import { easings, offeredSettings } from '../runtime'

/**
 * A family of effects as ONE piece: the page lets you pick the effect inside
 * it (cursor effects, text effects, backgrounds...), tune that effect and copy
 * exactly its code. The members stay ordinary animation definitions, written
 * once; `applyFamilies` swaps them for the family in the registry.
 *
 * Parameters live in the page's one `params` object:
 *   efeito              id of the chosen member
 *   cena                how the stage dresses the effect (SCENES below)
 *   `<member>.<name>`   a member's own setting (so each effect keeps its own values)
 */
/** True inside the family's own page, where the stage has a height of its own: only there the full-size stage is used. */
export const FamilyStageContext = createContext(false)

export const EFFECT_KEY = 'efeito'
export const SCENE_KEY = 'cena'

export type SceneId = 'limpa' | 'destaque' | 'isolada'

/** How the stage presents an effect that is built to sit in a landing-page hero. */
export const SCENES: Record<SceneId, { label: string; hint: string; chrome: SceneChrome; mode: 'scene' | 'effect' }> = {
  limpa: { label: 'Só o efeito', hint: 'O efeito ocupa o palco todo, sem texto por cima', chrome: { dim: false, copy: false, full: true }, mode: 'scene' },
  destaque: { label: 'Com destaque', hint: 'Atrás do destaque de uma página', chrome: { dim: false, copy: {}, full: true }, mode: 'scene' },
  isolada: { label: 'Isolado', hint: 'O componente sozinho, no tamanho natural', chrome: { dim: true, copy: {}, full: false }, mode: 'effect' },
}

export interface FamilyConfig {
  id: string
  name: string
  /** The usual English name ("Hover effects"). */
  term: string
  description: string
  category: string
  tags: string[]
  addedAt: string
  /** Members, by id or by a test on the definition. */
  members: string[] | ((d: AnimationDefinition) => boolean)
  /** Member opened first. */
  first?: string
  reference?: AnimationDefinition['reference']
}

const key = (member: string, name: string) => `${member}.${name}`

export interface FamilyControl {
  key: string
  control: Control
  value: AnimationParamValue
}

/** The controls a member offers, written as the page's own keys. */
function memberControls(member: AnimationDefinition, params: AnimationParams): FamilyControl[] {
  const out: FamilyControl[] = []
  const shown = offeredSettings(member)
  const value = (name: string) => (params[key(member.id, name)] ?? member.defaults[name]) as AnimationParamValue
  if (shown.duration) {
    const r = member.durationRange ?? { min: 50, max: 3000, step: 10 }
    out.push({ key: key(member.id, 'duration'), control: { type: 'number', label: 'Duração', min: r.min, max: r.max, step: r.step ?? 10, unit: 'ms' }, value: value('duration') })
  }
  if (shown.delay) out.push({ key: key(member.id, 'delay'), control: { type: 'number', label: 'Atraso', min: 0, max: 2000, step: 10, unit: 'ms' }, value: value('delay') })
  if (shown.easing) {
    const options = easings.filter((e) => member.supportsSpring || e.id !== 'spring' || member.defaults.easing === 'spring').map((e) => ({ value: e.id, label: e.label }))
    out.push({ key: key(member.id, 'easing'), control: { type: 'select', label: 'Curva de aceleração', options }, value: value('easing') })
  }
  for (const [name, control] of Object.entries(member.controls ?? {})) {
    if (name === 'bounce' && value('easing') !== 'spring') continue
    out.push({ key: key(member.id, name), control, value: value(name) })
  }
  return out
}

export interface FamilyApi {
  members: AnimationDefinition[]
  chosen: (p: AnimationParams) => AnimationDefinition
  /** The chosen member's own parameters (its defaults plus what was adjusted for it). */
  own: (p: AnimationParams) => AnimationParams
  controls: (p: AnimationParams) => FamilyControl[]
  scene: (p: AnimationParams) => SceneId
}

function FamilyStage(props: AnimationDemoProps & { api: FamilyApi }) {
  const { api, ...demoProps } = props
  const member = api.chosen(demoProps.params)
  const Demo = member.Demo
  const scene = SCENES[api.scene(demoProps.params)]
  // Anywhere but the family page (a gallery card, resting or live): the member as it is. The full-size stage needs a parent with a height.
  if (!useContext(FamilyStageContext) || demoProps.parked) {
    return <Demo key={member.id} {...demoProps} params={api.own(demoProps.params)} />
  }
  return (
    <SceneModeContext.Provider value={scene.mode}>
      <SceneChromeContext.Provider value={scene.chrome}>
        {/* key: a new effect mounts fresh (and its own canvas / GL context); nothing leaks from the previous one. */}
        <Demo key={member.id} {...demoProps} params={api.own(demoProps.params)} />
      </SceneChromeContext.Provider>
    </SceneModeContext.Provider>
  )
}

export function buildFamily(cfg: FamilyConfig, pool: AnimationDefinition[]): AnimationDefinition {
  // An explicit list keeps ITS order (best first); a test keeps the order of the registry.
  const members = Array.isArray(cfg.members)
    ? cfg.members.map((id) => pool.find((d) => d.id === id)).filter((d): d is AnimationDefinition => !!d)
    : pool.filter(cfg.members)
  if (members.length === 0) throw new Error(`família ${cfg.id}: sem membros`)
  if (Array.isArray(cfg.members)) {
    const missing = cfg.members.filter((id) => !members.some((m) => m.id === id))
    if (missing.length) throw new Error(`família ${cfg.id}: membros que não existem: ${missing.join(', ')}`)
  }
  const first = members.find((m) => m.id === cfg.first) ?? members[0]!
  const byId = (id: unknown) => members.find((m) => m.id === id) ?? first

  const api: FamilyApi = {
    members,
    chosen: (p) => byId(p[EFFECT_KEY]),
    scene: (p) => (p[SCENE_KEY] as SceneId) in SCENES ? (p[SCENE_KEY] as SceneId) : 'limpa',
    controls: (p) => memberControls(byId(p[EFFECT_KEY]), p),
    own: (p) => {
      const m = byId(p[EFFECT_KEY])
      const out: AnimationParams = { ...m.defaults }
      for (const name of [...Object.keys(m.controls ?? {}), 'duration', 'delay', 'easing']) {
        const v = p[key(m.id, name)]
        if (v !== undefined) out[name] = v
      }
      return out
    },
  }

  const timeline = members.some((m) => m.trigger === 'timeline' && !m.continuous)
  return defineAnimation({
    id: cfg.id,
    name: cfg.name,
    term: cfg.term,
    description: cfg.description,
    category: cfg.category,
    tags: cfg.tags,
    addedAt: cfg.addedAt,
    engine: 'motion',
    trigger: 'timeline',
    gestures: ['hover'],
    continuous: !timeline,
    defaults: { duration: 0, delay: 0, easing: 'linear', [EFFECT_KEY]: first.id, [SCENE_KEY]: 'limpa' },
    settings: [],
    controls: {
      [EFFECT_KEY]: { type: 'select', label: 'Efeito', options: members.map((m) => ({ label: m.name, value: m.id })) },
    },
    ...({
      Demo: (p: AnimationDemoProps) => <FamilyStage {...p} api={api} />,
      code: (p: AnimationParams) => api.chosen(p).code(api.own(p)),
      example: (p: AnimationParams) => api.chosen(p).example?.(api.own(p)) ?? '',
      html: (p: AnimationParams) => api.chosen(p).html?.(api.own(p)) ?? '',
      hasScene: true,
      family: api,
    } as unknown as AnimationSource),
    reference: cfg.reference,
  })
}

/**
 * Adds each family as an extra piece; its members stay in the catalogue as pieces of their own
 * (every effect keeps its card, preview, code and parameters). A member is claimed by one family only.
 * Families come first, so the gallery opens on the groupings and goes on to every individual effect.
 */
export function applyFamilies(registry: AnimationDefinition[], configs: FamilyConfig[]): AnimationDefinition[] {
  const claimed = new Set<string>()
  const families: AnimationDefinition[] = []
  for (const cfg of configs) {
    // The pool is what no earlier family has claimed; a family itself is never a member.
    const family = buildFamily(cfg, registry.filter((d) => !d.family && !claimed.has(d.id)))
    for (const m of family.family?.members ?? []) claimed.add(m.id)
    families.push(family)
  }
  return [...families, ...registry]
}
