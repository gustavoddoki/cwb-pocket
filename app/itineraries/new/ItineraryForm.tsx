'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { CURITIBA_TIME_ZONE } from '@/lib/curitiba'
import { CalendarClock, Check, LoaderCircle, MapPin, Route, Sparkles } from 'lucide-react'

import type { CatalogPlace } from '@/lib/catalog'
import Stops, { type Stop } from '@/components/Stops'
import PlaceDeck from './PlaceDeck'

type CreatedRoute = {
  id: string
  title: string
  duration: number
  city: string
  items: Stop[]
}

function defaultStartTime() {
  const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000)
  const date = new Intl.DateTimeFormat('sv-SE', { timeZone: CURITIBA_TIME_ZONE }).format(tomorrow)
  return `${date}T09:00`
}

export default function ItineraryForm({ guideEnabled, places }: { guideEnabled: boolean; places: CatalogPlace[] | null }) {
  const { user, loading: authLoading } = useAuth()
  const [form, setForm] = useState({ title: '', start_address: '', duration: '4', start_time: defaultStartTime() })
  const [choices, setChoices] = useState<boolean[]>([])
  const selected = places?.filter((_, index) => choices[index]) ?? []
  const [review, setReview] = useState(false)
  const visitMinutes = selected.reduce((sum, place) => sum + place.minutes, 0)
  const catalogKey = 'tour:' + places?.map(place => place.id).join(',')
  useEffect(() => {
    const saved = sessionStorage.getItem(catalogKey)
    if (saved) {
      setChoices(Array.from(saved, value => value === '1'))
      setReview(saved.includes('1') && window.location.hash === '#review')
    }
  }, [catalogKey])

  function updateChoices(next: boolean[]) {
    setChoices(next)
    if (!next.includes(true)) setReview(false)
    sessionStorage.setItem(catalogKey, next.map(value => Number(value)).join(''))
    setError('')
    setCreatedRoute(null)
  }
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
    if (!selected.length || generatingGuide || loading) return
    setLoading(true)
    try {
      const token = localStorage.getItem('token')
      const response = await fetch('/api/itineraries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ ...form, duration: Number(form.duration), placeIds: selected.map(place => place.id) }),
      })
      const data = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(data.error || 'Não foi possível criar o roteiro.')
      setCreatedRoute(data.itinerary)
      requestAnimationFrame(() => document.querySelector('section[aria-live]')?.scrollIntoView())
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

  return (
    <main className="planner mx-auto max-w-6xl px-4 py-3 lg:py-10">
      <div className="mb-3 max-w-2xl lg:mb-8">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Monte seu roteiro</h1>
        <p className="mt-2 text-sm text-muted-foreground">Deslize para escolher ou toque para ver detalhes.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(340px,0.8fr)]">
        <div className={review ? 'hidden lg:block' : 'min-w-0'}>
          <PlaceDeck places={places} choices={choices} onChange={updateChoices} disabled={loading || generatingGuide} />
          <button type="button" disabled={!selected.length} className="review-button lg:hidden"
            onClick={() => { setReview(true); window.scrollTo(0, 0) }}>
            <span>Revisar passeio ({selected.length})</span>
            <span>{visitMinutes} min de visitas →</span>
          </button>
        </div>
        <form onSubmit={handleSubmit} className={`${review ? '' : 'hidden lg:block'} min-w-0 space-y-5 rounded-2xl border bg-card p-4 shadow-sm sm:p-8`}>
          <button type="button" className="min-h-11 font-semibold text-primary lg:hidden" onClick={() => setReview(false)}>← Voltar aos cartões</button>
          <h2 className="text-xl font-bold" aria-live="polite">Meu passeio · {selected.length} de {places?.length ?? 0}</h2>
          {selected.length === 0 && <p className="text-sm text-muted-foreground">Inclua um lugar para começar.</p>}
          {selected.length > 0 && <p className="text-sm text-muted-foreground">{visitMinutes} min de visitas, mais caminhadas e pausas.</p>}
          {selected.map(place => (
            <div key={place.id} className="flex items-center gap-3 text-sm">
              {place.photo && <img src={'/' + place.photo + '.webp'} alt="" className="size-12 rounded-xl object-cover" />}
              <span className="flex-1">{place.name}</span>
              <button type="button" disabled={loading || generatingGuide} className="text-primary underline"
                onClick={() => updateChoices(choices.map((choice, index) => places?.[index] === place ? false : choice))}>Remover</button>
            </div>
          ))}
          {!user ? <>
            <Link href="/login?next=planner" className="block rounded-full bg-primary p-3 text-center text-white">Entrar para criar roteiro</Link>
            <Link href="/signup?next=planner" className="block py-3 text-center font-semibold text-primary">Criar conta</Link>
          </> : <>
          <div className="grid gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="title" className="mb-2 block text-sm font-medium">Nome do roteiro</label>
              <input id="title" name="title" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} className="w-full rounded-lg border bg-background px-3 py-2.5" placeholder="Um dia no centro histórico" minLength={3} required disabled={loading} />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="start_address" className="mb-2 block text-sm font-medium">Ponto de partida</label>
              <div className="relative"><MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input list="starting-places" id="start_address" name="start_address" value={form.start_address} onChange={(event) => setForm({ ...form, start_address: event.target.value })} className="w-full rounded-lg border bg-background py-2.5 pl-9 pr-3" placeholder="Lugar ou endereço em Curitiba" required disabled={loading} /></div>
              <datalist id="starting-places">
                {places?.map(place => <option key={place.id} value={place.name} />)}
              </datalist>
              {selected[0] && <button type="button" disabled={loading} className="min-h-11 text-left text-sm font-semibold text-primary"
                onClick={() => setForm({ ...form, start_address: selected[0].name })}>Começar em {selected[0].name}</button>}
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

          {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}
          <button type="submit" disabled={!selected.length || loading || generatingGuide} className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50">{loading ? <><LoaderCircle className="h-4 w-4 animate-spin" /> Criando seu roteiro...</> : <><Route className="h-4 w-4" /> Criar roteiro</>}</button>
          </>}
        </form>

        <section hidden={!createdRoute} className="lg:col-span-2 rounded-2xl border bg-muted/30 p-6 sm:p-8" aria-live="polite">
          {createdRoute && (
            <div>
              <div className="mb-6 flex items-start justify-between gap-4"><div><p className="text-sm font-medium text-primary">Roteiro criado</p><h2 className="mt-1 text-2xl font-bold">{createdRoute.title}</h2><p className="mt-1 text-sm text-muted-foreground">{createdRoute.city} · {createdRoute.duration} horas</p></div><div className="rounded-full bg-green-100 p-2 text-green-700"><Check className="h-5 w-5" /></div></div>
              {approximateStart && <p className="mb-4 text-sm text-muted-foreground">Usamos um ponto de partida aproximado a partir dos locais selecionados.</p>}
              <Stops items={createdRoute.items} />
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
          )}
        </section>
      </div>
    </main>
  )
}
