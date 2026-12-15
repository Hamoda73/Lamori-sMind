// src/components/DoodlePad.tsx
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { Eraser } from 'lucide-react'

type Props = { onChange: (blob: Blob | null) => void }

const COLORS = ['#2b1a3f', '#ff6f61', '#f2819b', '#92a8d1', '#88b04b', '#f2c744']
const SIZES = [4, 9, 18]
const PAPER = '#fffaf0'

export function DoodlePad({ onChange }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useRef(false)
  const last = useRef<{ x: number; y: number } | null>(null)
  const [color, setColor] = useState(COLORS[0])
  const [size, setSize] = useState(SIZES[1])
  const [dirty, setDirty] = useState(false)

  function paper() {
    const el = canvas.current
    const ctx = el?.getContext('2d')
    if (!el || !ctx) return
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, el.width, el.height)
  }

  useEffect(paper, [])

  function point(event: ReactPointerEvent<HTMLCanvasElement>) {
    const el = canvas.current
    if (!el) return { x: 0, y: 0 }
    const rect = el.getBoundingClientRect()
    return {
      x: ((event.clientX - rect.left) * el.width) / rect.width,
      y: ((event.clientY - rect.top) * el.height) / rect.height,
    }
  }

  function line(from: { x: number; y: number }, to: { x: number; y: number }) {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    ctx.strokeStyle = color
    ctx.lineWidth = size
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    ctx.beginPath()
    ctx.moveTo(from.x, from.y)
    ctx.lineTo(to.x, to.y)
    ctx.stroke()
  }

  function down(event: ReactPointerEvent<HTMLCanvasElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    drawing.current = true
    const p = point(event)
    last.current = p
    line(p, { x: p.x + 0.01, y: p.y })
  }

  function move(event: ReactPointerEvent<HTMLCanvasElement>) {
    if (!drawing.current || !last.current) return
    const p = point(event)
    line(last.current, p)
    last.current = p
  }

  function up() {
    if (!drawing.current) return
    drawing.current = false
    last.current = null
    setDirty(true)
    canvas.current?.toBlob((blob) => onChange(blob), 'image/png')
  }

  function clear() {
    paper()
    setDirty(false)
    onChange(null)
  }

  return (
    <div className="doodle">
      <canvas
        ref={canvas}
        className="doodle__canvas"
        width={800}
        height={500}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        aria-label="Drawing area"
      />
      <div className="doodle__tools">
        {COLORS.map((c) => (
          <button
            key={c}
            type="button"
            className={`doodle__swatch${color === c ? ' is-on' : ''}`}
            style={{ background: c }}
            aria-label={`Colour ${c}`}
            aria-pressed={color === c}
            onClick={() => setColor(c)}
          />
        ))}
        {SIZES.map((s) => (
          <button
            key={s}
            type="button"
            className={`chip${size === s ? ' chip--on' : ''}`}
            aria-pressed={size === s}
            onClick={() => setSize(s)}
          >
            {s === 4 ? 'thin' : s === 9 ? 'medium' : 'thick'}
          </button>
        ))}
        <button type="button" className="sign-out__button" onClick={clear} disabled={!dirty}>
          <Eraser size={16} aria-hidden="true" /> Clear
        </button>
      </div>
    </div>
  )
}