interface BrandProps {
  compact?: boolean
}

// Put your sticker at public/sticker.png (or change the path below)
const STICKER_SRC = '/sticker.png'

export function Brand({ compact = false }: BrandProps) {
  return (
    <span className={`brand${compact ? ' brand--compact' : ''}`}>
      <img className="brand__sticker" src={STICKER_SRC} alt="" aria-hidden="true" />
      <span className="brand__wordmark">
        Lamori’s
        <br />
        Mind
      </span>
    </span>
  )
}