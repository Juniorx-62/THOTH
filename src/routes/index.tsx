import { createFileRoute } from '@tanstack/react-router'
import { useRef } from 'react'
import { Page } from '~/components/app/PageHeader'
import { HomeHero } from '~/features/dashboard/HomeHero'
import { HowItWorks } from '~/features/dashboard/HowItWorks'
import { Areas, Showcase } from '~/features/dashboard/Showcase'
import { homeHead } from '~/features/seo/page-heads'
import { Tips, YourSpace } from '~/features/dashboard/YourSpace'

export const Route = createFileRoute('/')({
  head: () => homeHead(),
  staticData: { crumb: 'Início' },
  component: Home,
})

function Home() {
  const howTo = useRef<HTMLDivElement>(null)
  return (
    <Page>
      <HomeHero onHowTo={() => howTo.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })} />
      <div className="flex flex-col gap-16 lg:gap-20">
        <div ref={howTo} className="scroll-mt-20">
          <HowItWorks />
        </div>
        <Areas />
        <Showcase />
        <YourSpace />
        <Tips />
      </div>
    </Page>
  )
}

/* ------------------------------------------------------------ seu espaço */
