import { useState } from 'react'
import { Bell, Plus, Search } from 'lucide-react'
import type { ThemeName } from '@brand/tokens/source'
import { PreviewCanvas } from '~/components/preview/PreviewCanvas'
import { Badge, Button, Card, CardHeader, Checkbox, Input, Progress, Select, Switch, Tabs } from '~/components/ui'
import { BarChart } from '~/catalog/components/bar-chart/BarChart'
import { tokenSetToVars, type TokenSet } from '~/data/models/token-set'

const sample = [
  { label: 'Q1', value: 32 },
  { label: 'Q2', value: 48 },
  { label: 'Q3', value: 41 },
  { label: 'Q4', value: 63 },
]

/** Real library components rendered with the token set applied as scoped CSS variables. */
export function TokenPreview({ set, theme }: { set: TokenSet; theme: ThemeName }) {
  const [tab, setTab] = useState('overview')
  const [on, setOn] = useState(true)
  const [checked, setChecked] = useState(true)
  const [plan, setPlan] = useState<string | null>('pro')
  const vars = tokenSetToVars(set, theme)

  return (
    <PreviewCanvas theme={theme} background="plain" vars={vars} layout="fill" minHeight={0} label="Token preview" className="font-sans">
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="inscription text-fg-subtle">Workspace</span>
            <span className="text-lg font-semibold tracking-tight text-fg">Projects</span>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="icon" aria-label="Notifications">
              <Bell />
            </Button>
            <Button leftIcon={<Plus />}>New</Button>
          </div>
        </div>

        <Tabs
          aria-label="Preview tabs"
          value={tab}
          onValueChange={setTab}
          items={[
            { id: 'overview', label: 'Overview' },
            { id: 'members', label: 'Members', badge: 4 },
            { id: 'settings', label: 'Settings' },
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Card padding="md">
            <CardHeader title="thoth-web" description="Deployed 4 min ago" action={<Badge tone="success">Ready</Badge>} />
            <div className="mt-4">
              <Progress label="Build" value={72} showValue size="sm" />
            </div>
          </Card>
          <Card padding="md" variant="elevated">
            <span className="inscription text-fg-subtle">Throughput</span>
            <BarChart title="Sample throughput" data={sample} height={110} showGrid={false} animate={false} />
          </Card>
        </div>

        <Card padding="md" className="flex flex-col gap-3">
          <Input leading={<Search />} placeholder="Search projects…" aria-label="Search projects" />
          <Select
            aria-label="Plan"
            value={plan}
            onValueChange={setPlan}
            options={[
              { value: 'hobby', label: 'Hobby' },
              { value: 'pro', label: 'Pro' },
              { value: 'team', label: 'Team' },
            ]}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Checkbox checked={checked} onCheckedChange={setChecked} label="Email updates" />
            <Switch checked={on} onCheckedChange={setOn} label="Previews" size="sm" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">Primary</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="warning">Warning</Badge>
            <Badge tone="error">Error</Badge>
            <Badge tone="info">Info</Badge>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Button>Save</Button>
            <Button variant="secondary">Cancel</Button>
            <Button variant="outline">Export</Button>
            <Button variant="destructive">Delete</Button>
          </div>
        </Card>
        <p className="text-fg-muted">
          Body copy at <code className="font-mono text-xs text-fg">text-sm</code> sits on <span className="text-fg">surface</span>; links use{' '}
          <a href="#" onClick={(e) => e.preventDefault()} className="text-primary-emphasis underline-offset-4 hover:underline">
            primary emphasis
          </a>
          .
        </p>
      </div>
    </PreviewCanvas>
  )
}
