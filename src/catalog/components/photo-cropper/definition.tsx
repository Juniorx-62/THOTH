import { useEffect, useMemo, useRef, useState } from 'react'
import { defineComponent } from '../../define'
import { jsx, raw } from '~/lib/code/jsx'
import { Avatar } from '../avatar/Avatar'
import { Button } from '../button/Button'
import { Dialog } from '../dialog/Dialog'
import { PhotoCropper } from './PhotoCropper'

type Sample = 'portrait' | 'landscape' | 'wide' | 'broken'

interface PhotoCropperDemoProps {
  shape: 'circle' | 'square'
  fit: 'cover' | 'contain'
  presentation: 'inline' | 'dialog'
  photo: Sample
  outputSize: number
}

/** Real photos from public/fotos (credits in public/fotos/CREDITOS.md). "broken" is built at run time: a file that is not an image. */
const SAMPLES: Record<Exclude<Sample, 'broken'>, { src: string; person: string }> = {
  portrait: { src: '/fotos/premium/retrato-ana.webp', person: 'Ana Souza' },
  landscape: { src: '/fotos/premium/lago-alpino.webp', person: 'Lago alpino' },
  wide: { src: '/fotos/lugares/recife-mar.webp', person: 'Recife' },
}

const kilobytes = (bytes: number) => `${Math.max(1, Math.round(bytes / 1024))} KB`

function PhotoCropperDemo({ shape, fit, presentation, photo, outputSize }: PhotoCropperDemoProps) {
  const sample = photo === 'broken' ? SAMPLES.portrait : SAMPLES[photo]
  const broken = useMemo(() => new Blob(['isto não é uma imagem'], { type: 'image/png' }), [])
  const [source, setSource] = useState<string | Blob>(photo === 'broken' ? broken : sample.src)
  const [result, setResult] = useState<{ url: string; text: string } | null>(null)
  const [open, setOpen] = useState(false)
  const lastUrl = useRef<string | null>(null)

  // A control picked another sample photo: start over with it.
  useEffect(() => {
    setSource(photo === 'broken' ? broken : sample.src)
    setResult(null)
  }, [photo, broken, sample.src])
  useEffect(
    () => () => {
      if (lastUrl.current) URL.revokeObjectURL(lastUrl.current)
    },
    [],
  )

  const finish = async (blob: Blob) => {
    if (lastUrl.current) URL.revokeObjectURL(lastUrl.current)
    const url = URL.createObjectURL(blob)
    lastUrl.current = url
    setResult({ url, text: `Foto pronta: ${outputSize} × ${outputSize} px, ${kilobytes(blob.size)}.` })
    setOpen(false)
  }

  const cropper = (onCancel?: () => void) => (
    <PhotoCropper source={source} onChangeSource={setSource} onApply={finish} onCancel={onCancel} shape={shape} fit={fit} outputSize={outputSize} />
  )
  const avatar = <Avatar name={sample.person} src={result?.url ?? sample.src} size="xl" shape={shape === 'circle' ? 'circle' : 'square'} />

  if (presentation === 'dialog') {
    return (
      <div className="flex w-full max-w-sm items-center gap-4">
        {avatar}
        <div className="flex min-w-0 flex-col items-start gap-2">
          <p className="text-sm text-fg-muted" aria-live="polite">
            {result?.text ?? 'Esta é a foto atual.'}
          </p>
          <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
            Trocar a foto
          </Button>
        </div>
        <Dialog open={open} onOpenChange={setOpen} title="Ajustar a foto" description="Arraste a foto para enquadrar e use o zoom. O resultado aparece no seu perfil." size="lg">
          {cropper(() => setOpen(false))}
        </Dialog>
      </div>
    )
  }

  return (
    <div className="flex w-full max-w-2xl flex-col gap-5">
      {cropper()}
      <div className="flex items-center gap-4 border-t border-border pt-4">
        {avatar}
        <p className="text-sm text-fg-muted" aria-live="polite">
          {result?.text ?? 'Enquadre a foto e clique em "Usar esta foto" para ver o resultado aqui.'}
        </p>
      </div>
    </div>
  )
}

export const photoCropperDefinition = defineComponent<PhotoCropperDemoProps>({
  id: 'photo-cropper',
  name: 'Recorte de foto',
  term: 'Photo cropper',
  description:
    'Moldura fixa, redonda ou quadrada, com a foto andando por baixo. Arraste, dê zoom, gire e veja a prévia em três tamanhos. Sai uma imagem quadrada de 512 px.',
  category: 'media',
  tags: ['recortar', 'enquadrar', 'foto de perfil', 'avatar', 'zoom', 'girar', 'canvas', 'crop', 'logo'],
  addedAt: '2026-11-28T10:00:00Z',
  files: [
    { name: 'PhotoCropper.tsx', path: 'components/photo-cropper/PhotoCropper.tsx' },
    { name: 'crop-math.ts', path: 'components/photo-cropper/crop-math.ts' },
    { name: 'Button.tsx', path: 'components/button/Button.tsx' },
    { name: 'Slider.tsx', path: 'components/slider/Slider.tsx' },
    { name: 'Avatar.tsx', path: 'components/avatar/Avatar.tsx' },
    { name: 'Dialog.tsx', path: 'components/dialog/Dialog.tsx' },
    { name: 'focus.ts', path: 'components/_shared/focus.ts' },
  ],
  reference: { label: 'WCAG 2.2: alternativa a gestos de arrastar', url: 'https://www.w3.org/WAI/WCAG22/Understanding/dragging-movements.html' },
  defaultProps: { shape: 'circle', fit: 'cover', presentation: 'inline', photo: 'portrait', outputSize: 512 },
  controls: {
    shape: { type: 'segmented', label: 'Forma da moldura', options: [{ value: 'circle', label: 'Redonda' }, { value: 'square', label: 'Quadrada' }] },
    fit: {
      type: 'segmented',
      label: 'Preenchimento',
      description: '"Caber inteira" deixa diminuir o zoom até a imagem aparecer toda; a sobra fica transparente',
      options: [{ value: 'cover', label: 'Preencher' }, { value: 'contain', label: 'Caber inteira' }],
    },
    presentation: { type: 'segmented', label: 'Onde aparece', options: [{ value: 'inline', label: 'Na página' }, { value: 'dialog', label: 'Em janela' }] },
    photo: {
      type: 'select',
      label: 'Foto de exemplo',
      options: [
        { value: 'portrait', label: 'Retrato' },
        { value: 'landscape', label: 'Paisagem' },
        { value: 'wide', label: 'Imagem larga' },
        { value: 'broken', label: 'Arquivo com defeito' },
      ],
    },
    outputSize: { type: 'number', label: 'Tamanho do resultado', min: 128, max: 1024, step: 64, unit: 'px' },
  },
  variants: [
    { name: 'Foto de perfil', description: 'Moldura redonda, foto sempre cheia', props: {} },
    { name: 'Em janela', description: 'Abre no Diálogo do catálogo e mostra o resultado no Avatar', props: { presentation: 'dialog' } },
    { name: 'Logo quadrado', description: 'Moldura quadrada, a imagem larga cabe inteira e a sobra fica transparente', props: { shape: 'square', fit: 'contain', photo: 'wide' } },
    { name: 'Paisagem', props: { photo: 'landscape' } },
  ],
  states: [
    { name: 'Imagem larga numa moldura cheia', description: 'Só um pedaço da imagem cabe', props: { photo: 'wide' } },
    { name: 'Arquivo com defeito', description: 'Mostra o que aconteceu e deixa escolher outra foto', props: { photo: 'broken' } },
  ],
  layout: 'center',
  card: { props: { presentation: 'inline' }, minScale: 0.6 },
  Preview: (props) => <PhotoCropperDemo {...props} />,
  usage: (p) =>
    `import { PhotoCropper } from './PhotoCropper'\n\n` +
    jsx(
      'PhotoCropper',
      {
        source: raw('arquivo'),
        onChangeSource: raw('setArquivo'),
        onApply: raw('(foto) => enviar(foto)'),
        shape: p.shape,
        fit: p.fit,
        outputSize: p.outputSize,
      },
      { defaults: { shape: 'circle', fit: 'cover', outputSize: 512 }, multiline: true },
    ),
  a11y: [
    'A área de recorte recebe o foco pelo Tab e funciona só com o teclado: as setas movem a foto (Shift anda mais), + e - dão zoom e 0 recomeça. O zoom também tem um controle deslizante, que o leitor de tela lê com a porcentagem.',
    'Arrastar nunca é o único caminho: setas, controle deslizante e botões fazem tudo o que o ponteiro faz. O zoom pelo teclado e o giro são anunciados ("Zoom em 120%", "Foto girada").',
    'O enquadramento é visual. Quem usa leitor de tela pode ficar com o centro da foto (o padrão) e clicar em "Usar esta foto".',
    'Erros (arquivo que não é imagem, imagem grande demais, foto que não abre) aparecem em texto, com aviso para o leitor de tela. As prévias são decorativas e ficam fora do leitor.',
    'Nada essencial depende de animação: com movimento reduzido, só a grade de apoio deixa de aparecer suavemente.',
  ],
})
