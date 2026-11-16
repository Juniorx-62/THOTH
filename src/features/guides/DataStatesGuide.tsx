import { useEffect, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { CloudOffIcon, RedoIcon, UserAdd01Icon, UserMultipleIcon } from '@hugeicons/core-free-icons'
import { Alert } from '~/catalog/components/alert/Alert'
import { Avatar } from '~/catalog/components/avatar/Avatar'
import { StatusBadge } from '~/catalog/components/badge/StatusBadge'
import { Button } from '~/catalog/components/button/Button'
import { EmptyState } from '~/catalog/components/empty-state/EmptyState'
import { SegmentedControl } from '~/catalog/components/segmented/SegmentedControl'
import { SkeletonFrom } from '~/catalog/components/skeleton/Skeleton'
import { SectionHeader } from '~/components/app/PageHeader'

type State = 'loading' | 'empty' | 'error' | 'stale' | 'ready'

const members = [
  { name: 'Ana Souza', photo: '/fotos/pessoas/ana.webp', role: 'Proprietário', status: 'Ativo' },
  { name: 'Rafael Lima', photo: '/fotos/pessoas/rafael.webp', role: 'Administrador', status: 'Ativo' },
  // Invited and not signed in yet: no photo, so the avatar shows the initials.
  { name: 'Carla Mendes', photo: undefined, role: 'Editor', status: 'Convidado' },
  { name: 'Diego Martins', photo: '/fotos/pessoas/diego.webp', role: 'Leitor', status: 'Ativo' },
]

const states: Array<{ id: State; label: string; title: string; rule: string }> = [
  {
    id: 'loading',
    label: 'Carregando',
    title: 'Primeiro carregamento, ainda sem dados',
    rule: 'Mostre o layout real como esqueleto, marque a área com aria-busy e só exiba o indicador de carregamento se a espera passar de uns 250 ms, para que respostas rápidas não pisquem na tela.',
  },
  {
    id: 'empty',
    label: 'Vazio',
    title: 'Carregou, e não há nada',
    rule: 'Diga por que está vazio e ofereça a próxima ação. Vazio é uma resposta de verdade; nunca é assim que uma falha aparece.',
  },
  {
    id: 'error',
    label: 'Erro',
    title: 'Falhou, e não há nada para mostrar',
    rule: 'Troque o conteúdo pela falha e por um botão de tentar de novo. Nunca por uma lista vazia, que daria a entender que não há dados.',
  },
  {
    id: 'stale',
    label: 'Erro + dados',
    title: 'Não atualizou, mas há dados anteriores',
    rule: 'Mantenha os dados na tela e coloque acima deles um alerta compacto com o horário da última versão boa e um botão de tentar de novo.',
  },
  {
    id: 'ready',
    label: 'Pronto',
    title: 'Dados carregados',
    rule: 'A visão normal. As atualizações em segundo plano mantêm o conteúdo no lugar, sem voltar para o esqueleto.',
  },
]

function MemberList() {
  return (
    <ul className="divide-y divide-border">
      {members.map((m) => (
        <li key={m.name} className="flex items-center gap-3 px-4 py-2.5">
          <Avatar name={m.name} src={m.photo} size="sm" />
          <span className="flex min-w-0 flex-1 flex-col">
            <span className="truncate text-sm font-medium">{m.name}</span>
            <span className="truncate text-xs text-fg-subtle">{m.role}</span>
          </span>
          <StatusBadge tone={m.status === 'Ativo' ? 'success' : 'info'} dot>
            {m.status}
          </StatusBadge>
        </li>
      ))}
    </ul>
  )
}

export function DataStatesGuide() {
  const [state, setState] = useState<State>('loading')
  const [retrying, setRetrying] = useState(false)

  // Retry flows through loading like a real request would.
  useEffect(() => {
    if (!retrying) return
    const t = setTimeout(() => {
      setRetrying(false)
      setState('ready')
    }, 1200)
    return () => clearTimeout(t)
  }, [retrying])

  const retry = () => {
    setState('loading')
    setRetrying(true)
  }

  const info = states.find((s) => s.id === state)!

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="demo-h">
        <SectionHeader id="demo-h" title="Um cartão, todos os estados" />
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,320px)]">
          <div className="flex min-w-0 flex-col gap-3">
            <SegmentedControl<State>
              label="Estado dos dados"
              size="sm"
              value={state}
              onValueChange={(s) => {
                setRetrying(false)
                setState(s)
              }}
              options={states.map((s) => ({ value: s.id, label: s.label }))}
            />
            <section aria-labelledby="members-h" className="overflow-hidden rounded-xl border border-border bg-surface">
              <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
                <h3 id="members-h" className="flex items-center gap-2 text-sm font-medium">
                  <HugeiconsIcon icon={UserMultipleIcon} className="size-4 text-fg-subtle" aria-hidden /> Membros
                </h3>
                <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={UserAdd01Icon} aria-hidden />}>
                  Convidar
                </Button>
              </header>

              {state === 'loading' && (
                <SkeletonFrom loading label="Carregando membros">
                  <MemberList />
                </SkeletonFrom>
              )}

              {state === 'empty' && (
                <EmptyState
                  variant="compact"
                  icon={<HugeiconsIcon icon={UserMultipleIcon} aria-hidden />}
                  title="Ainda não há membros"
                  description="Convide pessoas da equipe para trabalhar nos projetos com você."
                  actions={
                    <Button size="sm" leftIcon={<HugeiconsIcon icon={UserAdd01Icon} aria-hidden />}>
                      Convidar membros
                    </Button>
                  }
                />
              )}

              {state === 'error' && (
                <div role="alert">
                  <EmptyState
                    variant="compact"
                    icon={<HugeiconsIcon icon={CloudOffIcon} aria-hidden />}
                    title="Não foi possível carregar os membros"
                    description="O servidor não respondeu. Nada foi alterado."
                    actions={
                      <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={RedoIcon} aria-hidden />} onClick={retry}>
                        Tentar de novo
                      </Button>
                    }
                  />
                </div>
              )}

              {state === 'stale' && (
                <>
                  <div className="border-b border-border p-3">
                    <Alert
                      tone="error"
                      compact
                      live
                      title="Não foi possível atualizar. Mostrando os membros das 10:42."
                      actions={
                        <Button size="sm" variant="secondary" leftIcon={<HugeiconsIcon icon={RedoIcon} aria-hidden />} onClick={retry}>
                          Tentar de novo
                        </Button>
                      }
                    />
                  </div>
                  <MemberList />
                </>
              )}

              {state === 'ready' && <MemberList />}
            </section>
          </div>

          <aside aria-label="O que este estado significa" className="flex flex-col gap-3 lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:self-start">
            <h3 className="text-base font-semibold tracking-tight">{info.title}</h3>
            <p className="text-sm text-fg-muted">{info.rule}</p>
            {retrying && <p className="font-mono text-xs text-fg-subtle">Tentando de novo… em instantes, vira Pronto.</p>}
          </aside>
        </div>
      </section>

      <section aria-labelledby="decide-h">
        <SectionHeader id="decide-h" title="Como escolher o estado" />
        <ol className="flex flex-col gap-2">
          {[
            ['Os dados ainda estão a caminho e não há nada na tela?', 'Carregando: esqueleto do layout real.'],
            ['O pedido de dados falhou?', 'Se ainda há dados na tela: Erro + dados. Se não há: Erro. Nunca Vazio.'],
            ['O pedido deu certo, mas sem nenhum item?', 'Vazio: com o motivo e a próxima ação.'],
            ['Nos outros casos', 'Pronto. As atualizações em segundo plano não voltam para Carregando.'],
          ].map(([q, a], i) => (
            <li key={q} className="grid grid-cols-[1.75rem_minmax(0,1fr)] gap-3 rounded-lg border border-border bg-surface px-3 py-2.5">
              <span className="grid size-7 place-items-center rounded-md border border-border-strong font-mono text-xs text-fg-muted">{i + 1}</span>
              <span className="flex flex-col gap-0.5 text-sm">
                <span className="font-medium text-fg">{q}</span>
                <span className="text-fg-muted">{a}</span>
              </span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  )
}
