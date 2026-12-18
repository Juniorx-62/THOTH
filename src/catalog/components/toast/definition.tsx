import { HugeiconsIcon } from '@hugeicons/react'
import { CheckmarkCircle02Icon, Upload01Icon } from '@hugeicons/core-free-icons'
import { defineComponent, optionLabel, options } from '../../define'
import { Button } from '../button/Button'
import { ToastProvider, useToast, type ToastPosition, type ToastVariant } from './Toast'

interface ToastDemoProps {
  kind: 'simple' | 'promise'
  outcome: 'success' | 'error'
  variant: ToastVariant
  position: ToastPosition
  title: string
  description: string
  withAction: boolean
  duration: number
}

function Trigger(p: ToastDemoProps) {
  const { toast, promise } = useToast()
  if (p.kind === 'promise') {
    const upload = () =>
      new Promise<number>((resolve, reject) =>
        setTimeout(() => (p.outcome === 'success' ? resolve(24) : reject(new Error('As imagens precisam ter menos de 15 MB.'))), 1800),
      )
    return (
      <div className="flex flex-col items-center gap-3">
        <Button
          variant="secondary"
          leftIcon={<HugeiconsIcon icon={Upload01Icon} aria-hidden />}
          onClick={() =>
            promise(upload(), {
              loading: { title: 'Enviando 24 referências…', description: 'Você pode continuar trabalhando.' },
              success: (n) => ({ title: `${n} referências enviadas`, description: 'Adicionadas às Inspirações.' }),
              error: (e) => ({ title: 'Não foi possível enviar', description: e instanceof Error ? e.message : undefined }),
            }).catch(() => {})
          }
        >
          Enviar referências
        </Button>
        <span className="text-xs text-fg-subtle">Um único aviso acompanha o envio · arraste para o lado para fechar</span>
      </div>
    )
  }
  return (
    <div className="flex flex-col items-center gap-3">
      <Button
        variant="secondary"
        leftIcon={<HugeiconsIcon icon={CheckmarkCircle02Icon} aria-hidden />}
        onClick={() =>
          toast({
            title: p.title,
            description: p.description || undefined,
            variant: p.variant,
            duration: p.duration,
            action: p.withAction ? { label: 'Desfazer', onClick: () => toast({ title: 'Restaurado', variant: 'success' }) } : undefined,
          })
        }
      >
        Mostrar aviso
      </Button>
      <span className="text-xs text-fg-subtle">Posição: {optionLabel(p.position).toLowerCase()} · passe o mouse para pausar</span>
    </div>
  )
}

export const toastDefinition = defineComponent<ToastDemoProps>({
  id: 'toast',
  name: 'Aviso rápido',
  term: 'Toast',
  description: 'Mensagens curtas que aparecem num canto da tela e somem sozinhas. Podem ter uma ação (como Desfazer), acompanhar uma tarefa até ela dar certo ou errado e ser fechadas arrastando para o lado, sempre por cima de janelas abertas.',
  category: 'alerts',
  tags: ['notificação', 'aviso', 'desfazer', 'retorno', 'arrastar', 'toast', 'snackbar'],
  addedAt: '2026-11-14T10:38:00Z',
  files: [{ name: 'Toast.tsx', path: 'components/toast/Toast.tsx' }],
  reference: { label: 'Carbon Design System: como usar notificações', url: 'https://www.carbondesignsystem.com/building-blocks/core/components/notification/guidelines' },
  defaultProps: {
    kind: 'simple',
    outcome: 'success',
    variant: 'success',
    position: 'bottom-right',
    title: 'Referência salva',
    description: 'A referência “Painel de vendas” foi adicionada às Inspirações.',
    withAction: true,
    duration: 4000,
  },
  controls: {
    kind: {
      type: 'segmented',
      label: 'Tipo',
      options: [
        { value: 'simple', label: 'Simples' },
        { value: 'promise', label: 'Com carregamento' },
      ],
    },
    outcome: { type: 'segmented', label: 'Resultado da tarefa', options: options('success', 'error'), description: 'Só no tipo Com carregamento' },
    variant: { type: 'select', label: 'Estilo', options: options('neutral', 'success', 'error', 'warning', 'info') },
    position: { type: 'select', label: 'Posição', options: options('bottom-right', 'bottom-center', 'top-right', 'top-center') },
    title: { type: 'text', label: 'Título' },
    description: { type: 'text', label: 'Descrição' },
    withAction: { type: 'boolean', label: 'Ação de desfazer' },
    duration: { type: 'number', label: 'Duração', min: 0, max: 10000, step: 500, unit: 'ms', description: '0 = fica até a pessoa fechar' },
  },
  variants: [
    { name: 'Sucesso com desfazer', props: { variant: 'success', withAction: true } },
    { name: 'Erro', props: { variant: 'error', title: 'Não foi possível enviar', description: 'As imagens precisam ter menos de 15 MB.', withAction: false } },
    { name: 'Neutro', props: { variant: 'neutral', title: 'Copiado para a área de transferência', description: '', withAction: false } },
    { name: 'Com carregamento (envio)', props: { kind: 'promise', outcome: 'success' } },
    { name: 'Carregamento que falha', props: { kind: 'promise', outcome: 'error' } },
  ],
  Preview: (p) => (
    <ToastProvider position={p.position}>
      <Trigger {...p} />
    </ToastProvider>
  ),
  usage: (p) =>
    p.kind === 'promise'
      ? "import { useToast } from './Toast'\n\nconst { promise } = useToast()\n\npromise(uploadReferences(files), {\n  loading: 'Enviando…',\n  success: (n) => `${n} referências enviadas`,\n  error: (e) => ({ title: 'Não foi possível enviar', description: e instanceof Error ? e.message : String(e) }),\n})"
      : `import { ToastProvider, useToast } from './Toast'\n\n// Envolva o app uma única vez:\n// <ToastProvider position="${p.position}">…</ToastProvider>\n\nconst { toast } = useToast()\n\ntoast({\n  title: ${JSON.stringify(p.title)},${p.description ? `\n  description: ${JSON.stringify(p.description)},` : ''}\n  variant: '${p.variant}',${p.duration !== 4000 ? `\n  duration: ${p.duration},` : ''}${p.withAction ? `\n  action: { label: 'Desfazer', onClick: restore },` : ''}\n})`,
  a11y: [
    'Cada aviso é anunciado assim que aparece: role="status" (sem interromper) ou role="alert" (com urgência, nos erros); enquanto a tarefa não termina, o aviso fica aria-busy.',
    'O fechamento automático pausa com o mouse em cima, com o foco do teclado e enquanto o aviso é arrastado.',
    'Arrastar é só um atalho: todo aviso mantém o botão de fechar, com rótulo.',
  ],
})
