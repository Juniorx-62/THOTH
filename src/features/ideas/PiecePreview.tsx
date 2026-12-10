import { cn } from '~/lib/utils'

/**
 * The stage of a piece's share image (public/og/<tipo>/<id>.jpg, 1200 × 630), cropped to 4:3: x 560 to 1200,
 * y 75 to 555. scripts/og-pieces.mjs always places the preview inside that area, so a card shows the piece
 * and not the name it already prints beside it. Change both together. When the piece has the stage crop
 * at density 2 (stage), that one is shown instead: the crop of the 1200 × 630 JPEG came out blurry.
 */
const STAGE = { x: 570, y: 120, width: 520, height: 390, imageWidth: 1200 }

export function PiecePreview({ src, stage, className, eager }: { src?: string; stage?: string; className?: string; eager?: boolean }) {
  return (
    <div aria-hidden className={cn('relative aspect-[4/3] overflow-hidden bg-construction', className)}>
      {stage ? (
        // The stage already cropped, at density 2 (1040 × 780): sharp at the card's size.
        <img src={stage} alt="" width={1040} height={780} loading={eager ? 'eager' : 'lazy'} decoding="async" className="absolute inset-0 size-full object-cover" />
      ) : src && (
        <img
          src={src}
          alt=""
          width={1200}
          height={630}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          className="absolute max-w-none"
          style={{
            width: `${(STAGE.imageWidth / STAGE.width) * 100}%`,
            left: `${(-STAGE.x / STAGE.width) * 100}%`,
            top: `${(-STAGE.y / STAGE.height) * 100}%`,
          }}
        />
      )}
    </div>
  )
}
