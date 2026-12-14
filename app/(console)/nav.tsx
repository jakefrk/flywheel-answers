'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const LINKS = [
  { href: '/campaigns', label: 'Campaigns' },
  { href: '/reports', label: 'Reports' },
  { href: '/inventory', label: 'Inventory' },
  { href: '/settings', label: 'Settings' },
]

export function Nav() {
  const path = usePathname()
  return (
    <nav className="nav">
      {LINKS.map(({ href, label }) => (
        <Link key={href} href={href} className={path.startsWith(href) ? 'active' : undefined}>
          {label}
        </Link>
      ))}
    </nav>
  )
}

// Reopens the welcome note. The chat panel listens for this.
export function AboutButton() {
  return (
    <button className="link" onClick={() => window.dispatchEvent(new Event('flywheel:welcome'))}>
      About this demo
    </button>
  )
}
