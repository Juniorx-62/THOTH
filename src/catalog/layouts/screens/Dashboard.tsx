import { BarChart3, FolderKanban, Gauge, Plus, Settings, Users } from 'lucide-react'
import { Button } from '../../components/button/Button'
import { LineChart } from '../../components/line-chart/LineChart'
import { AppFrame, Avatar, Panel, Stat, StatusPill } from '../parts'

const nav = [
  { label: 'Overview', icon: <Gauge />, active: true },
  { label: 'Projects', icon: <FolderKanban /> },
  { label: 'Team', icon: <Users /> },
  { label: 'Reports', icon: <BarChart3 /> },
  { label: 'Settings', icon: <Settings /> },
]

const deploys = [
  { name: 'web-app', who: 'Ada Okafor', when: '4m ago', status: 'Active' as const },
  { name: 'api-gateway', who: 'Bruno Lima', when: '22m ago', status: 'Active' as const },
  { name: 'docs', who: 'Chen Wei', when: '1h ago', status: 'Draft' as const },
  { name: 'billing', who: 'Dana Novak', when: '3h ago', status: 'Suspended' as const },
]

/** Overview dashboard: KPI row, trend chart, activity list. */
export default function DashboardLayout() {
  return (
    <AppFrame nav={nav} title="Overview" actions={<Button size="sm" leftIcon={<Plus />}>New project</Button>}>
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          <Stat label="Deploys" value="1,284" delta="+12% vs last week" />
          <Stat label="Build p95" value="1m 42s" delta="−18%" />
          <Stat label="Error rate" value="0.42%" delta="+0.05 pts" positive={false} />
          <Stat label="Active users" value="8,912" delta="+4.1%" />
        </div>
        <div className="grid gap-4 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="Requests">
            <LineChart
              title="Requests per month (sample)"
              labels={['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug']}
              series={[{ name: 'Requests', values: [42, 51, 48, 63, 71, 69, 82, 90] }]}
              height={200}
              showLegend={false}
            />
          </Panel>
          <Panel title="Recent deploys">
            <ul className="flex flex-col divide-y divide-border">
              {deploys.map((d, i) => (
                <li key={d.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Avatar name={d.who} tone={i} size={26} />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <span className="truncate text-sm font-medium">{d.name}</span>
                    <span className="text-xs text-fg-subtle">
                      {d.who} · {d.when}
                    </span>
                  </div>
                  <StatusPill status={d.status} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </AppFrame>
  )
}
