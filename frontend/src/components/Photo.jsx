import { photo } from '../api.js'

const WIDTHS = [240, 360, 480, 720, 960, 1440, 1920]

/**
 * A picture that loads only the size the screen needs.
 * ratio is height divided by width, sizes says how wide the picture is shown.
 */
export default function Photo({ src, alt = '', ratio = 1.25, sizes = '100vw', eager = false, max = 1440, className }) {
  const widths = WIDTHS.filter((w) => w <= max)
  const many = photo(src, 100, ratio) !== photo(src, 200, ratio)
  return (
    <img
      className={className}
      src={photo(src, 480, ratio)}
      srcSet={many ? widths.map((w) => `${photo(src, w, ratio)} ${w}w`).join(', ') : undefined}
      sizes={many ? sizes : undefined}
      width={480}
      height={Math.round(480 * ratio)}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      fetchPriority={eager ? 'high' : undefined}
      decoding="async"
    />
  )
}
