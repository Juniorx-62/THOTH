import { useState } from 'react'
import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { SoftSurface } from './SoftSurface'

interface SoftSurfaceDemoProps {
  depth: 'raised' | 'inset' | 'flat'
  rounded: 'lg' | 'xl' | '2xl'
  padding: 'sm' | 'md' | 'lg'
  interactive: boolean
}

function SoftSurfaceDemo({ depth, rounded, padding, interactive }: SoftSurfaceDemoProps) {
  const [pressed, setPressed] = useState(false)
  const shown = interactive && pressed ? 'inset' : depth
  const body = (
    <>
      <p className="text-sm font-semibold text-fg">Volume</p>
      <p className="mt-1 text-sm text-fg-muted">{interactive ? (pressed ? 'Ligado' : 'Desligado') : 'Superfície suave com contorno visível'}</p>
    </>
  )
  return (
    <div className="grid w-full max-w-xs place-items-center rounded-2xl bg-background p-6">
      {interactive ? (
        <button type="button" aria-pressed={pressed} onClick={() => setPressed((v) => !v)} className="w-full text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring rounded-xl">
          <SoftSurface depth={shown} rounded={rounded} padding={padding}>
            {body}
          </SoftSurface>
        </button>
      ) : (
        <SoftSurface depth={shown} rounded={rounded} padding={padding} className="w-full">
          {body}
        </SoftSurface>
      )}
    </div>
  )
}

export const softSurfaceDefinition = defineComponent<SoftSurfaceDemoProps>({
  id: 'soft-surface',
  name: 'Superfície suave',
  term: 'Soft surface',
  description: 'Cartão em relevo ou afundado, com sombras claras e escuras (o estilo neumórfico), mas com contorno visível do tema para não perder contraste.',
  category: 'cards',
  tags: ['neumorfismo', 'neumorphism', 'relevo', 'sombra suave', 'soft ui', 'cartão', 'superfície'],
  addedAt: '2026-11-26T15:10:00Z',
  files: [{ name: 'SoftSurface.tsx', path: 'components/soft-surface/SoftSurface.tsx' }],
  reference: { label: 'WCAG 2.2: contraste de componentes (1.4.11)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html' },
  defaultProps: { depth: 'raised', rounded: 'xl', padding: 'md', interactive: false },
  controls: {
    depth: { type: 'segmented', label: 'Relevo', options: [{ value: 'raised', label: 'Em relevo' }, { value: 'inset', label: 'Afundado' }, { value: 'flat', label: 'Plano' }] },
    rounded: { type: 'segmented', label: 'Cantos', options: options('lg', 'xl', '2xl') },
    padding: { type: 'segmented', label: 'Espaço interno', options: options('sm', 'md', 'lg') },
    interactive: { type: 'boolean', label: 'Vira botão', description: 'Afunda quando ligado' },
  },
  variants: [
    { name: 'Em relevo', props: {} },
    { name: 'Afundado', props: { depth: 'inset' } },
    { name: 'Botão de alternância', description: 'Afunda ao ligar', props: { interactive: true } },
  ],
  states: [{ name: 'Plano', props: { depth: 'flat' } }],
  layout: 'center',
  Preview: (props) => <SoftSurfaceDemo {...props} />,
  usage: (p) =>
    `import { SoftSurface } from './SoftSurface'\n\n` +
    jsx('SoftSurface', { depth: p.depth, rounded: p.rounded, padding: p.padding }, { defaults: { depth: 'raised', rounded: 'xl', padding: 'md' }, children: '<p>Conteúdo</p>' }),
  a11y: [
    'A borda de 1px do tema garante que o limite do cartão não dependa só da sombra (que não passa no contraste mínimo de componentes).',
    'Quando vira botão, usa um botão de verdade com “pressionado” anunciado pelo leitor de tela; o relevo só reforça o estado, que também está escrito no texto.',
    'Não tem animação, então nada muda com movimento reduzido.',
  ],
})
