'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Compass, LogOut, House, Map, Route, Bookmark } from 'lucide-react'

import { useAuth } from '@/hooks/useAuth'

const links = [
  { url: '/', label: 'Início', icon: House },
  { url: '/guide', label: 'Guia', icon: Map },
  { url: '/itineraries/new', label: 'Planejar', icon: Route },
  { url: '/dashboard', label: 'Roteiros', icon: Bookmark },
]

export default function Header() {
  const path = usePathname()
  const { user, logout, loading } = useAuth()

  return (
    <header className="site-header">
      <div className="wrapper flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight">
          <Compass className="size-9 rounded-full bg-primary p-1.5 text-white" />
          <span>CWB <span className="text-primary">Pocket</span></span>
        </Link>
        <nav className="navigation" aria-label="Navegação principal">
          {links.map(({ url, label, icon: Icon }) => (
            <Link key={url} href={url} aria-current={path === url ? 'page' : undefined}>
              <Icon size={21} className="lg:hidden" />{label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-sm font-semibold">
          {!loading && (user ? <>
            <Link href="/dashboard" className="max-w-[20vw] truncate">{user.full_name.split(' ')[0]}</Link>
            <button aria-label="Sair" onClick={logout}><LogOut size={18} /></button>
          </> : <>
            <Link href={path === '/itineraries/new' ? '/login?next=planner' : '/login'}>Entrar</Link>
            <Link href="/signup" className="hidden rounded-full bg-primary px-5 py-3 text-white sm:block">Criar conta</Link>
          </>)}
        </div>
      </div>
    </header>
  )
}
