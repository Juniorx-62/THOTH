/**
 * Portes à mão dos componentes para HTML, CSS e JavaScript puro (decisão 0027, fila de HTML nativo).
 *
 * Cada porte é `src/catalog/components/<id>/html.ts`, com `export default` no contrato do VanillaPort
 * das animações (`(props, timing) => { html, css, js }`). A descoberta é por import.meta.glob, carregado
 * sob demanda: não há lista para editar. Quando o id do componente difere da pasta da definição
 * (copy-button mora em button/), a pasta do porte leva o id do componente.
 */
import { componentStaticPolicy } from './static-policy'
import { nativeQueue, portIdFromPath, portIdsFromPaths } from './html-port-policy'
import type { VanillaPort } from '~/catalog/types'

const loaders = import.meta.glob<{ default: VanillaPort }>('../../catalog/components/*/html.ts')

const byId = new Map(Object.entries(loaders).map(([path, load]) => [portIdFromPath(path)!, load]))

/** Ids dos componentes que já têm porte (só os caminhos: nada é carregado). */
export const portedComponents: ReadonlySet<string> = portIdsFromPaths(Object.keys(loaders))

export const hasHtmlPort = (id: string) => byId.has(id)

/** O porte do componente, carregado agora, ou undefined quando ele não tem. */
export async function loadHtmlPort(id: string): Promise<VanillaPort | undefined> {
  const load = byId.get(id)
  return load ? (await load()).default : undefined
}

/** A fila de HTML nativo que ainda falta (static-policy.ts menos os portes que existem). */
export const pendingNativeQueue = () => nativeQueue(componentStaticPolicy, portedComponents)
