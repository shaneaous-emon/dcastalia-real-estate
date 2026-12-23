import type { Img } from '../../lib/getData'

/** A project cover that fills its frame, from ready-made sizes. */
export function Cover({ image, sizes, eager, first }: { image: NonNullable<Img>; sizes: string; eager?: boolean; first?: boolean }) {
  return (
    <img
      className="cover"
      alt=""
      width={image.width}
      height={image.height}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={first ? 'high' : undefined}
      sizes={image.srcSet ? sizes : undefined}
      srcSet={image.srcSet}
      src={image.url}
    />
  )
}
