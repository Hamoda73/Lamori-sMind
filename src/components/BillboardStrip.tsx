// src/components/BillboardStrip.tsx
import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { billboards, type Billboard } from '../utils/billboards'

export function BillboardStrip() {
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [current, setCurrent] = useState<Billboard | null>(null)
  const dialogRef = useRef<HTMLDialogElement>(null)

  const shown = billboards.filter((b) => !failed.has(b.src))
  // no photos added yet -> show nothing at all
  if (shown.length === 0) return null

  function openPhoto(photo: Billboard) {
    setCurrent(photo)
    dialogRef.current?.showModal()
  }

  return (
    <section className="bb-section" aria-labelledby="bb-title">
      <p className="eyebrow">spotted around</p>
      <h2 id="bb-title">Billboards, just for you</h2>

      <ul className="bb-strip">
        {shown.map((photo) => (
          <li className="bb-card" key={photo.src}>
            <button
              type="button"
              className="bb-card__btn"
              onClick={() => openPhoto(photo)}
              aria-label={`Open photo: ${photo.caption}`}
            >
              <span className="bb-card__lamps" aria-hidden="true" />
              <img
                src={photo.src}
                alt={photo.alt}
                width={1600}
                height={1067}
                loading="lazy"
                decoding="async"
                onError={() => setFailed((prev) => new Set(prev).add(photo.src))}
              />
              <span className="bb-card__caption">{photo.caption}</span>
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialogRef}
        className="bb-dialog"
        onClose={() => setCurrent(null)}
        onClick={(event) => {
          if (event.target === event.currentTarget) event.currentTarget.close()
        }}
      >
        {current && (
          <figure>
            <img src={current.src} alt={current.alt} />
            <figcaption>{current.caption}</figcaption>
          </figure>
        )}
        <button
          type="button"
          className="bb-dialog__close"
          onClick={() => dialogRef.current?.close()}
          aria-label="Close photo"
        >
          <X size={20} aria-hidden="true" />
        </button>
      </dialog>
    </section>
  )
}