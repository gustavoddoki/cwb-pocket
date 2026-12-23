'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/hooks/useAuth'
import Link from 'next/link'
import Stops, { type Stop } from '@/components/Stops'
import { motion } from 'framer-motion'
import {
  MapPin,
  Route,
  Clock,
  CreditCard,
  Plus,
  ChevronRight,
  Sparkles,
} from 'lucide-react'

interface Itinerary {
  id: string
  title: string
  duration: number
  items: Stop[]
  created_at: string
  city: string
}

export default function DashboardPage() {
  const { user, loading: authLoading } = useAuth()
  const [itineraries, setItineraries] = useState<Itinerary[]>([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalItineraries: 0,
    totalCities: 0,
    totalHours: 0,
  })

  useEffect(() => {
    if (user) {
      fetchItineraries()
    }
  }, [user])

  const fetchItineraries = async () => {
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/itineraries', {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (response.ok) {
        const data = await response.json()
        const itineraryList = data.itineraries || []
        setItineraries(itineraryList)
        
        const cities = new Set(itineraryList.map((r: Itinerary) => r.city)).size
        const hours = itineraryList.reduce((acc: number, r: Itinerary) => acc + r.duration, 0)
        
        setStats({
          totalItineraries: itineraryList.length,
          totalCities: cities,
          totalHours: hours,
        })
      }
    } catch (error) {
      console.error('Error fetching itineraries:', error)
    } finally {
      setLoading(false)
    }
  }

  if (authLoading || (user && loading)) {
    return (
      <div className="container mx-auto py-12 flex items-center justify-center">
        <div className="flex items-center gap-3 text-muted-foreground">
          <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
          Carregando...
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="container mx-auto py-12">
        <div className="text-center">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
            <MapPin className="h-8 w-8 text-muted-foreground" />
          </div>
          <h1 className="text-2xl font-bold mb-2">Faça login para continuar</h1>
          <p className="text-muted-foreground mb-6">Acesse sua conta para ver seus roteiros</p>
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Entrar
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Meus roteiros</h1>
        <Link
          href="/itineraries/new"
          className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          <Plus className="h-4 w-4" />
          Novo
        </Link>
      </div>

      {itineraries.length === 0 ? (
        <div className="rounded-xl border bg-card p-12 text-center shadow-sm">
          <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-muted mb-4">
            <Route className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">Nenhum roteiro ainda</h3>
          <p className="text-muted-foreground mb-6 max-w-md mx-auto">
            Crie seu primeiro roteiro e comece a planejar sua próxima viagem
          </p>
          <Link
            href="/itineraries/new"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            <Plus className="h-4 w-4" />
            Criar Roteiro
          </Link>
        </div>
      ) : (
        <div className="grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {itineraries.map((itinerary) => (
            <details key={itinerary.id} className="rounded-2xl border bg-card p-5">
              <summary className="cursor-pointer font-semibold">
                {itinerary.title}
                <span className="mt-2 block text-sm font-normal text-muted-foreground">
                  {itinerary.city} · {itinerary.duration} h · {itinerary.items.length} paradas
                </span>
                <span className="text-xs font-normal text-muted-foreground">
                  Criado em {new Date(itinerary.created_at).toLocaleDateString('pt-BR')}
                </span>
              </summary>
              <Stops items={itinerary.items} />
            </details>
          ))}
        </div>
      )}
      <details className="mt-8">
        <summary className="cursor-pointer py-3 font-semibold">Minha conta e estatísticas</summary>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Saldo de Créditos</p>
              <p className="text-3xl font-bold mt-1">{user.credits_balance}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <CreditCard className="h-5 w-5 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Roteiros</p>
              <p className="text-3xl font-bold mt-1">{stats.totalItineraries}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Route className="h-5 w-5 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Cidades Visitadas</p>
              <p className="text-3xl font-bold mt-1">{stats.totalCities}</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-xl border bg-card p-6 shadow-sm"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Horas Planejadas</p>
              <p className="text-3xl font-bold mt-1">{stats.totalHours}h</p>
            </div>
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
              <Clock className="h-5 w-5 text-primary" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="rounded-xl border bg-card p-6 shadow-sm mb-8">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold">{user.full_name}</h3>
            <p className="text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>
      </div>

      </details>
    </div>
  )
}
