import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, GitBranchIcon, PaintBoardIcon, Rocket01Icon, Tick02Icon, UserAdd01Icon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Progress } from '../../components/progress/Progress'

const tasks = [
  { id: 'repo', title: 'Conectar um repositório', desc: 'Importe do GitHub ou do GitLab para ativar as prévias.', icon: GitBranchIcon },
  { id: 'brand', title: 'Definir as cores da marca', desc: 'Os tokens chegam a todas as páginas geradas.', icon: PaintBoardIcon },
  { id: 'team', title: 'Convidar a equipe', desc: 'Editores podem publicar; leitores podem comentar.', icon: UserAdd01Icon },
  { id: 'deploy', title: 'Fazer a primeira publicação', desc: 'Envie para a branch main e acompanhe o build.', icon: Rocket01Icon },
]

/** Onboarding checklist: welcome header, progress, actionable steps. */
export default function OnboardingLayout() {
  const [done, setDone] = useState<string[]>(['repo'])
  const pct = Math.round((done.length / tasks.length) * 100)
  return (
    <div className="@container flex min-h-full flex-col bg-background p-4 text-fg @3xl:p-10">
      {/* Full screen on a tall screen: the form sits in the middle, a little wider on big screens. */}
      <div className="mx-auto my-auto flex w-full max-w-2xl flex-col gap-6 @[100rem]:max-w-3xl">
        <header className="flex flex-col gap-2">
          <span className="font-mono text-2xs tracking-inscription text-fg-subtle uppercase">Primeiros passos</span>
          <h1 className="text-2xl font-semibold tracking-tight">Boas-vindas à Northwind, Ana</h1>
          <p className="text-sm text-fg-muted">Quatro passos para deixar seu espaço de trabalho pronto. Você pode voltar a esta lista quando quiser.</p>
        </header>
        <Progress label={`${done.length} de ${tasks.length} concluídos`} value={pct} showValue />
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
                  {complete ? <HugeiconsIcon icon={Tick02Icon} aria-hidden className="size-4" /> : <HugeiconsIcon icon={t.icon} aria-hidden className="size-4" />}
                </span>
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className={`text-sm font-medium ${complete ? 'text-fg-muted line-through' : ''}`}>{t.title}</span>
                  <span className="text-xs text-fg-subtle">{t.desc}</span>
                </div>
                {complete ? (
                  <button className="text-xs text-fg-subtle hover:text-fg" onClick={() => setDone((d) => d.filter((x) => x !== t.id))}>
                    Desfazer
                  </button>
                ) : (
                  <Button size="sm" variant={next ? 'primary' : 'secondary'} rightIcon={<HugeiconsIcon icon={ArrowRight02Icon} aria-hidden />} onClick={() => setDone((d) => [...d, t.id])}>
                    {next ? 'Começar' : 'Fazer'}
                  </Button>
                )}
              </li>
            )
          })}
        </ol>
        {pct === 100 && <p className="rounded-lg border border-success/30 bg-success/8 px-3 py-2 text-sm text-success">Tudo certo! Seu espaço de trabalho está pronto.</p>}
      </div>
    </div>
  )
}
