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
  // Hero, the areas, a few working pieces and what you saved. The three-step "how it works" and the
  // shortcut tips were removed: the hero says the same, and "?" opens the shortcuts.
  return (
    <Page>
      <HomeHero />
      <div className="flex flex-col gap-16 lg:gap-20">
        <Areas />
        <Showcase />
        <YourSpace />
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------ seu espaço */
