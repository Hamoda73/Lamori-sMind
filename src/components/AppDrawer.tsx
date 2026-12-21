// src/components/AppDrawer.tsx
import { useRef } from 'react'
import { Menu, X } from 'lucide-react'
import { NavLink } from 'react-router-dom'
import { SignOutButton } from './SignOutButton'

const groups = [
  { name: 'Your space', links: [['/', 'Home'], ['/my-day', 'My Day'], ['/journal', 'Journal'], ['/breathe', 'Breathe']] },
  { name: 'Together', links: [['/plans', 'Plans'], ['/letters', 'Letters'], ['/talk/dates', 'Date jar'], ['/talk/question', 'Question of the day'], ['/talk/weekly', 'Weekly check-in']] },
  { name: 'Talk', links: [['/talk', 'All of Talk'], ['/talk/needs', 'What I need'], ['/talk/inbox', 'Later box'], ['/talk/manual', 'How to be with me'], ['/talk/repair', 'Make it right']] },
]

export function AppDrawer() {
  const ref = useRef<HTMLDialogElement>(null)
  const close = () => ref.current?.close()

  return (
    <>
      <button type="button" className="bell drawer-open" aria-label="Open menu" onClick={() => ref.current?.showModal()}>
        <Menu size={18} aria-hidden="true" />
      </button>
      <dialog ref={ref} className="drawer" aria-label="Menu" onClick={(e) => e.target === e.currentTarget && close()}>
        <div className="drawer__panel">
          <button type="button" className="bell" aria-label="Close menu" onClick={close}><X size={18} aria-hidden="true" /></button>
          {groups.map((group) => (
            <nav key={group.name} aria-label={group.name}>
              <h2>{group.name}</h2>
              {group.links.map(([to, label]) => (
                <NavLink key={to} to={to} end className="navigation-link" onClick={close}>{label}</NavLink>
              ))}
            </nav>
          ))}
          <SignOutButton />
        </div>
      </dialog>
    </>
  )
}