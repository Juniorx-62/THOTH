import type { BadgeTone } from '~/components/ui/Badge'

export type RecoveryStatus = 'Substituído' | 'Descontinuado' | 'Não conferido'
/** Decisão (A a G do inventário): o que fazer com a peça arquivada. */
export interface CommitInfo { status: RecoveryStatus; reason: string; decision: string }

/** Fonte: mensagens dos commits e docs/recovery/INVENTARIO-REMOVIDOS.md. Nada aqui foi avaliado peça a peça. */
export const commitInfo: Record<string, CommitInfo> = {
  c284b01: { status: 'Substituído', reason: 'Removida por repetir outra peça (consolidação de 22/11).', decision: 'E · referência histórica' },
  f01ea1c: { status: 'Substituído', reason: 'Fundo trocado pelas famílias de fundo (24/11).', decision: 'E · referência histórica' },
  '28821a0': { status: 'Substituído', reason: 'Seletor de fundos absorvido pelas famílias de efeitos.', decision: 'F · descontinuar' },
  '5fec432': { status: 'Substituído', reason: 'Modelo autoral trocado por réplica de template real (25/11).', decision: 'E · referência histórica' },
  '99649b0': { status: 'Descontinuado', reason: 'A view Modelos de site foi removida: duplicava os Modelos de tela, que já trazem as seções de site.', decision: 'E · referência histórica' },
  '43a6847': { status: 'Não conferido', reason: 'Reorganização de 15/11; uso anterior não verificado.', decision: 'E · referência histórica' },
}

export const statusTone: Record<RecoveryStatus, BadgeTone> = { Substituído: 'info', Descontinuado: 'warning', 'Não conferido': 'neutral' }
