import { createFileRoute } from '@tanstack/react-router'
import { Page } from '~/components/app/PageHeader'
import { HomeHero } from '~/features/dashboard/HomeHero'
import { Areas, Showcase } from '~/features/dashboard/Showcase'
import { homeHead } from '~/features/seo/page-heads'
import { YourSpace } from '~/features/dashboard/YourSpace'

export const Route = createFileRoute('/')({
  head: () => homeHead(),
  staticData: { crumb: 'Início' },
  component: Home,
})

function Home() {
  // O topo, as peças funcionando (a prova de que tudo roda), as áreas da biblioteca e, por fim, o que a pessoa
  // fez por aqui ("Continue de onde parou"). A ordem é a mesma para quem chega pela primeira vez e para quem volta.
  return (
    <Page>
      <HomeHero />
      <div className="flex flex-col gap-16 lg:gap-20">
        <Showcase />
        <Areas />
        <YourSpace />
      </div>
    </Page>
  )
}
