'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

export default function SignupPage() {
  const [formData, setFormData] = useState({ email: '', password: '', full_name: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const router = useRouter()
  const [suffix, setSuffix] = useState('')
  useEffect(() => {
    if (new URLSearchParams(window.location.search).get('next') === 'planner') {
      setSuffix('?next=planner')
    }
  }, [])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })

      const data = await res.json().catch(() => ({}))

      if (!res.ok) throw new Error(data.error || 'Não foi possível criar sua conta.')

      if (!data.token) throw new Error('A conta foi criada, mas não foi possível iniciar a sessão.')

      localStorage.setItem('token', data.token)
      window.dispatchEvent(new Event('account-change'))
      router.push(new URLSearchParams(window.location.search).get('next') === 'planner' ? '/itineraries/new#review' : '/dashboard')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar sua conta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">Criar Conta</h1>
          <p className="mt-2 text-muted-foreground">Comece a planejar suas viagens</p>
        </div>

        <div className="rounded-xl border bg-card p-6 shadow-sm">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="full_name" className="mb-1 block text-sm font-medium">Nome</label>
              <input id="full_name" name="full_name" type="text" autoComplete="name" value={formData.full_name} onChange={handleChange}
                className="w-full rounded-md border px-3 py-2.5 text-sm" placeholder="Seu nome" required disabled={loading} />
            </div>
            <div>
              <label htmlFor="email" className="mb-1 block text-sm font-medium">E-mail</label>
              <input id="email" name="email" type="email" autoComplete="email" value={formData.email} onChange={handleChange}
                className="w-full rounded-md border px-3 py-2.5 text-sm" placeholder="seu@email.com" required disabled={loading} />
            </div>
            <div>
              <label htmlFor="password" className="mb-1 block text-sm font-medium">Senha</label>
              <input id="password" name="password" type="password" autoComplete="new-password" value={formData.password} onChange={handleChange}
                className="w-full rounded-md border px-3 py-2.5 text-sm" placeholder="••••••••" required minLength={8} disabled={loading} />
              <p className="mt-1 text-xs text-muted-foreground">Use pelo menos 8 caracteres.</p>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <button type="submit" disabled={loading}
              className="w-full rounded-md bg-primary py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">
              {loading ? 'Criando...' : 'Criar Conta'}
            </button>
          </form>

          <div className="mt-4 text-center text-sm text-muted-foreground">
            Já tem conta? <Link href={'/login' + suffix} className="font-semibold text-primary hover:underline">Fazer login</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
