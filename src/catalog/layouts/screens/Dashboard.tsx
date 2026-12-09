import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, ChartColumnIcon, DashboardSpeed02Icon, FolderKanbanIcon, Settings01Icon, UserMultipleIcon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { LineChart } from '../../components/line-chart/LineChart'
import { AppFrame, Avatar, FillHeight, Panel, Stat, StatusPill } from '../parts'

const nav = [
  { label: 'Visão geral', icon: <HugeiconsIcon icon={DashboardSpeed02Icon} aria-hidden />, active: true },
  { label: 'Projetos', icon: <HugeiconsIcon icon={FolderKanbanIcon} aria-hidden /> },
  { label: 'Equipe', icon: <HugeiconsIcon icon={UserMultipleIcon} aria-hidden /> },
  { label: 'Relatórios', icon: <HugeiconsIcon icon={ChartColumnIcon} aria-hidden /> },
  { label: 'Configurações', icon: <HugeiconsIcon icon={Settings01Icon} aria-hidden /> },
]

const deploys = [
  { name: 'web-app', who: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', when: 'há 4 min', status: 'Active' as const },
  { name: 'api-gateway', who: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', when: 'há 22 min', status: 'Active' as const },
  { name: 'docs', who: 'Carla Mendes', photo: '/fotos/pessoas/carla.webp', when: 'há 1 h', status: 'Draft' as const },
  { name: 'billing', who: 'Diego Martins', photo: '/fotos/pessoas/diego.webp', when: 'há 3 h', status: 'Suspended' as const },
  { name: 'marketing-site', who: 'Juliana Alves', photo: '/fotos/pessoas/juliana.webp', when: 'há 5 h', status: 'Active' as const },
  { name: 'mobile-api', who: 'Lucas Prado', photo: '/fotos/pessoas/lucas.webp', when: 'ontem', status: 'Active' as const },
]

/** Overview dashboard: KPI row, trend chart, activity list. */
export default function DashboardLayout() {
  return (
    <AppFrame nav={nav} title="Visão geral" actions={<Button size="sm" leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Novo projeto</Button>}>
      <div className="flex flex-1 flex-col gap-4">
        <div className="grid grid-cols-2 gap-3 @4xl:grid-cols-4">
          <Stat label="Publicações" value="1.284" delta="+12% vs. semana passada" />
          <Stat label="Tempo de build p95" value="1 min 42 s" delta="−18%" />
          <Stat label="Taxa de erro" value="0,42%" delta="+0,05 p.p." positive={false} />
          <Stat label="Usuários ativos" value="8.912" delta="+4,1%" />
        </div>
        {/* The chart takes the height the screen has left (full screen); the list keeps its rows. */}
        <div className="grid flex-1 grid-cols-1 gap-4 @4xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Panel title="Requisições" fill>
            <FillHeight min={200}>
              {(h) => (
                <LineChart
                  title="Requisições por mês (exemplo)"
                  labels={['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago']}
                  series={[{ name: 'Requisições', values: [42, 51, 48, 63, 71, 69, 82, 90] }]}
                  height={h}
                  showLegend={false}
                />
              )}
            </FillHeight>
          </Panel>
          <Panel title="Publicações recentes">
            <ul className="flex flex-col divide-y divide-border">
              {deploys.map((d, i) => (
                <li key={d.name} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                  <Avatar name={d.who} src={d.photo} tone={i} size={26} />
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
