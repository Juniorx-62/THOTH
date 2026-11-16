import { useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Comment01Icon, GitCommitHorizontalIcon, Location01Icon, StarIcon } from '@hugeicons/core-free-icons'
import { Button } from '../../components/button/Button'
import { Tabs } from '../../components/tabs/Tabs'
import { Avatar } from '../parts'

const activity = [
  { icon: GitCommitHorizontalIcon, text: 'Enviou 3 commits para web-app/main', when: '2 h' },
  { icon: Comment01Icon, text: 'Comentou em “Migração para os tokens v2”', when: '5 h' },
  { icon: StarIcon, text: 'Favoritou design-tokens', when: '1 dia' },
  { icon: GitCommitHorizontalIcon, text: 'Abriu o PR #418 “Suporte a movimento reduzido”', when: '2 dias' },
]

/** Profile: cover, identity block, stats, tabbed content with activity feed. */
export default function ProfileLayout() {
  const [tab, setTab] = useState('activity')
  const [following, setFollowing] = useState(false)
  return (
    <div className="@container min-h-full bg-background text-fg">
      <img
        src="/fotos/lugares/recife-mar.webp"
        alt="Foto de capa: mar azul e quebra-mar em Recife"
        width={1600}
        height={400}
        loading="lazy"
        decoding="async"
        className="block h-28 w-full border-b border-border bg-muted object-cover @3xl:h-36"
      />
      <div className="mx-auto flex max-w-4xl flex-col gap-6 px-4 pb-8 @3xl:px-8">
        <div className="-mt-10 flex flex-col gap-4 @2xl:flex-row @2xl:items-end">
          <div className="rounded-full border-4 border-background">
            <Avatar name="Ana Souza" src="/fotos/pessoas/ana.webp" size={80} />
          </div>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <h1 className="text-xl font-semibold tracking-tight">Ana Souza</h1>
            <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-fg-muted">
              <span>Engenheira de design</span>
              <span className="inline-flex items-center gap-1">
                <HugeiconsIcon icon={Location01Icon} aria-hidden className="size-3.5" /> Recife
              </span>
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary">Enviar mensagem</Button>
            <Button variant={following ? 'secondary' : 'primary'} onClick={() => setFollowing(!following)}>
              {following ? 'Seguindo' : 'Seguir'}
            </Button>
          </div>
        </div>
        <dl className="grid grid-cols-3 divide-x divide-border rounded-xl border border-border bg-surface">
          {[
            ['Projetos', '24'],
            ['Seguidores', '1,2 mil'],
            ['Revisões', '318'],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col items-center gap-0.5 py-3">
              <dd className="text-lg font-semibold tabular-nums">{v}</dd>
              <dt className="text-xs text-fg-subtle">{k}</dt>
            </div>
          ))}
        </dl>
        <Tabs
          aria-label="Seções do perfil"
          value={tab}
          onValueChange={setTab}
          items={[
            { id: 'activity', label: 'Atividade' },
            { id: 'projects', label: 'Projetos', badge: 24 },
            { id: 'about', label: 'Sobre' },
          ]}
        />
        {tab === 'activity' ? (
          <ol className="relative flex flex-col gap-4 border-l border-border pl-5">
            {activity.map((a, i) => (
              <li key={i} className="relative flex items-start gap-3">
                <span className="absolute top-0.5 -left-[29px] grid size-4 place-items-center rounded-full border border-border-strong bg-background">
                  <HugeiconsIcon icon={a.icon} aria-hidden className="size-2.5 text-fg-muted" />
                </span>
                <p className="flex-1 text-sm">{a.text}</p>
                <span className="font-mono text-xs text-fg-subtle">{a.when}</span>
              </li>
            ))}
          </ol>
        ) : (
          <p className="rounded-xl border border-dashed border-border-strong p-6 text-center text-sm text-fg-muted">
            {tab === 'projects' ? 'Aqui apareceriam os 24 projetos públicos.' : 'Biografia, links e habilidades.'}
          </p>
        )}
      </div>
    </div>
  )
}
