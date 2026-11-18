import { createFileRoute, notFound } from '@tanstack/react-router'
import { getAnimation } from '~/catalog'
import { animationHead } from '~/features/seo/page-heads'
import { AnimationPage } from '~/features/animations/AnimationPage'

export const Route = createFileRoute('/animations/$animationId')({
  loader: ({ params }) => {
    const def = getAnimation(params.animationId)
    if (!def) throw notFound()
    return { id: def.id, crumb: def.name }
  },
  head: ({ loaderData }) => animationHead(loaderData?.id),
  staticData: { trail: [{ label: 'Animações', to: '/animations' }] },
  component: AnimationDetail,
})

function AnimationDetail() {
  const { id } = Route.useLoaderData()
  // Keyed: moving to another animation (Próximo, J/K, search) starts from its own
  // defaults instead of rendering one frame with the previous animation's state.
  return <AnimationPage key={id} id={id} />
}
