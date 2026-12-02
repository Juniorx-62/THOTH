import { useState, type ReactNode } from 'react'
import { Link } from '@tanstack/react-router'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, CreditCardIcon, Delete02Icon } from '@hugeicons/core-free-icons'
import { getComponent } from '~/catalog/components-catalog'
import { Alert } from '~/catalog/components/alert/Alert'
import { StatusBadge } from '~/catalog/components/badge/StatusBadge'
import { Button } from '~/catalog/components/button/Button'
import { ConfirmProvider, useConfirm } from '~/catalog/components/confirm/Confirm'
import { useToast } from '~/catalog/components/toast/Toast'
import { SectionHeader } from '~/components/app/PageHeader'
import { cn } from '~/lib/utils'

interface Level {
  id: string
  scope: string
  use: string
  component: string
  when: string
  avoid: string
  demo: 'banner' | 'alert' | 'badge' | 'toast' | 'error' | 'confirm'
}

/** Library page of the component each level is built with. */
const componentFor: Record<Level['demo'], string> = {
  banner: 'alert',
  alert: 'alert',
  badge: 'status-badge',
  toast: 'toast',
  error: 'confirm',
  confirm: 'confirm',
}

const levels: Level[] = [
  {
    id: 'banner',
    scope: 'A conta inteira',
    use: 'Faixa acima do aplicativo',
    component: 'Alert (accent) como faixa no topo',
    when: 'Falha na cobrança, fim do período de teste, manutenção: algo que afeta todas as páginas.',
    avoid: 'Novidades de uma página só, ou qualquer coisa que importe em uma única tela.',
    demo: 'banner',
  },
  {
    id: 'alert',
    scope: 'Uma área da página',
    use: 'Alerta na página',
    component: 'Alert',
    when: 'Uma seção precisa de ação: um domínio para verificar, dados que não foram atualizados.',
    avoid: 'Enfeitar o espaço entre seções. No máximo um por área, e só se alguém precisar agir.',
    demo: 'alert',
  },
  {
    id: 'badge',
    scope: 'O item na tela',
    use: 'Selo de status',
    component: 'StatusBadge',
    when: 'O estado do que a página mostra: Publicado, Suspenso, Aguardando o cliente.',
    avoid: 'Explicar o que fazer. Um selo dá nome a um estado, nada mais.',
    demo: 'badge',
  },
  {
    id: 'toast',
    scope: 'Uma ação concluída',
    use: 'Aviso rápido de sucesso',
    component: 'Toast (useToast)',
    when: 'Salvo, enviado, copiado: confirme que deu certo e ofereça Desfazer quando a ação puder ser revertida.',
    avoid: 'Erros que pedem uma decisão, ou qualquer coisa que a pessoa precise ler para continuar.',
    demo: 'toast',
  },
  {
    id: 'error',
    scope: 'Uma ação que falhou',
    use: 'Diálogo de alerta',
    component: 'useConfirm().alert',
    when: 'O clique não funcionou e a pessoa precisa saber disso antes de fazer qualquer outra coisa.',
    avoid: 'Erros de validação: esses ficam ao lado do campo.',
    demo: 'error',
  },
  {
    id: 'confirm',
    scope: 'Uma ação destrutiva',
    use: 'Diálogo de confirmação',
    component: 'useConfirm().confirm (danger)',
    when: 'Excluir, revogar, cobrar: diga qual é a consequência; o foco começa em Cancelar.',
    avoid: 'Ações reversíveis: faça a ação e ofereça Desfazer, em vez de perguntar antes.',
    demo: 'confirm',
  },
]

const rules = [
  'Escolha o menor nível que ainda chega até a pessoa: um selo antes de um alerta, um alerta antes de uma faixa.',
  'Só interrompa quando alguém precisar agir ou decidir. Informação que pode esperar fica na própria página.',
  'Uma mensagem por área. Dois alertas na mesma seção indicam que um deles sobra.',
  'As palavras carregam o sentido; cor e ícones só reforçam.',
  'Em caso de erro, mantenha na tela os dados que ainda valem. Uma falha nunca vira uma página vazia.',
]

function Demo({ level }: { level: Level }) {
  const { toast } = useToast()
  const { confirm, alert } = useConfirm()
  const [result, setResult] = useState<string | null>(null)

  const frame = (children: ReactNode) => <div className="flex min-h-28 flex-col justify-center gap-3 rounded-lg border border-dashed border-border-strong bg-background p-4">{children}</div>

  switch (level.demo) {
    case 'banner':
      return frame(
        <Alert
          tone="warning"
          appearance="accent"
          icon={<HugeiconsIcon icon={CreditCardIcon} aria-hidden />}
          title="Seu último pagamento não foi aprovado"
          compact
          actions={
            <Button size="sm" variant="secondary">
              Atualizar cartão
            </Button>
          }
        />,
      )
    case 'alert':
      return frame(
        <Alert tone="info" title="Verifique o domínio thoth.dev para enviar e-mails por ele" actions={<Button size="sm">Verificar domínio</Button>}>
          Adicione o registro TXT mostrado nas configurações de DNS. Pode levar alguns minutos para valer.
        </Alert>,
      )
    case 'badge':
      return frame(
        <div className="flex items-center gap-3">
          <span className="text-md font-semibold tracking-tight">Campanha de Natal</span>
          <StatusBadge tone="success" dot="pulse">
            No ar
          </StatusBadge>
          <StatusBadge tone="neutral" appearance="outline">
            Rascunho
          </StatusBadge>
        </div>,
      )
    case 'toast':
      return frame(
        <Button
          variant="secondary"
          onClick={() =>
            toast({
              title: 'Alterações salvas',
              description: 'Seu perfil está atualizado.',
              variant: 'success',
              action: { label: 'Desfazer', onClick: () => toast({ title: 'Alteração desfeita' }) },
            })
          }
        >
          Salvar perfil
        </Button>,
      )
    case 'error':
      return frame(
        <Button
          variant="secondary"
          onClick={async () => {
            await alert({ title: 'A exportação falhou', description: 'O arquivo passou de 50 MB. Diminua o período e tente de novo.' })
            setResult('Alerta lido')
          }}
        >
          Exportar membros
        </Button>,
      )
    case 'confirm':
      return frame(
        <div className="flex flex-col items-start gap-2">
          <Button
            variant="destructive"
            leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />}
            onClick={async () => {
              const ok = await confirm({
                title: 'Excluir “Campanha de Natal”?',
                description: 'O projeto e as 12 telas dele serão excluídos para todos. Não dá para desfazer.',
                confirmLabel: 'Excluir projeto',
                tone: 'danger',
              })
              setResult(ok ? 'Excluído' : 'Cancelado')
            }}
          >
            Excluir projeto
          </Button>
          <span className="h-4 font-mono text-2xs text-fg-subtle" aria-live="polite">
            {result && `→ ${result}`}
          </span>
        </div>,
      )
  }
}

export function FeedbackGuide() {
  const [active, setActive] = useState(levels[0].id)
  const level = levels.find((l) => l.id === active)!
  const linked = getComponent(componentFor[level.demo])
  return (
    <ConfirmProvider>
      <div className="flex flex-col gap-10">
        <section aria-labelledby="levels-h">
          <SectionHeader id="levels-h" title="Seis níveis, do mais amplo ao mais restrito" />
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
            <ol className="flex flex-col gap-1.5">
              {levels.map((l, i) => (
                <li key={l.id}>
                  <button
                    type="button"
                    onClick={() => setActive(l.id)}
                    aria-current={active === l.id || undefined}
                    className={cn(
                      'grid w-full grid-cols-[1.75rem_minmax(0,1fr)] gap-x-3 gap-y-0.5 rounded-lg border px-3 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-ring',
                      active === l.id ? 'border-border-strong bg-surface' : 'border-transparent hover:bg-muted/50',
                    )}
                  >
                    <span className="row-span-2 grid size-7 place-items-center rounded-md border border-border-strong font-mono text-xs text-fg-muted">{i + 1}</span>
                    <span className="flex flex-wrap items-baseline gap-x-2 text-sm">
                      <span className="font-medium text-fg">{l.scope}</span>
                      <span className="text-fg-subtle">→ {l.use}</span>
                    </span>
                    <span className="truncate font-mono text-2xs text-fg-subtle">{l.component}</span>
                  </button>
                </li>
              ))}
            </ol>
            <div className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--layout-header)+1.5rem)] lg:self-start">
              <Demo key={level.id} level={level} />
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-xs text-fg-subtle">Use quando</dt>
                  <dd className="text-fg">{level.when}</dd>
                </div>
                <div>
                  <dt className="text-xs text-fg-subtle">Não use para</dt>
                  <dd className="text-fg-muted">{level.avoid}</dd>
                </div>
              </dl>
              {linked && (
                <Link
                  to="/components/$componentId"
                  params={{ componentId: linked.id }}
                  className="inline-flex w-fit items-center gap-1 rounded-sm text-sm text-primary-emphasis hover:underline focus-visible:outline-2 focus-visible:outline-ring"
                >
                  Ver o componente {linked.name}
                  <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
                </Link>
              )}
            </div>
          </div>
        </section>

        <section aria-labelledby="rules-h">
          <SectionHeader id="rules-h" title="Regras" />
          <ul className="flex flex-col gap-2.5">
            {rules.map((r) => (
              <li key={r} className="flex gap-2.5 text-sm text-fg-muted">
                <span aria-hidden className="mt-2 h-px w-3 shrink-0 bg-primary-emphasis" />
                {r}
              </li>
            ))}
          </ul>
        </section>
      </div>
    </ConfirmProvider>
  )
}
