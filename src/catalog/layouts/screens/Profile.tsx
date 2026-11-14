import { useState } from 'react'
import { GitCommit, MapPin, MessageSquare, Star } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Tabs } from '../../components/tabs/Tabs'
import { Avatar } from '../parts'

const activity = [
  { icon: GitCommit, text: 'Pushed 3 commits to web-app/main', when: '2h' },
  { icon: MessageSquare, text: 'Commented on “Tokens v2 migration”', when: '5h' },
  { icon: Star, text: 'Starred design-tokens', when: '1d' },
  { icon: GitCommit, text: 'Opened PR #418 “Reduce motion support”', when: '2d' },
]

/** Profile: cover, identity block, stats, tabbed content with activity feed. */
export default function ProfileLayout() {
  const [tab, setTab] = useState('activity')
  const [following, setFollowing] = useState(false)
  return (
    <div className="@container min-h-full bg-background text-fg">
      <div className="h-28 border-b border-border bg-construction @3xl:h-36" />
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 pb-8 @3xl:px-8">
        <div className="-mt-10 flex flex-col gap-4 @2xl:flex-row @2xl:items-end">
          <div className="rounded-full border-4 border-background">
            <Avatar name="Ada Okafor" size={80} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Ada Okafor</h1>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
              <span>Design engineer</span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="size-3.5" /> Lagos
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary">Message</Button>
            <Button variant={following ? 'secondary' : 'primary'} onClick={() => setFollowing(!following)}>
              {following ? 'Following' : 'Follow'}
            </Button>
          </div>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-surface">
          {[
            ['Projects', '24'],
            ['Followers', '1.2k'],
            ['Reviews', '318'],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col items-center gap-0.5 py-3">
              <dd className="text-lg font-semibold tabular-nums">{v}</dd>
              <dt className="text-xs text-fg-subtle">{k}</dt>
            </div>
          ))}
        </dl>
        <Tabs
          aria-label="Profile sections"
          value={tab}
          onValueChange={setTab}
          items={[
            { id: 'activity', label: 'Activity' },
            { id: 'projects', label: 'Projects', badge: 24 },
            { id: 'about', label: 'About' },
          ]}
        />
        {tab === 'activity' ? (
          <ol className="relative flex flex-col gap-4 border-l border-border pl-5">
            {activity.map((a, i) => (
              <li key={i} className="relative flex items-start gap-3">
                <span className="absolute top-0.5 -left-[29px] grid size-4 place-items-center rounded-full border border-border-strong bg-background">
                  <a.icon className="size-2.5 text-fg-muted" />
                </span>
                <p className="flex-1 text-sm">{a.text}</p>
                <span className="font-mono text-xs text-fg-subtle">{a.when}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl border border-dashed border-border-strong p-6 text-center text-sm text-fg-muted">
            {tab === 'projects' ? '24 public projects would be listed here.' : 'Bio, links and skills.'}
          </p>
        )}
      </div>
    </div>
  )
}
