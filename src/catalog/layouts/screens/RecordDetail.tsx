import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import {
  Archive02Icon,
  Delete02Icon,
  File02Icon,
  Mail01Icon,
  MoreHorizontalIcon,
  RefreshIcon,
  SentIcon,
  Tick02Icon,
  UserAdd01Icon,
} from '@hugeicons/core-free-icons'
import { Avatar } from '../../components/avatar/Avatar'
import { StatusBadge } from '../../components/badge/StatusBadge'
import { Breadcrumbs } from '../../components/breadcrumbs/Breadcrumbs'
import { Button } from '../../components/button/Button'
import { SplitButton } from '../../components/button-group/SplitButton'
import { DataList } from '../../components/data-list/DataList'
import { Dialog } from '../../components/dialog/Dialog'
import { DropdownMenu } from '../../components/dropdown-menu/DropdownMenu'
import { Editable } from '../../components/editable/Editable'
import { Tabs, TabPanel } from '../../components/tabs/Tabs'
import { Timeline, type TimelineEvent } from '../../components/timeline/Timeline'

/* Dados de exemplo: um cliente de uma agência de software em São Paulo. "Hoje" é 07/12. */
const OWNER = { name: 'Camila Rocha', src: '/fotos/pessoas/camila.webp' }
const CONTACTS = [
  { name: 'Diego Martins', role: 'Diretor de tecnologia', src: '/fotos/pessoas/diego.webp' },
  { name: 'Fernanda Lima', role: 'Gerente de compras', src: '/fotos/pessoas/fernanda.webp' },
]
const FILES = [
  { name: 'Proposta comercial v3.pdf', size: '1,2 MB', when: '02/12' },
  { name: 'Contrato assinado.pdf', size: '640 KB', when: '18/11' },
  { name: 'Escopo do projeto.docx', size: '88 KB', when: '10/11' },
]
const FIRST_EVENTS: TimelineEvent[] = [
  { id: 'e3', title: 'Camila Rocha mudou a etapa para Negociação', time: '05/12 · 16:40' },
  { id: 'e2', title: 'Proposta comercial v3 enviada', description: 'R$ 184.000,00, com 3 meses de suporte.', time: '02/12 · 10:12' },
  { id: 'e1', title: 'Reunião de descoberta com Diego Martins', description: 'Integração com o ERP é obrigatória; prazo até março.', time: '28/11 · 14:00' },
]

type Phase = 'loading' | 'ready'

/**
 * Detalhe de registro: a ficha de um cliente num CRM. Título editável, situação, ação principal com
 * alternativas, abas (Visão geral, Atividade, Arquivos), propriedades ao lado e a linha do tempo com
 * comentário. Arquivar mostra o aviso de arquivado; excluir pede confirmação e oferece Desfazer; um
 * comentário vazio mostra o erro no campo. Um esqueleto aparece ao recarregar.
 */
export default function RecordDetailLayout() {
  const ids = useId()
  const [phase, setPhase] = useState<Phase>('ready')
  const [name, setName] = useState('Construtora Horizonte')
  const [tab, setTab] = useState('overview')
  const [archived, setArchived] = useState(false)
  const [deleted, setDeleted] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [stage, setStage] = useState<'Negociação' | 'Ganho'>('Negociação')
  const [events, setEvents] = useState(FIRST_EVENTS)
  const [comment, setComment] = useState('')
  const [commentError, setCommentError] = useState('')
  const [notice, setNotice] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])

  const reload = () => {
    setPhase('loading')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setPhase('ready'), 1200)
  }
  const addEvent = (title: string, description?: string) => setEvents((list) => [{ id: `e${Date.now()}`, title, description, time: '07/12 · agora' }, ...list])

  const submitComment = (e: FormEvent) => {
    e.preventDefault()
    if (!comment.trim()) {
      setCommentError('Escreva o comentário antes de enviar.')
      return
    }
    addEvent('Você comentou', comment.trim())
    setComment('')
    setCommentError('')
    setNotice('Comentário publicado.')
  }

  if (deleted)
    return (
      <div className="@container grid min-h-full place-items-center bg-background p-6 text-fg">
        <div role="status" className="flex max-w-sm flex-col items-center gap-3 rounded-xl border border-border bg-surface p-6 text-center">
          <HugeiconsIcon icon={Delete02Icon} className="size-6 text-fg-subtle" aria-hidden />
          <p className="text-sm font-medium">{name} foi excluído.</p>
          <p className="text-sm text-fg-muted">Você pode desfazer agora; depois de 30 dias, a exclusão é definitiva.</p>
          <Button variant="secondary" onClick={() => setDeleted(false)}>
            Desfazer
          </Button>
        </div>
      </div>
    )

  return (
    <div className="@container flex min-h-full flex-col bg-background text-fg">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 @[100rem]:max-w-[88rem] @[115rem]:max-w-[100rem] px-4 py-5 @3xl:px-8 @3xl:py-6">
        <Breadcrumbs items={[{ label: 'Clientes', href: '#' }, { label: 'Empresas', href: '#' }, { label: name }]} />

        {archived && (
          <div role="status" className="flex flex-wrap items-center gap-3 rounded-lg border border-warning/30 bg-warning/8 px-3 py-2.5 text-sm">
            <HugeiconsIcon icon={Archive02Icon} className="size-4 shrink-0 text-warning" aria-hidden />
            <span className="min-w-0 flex-1 text-fg-muted">Este cliente está arquivado: não aparece nas listas nem recebe lembretes.</span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => {
                setArchived(false)
                addEvent('Você desarquivou o cliente')
              }}
            >
              Desarquivar
            </Button>
          </div>
        )}

        <header className="flex flex-col gap-4 @3xl:flex-row @3xl:items-start @3xl:justify-between">
          <div className="flex min-w-0 items-start gap-3">
            <Avatar name={name} shape="square" size="lg" />
            <div className="flex min-w-0 flex-col gap-1.5">
              <h1 className="sr-only">{name}</h1>
              <Editable label="Nome do cliente" value={name} onValueChange={(v) => setName(v)} validate={(v) => (v.trim().length < 2 ? 'O nome precisa de pelo menos 2 letras.' : undefined)} size="lg" maxLength={60} />
              <div className="flex flex-wrap items-center gap-2 text-sm text-fg-muted">
                <StatusBadge tone={stage === 'Ganho' ? 'success' : 'info'} dot>
                  {stage}
                </StatusBadge>
                {archived && <StatusBadge tone="warning">Arquivado</StatusBadge>}
                <span>Construção civil · São Paulo, SP</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="ghost" size="icon" aria-label="Recarregar a ficha" onClick={reload}>
              <HugeiconsIcon icon={RefreshIcon} aria-hidden />
            </Button>
            <SplitButton
              label={stage === 'Ganho' ? 'Negócio ganho' : 'Marcar como ganho'}
              icon={<HugeiconsIcon icon={Tick02Icon} aria-hidden />}
              disabled={stage === 'Ganho' || archived}
              onClick={() => {
                setStage('Ganho')
                addEvent('Você marcou o negócio como ganho', 'R$ 184.000,00')
                setNotice('Negócio marcado como ganho.')
              }}
              menuLabel="Mais ações de etapa"
              actions={[
                { label: 'Enviar e-mail', icon: <HugeiconsIcon icon={Mail01Icon} aria-hidden />, onSelect: () => setNotice('Rascunho de e-mail aberto (exemplo).') },
                { label: 'Adicionar contato', icon: <HugeiconsIcon icon={UserAdd01Icon} aria-hidden />, onSelect: () => setNotice('Formulário de contato aberto (exemplo).') },
              ]}
            />
            <DropdownMenu
              align="end"
              items={[
                {
                  label: archived ? 'Desarquivar' : 'Arquivar',
                  icon: <HugeiconsIcon icon={Archive02Icon} aria-hidden />,
                  onSelect: () => {
                    setArchived(!archived)
                    addEvent(archived ? 'Você desarquivou o cliente' : 'Você arquivou o cliente')
                  },
                },
                { type: 'separator' },
                { label: 'Excluir cliente', icon: <HugeiconsIcon icon={Delete02Icon} aria-hidden />, destructive: true, onSelect: () => setConfirmOpen(true) },
              ]}
            >
              <Button variant="secondary" size="icon" aria-label="Mais ações do cliente">
                <HugeiconsIcon icon={MoreHorizontalIcon} aria-hidden />
              </Button>
            </DropdownMenu>
          </div>
        </header>

        <p role="status" aria-live="polite" className="sr-only">
          {notice}
        </p>

        <div className="grid flex-1 gap-5 @4xl:grid-cols-[minmax(0,1fr)_300px] @[100rem]:grid-cols-[minmax(0,1fr)_360px]">
          <main className="flex min-w-0 flex-col">
            <Tabs
              aria-label="Seções do cliente"
              idBase={ids}
              value={tab}
              onValueChange={setTab}
              items={[
                { id: 'overview', label: 'Visão geral' },
                { id: 'activity', label: 'Atividade', badge: events.length },
                { id: 'files', label: 'Arquivos', badge: FILES.length },
              ]}
            />
            <div className="flex flex-1 flex-col pt-4">
              {phase === 'loading' ? (
                <div role="status" aria-label="Carregando a ficha" className="flex flex-col gap-3">
                  {[80, 60, 72, 40].map((w) => (
                    <span key={w} className="h-4 animate-pulse rounded-md bg-muted motion-reduce:animate-none" style={{ width: `${w}%` }} />
                  ))}
                  <span className="h-28 animate-pulse rounded-xl bg-muted motion-reduce:animate-none" />
                </div>
              ) : (
                <>
                  {/* Wide screens: the latest activity sits beside the deal and the contacts and reaches the bottom of the screen. */}
                  <TabPanel idBase={ids} tabId="overview" active={tab === 'overview'} className="flex flex-1 flex-col gap-4 @[90rem]:grid @[90rem]:grid-cols-2 @[90rem]:grid-rows-[auto_1fr] @[90rem]:items-start">
                    <section aria-labelledby={`${ids}-deal`} className="rounded-xl border border-border bg-surface p-4">
                      <h2 id={`${ids}-deal`} className="mb-3 text-sm font-medium">
                        Negócio em andamento
                      </h2>
                      <DataList
                        columns={2}
                        items={[
                          { label: 'Valor', value: 'R$ 184.000,00' },
                          { label: 'Fechamento previsto', value: '20/12' },
                          { label: 'Probabilidade', value: stage === 'Ganho' ? '100%' : '70%', status: stage === 'Ganho' ? 'success' : 'info' },
                          { label: 'Origem', value: 'Indicação' },
                        ]}
                      />
                    </section>
                    <section aria-labelledby={`${ids}-contacts`} className="rounded-xl border border-border bg-surface p-4">
                      <h2 id={`${ids}-contacts`} className="mb-3 text-sm font-medium">
                        Contatos
                      </h2>
                      <ul className="flex flex-col gap-3">
                        {CONTACTS.map((c) => (
                          <li key={c.name} className="flex items-center gap-3">
                            <Avatar name={c.name} src={c.src} size="sm" />
                            <div className="flex min-w-0 flex-col">
                              <span className="truncate text-sm font-medium">{c.name}</span>
                              <span className="truncate text-xs text-fg-subtle">{c.role}</span>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </section>
                    <section aria-labelledby={`${ids}-recent`} className="hidden self-stretch rounded-xl border border-border bg-surface p-4 @[90rem]:col-start-2 @[90rem]:row-span-2 @[90rem]:row-start-1 @[90rem]:flex @[90rem]:flex-col @[90rem]:gap-3">
                      <div className="flex items-center justify-between gap-2">
                        <h2 id={`${ids}-recent`} className="text-sm font-medium">
                          Atividade recente
                        </h2>
                        <Button size="sm" variant="ghost" onClick={() => setTab('activity')}>
                          Ver tudo
                        </Button>
                      </div>
                      <Timeline label="Atividade recente do cliente" events={events.slice(0, 5)} />
                    </section>
                  </TabPanel>

                  <TabPanel idBase={ids} tabId="activity" active={tab === 'activity'} className="flex flex-col gap-4">
                    <form onSubmit={submitComment} noValidate className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-3">
                      <label htmlFor={`${ids}-comment`} className="text-sm font-medium">
                        Comentar
                      </label>
                      <textarea
                        id={`${ids}-comment`}
                        rows={2}
                        value={comment}
                        onChange={(e) => {
                          setComment(e.target.value)
                          if (commentError) setCommentError('')
                        }}
                        aria-invalid={!!commentError}
                        aria-describedby={commentError ? `${ids}-comment-error` : undefined}
                        placeholder="Anote o que foi combinado ou mencione alguém com @"
                        className="min-h-16 w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-ring aria-invalid:border-error"
                      />
                      {commentError && (
                        <p id={`${ids}-comment-error`} role="alert" className="text-xs text-error">
                          {commentError}
                        </p>
                      )}
                      <div className="flex justify-end">
                        <Button type="submit" size="sm" leftIcon={<HugeiconsIcon icon={SentIcon} aria-hidden />}>
                          Publicar
                        </Button>
                      </div>
                    </form>
                    <Timeline label="Atividade do cliente" events={events} />
                  </TabPanel>

                  <TabPanel idBase={ids} tabId="files" active={tab === 'files'}>
                    <ul className="divide-y divide-border rounded-xl border border-border bg-surface">
                      {FILES.map((f) => (
                        <li key={f.name} className="flex items-center gap-3 px-4 py-3">
                          <HugeiconsIcon icon={File02Icon} className="size-4 shrink-0 text-fg-subtle" aria-hidden />
                          <span className="min-w-0 flex-1 truncate text-sm">{f.name}</span>
                          <span className="shrink-0 text-xs text-fg-subtle tabular-nums">
                            {f.size} · {f.when}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </TabPanel>
                </>
              )}
            </div>
          </main>

          <aside aria-labelledby={`${ids}-props`} className="flex h-fit flex-col gap-4 rounded-xl border border-border bg-surface p-4">
            <h2 id={`${ids}-props`} className="text-sm font-medium">
              Propriedades
            </h2>
            <DataList
              items={[
                { label: 'Responsável', value: <span className="inline-flex items-center gap-2"><Avatar name={OWNER.name} src={OWNER.src} size="xs" />{OWNER.name}</span> },
                { label: 'CNPJ', value: '12.345.678/0001-90', mono: true, copy: true },
                { label: 'Telefone', value: '(11) 3456-7890' },
                { label: 'Site', value: 'horizonte.com.br' },
                { label: 'Cliente desde', value: '10/11/2026' },
                { label: 'Última atividade', value: events[0].time },
              ]}
            />
          </aside>
        </div>
      </div>

      <Dialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        role="alertdialog"
        size="sm"
        title={`Excluir ${name}?`}
        description="Os contatos, os arquivos e a atividade saem junto. Dá para desfazer logo depois; após 30 dias, é definitivo."
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmOpen(false)}>
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                setConfirmOpen(false)
                setDeleted(true)
              }}
            >
              Excluir cliente
            </Button>
          </>
        }
      />
    </div>
  )
}
