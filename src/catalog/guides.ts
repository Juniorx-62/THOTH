/**
 * Pattern guides — documentation pages with live examples built from the
 * catalogue. Metadata only; the pages live in src/features/guides.
 */
export interface Guide {
  id: 'use-in-project' | 'feedback-hierarchy' | 'data-states'
  title: string
  summary: string
  tags: string[]
  addedAt: string
  /** Library components the guide is built with, linked at the end of the page (catalogue ids). */
  components?: string[]
}

export const guides: Guide[] = [
  {
    id: 'use-in-project',
    title: 'Como levar uma peça para o seu projeto',
    summary:
      'O passo a passo para usar um componente no seu site, seja em HTML puro (Kit HTML) ou em React: o que copiar, o que instalar e como trazer as cores.',
    tags: ['primeiros passos', 'copiar código', 'Kit HTML', 'React', 'tokens'],
    addedAt: '2026-11-15T21:00:00Z',
  },
  {
    id: 'feedback-hierarchy',
    title: 'Hierarquia de mensagens',
    summary:
      'Qual mensagem usar em cada situação, da faixa que vale para a conta inteira até o selo de status, para que cada aviso use o menor nível que ainda chega até a pessoa.',
    tags: ['alertas', 'avisos rápidos', 'faixas', 'confirmação', 'selos', 'textos de interface'],
    addedAt: '2026-11-15T16:00:00Z',
    components: ['alert', 'banner-queue', 'status-badge', 'toast', 'confirm'],
  },
  {
    id: 'data-states',
    title: 'Os quatro estados dos dados',
    summary:
      'Carregando, vazio, erro e erro com dados: o mesmo cartão em cada estado, com as regras que impedem uma falha de parecer uma lista vazia.',
    tags: ['carregamento', 'estado vazio', 'erros', 'esqueleto', 'tentar de novo'],
    addedAt: '2026-11-15T16:10:00Z',
    components: ['skeleton', 'empty-state', 'alert', 'button'],
  },
]

export const getGuide = (id: string) => guides.find((g) => g.id === id)
