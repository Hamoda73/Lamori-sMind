import { NavLink } from 'react-router-dom'

import { BookOpen, CalendarDays, House, Mail, MessageCircleHeart, MoreHorizontal } from 'lucide-react'
const navigationItems = [
  { to: '/', label: 'Home', Icon: House, end: true },
  { to: '/my-day', label: 'My Day', Icon: CalendarDays, end: false },
  { to: '/letters', label: 'Letters', Icon: Mail, end: false },
  { to: '/journal', label: 'Journal', Icon: BookOpen, end: false },
  { to: '/talk', label: 'Talk', Icon: MessageCircleHeart, end: false },
  { to: '/more', label: 'More', Icon: MoreHorizontal, end: false },
]

interface AppNavigationProps {
  placement: 'sidebar' | 'mobile'
}

export function AppNavigation({ placement }: AppNavigationProps) {
  return (
    <nav
      className={`app-navigation app-navigation--${placement}`}
      aria-label="Main navigation"
    >
      {navigationItems.map(({ to, label, Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            `navigation-link${isActive ? ' navigation-link--active' : ''}`
          }
        >
          <Icon size={20} strokeWidth={1.7} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}