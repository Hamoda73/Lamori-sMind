
import { Link, Outlet, useLocation } from 'react-router-dom'
import { AppNavigation } from '../components/AppNavigation'
import { Brand } from '../components/Brand'
import { SignOutButton } from '../components/SignOutButton'
import { NotificationBell } from '../components/Notifications'
import { AppDrawer } from '../components/AppDrawer'
import { getLongDate } from '../utils/date'

const pageTitles: Record<string, string> = {
  '/': 'Home',
  '/my-day': 'My Day',
  '/journal': 'Journal',
  '/letters': 'Letters',
  '/breathe': 'Breathe',
  '/notifications': 'Activity',
  '/more': 'More',
  '/plans': 'Plans',
}

export function AppLayout() {
  const { pathname } = useLocation()

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link className="sidebar__brand" to="/" aria-label="Lamori’s Mind home">
          <Brand />
        </Link>

        <p className="sidebar__eyebrow">YOUR SPACE</p>

        <AppNavigation placement="sidebar" />

        <div className="sidebar__footer">
          <div className="sidebar__note">
            <span className="sidebar__note-mark" aria-hidden="true" />
            <p>A little space, just for you.</p>
          </div>
          <SignOutButton />
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar__mobile-brand">
            <Link to="/" aria-label="Lamori’s Mind home">
              <Brand compact />
            </Link>
          </div>

          <div className="topbar__desktop-title">
            {pageTitles[pathname] ??
              (pathname.startsWith('/more/') ? 'More' : 'Lamori’s Mind')}
          </div>

          <div className="topbar__date">{getLongDate()}</div>

          <NotificationBell />
          <AppDrawer />

          <div className="topbar__mobile-signout">
            <SignOutButton />
          </div>
        </header>

        <main className="page-content">
          <Outlet />
        </main>
      </div>

      <AppNavigation placement="mobile" />
    </div>
  )
}
