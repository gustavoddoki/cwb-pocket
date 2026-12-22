'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { CURITIBA_TIME_ZONE } from '@/lib/curitiba'
import { CalendarClock, Check, Clock, LoaderCircle, MapPin, Route, Sparkles } from 'lucide-react'

const CATEGORIES = [
  ['landmark', 'Pontos turísticos'], ['museum', 'Museus'], ['park', 'Parques'],
  ['restaurant', 'Restaurantes'], ['cafe', 'Cafés'], ['bar', 'Bares'], ['shop', 'Lojas'],
] as const

type CreatedRoute = {
  id: string
  title: string
  duration: number
  city: string
  items: Array<{
    id: string
    order: number
    time_spent_estimate: number
    establishment: { name: string; address: string } | null
  }>
}

function defaultStartTime() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: CURITIBA_TIME_ZONE }).format(tomorrow)
  return `${date}T09:00`
}

export default function ItineraryForm({ guideEnabled }: { guideEnabled: boolean }) {
  const { user, loading: authLoading } = useAuth()
  const [form, setForm] = useState({ title: '', start_address: '', region: '', duration: '4', start_time: defaultStartTime() })
  const [categories, setCategories] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [createdRoute, setCreatedRoute] = useState<CreatedRoute | null>(null)
  const [approximateStart, setApproximateStart] = useState(false)
  const [guideNotes, setGuideNotes] = useState('')
  const [guideError, setGuideError] = useState('')
  const [generatingGuide, setGeneratingGuide] = useState(false)

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setError('')
    setCreatedRoute(null)
    setApproximateStart(false)
    setGuideNotes('')
    setGuideError('')
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/itineraries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, duration: Number(form.duration), categories }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Não foi possível criar o roteiro.')
      setCreatedRoute(data.itinerary)
      setApproximateStart(data.approximateStart)
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Não foi possível criar o roteiro.')
    } finally {
      setLoading(false)
    }
  }

  const requestGuide = async () => {
    if (!createdRoute) return
    setGuideError('')
    setGeneratingGuide(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch(`/api/itineraries/${createdRoute.id}/guide`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error)
      setGuideNotes(data.notes)
    } catch (error) {
      setGuideError(error instanceof Error ? error.message : 'Não foi possível gerar as dicas.')
    } finally {
      setGeneratingGuide(false)
    }
  }

  if (authLoading) return <div className="flex min-h-[70vh] items-center justify-center"><LoaderCircle className="h-7 w-7 animate-spin" /></div>

  if (!user) {
    return (
      <main className="mx-auto flex min-h-[70vh] max-w-lg items-center px-4 text-center">
        <div className="w-full rounded-2xl border bg-card p-10 shadow-sm">
          <MapPin className="mx-auto mb-4 h-10 w-10 text-primary" />
          <h1 className="text-2xl font-bold">Entre para criar seu roteiro</h1>
          <p className="mt-2 text-muted-foreground">Seus roteiros ficam salvos na sua conta.</p>
          <Link href="/login" className="mt-6 inline-flex rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground">Fazer login</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="mb-8 max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Monte seu roteiro em Curitiba</h1>
        <p className="mt-3 text-muted-foreground">Escolha o ponto de partida, o tempo disponível e seus interesses. A ordem dos locais será otimizada automaticamente.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]">
        <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="mb-2 block text-sm font-medium">Nome do roteiro</label>
              <input id="title" name="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-lg border bg-background px-3 py-2.5" placeholder="Um dia no centro histórico" minLength={3} required disabled={loading} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="start_address" className="mb-2 block text-sm font-medium">Ponto de partida</label>
              <div className="relative"><MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input id="start_address" name="start_address" value={form.start_address} onChange={(event) => setForm({ ...form, start_address: event.target.value })} className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3" placeholder="Rua e número em Curitiba" required disabled={loading} /></div>
            </div>
            <div>
              <label htmlFor="region" className="mb-2 block text-sm font-medium">Região <span className="font-normal text-muted-foreground">(opcional)</span></label>
              <input id="region" name="region" value={form.region} onChange={(event) => setForm({ ...form, region: event.target.value })} className="w-full rounded-lg border bg-background px-3 py-2.5" placeholder="Centro, Centro Cívico..." disabled={loading} />
            </div>
            <div>
              <label htmlFor="duration" className="mb-2 block text-sm font-medium">Tempo disponível</label>
              <select id="duration" name="duration" value={form.duration} onChange={(event) => setForm({ ...form, duration: event.target.value })} className="w-full rounded-lg border bg-background px-3 py-2.5" disabled={loading}>{[2, 3, 4, 6, 8, 10, 12].map((hours) => <option key={hours} value={hours}>{hours} horas</option>)}</select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="start_time" className="mb-2 block text-sm font-medium">Quando começa <span className="font-normal text-muted-foreground">(horário de Curitiba)</span></label>
              <div className="relative"><CalendarClock className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input id="start_time" name="start_time" type="datetime-local" value={form.start_time} onChange={(event) => setForm({ ...form, start_time: event.target.value })} className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3" required disabled={loading} /></div>
            </div>
          </div>

          <fieldset>
            <legend className="mb-1 text-sm font-medium">O que você quer conhecer?</legend>
            <p className="mb-3 text-xs text-muted-foreground">Sem seleção, consideraremos todas as categorias.</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map(([value, label]) => {
                const selected = categories.includes(value)
                return <button key={value} type="button" onClick={() => setCategories(selected ? categories.filter((item) => item !== value) : [...categories, value])} className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm transition-colors ${selected ? 'border-primary bg-primary text-primary-foreground' : 'bg-background hover:bg-accent'}`} disabled={loading} aria-pressed={selected}>{selected && <Check className="h-3.5 w-3.5" />}{label}</button>
              })}
            </div>
          </fieldset>

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button type="submit" disabled={loading || generatingGuide} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">{loading ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Criando seu roteiro...</> : <><Route className="h-4 w-4" /> Criar roteiro</>}</button>
        </form>

        <section className="rounded-2xl border bg-muted/30 p-6 sm:p-8" aria-live="polite">
          {createdRoute ? (
            <div>
              <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-primary">Roteiro criado</p><h2 className="mt-1 text-2xl font-bold">{createdRoute.title}</h2><p className="mt-1 text-sm text-muted-foreground">{createdRoute.city} · {createdRoute.duration} horas</p></div><div className="rounded-full bg-green-100 p-2 text-green-700"><Check className="h-5 w-5" /></div></div>
              {approximateStart && <p className="mb-4 text-sm text-muted-foreground">Usamos um ponto de partida aproximado a partir dos locais selecionados.</p>}
              <ol className="space-y-4">
                {createdRoute.items.map((item) => <li key={item.id} className="flex gap-3 rounded-xl border bg-card p-4 shadow-sm"><div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground">{item.order}</div><div><h3 className="font-semibold">{item.establishment?.name || 'Local'}</h3><p className="mt-0.5 text-sm text-muted-foreground">{item.establishment?.address}</p><p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" /> {item.time_spent_estimate} min no local</p></div></li>)}
              </ol>
              {guideEnabled && (
                <div className="mt-6 rounded-xl border bg-card p-4">
                  <h3 className="flex items-center gap-2 font-semibold"><Sparkles className="h-4 w-4 text-primary" /> Dicas do Codex</h3>
                  {guideNotes ? (
                    <p className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground">{guideNotes}</p>
                  ) : (
                    <>
                      <p className="mt-2 text-sm text-muted-foreground">O Codex usa sua sessão local do ChatGPT e recebe apenas os dados públicos das paradas e o tempo estimado de visita.</p>
                      <button type="button" onClick={requestGuide} disabled={generatingGuide} className="mt-3 rounded-lg border px-3 py-2 text-sm font-medium hover:bg-accent disabled:opacity-50">
                        {generatingGuide ? 'Gerando dicas…' : 'Gerar dicas com Codex'}
                      </button>
                      {guideError && <p role="alert" className="mt-2 text-sm text-red-700">{guideError}</p>}
                    </>
                  )}
                </div>
              )}
              <Link href="/dashboard" className="mt-6 inline-flex w-full items-center justify-center rounded-lg border bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent">Ver meus roteiros</Link>
            </div>
          ) : (
            <div className="flex min-h-[420px] flex-col items-center justify-center text-center"><div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10"><Route className="h-8 w-8 text-primary" /></div><h2 className="text-xl font-semibold">Seu roteiro aparecerá aqui</h2><p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">Vamos priorizar locais próximos e encaixar as visitas no tempo disponível.</p></div>
          )}
        </section>
      </div>
    </main>
  )
}
