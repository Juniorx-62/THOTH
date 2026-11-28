import { useEffect, useRef, useState } from 'react'
import { HugeiconsIcon } from '@hugeicons/react'
import { Image01Icon } from '@hugeicons/core-free-icons'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { PromptInput, defaultPromptModels, type PromptSubmission } from './PromptInput'

const cx = (...c: Array<string | false | null | undefined>) => c.filter(Boolean).join(' ')

interface PromptDemoProps {
  placeholder: string
  modelPicker: boolean
  effort: boolean
  maxAttachments: number
  voice: boolean
  answerTime: number
  startExpanded: boolean
  busy: boolean
}

interface Sent extends PromptSubmission {
  id: number
  previews: string[]
}

/**
 * Demo harness: what onSubmit receives is listed above the field, and an
 * answer is simulated for `answerTime` ms (the round button becomes Stop).
 */
function PromptDemo({ placeholder, modelPicker, effort, maxAttachments, voice, answerTime, startExpanded, busy: alwaysBusy }: PromptDemoProps) {
  const [sent, setSent] = useState<Sent[]>([])
  const [answering, setAnswering] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const urls = useRef<string[]>([])

  useEffect(
    () => () => {
      clearTimeout(timer.current)
      urls.current.forEach((u) => URL.revokeObjectURL(u))
    },
    [],
  )

  const submit = (prompt: PromptSubmission) => {
    const previews = prompt.attachments.map((f) => URL.createObjectURL(f))
    urls.current.push(...previews)
    setSent((list) => [...list.slice(-2), { ...prompt, id: Date.now(), previews }])
    if (answerTime > 0) {
      setAnswering(true)
      clearTimeout(timer.current)
      timer.current = setTimeout(() => setAnswering(false), answerTime)
    }
  }

  const modelName = (id: string) => defaultPromptModels.find((m) => m.id === id)?.name ?? id

  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      {sent.length > 0 && (
        <ol aria-label="Mensagens enviadas (dados de exemplo)" className="flex w-full flex-col items-end gap-2">
          {sent.map((m) => (
            <li key={m.id} className="flex max-w-[85%] flex-col items-end gap-1">
              {m.previews.length > 0 && (
                <div className="flex gap-1">
                  {m.previews.map((src, i) => (
                    <img key={src} src={src} alt={`Imagem ${i + 1} enviada`} className="size-12 rounded-lg border border-border object-cover" />
                  ))}
                </div>
              )}
              {m.text && <p className="line-clamp-6 rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm whitespace-pre-wrap text-primary-fg">{m.text}</p>}
              <p className="flex items-center gap-1.5 text-2xs text-fg-subtle">
                {modelPicker && <span>{modelName(m.model)}</span>}
                {modelPicker && effort && <span aria-hidden>·</span>}
                {effort && <span>esforço {m.effort.toLowerCase()}</span>}
                {m.attachments.length > 0 && (
                  <span className="inline-flex items-center gap-0.5">
                    <HugeiconsIcon icon={Image01Icon} className="size-3" aria-hidden />
                    {m.attachments.length}
                  </span>
                )}
              </p>
            </li>
          ))}
        </ol>
      )}
      <div className={cx('flex w-full flex-col items-center', sent.length === 0 && 'py-6')}>
        <PromptInput
          placeholder={placeholder}
          models={modelPicker ? defaultPromptModels : defaultPromptModels.slice(0, 1)}
          efforts={effort ? ['Baixo', 'Médio', 'Máximo'] : []}
          maxAttachments={maxAttachments}
          voice={voice}
          defaultExpanded={startExpanded}
          busy={alwaysBusy || answering}
          onStop={() => {
            clearTimeout(timer.current)
            setAnswering(false)
          }}
          onSubmit={submit}
        />
        <p aria-live="polite" className="mt-1 h-4 text-2xs text-fg-subtle">
          {answering ? 'Escrevendo a resposta (simulada)…' : ''}
        </p>
      </div>
    </div>
  )
}

export const promptInputDefinition = defineComponent<PromptDemoProps>({
  id: 'prompt-input',
  name: 'Campo de prompt',
  term: 'Prompt input',
  description:
    'Caixa para conversar com um assistente de IA. Parada, é uma pílula fina; ao clicar, abre com espaço para escrever, escolha do modelo, nível de esforço, imagens anexadas (que abrem em tamanho grande) e um botão redondo que envia, dita por voz ou para a resposta. Enter envia, Shift+Enter quebra a linha.',
  category: 'messaging',
  tags: ['IA', 'chat', 'prompt', 'assistente', 'mensagem', 'modelo', 'anexo', 'ditado', 'voz', 'textarea', 'ai input', 'chat input'],
  addedAt: '2026-11-17T12:10:00Z',
  files: [{ name: 'PromptInput.tsx', path: 'components/prompt-input/PromptInput.tsx' }],
  reference: { label: '21st.dev: Ai chat input (@jahed)', url: 'https://21st.dev/@jahed/components/ai-chat-input' },
  defaultProps: { placeholder: 'Pergunte qualquer coisa', modelPicker: true, effort: true, maxAttachments: 6, voice: true, answerTime: 2000, startExpanded: false, busy: false },
  controls: {
    placeholder: { type: 'text', label: 'Texto de exemplo' },
    modelPicker: { type: 'boolean', label: 'Escolha do modelo', description: 'Com um modelo só, o menu some' },
    effort: { type: 'boolean', label: 'Nível de esforço', description: 'Cada clique passa para o próximo nível' },
    maxAttachments: { type: 'number', label: 'Imagens por vez', min: 0, max: 10, step: 1, description: '0 esconde o botão de anexar' },
    voice: { type: 'boolean', label: 'Ditado por voz', description: 'Só aparece nos navegadores que reconhecem fala (Chrome, Edge, Safari)' },
    answerTime: { type: 'number', label: 'Resposta simulada', min: 0, max: 8000, step: 500, unit: 'ms', description: 'Tempo em que o botão vira Parar depois de enviar' },
    startExpanded: { type: 'boolean', label: 'Começar aberto' },
    busy: { type: 'boolean', label: 'Respondendo', description: 'Estado de quem está gerando uma resposta' },
  },
  variants: [
    { name: 'Pílula', description: 'Clique para abrir', props: {} },
    { name: 'Aberto', props: { startExpanded: true } },
    { name: 'Sem modelo nem esforço', props: { modelPicker: false, effort: false, startExpanded: true } },
    { name: 'Só texto', description: 'Sem anexos e sem voz', props: { maxAttachments: 0, voice: false, startExpanded: true } },
  ],
  states: [
    { name: 'Fechado', props: {} },
    { name: 'Aberto e vazio', props: { startExpanded: true } },
    { name: 'Respondendo', props: { startExpanded: true, busy: true } },
  ],
  Preview: (p) => <PromptDemo key={`${p.startExpanded}-${p.modelPicker}-${p.effort}`} {...p} />,
  usage: (p) =>
    `import { PromptInput } from './PromptInput'\n\n` +
    jsx(
      'PromptInput',
      {
        placeholder: p.placeholder,
        efforts: p.effort ? undefined : [],
        maxAttachments: p.maxAttachments,
        voice: p.voice,
        defaultExpanded: p.startExpanded,
        busy: p.busy ? true : undefined,
        onSubmit: raw('({ text, model, effort, attachments }) => enviar(text, model, effort, attachments)'),
        onStop: p.busy ? raw('pararResposta') : undefined,
      },
      { defaults: { placeholder: 'Pergunte qualquer coisa', maxAttachments: 6, voice: true, defaultExpanded: false }, multiline: true },
    ),
  a11y: [
    'Fechado, é um botão ("Escrever uma mensagem"); Enter ou clique abre e põe o cursor no texto. O campo de texto tem rótulo para leitores de tela.',
    'Enter envia e Shift+Enter quebra a linha (durante a composição de acentos e ideogramas, Enter não envia). Esc fecha quando o campo está vazio e devolve o foco à pílula; depois de enviar, o foco também volta para ela.',
    'O modelo é um menu (role="menu" com itens menuitemradio): Enter, Espaço ou as setas abrem, as setas, Home e End percorrem, Enter escolhe, Esc fecha e volta ao botão. O destaque desliza até o item com foco, não só sob o mouse.',
    'Cada imagem anexada tem um botão para ver em tamanho grande (um diálogo nativo, que prende o foco e fecha com Esc) e outro para remover, que aparece ao passar o mouse, com o foco do teclado e sempre nas telas de toque.',
    'O botão redondo muda de nome com a função: Enviar, Ditar por voz, Parar o ditado ou Parar a resposta. Erros do microfone aparecem em texto, num aviso lido pelos leitores de tela.',
    'O ditado usa o reconhecimento de fala do próprio navegador; onde ele não existe (Firefox), o botão de voz não aparece.',
    'Com movimento reduzido, nada pula nem desliza: o campo abre e fecha de uma vez.',
  ],
})
