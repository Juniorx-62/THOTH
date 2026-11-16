import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Add01Icon, Notification01Icon, Search01Icon } from '@hugeicons/core-free-icons'
import type { ThemeName } from '@brand/tokens/source'
import { PreviewCanvas } from '~/components/preview/PreviewCanvas'
import { Badge, Button, Card, CardHeader, Checkbox, Input, Progress, Select, Switch, Tabs } from '~/components/ui'
import { BarChart } from '~/catalog/components/bar-chart/BarChart'
import { tokenSetToVars, type TokenSet } from '~/data/models/token-set'

const sample = [
  { label: 'T1', value: 32 },
  { label: 'T2', value: 48 },
  { label: 'T3', value: 41 },
  { label: 'T4', value: 63 },
]

/** Real library components rendered with the token set applied as scoped CSS variables. */
export function TokenPreview({ set, theme }: { set: TokenSet; theme: ThemeName }) {
  const [tab, setTab] = useState('overview')
  const [on, setOn] = useState(true)
  const [checked, setChecked] = useState(true)
  const [plan, setPlan] = useState<string | null>('pro')
  const vars = tokenSetToVars(set, theme)

  return (
    <PreviewCanvas theme={theme} background="plain" vars={vars} layout="fill" minHeight={0} label="Prévia dos tokens" className="font-sans">
      <div className="flex flex-col gap-4 text-sm">
        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="inscription text-fg-subtle">Espaço de trabalho</span>
            <span className="text-lg font-semibold tracking-tight text-fg">Projetos</span>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" size="icon" aria-label="Notificações">
              <HugeiconsIcon icon={Notification01Icon} aria-hidden />
            </Button>
            <Button leftIcon={<HugeiconsIcon icon={Add01Icon} aria-hidden />}>Novo</Button>
          </div>
        </div>

        <Tabs
          aria-label="Abas da prévia"
          value={tab}
          onValueChange={setTab}
          items={[
            { id: 'overview', label: 'Visão geral' },
            { id: 'members', label: 'Membros', badge: 4 },
            { id: 'settings', label: 'Configurações' },
          ]}
        />

        <div className="grid gap-3 sm:grid-cols-2">
          <Card padding="md">
            <CardHeader title="loja-online" description="Publicado há 4 min" action={<Badge tone="success">No ar</Badge>} />
            <div className="mt-4">
              <Progress label="Nova versão" value={72} showValue size="sm" />
            </div>
          </Card>
          <Card padding="md" variant="elevated">
            <span className="inscription text-fg-subtle">Pedidos</span>
            <BarChart title="Exemplo de pedidos por trimestre" data={sample} height={110} showGrid={false} animate={false} />
          </Card>
        </div>

        <Card padding="md" className="flex flex-col gap-3">
          <Input leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />} placeholder="Buscar projetos…" aria-label="Buscar projetos" />
          <Select
            aria-label="Plano"
            value={plan}
            onValueChange={setPlan}
            options={[
              { value: 'hobby', label: 'Pessoal' },
              { value: 'pro', label: 'Pro' },
              { value: 'team', label: 'Equipe' },
            ]}
          />
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Checkbox checked={checked} onCheckedChange={setChecked} label="Novidades por e-mail" />
            <Switch checked={on} onCheckedChange={setOn} label="Prévias" size="sm" />
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge tone="primary">Principal</Badge>
            <Badge tone="accent">Destaque</Badge>
            <Badge tone="success">Sucesso</Badge>
            <Badge tone="warning">Atenção</Badge>
            <Badge tone="error">Erro</Badge>
            <Badge tone="info">Informação</Badge>
          </div>
          <div className="flex flex-wrap gap-2 border-t border-border pt-3">
            <Button>Salvar</Button>
            <Button variant="secondary">Cancelar</Button>
            <Button variant="outline">Exportar</Button>
            <Button variant="destructive">Excluir</Button>
          </div>
        </Card>
        <p className="text-fg-muted">
          Texto de parágrafo em <code className="font-mono text-xs text-fg">text-sm</code> sobre a <span className="text-fg">superfície</span>; os links usam a{' '}
          <a href="#" onClick={(e) => e.preventDefault()} className="text-primary-emphasis underline-offset-4 hover:underline">
            ênfase da cor principal
          </a>
          .
        </p>
      </div>
    </PreviewCanvas>
  )
}
