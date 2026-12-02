/**
 * Carregamento de uma peça só. A página de um componente ou de uma animação baixa o módulo dela (e o que ela
 * importa), em vez do catálogo inteiro. O mapa id → arquivo e export é gerado por `npm run catalog:index`
 * (`piece-map.json`) e conferido por `npm run check:catalog`.
 *
 * As páginas que mostram muitas peças ao mesmo tempo (as galerias, a Bancada) continuam lendo os registries.
 */
import type { AnimationDefinition, ComponentDefinition } from './types'
import map from './piece-map.json'

const componentModules = import.meta.glob('./components/*/definition.tsx')
const animationModules = import.meta.glob('./animations/definitions/*.tsx')

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyComponent = ComponentDefinition<any>
type AnyAnimation = AnimationDefinition

const components = new Map<string, Promise<AnyComponent | undefined>>()
const animations = new Map<string, Promise<AnyAnimation | undefined>>()

/** O mesmo `Promise` por id: serve ao `use()` do React e a quem só quer esperar. */
export function loadComponent(id: string): Promise<AnyComponent | undefined> {
  let p = components.get(id)
  if (!p) {
    const entry = (map.components as unknown as Record<string, [string, string]>)[id]
    const loader = entry && componentModules[`./components/${entry[0]}.tsx`]
    p = loader
      ? loader().then((m) => (m as Record<string, AnyComponent>)[entry[1]])
      : import('./components-catalog').then((m) => m.getComponent(id))
    components.set(id, p)
  }
  return p
}

export function loadAnimation(id: string): Promise<AnyAnimation | undefined> {
  let p = animations.get(id)
  if (!p) {
    const entry = (map.animations as unknown as Record<string, [string, string]>)[id]
    const loader = entry && animationModules[`./animations/definitions/${entry[0]}.tsx`]
    p = loader
      ? loader().then((m) => (m as Record<string, AnyAnimation>)[entry[1]])
      : import('./animations-catalog').then((m) => m.getAnimation(id))
    animations.set(id, p)
  }
  return p
}
