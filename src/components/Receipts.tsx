// src/components/Receipts.tsx
import { useState, type ReactNode } from 'react'

const dayNumber = () => Math.floor(Date.now() / 86400000)
const dateKey = () => new Date().toLocaleDateString('en-CA')

// rotate through a pool so each day gets a different set
function pick<T>(pool: T[], count: number, seed: number): T[] {
  return Array.from({ length: count }, (_, i) => pool[(seed * 3 + i) % pool.length])
}

const TODAY_ITEMS = [
  'a glass of water',
  'a deep breath',
  'something that smelled nice',
  'a tiny win',
  'a song on repeat',
  'a stretch, like a cat',
  'a snack you actually liked',
  'a text to someone you like',
  'five minutes outside',
  'a kind word to yourself',
]
const TODAY_PRICES = ['free', 'priceless', '0.00', 'on me', 'free']

const REASONS = [
  'making strangers feel at home',
  'how you light up over colours',
  'being a lot, beautifully',
  'being quiet, beautifully',
  'your very specific taste',
  'your laugh (top quality)',
  'noticing the small things',
  'taking your time',
  'the way you care',
  'your terrible-great ideas',
  'hosting everyone else all day',
  'existing exactly as you are',
]
const REASON_PRICES = ['a lot', 'so much', 'endless', 'tons', 'forever']

const TODAY_COUNT = 5

function Paper({ children }: { children: ReactNode }) {
  return (
    <div className="receipt-wrap">
      <article className="receipt">{children}</article>
    </div>
  )
}

function Head({ tagline, lines }: { tagline: string; lines: [string, string][] }) {
  return (
    <>
      <header>
        <p className="receipt__shop">LAMORI’S MIND</p>
        <p className="receipt__tag">{tagline}</p>
      </header>
      <div className="receipt__meta">
        {lines.map(([k, v]) => (
          <p key={k}>
            <span>{k}</span>
            <span>{v}</span>
          </p>
        ))}
      </div>
      <hr className="receipt__rule" />
    </>
  )
}

function Foot({ thanks, fine }: { thanks: string; fine: string }) {
  return (
    <>
      <hr className="receipt__rule" />
      <p className="receipt__thanks">{thanks}</p>
      <div className="receipt__barcode" aria-hidden="true" />
      <p className="receipt__fine">{fine}</p>
    </>
  )
}

function stamps() {
  const d = new Date()
  return {
    date: d.toLocaleDateString(undefined, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' }).toUpperCase(),
    time: d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    order: `#${String(1000 + (dayNumber() % 9000))}`,
  }
}

/** A tickable, no-pressure checklist for the day. */
export function TodayReceipt({ name }: { name: string }) {
  const key = `lamori-receipt-${dateKey()}`
  const items = pick(TODAY_ITEMS, TODAY_COUNT, dayNumber())
  const { date, time, order } = stamps()

  const [checked, setChecked] = useState<boolean[]>(() => {
    try {
      const raw = window.localStorage.getItem(key)
      const saved: unknown = raw ? JSON.parse(raw) : null
      if (Array.isArray(saved) && saved.length === TODAY_COUNT) return saved.map(Boolean)
    } catch {
      /* storage unavailable: starts blank */
    }
    return Array(TODAY_COUNT).fill(false)
  })

  function toggle(index: number) {
    const next = checked.map((value, i) => (i === index ? !value : value))
    setChecked(next)
    try {
      window.localStorage.setItem(key, JSON.stringify(next))
    } catch {
      /* ignore */
    }
  }

  const allDone = checked.every(Boolean)

  return (
    <Paper>
      <Head
        tagline="soft goods & small joys"
        lines={[
          ['ORDER', order],
          ['DATE', date],
          ['TIME', time],
          ['CUSTOMER', name.toUpperCase()],
        ]}
      />
      <ul className="receipt__items">
        {items.map((item, i) => (
          <li key={item}>
            <label className="receipt__row receipt__row--check">
              <input type="checkbox" checked={checked[i]} onChange={() => toggle(i)} />
              <span className="receipt__box" aria-hidden="true" />
              <span className="receipt__name">1× {item}</span>
              <span className="receipt__dots" aria-hidden="true" />
              <span className="receipt__price">{TODAY_PRICES[i % TODAY_PRICES.length]}</span>
            </label>
          </li>
        ))}
      </ul>
      <hr className="receipt__rule" />
      <p className="receipt__total"><span>SUBTOTAL</span><span>0.00</span></p>
      <p className="receipt__total"><span>TAX (being a lot)</span><span>0.00</span></p>
      <p className="receipt__total receipt__grand"><span>TOTAL DUE</span><span>nothing</span></p>
      {allDone && <span className="receipt__stamp" aria-hidden="true">PAID IN SMILES ♡</span>}
      <Foot
        thanks={`THANK YOU, ${name.toUpperCase()}!`}
        fine="tick what you did. skip what you didn’t. nothing is due."
      />
    </Paper>
  )
}

/** Reasons someone is loved, itemised. Changes daily. */
export function ReasonsReceipt({ cashier }: { cashier: string }) {
  const items = pick(REASONS, 5, dayNumber() + 7)
  const { date, time, order } = stamps()

  return (
    <Paper>
      <Head
        tagline="itemised reasons you’re adored"
        lines={[
          ['ORDER', order],
          ['DATE', date],
          ['TIME', time],
          ['CASHIER', cashier.toUpperCase()],
        ]}
      />
      <ul className="receipt__items">
        {items.map((item, i) => (
          <li key={item}>
            <div className="receipt__row">
              <span className="receipt__name">1× {item}</span>
              <span className="receipt__dots" aria-hidden="true" />
              <span className="receipt__price">{REASON_PRICES[i % REASON_PRICES.length]}</span>
            </div>
          </li>
        ))}
      </ul>
      <hr className="receipt__rule" />
      <p className="receipt__total"><span>SUBTOTAL</span><span>too many</span></p>
      <p className="receipt__total"><span>DISCOUNT</span><span>none needed</span></p>
      <p className="receipt__total receipt__grand"><span>TOTAL</span><span>yours to keep</span></p>
      <Foot thanks="COME BACK TOMORROW ♡" fine="no returns. no refunds. keep forever." />
    </Paper>
  )
}