import { Dialog, Kbd } from '~/components/ui'
import { useShell } from './shell-context'
import { allNavItems } from './navigation'

const general = [
  { keys: 'mod+k', label: 'Abrir a busca' },
  { keys: '/', label: 'Abrir a busca' },
  { keys: '?', label: 'Mostrar esta lista' },
  { keys: 't', label: 'Alternar entre tema claro e escuro' },
  { keys: '[', label: 'Recolher ou abrir o menu lateral' },
]

const contextual = [
  { keys: 'f', label: 'Marcar ou desmarcar como favorito (na página de um item)' },
  { keys: 'c', label: 'Copiar os arquivos do painel de código (na página de um item)' },
  { keys: 'j', label: 'Ir para o próximo item (na página de um item ou numa referência aberta)' },
  { keys: 'k', label: 'Voltar para o item anterior (na página de um item ou numa referência aberta)' },
  { keys: 'r', label: 'Reiniciar a animação (Animações)' },
  { keys: 'space', label: 'Reproduzir ou pausar a animação (Animações)' },
  { keys: 'mod+enter', label: 'Executar o código (Editor de código)' },
  { keys: 'mod+s', label: 'Salvar o trecho (Editor de código)' },
  { keys: 'n', label: 'Adicionar uma referência (Inspirações)' },
  { keys: 'mod+v', label: 'Salvar o link ou a imagem copiada (Inspirações)' },
]

function Group({ title, rows }: { title: string; rows: Array<{ keys: string; label: string }> }) {
  return (
    <section className="flex flex-col gap-1">
      <h3 className="inscription mb-1 text-fg-subtle">{title}</h3>
      {rows.map((r) => (
        <div key={r.keys + r.label} className="flex items-center justify-between gap-4 py-1 text-sm">
          <span className="text-fg-muted">{r.label}</span>
          <Kbd keys={r.keys} />
        </div>
      ))}
    </section>
  )
}

export function ShortcutsDialog() {
  const { shortcutsOpen, setShortcutsOpen } = useShell()
  return (
    <Dialog
      open={shortcutsOpen}
      onOpenChange={setShortcutsOpen}
      title="Atalhos de teclado"
      description="Os atalhos não funcionam enquanto você digita em um campo. Em “Ir para”, aperte G e, logo em seguida, a outra tecla."
      size="lg"
    >
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="flex flex-col gap-6">
          <Group title="Gerais" rows={general} />
          <Group title="Em páginas específicas" rows={contextual} />
        </div>
        <Group title="Ir para" rows={allNavItems.map((n) => ({ keys: n.shortcut, label: n.label }))} />
      </div>
    </Dialog>
  )
}
