'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Compass, LogOut, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/hooks/useAuth'

const links = [
  ['/', 'Início'], ['/guide', 'Guia da cidade'], ['/itineraries/new', 'Montar roteiro'], ['/dashboard', 'Meus roteiros'],
]

export default function Header() {
  const path = usePathname()
  const { user, logout, loading } = useAuth()
  const [open, setOpen] = useState(false)
  return (
    <header className="site-header">
      <div className="wrapper flex h-20 items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight">
          <Compass className="size-9 rounded-full bg-primary p-1.5 text-white" />
          <span>CWB <span className="text-primary">Pocket</span></span>
        </Link>
        <nav className={open ? 'navigation expanded' : 'navigation'}>
          {links.map(([url, label]) => (
            <Link key={url} href={url} onClick={() => setOpen(false)} aria-current={path === url ? 'page' : undefined}>{label}</Link>
          ))}
        </nav>
        <div className="flex items-center gap-4 text-sm font-semibold">
          {!loading && (user ? <>
            <Link href="/dashboard" className="max-w-28 truncate">{user.full_name.split(' ')[0]}</Link>
            <button aria-label="Sair" onClick={logout}><LogOut size={18} /></button>
          </> : <>
            <Link href="/login">Entrar</Link>
            <Link href="/signup" className="hidden rounded-full bg-primary px-5 py-3 text-white sm:block">Criar conta</Link>
          </>)}
          <button className="lg:hidden" aria-expanded={open} aria-label="Menu" onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
        </div>
      </div>
    </header>
  )
}
