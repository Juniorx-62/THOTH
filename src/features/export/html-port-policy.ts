/**
 * Regras puras do HTML nativo dos componentes (decisão 0027): de onde vem o id de um porte,
 * qual caminho o HTML de um componente segue e o que ainda está na fila.
 *
 * Os portes moram em `src/catalog/components/<id>/html.ts` e são achados por import.meta.glob em
 * html-ports.ts, sem registro central: escrever o arquivo basta para o componente sair da fila.
 * Este arquivo não usa o Vite, para os testes do Node (html-port-policy.test.ts) lerem as mesmas regras.
 */
import type { StaticPolicy } from './static-policy'

/** O id de um porte pelo caminho do arquivo: `…/components/copy-button/html.ts` → `copy-button`. */
export function portIdFromPath(path: string): string | undefined {
  return /(?:^|\/)components\/([^/]+)\/html\.ts$/.exec(path.replace(/\\/g, '/'))?.[1]
}

/** Os ids de uma lista de caminhos de portes (as chaves do import.meta.glob). */
export const portIdsFromPaths = (paths: Iterable<string>): Set<string> =>
  new Set([...paths].map(portIdFromPath).filter((id): id is string => !!id))

/**
 * O caminho do HTML de um componente, na ordem de preferência:
 * - `port`: porte à mão do THOTH (relação native, portável);
 * - `counterpart`: a peça equivalente do Orthos UI (counterparts.ts);
 * - `static`: o retrato do build, se static-policy.ts liberar;
 * - `queue`: está na fila de HTML nativo e ainda não tem porte;
 * - `none`: nada disso.
 */
export type HtmlPlan = 'port' | 'counterpart' | 'static' | 'queue' | 'none'

export interface HtmlPlanInput {
  ported: ReadonlySet<string>
  counterparts: Readonly<Record<string, unknown>>
  policy: Readonly<Record<string, StaticPolicy>>
}

export function htmlPlan(id: string, { ported, counterparts, policy }: HtmlPlanInput): HtmlPlan {
  if (ported.has(id)) return 'port'
  if (counterparts[id]) return 'counterpart'
  const mode = policy[id]?.mode
  if (mode === 'static') return 'static'
  if (mode === 'native') return 'queue'
  return 'none'
}

/** A fila de HTML nativo que falta: os `native` da política que ainda não têm porte. */
export const nativeQueue = (policy: Readonly<Record<string, StaticPolicy>>, ported: ReadonlySet<string>): string[] =>
  Object.entries(policy)
    .filter(([id, p]) => p.mode === 'native' && !ported.has(id))
    .map(([id]) => id)

/** Os valores que o porte de um componente recebe como `timing` (o ritmo das transições do THOTH). */
export const COMPONENT_TIMING = { duration: 150, delay: 0, easing: 'cubic-bezier(0.2, 0, 0, 1)' } as const
