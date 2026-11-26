import type { ReactNode } from 'react'
import type { ComponentDefinition, ControlSchema } from '~/catalog/types'
import { SectionHeader } from '~/components/app/PageHeader'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyDef = ComponentDefinition<any>

/** The `import` lines at the top of a usage snippet, and the rest. */
function splitUsage(code: string) {
  const lines = code.split('\n')
  const imports = lines.filter((l) => /^import\s/.test(l))
  const body = lines.filter((l) => !/^import\s/.test(l)).join('\n').trim()
  return { imports: imports.join('\n'), body }
}

function Step({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <li className="flex gap-3">
      <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-primary/14 text-xs font-semibold text-primary-emphasis">
        {n}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        {children}
      </div>
    </li>
  )
}

const code = (text: string) => (
  <pre tabIndex={0} className="overflow-x-auto rounded-lg border border-border bg-muted/50 p-3 font-mono text-xs leading-relaxed text-fg">
    {text}
  </pre>
)

/**
 * Step-by-step guide for one component, built only from the component's own data (files, usage
 * snippet, controls, variants, states, accessibility notes), so it never drifts from the code.
 */
export function PieceTutorial({ def, props }: { def: AnyDef; props: Record<string, unknown> }) {
  const { imports, body } = splitUsage(def.usage(props))
  const controls = Object.entries(def.controls as ControlSchema<Record<string, unknown>>).filter(([, c]) => !!c)
  const entry = def.files[0]?.name
  let n = 0
  return (
    <section aria-labelledby="tutorial-h" className="min-w-0">
      <SectionHeader id="tutorial-h" title="Passo a passo" />
      <ol className="flex flex-col gap-5">
        <Step n={++n} title="Copie os arquivos">
          <p className="text-sm text-fg-muted">
            Copie {def.files.length === 1 ? 'o arquivo' : `os ${def.files.length} arquivos`} para o seu projeto, na mesma pasta{def.files.length > 1 ? ' (eles se importam entre si)' : ''}. O primeiro é a entrada: <code className="rounded bg-muted px-1 py-0.5 font-mono text-xs text-fg">{entry}</code>.
          </p>
          <ul className="flex flex-wrap gap-1.5">
            {def.files.map((f) => (
              <li key={f.path} className="rounded-md border border-border bg-surface px-2 py-0.5 font-mono text-xs text-fg-muted">
                {f.name}
              </li>
            ))}
          </ul>
        </Step>
        {imports && (
          <Step n={++n} title="Importe">
            <p className="text-sm text-fg-muted">Traga o que vai usar para o arquivo onde a peça aparece.</p>
            {code(imports)}
          </Step>
        )}
        <Step n={++n} title="Use na tela">
          <p className="text-sm text-fg-muted">Este é o código com as propriedades que estão na prévia agora; mude a prévia e ele muda junto.</p>
          {code(body)}
        </Step>
        {controls.length > 0 && (
          <Step n={++n} title="Ajuste as propriedades">
            <p className="text-sm text-fg-muted">As que você pode mexer na prévia (botão Ajustes):</p>
            <ul className="flex flex-wrap gap-1.5">
              {controls.map(([key, c]) => (
                <li key={key} className="rounded-md border border-border bg-surface px-2 py-0.5 text-xs text-fg-muted">
                  <code className="font-mono text-fg">{key}</code> · {(c as { label: string }).label}
                </li>
              ))}
            </ul>
          </Step>
        )}
        {(def.variants.length > 0 || def.states?.length) && (
          <Step n={++n} title="Escolha a variação ou o estado">
            <p className="text-sm text-fg-muted">
              {def.variants.length > 0 && <>Variações prontas: {def.variants.map((v) => v.name).join(', ')}. </>}
              {def.states?.length ? <>Estados para conferir: {def.states.map((v) => v.name).join(', ')}.</> : null}
            </p>
          </Step>
        )}
        {def.a11y && def.a11y.length > 0 && (
          <Step n={++n} title="Confira a acessibilidade">
            <ul className="flex flex-col gap-1.5">
              {def.a11y.map((note) => (
                <li key={note} className="text-sm text-fg-muted">
                  {note}
                </li>
              ))}
            </ul>
          </Step>
        )}
      </ol>
    </section>
  )
}
