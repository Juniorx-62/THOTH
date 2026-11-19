import { useEffect, useState } from 'react'
import type { AnimationDefinition, AnimationInput, ComponentDefinition, ControlOption, LayoutDefinition } from './types'

/** Identity helpers — give definitions full type inference for their props. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function defineComponent<P extends Record<string, any>>(def: ComponentDefinition<P>): ComponentDefinition<P> {
  return def
}
/** An animation with one source (animations/source.tsx): the demo runs the code people copy. */
export const defineAnimation = (def: AnimationInput): AnimationDefinition => def
export const defineLayout = (def: LayoutDefinition) => def

/**
 * Rótulos em português dos valores de opção mais comuns. Os valores continuam
 * em inglês (são os do código); só o que aparece na tela é traduzido. Valor
 * fora da lista: passe `{ value, label }` direto no controle.
 */
const LABELS: Record<string, string> = {
  // tamanhos
  xs: 'Muito pequeno', sm: 'Pequeno', md: 'Médio', lg: 'Grande', xl: 'Muito grande',
  compact: 'Compacto', comfortable: 'Confortável',
  // ênfase e estilo
  default: 'Padrão', primary: 'Principal', secondary: 'Secundário', accent: 'Destaque', ghost: 'Fantasma',
  outline: 'Contorno', soft: 'Suave', solid: 'Sólido', simple: 'Simples', elevated: 'Elevado', bordered: 'Com borda',
  flush: 'Sem borda', separated: 'Separado', dashed: 'Tracejado', link: 'Link', destructive: 'Destrutivo', danger: 'Perigo',
  underline: 'Sublinhado', pills: 'Pílulas', segmented: 'Segmentado', 'two-layer': 'Duas camadas',
  // tons
  neutral: 'Neutro', info: 'Informação', success: 'Sucesso', warning: 'Atenção', error: 'Erro',
  'chart-1': 'Série 1', 'chart-2': 'Série 2', 'chart-3': 'Série 3', 'chart-4': 'Série 4', 'chart-5': 'Série 5',
  // posição e direção
  top: 'Em cima', bottom: 'Embaixo', left: 'À esquerda', right: 'À direita', start: 'Início', center: 'Centro', end: 'Fim',
  'top-right': 'Em cima, à direita', 'top-center': 'Em cima, no centro', 'bottom-right': 'Embaixo, à direita', 'bottom-center': 'Embaixo, no centro',
  horizontal: 'Horizontal', vertical: 'Vertical', up: 'Para cima', down: 'Para baixo', both: 'Os dois', inline: 'Na linha',
  prefix: 'Antes', suffix: 'Depois',
  // quantidades e modos
  none: 'Nenhum', auto: 'Automático', single: 'Única', range: 'Intervalo', one: 'Um', two: 'Dois',
  numeric: 'Só números', alphanumeric: 'Letras e números', static: 'Parado', interactive: 'Interativo',
  // formas e marcadores
  dot: 'Ponto', dots: 'Pontos', circle: 'Círculo', square: 'Quadrado', ring: 'Anel', bars: 'Barras', chevron: 'Seta',
  slash: 'Barra', plus: 'Mais', icon: 'Ícone', stylus: 'Estilete', pulse: 'Pulsar', shimmer: 'Brilho', numbered: 'Numerado',
  // estados
  online: 'Online', offline: 'Offline', away: 'Ausente', busy: 'Ocupado', new: 'Novo', current: 'Atual', failed: 'Falhou',
  broken: 'Quebrado', progress: 'Progresso', meter: 'Medidor', alert: 'Alerta', confirm: 'Confirmação', promise: 'Promessa',
  // conteúdo
  list: 'Lista', table: 'Tabela', cards: 'Cartões', card: 'Cartão', form: 'Formulário', field: 'Campo', filter: 'Filtro',
  filters: 'Filtros', presets: 'Atalhos', view: 'Visualização', page: 'Página', region: 'Região', scroll: 'Rolagem',
  media: 'Mídia', photo: 'Foto', people: 'Pessoas', tags: 'Etiquetas', project: 'Projeto', profile: 'Perfil', plan: 'Plano',
  period: 'Período', activity: 'Atividade', stat: 'Indicador', detail: 'Detalhe',
  sunday: 'Domingo', monday: 'Segunda-feira',
}

/** Portuguese label for an option value (falls back to the value, capitalised). */
export const optionLabel = (v: string) => LABELS[v] ?? v.charAt(0).toUpperCase() + v.slice(1).replace(/-/g, ' ')

export const options = (...values: string[]): ControlOption[] => values.map((v) => ({ value: v, label: optionLabel(v) }))

/** Token tones for colour controls (rendered as swatches). */
export const toneOptions = (...tones: string[]): ControlOption[] => tones.map((t) => ({ value: t, label: optionLabel(t) }))

/** Name of the component in code, from its entry file (Button.tsx → Button). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const techName = (def: ComponentDefinition<any>) => def.files[0]?.name.replace(/\.(t|j)sx?$/, '') ?? def.id

/** Local state that resets when the controlling prop changes (preview wrappers). */
export function useSyncedState<T>(value: T) {
  const [state, setState] = useState(value)
  // Compare by content: callers often pass fresh literals ([] / {}) each render.
  const key = JSON.stringify(value)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => setState(value), [key])
  return [state, setState] as const
}
