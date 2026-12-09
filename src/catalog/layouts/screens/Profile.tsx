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
  { icon: Comment01Icon, text: 'Revisou “Tabela com seleção em lote”', when: '3 dias' },
  { icon: StarIcon, text: 'Favoritou motion-presets', when: '4 dias' },
  { icon: GitCommitHorizontalIcon, text: 'Enviou 5 commits para design-tokens/main', when: '6 dias' },
]

const skills = ['Sistemas de design', 'Acessibilidade', 'React', 'Figma', 'Movimento', 'Tokens']
const projects = [
  { name: 'design-tokens', about: 'Cores, espaços e tipos do produto', stars: 128 },
  { name: 'web-app', about: 'Painel dos clientes', stars: 64 },
  { name: 'motion-presets', about: 'Curvas e durações prontas', stars: 41 },
]

/** Profile: cover, identity block, stats, tabbed content with activity feed. */
export default function ProfileLayout() {
  const [tab, setTab] = useState('activity')
  const [following, setFollowing] = useState(false)
  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <img
        src="/fotos/lugares/recife-mar.webp"
        alt="Foto de capa: mar azul e quebra-mar em Recife"
        width={1600}
        height={400}
        loading="lazy"
        decoding="async"
        className="block h-28 w-full border-b border-border bg-muted object-cover @3xl:h-36 @[100rem]:h-52"
      />
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 pb-8 @5xl:max-w-6xl @3xl:px-8 @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem]">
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
        {/* Wide screens: the timeline beside an About column, both reaching the bottom of the screen. */}
        <div className="grid flex-1 gap-6 @5xl:grid-cols-[minmax(0,1fr)_20rem] @[100rem]:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="flex min-w-0 flex-col gap-6 @5xl:rounded-xl @5xl:border @5xl:border-border @5xl:bg-surface @5xl:p-6">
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
          <aside aria-label="Sobre Ana" className="hidden flex-col gap-6 rounded-xl border border-border bg-surface p-6 @5xl:flex">
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold">Sobre</h2>
              <p className="text-sm text-fg-muted">Cuida do sistema de design da Northwind há quatro anos. Gosta de componentes simples, documentação curta e interfaces que funcionam no teclado.</p>
            </section>
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold">Habilidades</h2>
              <ul className="flex flex-wrap gap-1.5">
                {skills.map((k) => (
                  <li key={k} className="rounded-full border border-border px-2.5 py-0.5 text-xs text-fg-muted">
                    {k}
                  </li>
                ))}
              </ul>
            </section>
            <section className="flex flex-col gap-2">
              <h2 className="text-sm font-semibold">Projetos em destaque</h2>
              <ul className="flex flex-col divide-y divide-border">
                {projects.map((p) => (
                  <li key={p.name} className="flex items-center gap-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-mono text-sm">{p.name}</p>
                      <p className="truncate text-xs text-fg-subtle">{p.about}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs text-fg-muted tabular-nums">
                      <HugeiconsIcon icon={StarIcon} aria-hidden className="size-3.5" /> {p.stars}
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          </aside>
        </div>
      </div>
    </div>
  )
}
