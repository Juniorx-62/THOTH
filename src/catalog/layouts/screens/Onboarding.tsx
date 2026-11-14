import { useState } from 'react'
import { ArrowRight, Check, GitBranch, Rocket, UserPlus, Palette } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { Progress } from '../../components/progress/Progress'

const tasks = [
  { id: 'repo', title: 'Connect a repository', desc: 'Import from GitHub or GitLab to enable previews.', icon: GitBranch },
  { id: 'brand', title: 'Set your brand colours', desc: 'Tokens flow into every generated page.', icon: Palette },
  { id: 'team', title: 'Invite your team', desc: 'Editors can deploy; viewers can comment.', icon: UserPlus },
  { id: 'deploy', title: 'Ship your first deploy', desc: 'Push to main and watch it build.', icon: Rocket },
]

/** Onboarding checklist: welcome header, progress, actionable steps. */
export default function OnboardingLayout() {
  const [done, setDone] = useState<string[]>(['repo'])
  const pct = Math.round((done.length / tasks.length) * 100)
  return (
    <div className="@container min-h-full bg-background p-4 text-fg @3xl:p-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Getting started</span>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome to Northwind, Ada</h1>
          <p className="text-sm text-fg-muted">Four steps to a working workspace. You can come back to this list anytime.</p>
        </header>
        <Progress label={`${done.length} of ${tasks.length} complete`} value={pct} showValue />
        <ol className="flex flex-col gap-2">
          {tasks.map((t, i) => {
            const complete = done.includes(t.id)
            const next = !complete && tasks.findIndex((x) => !done.includes(x.id)) === i
            return (
              <li
                key={t.id}
                className={`flex items-center gap-4 rounded-xl border p-4 transition-colors ${next ? 'border-primary/50 bg-primary/6' : 'border-border bg-surface'}`}
              >
                <span className={`grid size-9 shrink-0 place-items-center rounded-lg ${complete ? 'bg-success/15 text-success' : 'bg-muted text-fg-muted'}`}>
                  {complete ? <Check className="size-4" /> : <t.icon className="size-4" />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className={`text-sm font-medium ${complete ? 'text-fg-muted line-through' : ''}`}>{t.title}</span>
                  <span className="text-xs text-fg-subtle">{t.desc}</span>
                </div>
                {complete ? (
                  <button className="text-xs text-fg-subtle hover:text-fg" onClick={() => setDone((d) => d.filter((x) => x !== t.id))}>
                    Undo
                  </button>
                ) : (
                  <Button size="sm" variant={next ? 'primary' : 'secondary'} rightIcon={<ArrowRight />} onClick={() => setDone((d) => [...d, t.id])}>
                    {next ? 'Start' : 'Do it'}
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
        {pct === 100 && <p className="rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm text-success">All set — your workspace is ready.</p>}
      </div>
    </div>
  )
}
