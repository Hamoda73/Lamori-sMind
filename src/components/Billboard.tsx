// src/components/Billboard.tsx
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react'
import { slides as allSlides, type Slide } from '../utils/billboardSlides'

// Put billboard-frame.webp in  public/
const FRAME_SRC = '/billboard-frame.webp'

// text size scales with the billboard (cqw = % of the panel's width)
function quoteSize(text: string) {
  const n = text.length
  if (n <= 18) return '9cqw'
  if (n <= 30) return '7cqw'
  if (n <= 48) return '5.4cqw'
  return '4.4cqw'
}

function renderQuote(text: string, highlight?: string): ReactNode {
  if (!highlight) return text
  const at = text.indexOf(highlight)
  if (at === -1) return text
  return (
    <>
      {text.slice(0, at)}
      <mark>{highlight}</mark>
      {text.slice(at + highlight.length)}
    </>
  )
}

export function Billboard() {
  const [failed, setFailed] = useState<Set<string>>(new Set())
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hold, setHold] = useState(false)
  const [reduced] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const startX = useRef<number | null>(null)

  // photos that don't exist yet are skipped
  const slides = useMemo<Slide[]>(
    () => allSlides.filter((s) => s.kind === 'quote' || !failed.has(s.src)),
    [failed],
  )
  const count = slides.length
  const current = count ? index % count : 0

  const go = (to: number) => setIndex(((to % count) + count) % count)

  useEffect(() => {
    if (count < 2 || paused || hold || reduced) return
    const slide = slides[current]
    const dwell = slide.kind === 'quote' ? Math.min(4500 + slide.text.length * 60, 8500) : 5200
    const id = window.setTimeout(() => setIndex(current + 1), dwell)
    return () => window.clearTimeout(id)
  }, [count, current, hold, paused, reduced, slides])

  if (count === 0) return null

  return (
    <section
      className="bb-section"
      aria-roledescription="carousel"
      aria-label="Billboard"
      onMouseEnter={() => setHold(true)}
      onMouseLeave={() => setHold(false)}
      onFocus={() => setHold(true)}
      onBlur={() => setHold(false)}
    >
      <p className="eyebrow">on the billboard today</p>
      <h2>Billboards, just for you</h2>

      <div className="bb-stage">
        <div className="bb-board">
          <img className="bb-board__frame" src={FRAME_SRC} width={744} height={654} alt="" />

          <div
            className="bb-screen"
            onPointerDown={(e) => {
              startX.current = e.clientX
            }}
            onPointerUp={(e) => {
              if (startX.current === null) return
              const dx = e.clientX - startX.current
              startX.current = null
              if (Math.abs(dx) > 40) go(current + (dx < 0 ? 1 : -1))
            }}
            onPointerCancel={() => {
              startX.current = null
            }}
          >
            <div className="bb-track" style={{ transform: `translateX(-${current * 100}%)` }}>
              {slides.map((slide, i) => (
                <div
                  className="bb-slide"
                  key={slide.kind === 'photo' ? slide.src : slide.text}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${i + 1} of ${count}`}
                  aria-hidden={i !== current}
                >
                  {slide.kind === 'quote' ? (
                    <div className="bb-quote" data-tone={slide.tone}>
                      <span className="bb-quote__heart" aria-hidden="true">♡</span>
                      <p style={{ fontSize: quoteSize(slide.text) }}>{renderQuote(slide.text, slide.highlight)}</p>
                      {slide.by && <small>{slide.by}</small>}
                    </div>
                  ) : (
                    <figure className="bb-photo">
                      <img
                        src={slide.src}
                        alt={slide.alt}
                        decoding="async"
                        onError={() => setFailed((prev) => new Set(prev).add(slide.src))}
                      />
                      {slide.caption && <figcaption>{slide.caption}</figcaption>}
                    </figure>
                  )}
                </div>
              ))}
            </div>
            <span className="bb-screen__glow" aria-hidden="true" />
          </div>
        </div>
        <span className="bb-stage__ground" aria-hidden="true" />
      </div>

      <div className="bb-controls">
        <button type="button" onClick={() => go(current - 1)} aria-label="Previous slide" disabled={count < 2}>
          <ChevronLeft size={18} aria-hidden="true" />
        </button>
        <div className="bb-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={i === current ? 'is-on' : undefined}
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === current}
              onClick={() => go(i)}
            />
          ))}
        </div>
        <button type="button" onClick={() => go(current + 1)} aria-label="Next slide" disabled={count < 2}>
          <ChevronRight size={18} aria-hidden="true" />
        </button>
        {!reduced && count > 1 && (
          <button
            type="button"
            onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Play slideshow' : 'Pause slideshow'}
          >
            {paused ? <Play size={16} aria-hidden="true" /> : <Pause size={16} aria-hidden="true" />}
          </button>
        )}
      </div>
    </section>
  )
}