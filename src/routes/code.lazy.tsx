import { createLazyFileRoute } from '@tanstack/react-router'
import { CodePlayground } from '~/features/code-playground/CodePlayground'

export const Route = createLazyFileRoute('/code')({
  component: CodePage,
})

function CodePage() {
  const search = Route.useSearch()
  return <CodePlayground search={search} />
}
