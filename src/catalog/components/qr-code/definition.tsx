import { useMemo } from 'react'
import { defineComponent, useSyncedState } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { QrCode, planQr, type QrLevel } from './QrCode'
import { useCountdown } from './use-countdown'

interface QrCodeDemoProps {
  value: string
  level: QrLevel
  symbol: boolean
  pointerEffect: boolean
  showText: boolean
  expired: boolean
  lifetime: number
  size: number
}

const LEVEL_NAME: Record<QrLevel, string> = { L: 'baixa', M: 'média', Q: 'alta', H: 'máxima' }

/** The code plus a line that explains what the encoder did, and the countdown when there is one. */
function QrCodeDemo({ value, level, symbol, pointerEffect, showText, expired, lifetime, size }: QrCodeDemoProps) {
  const countdown = useCountdown(lifetime)
  const [forced, setForced] = useSyncedState(expired)
  const isExpired = forced || countdown.expired
  const plan = useMemo(() => planQr(value, level, symbol), [value, level, symbol])

  const refresh = () => {
    setForced(false)
    countdown.restart()
  }

  let note: string
  if (isExpired) note = 'O QR venceu. Gere outro para continuar.'
  else if (lifetime > 0) note = `O QR se renova por mais ${countdown.left} s.`
  else if (!plan.ok) note = ''
  else {
    const side = plan.matrix.size
    note = `${side} × ${side} pontos, correção ${LEVEL_NAME[plan.matrix.level]} (${plan.matrix.level}).`
    if (plan.raised) note += ` Com o símbolo, a correção sobe de ${plan.asked} para ${plan.matrix.level}.`
  }

  return (
    <div className="flex w-full flex-col items-center gap-3">
      <QrCode
        value={value}
        level={level}
        symbol={symbol}
        pointerEffect={pointerEffect}
        showText={showText}
        expired={isExpired}
        onRefresh={refresh}
        replayKey={countdown.round}
        size={size}
      />
      {note && <p className="max-w-xs text-center text-xs text-fg-muted tabular-nums">{note}</p>}
    </div>
  )
}

const LONG_TEXT = 'Rua das Palmeiras, 1234, bairro Jardim Primavera, Campinas/SP, CEP 13010-100. Entrada pela portaria 2, de segunda a sexta, das 9h às 18h. Fale com Rafael Lima pelo telefone (19) 91234-5678 e diga o número do pedido, 48210, para retirar o material do curso.'
const TOO_LONG_TEXT = 'Texto longo. '.repeat(130)

export const qrCodeDefinition = defineComponent<QrCodeDemoProps>({
  id: 'qr-code',
  name: 'Código QR',
  term: 'QR code',
  description:
    'Código QR desenhado em pontos, com o símbolo do THOTH no meio, entrada animada e um disco de luz que segue o mouse. Quando vence, o código apaga e aparece o botão para gerar outro. O código é calculado no próprio arquivo, sem biblioteca.',
  category: 'media',
  tags: ['qr', 'qr code', 'código qr', 'código de barras', 'pareamento', 'ingresso', 'link', 'celular', 'leitura', 'câmera', 'convite'],
  addedAt: '2026-11-28T10:00:00Z',
  files: [
    { name: 'QrCode.tsx', path: 'components/qr-code/QrCode.tsx' },
    { name: 'qr-encoder.ts', path: 'components/qr-code/qr-encoder.ts' },
    { name: 'use-countdown.ts', path: 'components/qr-code/use-countdown.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
  ],
  reference: { label: 'QR code (ISO/IEC 18004)', url: 'https://en.wikipedia.org/wiki/QR_code' },
  defaultProps: {
    value: 'https://exemplo.com.br/convite/ana-souza',
    level: 'Q',
    symbol: true,
    pointerEffect: true,
    showText: false,
    expired: false,
    lifetime: 0,
    size: 288,
  },
  controls: {
    value: { type: 'text', label: 'Texto do código', placeholder: 'Um link ou uma frase', description: 'Aceita acentos e emojis. O código cresce com o tamanho do texto.' },
    level: {
      type: 'segmented',
      label: 'Correção de erros',
      description: 'Quanto mais alta, mais o código aguenta sujeira ou um símbolo em cima, e mais cheio de pontos ele fica.',
      options: [
        { value: 'L', label: 'Baixa' },
        { value: 'M', label: 'Média' },
        { value: 'Q', label: 'Alta' },
        { value: 'H', label: 'Máxima' },
      ],
    },
    symbol: { type: 'boolean', label: 'Símbolo no meio', description: 'Com ele, a correção é no mínimo alta.' },
    pointerEffect: { type: 'boolean', label: 'Efeito do mouse', description: 'Passe o mouse sobre o código. Fica desligado com movimento reduzido.' },
    showText: { type: 'boolean', label: 'Mostrar o texto embaixo', description: 'Ajuda quem não consegue ler o código com a câmera.' },
    expired: { type: 'boolean', label: 'Vencido', description: 'Apaga o código e mostra o botão para gerar outro.' },
    lifetime: { type: 'number', label: 'Vence depois de', min: 0, max: 60, step: 5, unit: 's', description: '0 não faz o código vencer.' },
    size: { type: 'number', label: 'Largura máxima', min: 160, max: 400, step: 8, unit: 'px' },
  },
  variants: [
    { name: 'Com o símbolo do THOTH', props: {} },
    { name: 'Sem símbolo', description: 'Menos pontos: serve para textos curtos', props: { symbol: false, level: 'M', value: 'https://exemplo.com.br' } },
    { name: 'Correção máxima', props: { level: 'H' } },
    { name: 'Com o texto embaixo', props: { showText: true } },
    { name: 'Vence em 20 segundos', props: { lifetime: 20 } },
  ],
  states: [
    { name: 'Vencido', props: { expired: true } },
    { name: 'Acentos e emoji', props: { value: 'Olá, João! Café às 15h ☕ na rua São José', showText: true } },
    { name: 'Texto longo', props: { value: LONG_TEXT, level: 'M' } },
    { name: 'Sem texto', props: { value: '' } },
    { name: 'Longo demais', props: { value: TOO_LONG_TEXT } },
  ],
  layout: 'center',
  Preview: (props) => <QrCodeDemo {...props} />,
  usage: (p) => {
    const timed = p.lifetime > 0
    const code = jsx(
      'QrCode',
      {
        value: p.value,
        level: p.level,
        symbol: p.symbol,
        pointerEffect: p.pointerEffect,
        showText: p.showText,
        size: p.size,
        expired: timed ? raw('expired') : p.expired,
        onRefresh: timed ? raw('restart') : p.expired ? raw("() => console.log('gerar outro QR')") : undefined,
        replayKey: timed ? raw('round') : undefined,
      },
      { defaults: { level: 'Q', symbol: true, pointerEffect: true, showText: false, size: 288, expired: false }, multiline: true },
    )
    if (!timed) return `import { QrCode } from './QrCode'\n\n${code}`
    return (
      `import { QrCode } from './QrCode'\nimport { useCountdown } from './use-countdown'\n\n` +
      `const { left, expired, round, restart } = useCountdown(${p.lifetime})\n\n${code}\n\n` +
      '<p>{expired ? \'O QR venceu. Gere outro para continuar.\' : `O QR se renova por mais ${left} s.`}</p>'
    )
  },
  a11y: [
    'O código é uma imagem com nome ("Código QR") e uma descrição que lê o conteúdo guardado nele, para quem não consegue apontar a câmera. Com "Mostrar o texto embaixo", essa descrição também fica visível.',
    'O único controle que o Tab alcança é o botão "Gerar outro QR", e só quando o código venceu. Nesse momento o leitor de tela anuncia que o código venceu, e o código apagado fica fora da leitura.',
    'O código é sempre escuro sobre fundo claro, nos dois temas, porque nem todo celular lê um código invertido. Ele mantém uma margem clara de 4 pontos em volta.',
    'Com movimento reduzido, o código aparece direto, sem a entrada, e o disco de luz do mouse não existe. A cor do disco só aparece sobre pontos escuros e some quando o mouse para.',
    'O movimento é feito por CSS e pelo Motion: fora do THOTH, envolva o app em <MotionConfig reducedMotion="user"> para o efeito do mouse seguir a preferência do sistema. A entrada já respeita a preferência pelo CSS.',
  ],
})
