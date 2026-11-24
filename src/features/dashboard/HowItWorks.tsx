import { Link } from '@tanstack/react-router'
import { useMemo, useState, type ReactNode } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { ArrowRight02Icon, Search01Icon } from '@hugeicons/core-free-icons'
import { CodeBlock } from '~/components/code/CodeBlock'
import { Button, CopyButton, Input, Tabs } from '~/components/ui'
import type { ButtonSize, ButtonVariant } from '~/components/ui'
import { useReferences } from '~/data/stores/references'
import { globalSearch, kindLabels } from '~/features/search/search-index'
import { Reveal } from './Reveal'

const variants: Array<{ id: ButtonVariant; label: string }> = [
  { id: 'primary', label: 'Principal' },
  { id: 'secondary', label: 'Secundário' },
  { id: 'outline', label: 'Contorno' },
  { id: 'ghost', label: 'Fantasma' },
]
const sizes: Array<{ id: ButtonSize; label: string }> = [
  { id: 'sm', label: 'P' },
  { id: 'md', label: 'M' },
  { id: 'lg', label: 'G' },
]
const tries = ['menu', 'tabela', 'carregando', 'login']

/** "How it works" — three verbs, each with a small working demo. */
export function HowItWorks() {
  const [variant, setVariant] = useState<ButtonVariant>('primary')
  const [size, setSize] = useState<ButtonSize>('md')
  const code = `<Button variant="${variant}" size="${size}">\n  Salvar alterações\n</Button>`

  return (
    <section aria-labelledby="how-title" className="scroll-mt-24">
      <div className="mb-6 flex max-w-2xl flex-col gap-2">
        <span className="inscription text-fg-subtle">Como funciona</span>
        <h2 id="how-title" className="text-xl font-semibold tracking-tight text-fg">
          Três passos, do problema ao código no seu projeto
        </h2>
        <p className="text-base text-fg-muted">
          Os quadros abaixo funcionam de verdade. Experimente. Para o passo a passo completo, veja o guia{' '}
          <Link to="/guides/$guideId" params={{ guideId: 'use-in-project' }} className="text-primary-emphasis underline underline-offset-2">
            Como levar uma peça para o seu projeto
          </Link>
          .
        </p>
      </div>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Reveal>
          <Step n={1} title="Encontre" text="Busque pelo nome, em português ou em inglês, ou navegue pelas categorias.">
            <FindDemo />
          </Step>
        </Reveal>
        <Reveal delay={90}>
          <Step n={2} title="Teste" text="Cada peça funciona ao vivo. Mude o estilo e o tamanho e veja o resultado na hora.">
            <div className="flex flex-col gap-3">
              <Tabs aria-label="Estilo do botão" variant="segmented" size="sm" fullWidth value={variant} onValueChange={(v) => setVariant(v as ButtonVariant)} items={variants} />
              <div className="flex items-center gap-3">
                <Tabs aria-label="Tamanho do botão" variant="segmented" size="sm" value={size} onValueChange={(v) => setSize(v as ButtonSize)} items={sizes} />
                <span className="text-xs text-fg-subtle">tamanho</span>
              </div>
              <div className="grid min-h-24 place-items-center rounded-lg border border-border bg-construction p-4">
                <Button variant={variant} size={size}>
                  Salvar alterações
                </Button>
              </div>
            </div>
          </Step>
        </Reveal>
        <Reveal delay={180}>
          <Step n={3} title="Copie" text="O código acompanha o que você escolheu. Um clique copia; o arquivo completo fica na página da peça.">
            <div className="flex flex-col gap-3">
              <div className="overflow-hidden rounded-lg border border-border bg-background-subtle">
                <div className="flex items-center justify-between border-b border-border bg-surface/60 py-1 pr-1.5 pl-3">
                  <span className="font-mono text-2xs text-fg-subtle">exemplo.tsx</span>
                  <CopyButton size="sm" value={code} label="Copiar o código do botão" />
                </div>
                <CodeBlock code={code} language="tsx" lineNumbers={false} />
              </div>
              <Link to="/components/$componentId" params={{ componentId: 'button' }} className="inline-flex min-h-6 items-center gap-1 text-sm text-primary-emphasis hover:underline">
                Ver o Botão completo <HugeiconsIcon icon={ArrowRight02Icon} className="size-3.5" aria-hidden />
              </Link>
            </div>
          </Step>
        </Reveal>
      </div>
    </section>
  )
}

function Step({ n, title, text, children }: { n: number; title: string; text: string; children: ReactNode }) {
  return (
    <article className="flex h-full flex-col gap-4 rounded-xl border border-border bg-surface p-4 sm:p-5">
      <header className="flex items-start gap-3">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary/15 font-mono text-xs font-semibold text-primary-emphasis">{n}</span>
        <div className="flex flex-col gap-1">
          <h3 className="text-md font-medium text-fg">{title}</h3>
          <p className="text-sm text-fg-muted">{text}</p>
        </div>
      </header>
      {children}
    </article>
  )
}

/** Real search over the whole catalogue (the same one as Ctrl K). */
function FindDemo() {
  const [q, setQ] = useState('')
  const { data: refs } = useReferences()
  const results = useMemo(() => (q.trim() ? globalSearch(q, refs.items).filter((r) => r.kind !== 'category').slice(0, 4) : []), [q, refs.items])
  return (
    <div className="flex flex-col gap-3">
      <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Digite: menu, tabela, botão…" aria-label="Buscar na biblioteca" leading={<HugeiconsIcon icon={Search01Icon} aria-hidden />} />
      {q.trim() ? (
        results.length ? (
          <ul className="flex flex-col divide-y divide-border overflow-hidden rounded-lg border border-border">
            {results.map((r) => (
              <li key={r.key}>
                <Link to={r.to} className="flex items-center gap-2 px-3 py-2 text-sm hover:bg-muted/50 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-ring">
                  <span className="min-w-0 flex-1 truncate text-fg">{r.title}</span>
                  <span className="shrink-0 text-2xs text-fg-subtle">{kindLabels[r.kind]}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-lg border border-dashed border-border-strong px-3 py-4 text-center text-sm text-fg-muted">Nada encontrado. Tente outra palavra.</p>
        )
      ) : (
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-fg-subtle">Experimente:</span>
          {tries.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setQ(t)}
              className="h-7 rounded-md border border-border bg-background-subtle px-2.5 text-xs text-fg-muted transition-colors hover:border-border-strong hover:text-fg focus-visible:outline-2 focus-visible:outline-ring"
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
