import { defineComponent } from '../../define'
import { ScratchReveal } from './ScratchReveal'

interface ScratchDemoProps {
  threshold: number
  brush: number
  hint: string
}

export const scratchRevealDefinition = defineComponent<ScratchDemoProps>({
  id: 'scratch-reveal',
  name: 'Raspadinha',
  term: 'Scratch card',
  description:
    'Conteúdo sob uma cobertura que se raspa com o mouse ou o dedo; quando quase tudo some, o resto cai sozinho. Para cupons e surpresas, com um botão que revela tudo para quem usa teclado.',
  category: 'cards',
  tags: ['raspadinha', 'revelar', 'cupom', 'surpresa', 'canvas', 'scratch', 'ink reveal'],
  addedAt: '2026-11-24T12:00:00Z',
  files: [{ name: 'ScratchReveal.tsx', path: 'components/scratch-reveal/ScratchReveal.tsx' }],
  reference: { label: '21st.dev: Ink Reveal (@aayush-duhan)', url: 'https://21st.dev/@aayush-duhan/components/ink-reveal' },
  defaultProps: { threshold: 0.55, brush: 36, hint: 'Raspe para revelar' },
  controls: {
    threshold: { type: 'number', label: 'Quanto raspar', min: 0.2, max: 0.9, step: 0.05, description: 'Parte da cobertura que precisa sumir' },
    brush: { type: 'number', label: 'Tamanho do pincel', min: 16, max: 80, step: 2 },
    hint: { type: 'text', label: 'Texto da cobertura' },
  },
  variants: [
    { name: 'Padrão', props: {} },
    { name: 'Pincel grande', description: 'Revela mais rápido', props: { brush: 64, threshold: 0.4 } },
    { name: 'Exigente', description: 'Precisa raspar quase tudo', props: { threshold: 0.85, brush: 24 } },
  ],
  layout: 'center',
  Preview: ({ threshold, brush, hint }) => (
    <div className="w-full max-w-sm">
      <ScratchReveal label="Cupom de desconto" threshold={threshold} brush={brush} hint={hint}>
        <div className="flex flex-col items-center gap-1 px-6 py-10 text-center">
          <p className="text-xs uppercase tracking-widest text-fg-subtle">Seu cupom</p>
          <p className="text-3xl font-semibold text-fg">20% de desconto</p>
          <p className="font-mono text-sm text-fg-muted">AURORA20 · válido até 30/11</p>
        </div>
      </ScratchReveal>
    </div>
  ),
  usage: (p) => `import { ScratchReveal } from './ScratchReveal'

<ScratchReveal
  label="Cupom de desconto"${p.threshold !== 0.55 ? `\n  threshold={${p.threshold}}` : ''}${p.brush !== 36 ? `\n  brush={${p.brush}}` : ''}${p.hint !== 'Raspe para revelar' ? `\n  hint="${p.hint}"` : ''}
  onReveal={() => console.log('revelado')}
>
  <p>AURORA20</p>
</ScratchReveal>`,
  a11y: [
    'Raspar exige um ponteiro, então há sempre um botão "Revelar agora" que mostra tudo; ele é alcançável pelo Tab e funciona com Enter e Espaço.',
    'O conteúdo sob a cobertura continua no texto da página (a cobertura é só visual), e o leitor de tela é avisado quando ele é revelado.',
    'A cobertura é uma película prateada opaca, igual nos dois temas, e o texto de baixo não aparece através dela. O botão “Cobrir de novo” volta ao começo.',
    'No toque, a página continua rolando na vertical; raspe de lado a lado ou na diagonal. O botão “Revelar agora” serve a quem prefere não raspar.',
    'Com movimento reduzido, a cobertura some sem esmaecer.',
  ],
})
