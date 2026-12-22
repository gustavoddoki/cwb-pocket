'use client'

import { useRef, useState } from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, Clock3, MapPin, Route, Search, X } from 'lucide-react'
import Link from 'next/link'

type Place = {
  id: string
  name: string
  region: string | null
  address: string
  category: string
  description: string | null
  photo?: string
  minutes: number
}

const slides = [
  ['hero', 'Jardim Botânico'],
  ['museum', 'Museu Oscar Niemeyer'],
  ['tangua', 'Parque Tanguá'],
  ['opera', 'Ópera de Arame'],
]
const filters = [
  ['Todos', ''], ['Parques', 'park'], ['Cultura', 'museum landmark'], ['Gastronomia', 'shop cafe restaurant bar'],
]

function normalize(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
}

function Hero() {
  const [slide, setSlide] = useState(0)
  const [photo, name] = slides[slide]
  return (
    <section className="hero" style={{ backgroundImage: 'url(/' + photo + '.webp)' }}>
      <div className="relative">
        <p className="flex items-center gap-2 text-xs font-bold tracking-[.18em] uppercase"><MapPin size={17} color="#d4f88a" /> Curitiba, Paraná</p>
        <h1>Curitiba no<br />seu ritmo<span>.</span></h1>
        <p className="max-w-[390px] text-base leading-relaxed sm:text-lg">Descubra lugares e monte um roteiro a pé com o tempo que você tem.</p>
        <Link className="hero-action" href="/itineraries/new"><Route size={19} /> Montar meu roteiro <ArrowRight size={18} /></Link>
      </div>
      <div className="slide-controls">
        <span aria-live="polite">{name}</span>
        <button aria-label="Foto anterior" onClick={() => setSlide((slide + slides.length - 1) % slides.length)}><ChevronLeft /></button>
        <button aria-label="Próxima foto" onClick={() => setSlide((slide + 1) % slides.length)}><ChevronRight /></button>
      </div>
    </section>
  )
}

export default function Explorer({ places, featured }: { places: Place[] | null; featured: boolean }) {
  const [filter, setFilter] = useState('')
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState<Place>()
  const dialog = useRef<HTMLDialogElement>(null)
  const visible = places?.filter(place =>
    (!filter || filter.split(' ').includes(place.category)) &&
    normalize(place.name + ' ' + (place.region ?? '')).includes(normalize(query.trim()))
  )
  const Heading = featured ? 'h2' : 'h1'
  return (
    <main className="wrapper pb-16">
      {featured && <Hero />}
      <div className="mt-11 mb-5 flex flex-wrap items-center justify-between gap-4">
        <Heading className="text-3xl font-bold tracking-tight sm:text-4xl">{featured ? 'Explore a cidade' : 'Guia de Curitiba'}</Heading>
        {featured ? <Link href="/guide" className="flex items-center gap-2 text-sm font-semibold text-primary">Ver guia completo <ArrowRight size={17} /></Link> :
          <label className="flex w-full items-center gap-2 rounded-full border bg-white px-4 py-3 sm:w-80">
            <Search size={18} /><input className="w-full text-sm outline-none" type="search" placeholder="Buscar lugar ou bairro" value={query} onChange={event => setQuery(event.target.value)} />
          </label>}
      </div>
      <div className="mb-6 flex flex-wrap gap-2">
        {filters.map(([label, value]) => <button key={label} className="filter" aria-pressed={filter === value} onClick={() => setFilter(value)}>{label}</button>)}
      </div>
      {!visible && <p role="alert">O catálogo está temporariamente indisponível.</p>}
      {visible?.length === 0 && <p>Nenhum lugar encontrado com esses filtros.</p>}
      <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {visible?.map(place => (
          <button key={place.id} className="place" onClick={() => {
            setSelected(place)
            dialog.current?.showModal()
          }}>
            <span className="photo">
              {place.photo && <img src={'/' + place.photo + '.webp'} alt="" />}
              <span className="duration"><Clock3 size={14} />{place.minutes} min</span>
            </span>
            <span className="mt-4 flex items-center justify-between gap-2 text-xl font-bold tracking-tight">{place.name}<ArrowRight className="-rotate-45 text-primary" size={20} /></span>
            <span className="mt-1 flex items-center gap-1 text-sm text-muted-foreground"><MapPin size={15} />{place.region}</span>
          </button>
        ))}
      </div>
      <p className="mt-12 text-xs text-muted-foreground">Fotos da <a className="underline" href="https://linhaturismo.curitiba.pr.gov.br/atracoes-turisticas">Linha Turismo de Curitiba</a></p>
      <dialog ref={dialog} className="m-auto w-[min(92vw,480px)] rounded-3xl bg-card text-foreground backdrop:bg-black/50">
        <button aria-label="Fechar" className="absolute top-4 right-4 rounded-full bg-white p-2" onClick={() => dialog.current?.close()}><X size={18} /></button>
        {selected?.photo && <img className="h-56 w-full object-cover" src={'/' + selected.photo + '.webp'} alt="" />}
        <div className="space-y-4 p-7">
          <h2 className="text-2xl font-bold">{selected?.name}</h2>
          <p>{selected?.description}</p>
          <p className="text-sm text-muted-foreground">{selected?.address} · {selected?.minutes} min de visita</p>
          <Link className="inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white" href="/itineraries/new">Montar roteiro</Link>
        </div>
      </dialog>
    </main>
  )
}
