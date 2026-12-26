export function Pic({
  icon,
  alt = '',
  size = '1em',
}: {
  icon: string
  alt?: string
  size?: string
}) {
  return (
    <img
      draggable="false"
      alt={alt}
      style={{ width: size, height: size, objectFit: 'contain' }}
      src={'/pics/' + icon.codePointAt(0)?.toString(16) + '.svg'}
    />
  )
}
