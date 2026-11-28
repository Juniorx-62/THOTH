import { createFileRoute, notFound, redirect } from '@tanstack/react-router'
import { findAnimationMeta } from '~/catalog/catalog-index'
import { animationHead } from '~/features/seo/page-heads'
import { AnimationPage } from '~/features/animations/AnimationPage'
import { retiredFamilyCategory } from '~/features/animations/retired-ids'

export const Route = createFileRoute('/animations/$animationId')({
  loader: ({ params }) => {
    const def = findAnimationMeta(params.animationId)
    if (!def) {
      // The old "families" no longer exist: their links lead to the list of the category.
      const category = retiredFamilyCategory(params.animationId)
      if (category) throw redirect({ to: '/animations', search: { category }, replace: true })
      throw notFound()
    }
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
