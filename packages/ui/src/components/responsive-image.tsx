
import type { CSSProperties } from 'react'

type ImageSource = {
  srcSet: string
  type?: string
  media?: string
}

type ResponsiveImageProps = {
  src: string
  alt: string
  className?: string
  width?: number
  height?: number
  fill?: boolean
  priority?: boolean
  sizes?: string
  sources?: ImageSource[]
}

const responsiveWidths = [
  48, 96, 160, 320, 480, 640, 768, 960, 1280, 1600, 1920,
]

const cloudinaryPattern =
  /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\//

function cloudinaryUrl(src: string, width?: number): string {
  if (!cloudinaryPattern.test(src)) return src

  const transformation = [
    width ? `c_limit,w_${width}` : null,
    'f_auto',
    'q_auto:eco',
  ]
    .filter(Boolean)
    .join('/')

  return src.replace(
    '/image/upload/',
    `/image/upload/${transformation}/`,
  )
}

export function ResponsiveImage({
  src,
  alt,
  className,
  width,
  height,
  fill = false,
  priority = false,
  sizes,
  sources,
}: ResponsiveImageProps) {
  const isCloudinary = cloudinaryPattern.test(src)

  const srcSet = isCloudinary
    ? responsiveWidths
        .map((w) => `${cloudinaryUrl(src, w)} ${w}w`)
        .join(', ')
    : undefined

  const imageSizes =
    sizes ??
    (width && !fill
      ? `(max-width: ${width}px) 100vw, ${width}px`
      : '100vw')

  const style: CSSProperties | undefined = fill
    ? {
        position: 'absolute',
        inset: 0,
        width: '100%',
        height: '100%',
      }
    : undefined

  const image = (
    <img
      src={cloudinaryUrl(src, width)}
      srcSet={srcSet}
      sizes={srcSet ? imageSizes : undefined}
      width={fill ? undefined : width}
      height={fill ? undefined : height}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      className={className}
      style={style}
    />
  )

  if (!sources?.length) return image

  return (
    <picture>
      {sources.map((source) => (
        <source
          key={source.srcSet}
          srcSet={source.srcSet}
          type={source.type}
          media={source.media}
          sizes={sizes}
        />
      ))}
      {image}
    </picture>
  )
}
