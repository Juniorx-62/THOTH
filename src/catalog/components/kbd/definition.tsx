import { defineComponent, options } from '../../define'
import { jsx } from '~/lib/code/jsx'
import { Shortcut, usePressedKeys, type KbdPlatform, type KbdSize, type KbdVariant } from './Kbd'

interface KbdDemoProps {
  keys: string
  platform: KbdPlatform
  size: KbdSize
  variant: KbdVariant
  separator: 'auto' | 'plus' | 'none'
  showList: boolean
}

const shortcuts = [
  { action: 'Buscar em tudo', keys: 'mod+k' },
  { action: 'Salvar', keys: 'mod+s' },
  { action: 'Desfazer', keys: 'mod+z' },
  { action: 'Refazer', keys: 'mod+shift+z' },
  { action: 'Fechar a janela', keys: 'esc' },
  { action: 'Ir para o início', keys: 'g h' },
]

export const kbdDefinition = defineComponent<KbdDemoProps>({
  id: 'kbd',
  name: 'Tecla de atalho',
  term: 'Keyboard key',
  description: 'Desenha teclas e combinações como Ctrl + K, com os símbolos do Mac (⌘, ⌥, ⇧) ou os nomes do Windows. Funciona sozinho, no meio de um texto ou numa lista de atalhos.',
  category: 'data-display',
  tags: ['teclado', 'atalho', 'tecla', 'combinação', 'mac', 'windows', 'kbd', 'keyboard shortcut'],
  addedAt: '2026-11-15T20:00:00Z',
  files: [{ name: 'Kbd.tsx', path: 'components/kbd/Kbd.tsx' }],
  reference: { label: 'MDN: elemento <kbd>', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/kbd' },
  defaultProps: { keys: 'mod+k', platform: 'auto', size: 'lg', variant: 'raised', separator: 'auto', showList: true },
  controls: {
    keys: { type: 'text', label: 'Teclas', placeholder: 'mod+k', description: 'Junte com +; separe passos de uma sequência com espaço ("g h"). "mod" vira ⌘ no Mac e Ctrl no Windows' },
    platform: {
      type: 'segmented',
      label: 'Sistema',
      options: [
        { value: 'auto', label: 'Automático' },
        { value: 'mac', label: 'Mac' },
        { value: 'windows', label: 'Windows' },
      ],
      description: 'Automático detecta o sistema de quem está vendo',
    },
    size: { type: 'segmented', label: 'Tamanho', options: options('sm', 'md', 'lg') },
    variant: {
      type: 'segmented',
      label: 'Estilo',
      options: [
        { value: 'raised', label: 'Em relevo' },
        { value: 'outline', label: 'Contorno' },
        { value: 'soft', label: 'Suave' },
      ],
    },
    separator: {
      type: 'segmented',
      label: 'Sinal entre as teclas',
      options: [
        { value: 'auto', label: 'Automático' },
        { value: 'plus', label: 'Com +' },
        { value: 'none', label: 'Sem sinal' },
      ],
      description: 'Automático: sem sinal no Mac (⌘K), com + no Windows (Ctrl + K)',
    },
    showList: { type: 'boolean', label: 'Lista de atalhos' },
  },
  variants: [
    { name: 'Windows', props: { platform: 'windows' } },
    { name: 'Mac', props: { platform: 'mac' } },
    { name: 'Três teclas', props: { keys: 'mod+shift+p' } },
    { name: 'Sequência', props: { keys: 'g h', showList: false } },
    { name: 'Suave e pequeno', props: { variant: 'soft', size: 'sm' } },
  ],
  Preview: ({ keys, platform, size, variant, separator, showList }) => {
    const pressed = usePressedKeys()
    const combo = keys.trim() || 'mod+k'
    const common = { platform, variant, separator }
    return (
      <div className="flex w-full max-w-md flex-col items-center gap-6">
        <div className="flex flex-col items-center gap-2">
          <Shortcut keys={combo} size={size} pressed={pressed} {...common} />
          <span className="text-xs text-fg-subtle">Experimente: pressione essas teclas no seu teclado.</span>
        </div>
        <p className="text-center text-sm text-fg-muted">
          Pressione <Shortcut keys={combo} size="sm" {...common} /> para abrir a busca rápida de qualquer tela.
        </p>
        {showList && (
          <section aria-label="Atalhos do editor" className="w-full rounded-xl border border-border bg-surface p-1.5">
            <h3 className="px-2.5 pt-1.5 pb-1 text-xs font-medium text-fg-subtle">Atalhos do editor</h3>
            <dl className="flex flex-col">
              {shortcuts.map((s) => (
                <div key={s.action} className="flex items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-sm hover:bg-muted">
                  <dt className="text-fg-muted">{s.action}</dt>
                  <dd>
                    <Shortcut keys={s.keys} size="sm" pressed={pressed} {...common} />
                  </dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
    )
  },
  usage: (p) =>
    `import { Kbd, Shortcut } from './Kbd'\n\n` +
    `<p>\n  Pressione ${jsx('Shortcut', { keys: p.keys || 'mod+k', platform: p.platform, size: p.size, variant: p.variant, separator: p.separator }, { defaults: { platform: 'auto', size: 'md', variant: 'raised', separator: 'auto' } })} para abrir a busca.\n</p>\n\n` +
    `{/* Uma tecla só */}\n<Kbd>Esc</Kbd>`,
  a11y: [
    'Usa <kbd> dentro de <kbd>, como o HTML recomenda para combinações de teclas; o leitor de tela lê o texto de cada tecla.',
    'Símbolos como ⌘, ⌥ e ⇧ ficam ocultos para leitores de tela, que ouvem o nome da tecla (Command, Option, Shift). O nome também aparece como dica ao passar o mouse.',
    'Sem o sinal de + (estilo do Mac), um + invisível separa as teclas para o leitor de tela não juntar os nomes.',
    'No modo automático, o sistema é detectado só depois de carregar a página, para o HTML do servidor e o do navegador serem iguais.',
  ],
})
