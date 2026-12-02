/**
 * Busca de peças para a exportação. Cada tipo vem do próprio módulo do catálogo, carregado só quando a
 * exportação precisa dele: a página de um componente não baixa as animações nem os modelos de tela.
 */
export const getComponent = async (id: string) => (await import('~/catalog/lazy-pieces')).loadComponent(id)
export const getAnimation = async (id: string) => (await import('~/catalog/lazy-pieces')).loadAnimation(id)
export const getLayout = async (id: string) => (await import('~/catalog/layouts-catalog')).getLayout(id)
