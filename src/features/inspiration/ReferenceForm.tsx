import { useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Cancel01Icon, Delete02Icon, ImageAdd01Icon, Link02Icon } from '@hugeicons/core-free-icons'
import { referenceCategories } from '~/catalog/categories'
import { Button, Dialog, Field, Input, Select, Textarea, useToast } from '~/components/ui'
import { createReference, deleteAsset, storeReferenceImage, updateReference, type ReferenceInput } from '~/data/stores/references'
import type { Reference, ReferenceImage } from '~/data/types'
import { cn, isValidUrl } from '~/lib/utils'
import { ReferenceCover, siteName } from './ReferenceCover'
import { siteIconCandidates } from './logo'

/** What a quick add brings: a link and/or an image pasted or dropped on the board. */
export interface ReferenceDraft {
  url?: string
  file?: File
}

interface ReferenceFormProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  /** Edit an existing reference; omit to create. */
  reference?: Reference | null
  /** Start a new reference from a pasted or dropped link or image. */
  draft?: ReferenceDraft | null
  onSaved?: (ref: Reference | null) => void
}

const empty: ReferenceInput = { title: '', url: '', category: 'product-ui', tags: [], description: '', notes: '', image: undefined }

function TagInput({ value, onChange, id, describedBy }: { value: string[]; onChange: (tags: string[]) => void; id: string; describedBy?: string }) {
  const [draft, setDraft] = useState('')
  const commit = () => {
    const parts = draft
      .split(',')
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean)
    if (parts.length) onChange([...new Set([...value, ...parts])])
    setDraft('')
  }
  const onKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      commit()
    } else if (e.key === 'Backspace' && !draft && value.length) onChange(value.slice(0, -1))
  }
  return (
    <div className="flex min-h-8 flex-wrap items-center gap-1 rounded-md border border-border-strong bg-surface px-1.5 py-1 shadow-xs focus-within:border-primary focus-within:ring-3 focus-within:ring-primary/20">
      {value.map((t) => (
        <span key={t} className="inline-flex h-5 items-center gap-1 rounded bg-muted pr-0.5 pl-1.5 text-xs text-fg">
          {t}
          <button type="button" aria-label={`Remover a etiqueta ${t}`} onClick={() => onChange(value.filter((x) => x !== t))} className="grid size-4 place-items-center rounded text-fg-subtle hover:text-fg">
            <HugeiconsIcon icon={Cancel01Icon} aria-hidden className="size-3" />
          </button>
        </span>
      ))}
      <input
        id={id}
        aria-describedby={describedBy}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKey}
        onBlur={commit}
        placeholder={value.length ? '' : 'animação, painel, tipografia…'}
        className="h-6 min-w-24 flex-1 bg-transparent px-1 text-sm text-fg outline-none placeholder:text-fg-subtle pointer-coarse:text-base"
      />
    </div>
  )
}

export function ReferenceForm({ open, onOpenChange, reference, draft, onSaved }: ReferenceFormProps) {
  const { toast } = useToast()
  const [values, setValues] = useState<ReferenceInput>(empty)
  const [errors, setErrors] = useState<Partial<Record<'title' | 'url' | 'image', string>>>({})
  const [uploading, setUploading] = useState(false)
  const [imageMode, setImageMode] = useState<'upload' | 'url'>('upload')
  const [imageUrl, setImageUrl] = useState('')
  /** Opt-in: show the icon the site itself serves. Loading it contacts the site. */
  const [fetchIcon, setFetchIcon] = useState(false)
  /** Assets uploaded in this session but not saved — removed on cancel. */
  const pendingAssets = useRef<string[]>([])
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (!open) return
    const base = reference ? { ...reference } : empty
    // A pasted or dropped link fills the address and suggests the site's name.
    const url = !reference && draft?.url ? draft.url : base.url
    setValues({
      title: !reference && draft?.url ? siteName(draft.url) : base.title,
      url,
      category: base.category,
      tags: [...base.tags],
      description: base.description,
      notes: base.notes,
      image: base.image,
      logo: base.logo,
    })
    setFetchIcon(base.logo?.kind === 'url')
    setImageMode(base.image?.kind === 'url' ? 'url' : 'upload')
    setImageUrl(base.image?.kind === 'url' ? base.image.src : '')
    setErrors({})
    pendingAssets.current = []
    // A pasted or dropped image becomes the cover right away.
    if (!reference && draft?.file) void acceptFile(draft.file)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, reference, draft])

  const set = <K extends keyof ReferenceInput>(k: K, v: ReferenceInput[K]) => setValues((s) => ({ ...s, [k]: v }))

  /** Leaving the address field with no name yet: suggest the site's own ("Linear"). */
  const suggestTitle = () => {
    const url = values.url.trim()
    if (!values.title.trim() && isValidUrl(url)) set('title', siteName(url))
  }

  const acceptFile = async (file: File | undefined | null) => {
    if (!file) return
    setUploading(true)
    setErrors((e) => ({ ...e, image: undefined }))
    try {
      const assetId = await storeReferenceImage(file)
      pendingAssets.current.push(assetId)
      set('image', { kind: 'asset', assetId })
    } catch (err) {
      setErrors((e) => ({ ...e, image: err instanceof Error ? err.message : 'Não foi possível adicionar a imagem. Tente outro arquivo.' }))
    } finally {
      setUploading(false)
    }
  }

  const onPaste = (e: ClipboardEvent) => {
    const item = [...e.clipboardData.items].find((i) => i.type.startsWith('image/'))
    if (item) {
      e.preventDefault()
      void acceptFile(item.getAsFile())
    }
  }
  const onDrop = (e: DragEvent) => {
    e.preventDefault()
    void acceptFile(e.dataTransfer.files[0])
  }

  const close = (saved: boolean) => {
    if (!saved) {
      // Discard screenshots uploaded during an abandoned edit.
      for (const id of pendingAssets.current) void deleteAsset(id)
    }
    pendingAssets.current = []
    onOpenChange(false)
  }

  const submit = async () => {
    const next: typeof errors = {}
    if (!values.title.trim()) next.title = 'Dê um nome à referência.'
    if (!isValidUrl(values.url.trim())) next.url = 'Digite o endereço completo, começando com https://'
    let image: ReferenceImage | undefined = values.image
    if (imageMode === 'url') {
      if (imageUrl.trim() && !isValidUrl(imageUrl.trim())) next.image = 'O link da imagem precisa começar com https://'
      image = imageUrl.trim() ? { kind: 'url', src: imageUrl.trim() } : undefined
    }
    setErrors(next)
    if (Object.keys(next).length) return
    const input: ReferenceInput = { ...values, title: values.title.trim(), url: values.url.trim(), image, logo: fetchIcon ? { kind: 'url', src: siteIconCandidates(values.url.trim())[0] } : values.logo?.kind === 'url' ? undefined : values.logo }
    // Keep only the screenshot that ends up attached.
    const kept = image?.kind === 'asset' ? image.assetId : null
    pendingAssets.current = pendingAssets.current.filter((id) => id !== kept)
    if (reference) {
      await updateReference(reference.id, input)
      toast({ title: 'Referência atualizada', description: input.title, variant: 'success' })
      onSaved?.(null)
    } else {
      const created = createReference(input)
      toast({ title: 'Referência salva', description: input.title, variant: 'success' })
      onSaved?.(created)
    }
    close(true)
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(o) => (o ? onOpenChange(true) : close(false))}
      title={reference ? 'Editar referência' : 'Salvar uma referência'}
      description="Guarde o link, uma imagem e por que essa referência é útil. Assim fica fácil consultar quando for criar algo parecido."
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={() => close(false)}>
            Cancelar
          </Button>
          <Button onClick={() => void submit()} loading={uploading}>
            {reference ? 'Salvar alterações' : 'Salvar referência'}
          </Button>
        </>
      }
    >
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault()
          void submit()
        }}
        onPaste={onPaste}
      >
        <Field label="Nome" required error={errors.title} className="sm:col-span-1">
          {(f) => <Input {...f} data-autofocus invalid={!!errors.title} value={values.title} onChange={(e) => set('title', e.target.value)} placeholder="Linear: lista de tarefas" />}
        </Field>
        <Field label="Link da página" required error={errors.url}>
          {(f) => (
            <Input
              {...f}
              invalid={!!errors.url}
              type="url"
              leading={<HugeiconsIcon icon={Link02Icon} aria-hidden />}
              value={values.url}
              onChange={(e) => set('url', e.target.value)}
              onBlur={suggestTitle}
              placeholder="https://"
            />
          )}
        </Field>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-fg">Imagem ou captura de tela</span>
            <div className="flex gap-1 text-xs">
              {(['upload', 'url'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  aria-pressed={imageMode === m}
                  onClick={() => setImageMode(m)}
                  className={cn('rounded px-2 py-0.5', imageMode === m ? 'bg-muted text-fg' : 'text-fg-subtle hover:text-fg')}
                >
                  {m === 'upload' ? 'Arquivo ou captura' : 'Link da imagem'}
                </button>
              ))}
            </div>
          </div>
          {imageMode === 'upload' ? (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={onDrop}
              className={cn(
                'relative flex min-h-32 items-center justify-center overflow-hidden rounded-lg border border-dashed',
                errors.image ? 'border-error' : 'border-border-strong',
              )}
            >
              {values.image?.kind === 'asset' ? (
                <>
                  <ReferenceCover reference={{ id: reference?.id ?? 'novo', logo: values.logo, image: values.image, url: values.url || 'https://example.com', title: values.title }} className="h-40 w-full" />
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    leftIcon={<HugeiconsIcon icon={Delete02Icon} aria-hidden />}
                    className="absolute top-2 right-2"
                    onClick={() => set('image', undefined)}
                  >
                    Remover
                  </Button>
                </>
              ) : (
                <button type="button" onClick={() => fileRef.current?.click()} className="flex flex-col items-center gap-1.5 p-6 text-center text-sm text-fg-muted hover:text-fg">
                  <HugeiconsIcon icon={ImageAdd01Icon} className="size-5" aria-hidden />
                  {uploading ? 'Processando…' : 'Arraste uma imagem, cole uma captura de tela (Ctrl/⌘ V) ou clique para escolher um arquivo'}
                  <span className="text-xs text-fg-subtle">PNG, JPG, WebP, GIF ou SVG · até 15 MB · fica guardada só neste navegador</span>
                </button>
              )}
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => void acceptFile(e.target.files?.[0])} />
            </div>
          ) : (
            <Input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="https://…/captura.png" aria-label="Link da imagem" invalid={!!errors.image} />
          )}
          {errors.image && <p className="text-xs text-error">{errors.image}</p>}
        </div>

        <div className="flex flex-col gap-1 sm:col-span-2">
          <label className="flex items-start gap-2 text-sm text-fg">
            <input type="checkbox" checked={fetchIcon} onChange={(e) => setFetchIcon(e.target.checked)} className="mt-0.5 size-4 accent-[var(--primary)]" />
            <span>Mostrar o ícone do próprio site</span>
          </label>
          <p className="pl-6 text-xs text-fg-subtle">Sem isso, a referência usa uma letra colorida. Ao ligar, o seu navegador pede o ícone ao site toda vez que o cartão aparece, e o site fica sabendo que você o consultou. A captura de tela, se houver, continua tendo prioridade.</p>
        </div>
        <Field label="Categoria">
          {(f) => (
            <Select
              {...f}
              aria-label="Categoria"
              value={values.category}
              onValueChange={(v) => set('category', v)}
              options={referenceCategories.map((c) => ({ value: c.id, label: c.name }))}
            />
          )}
        </Field>
        <Field label="Etiquetas" hint="Tecle Enter ou vírgula para adicionar.">
          {(f) => <TagInput id={f.id} describedBy={f['aria-describedby']} value={values.tags} onChange={(t) => set('tags', t)} />}
        </Field>
        <Field label="Descrição" className="sm:col-span-2">
          {(f) => <Textarea {...f} rows={2} value={values.description} onChange={(e) => set('description', e.target.value)} placeholder="O que é isto?" />}
        </Field>
        <Field label="Anotações pessoais" hint="O que aproveitar e o que evitar." className="sm:col-span-2">
          {(f) => <Textarea {...f} rows={3} value={values.notes} onChange={(e) => set('notes', e.target.value)} placeholder="O texto secundário de 13 px funciona porque…" />}
        </Field>
        <button type="submit" className="hidden" aria-hidden tabIndex={-1} />
      </form>
    </Dialog>
  )
}
