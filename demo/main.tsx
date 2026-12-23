import { useState } from 'react'
import { createRoot } from 'react-dom/client'
import PlaceDeck from '../app/itineraries/new/PlaceDeck'
import { establishments } from '../lib/seed-places'
import { photos } from '../lib/place-photos'
import { generateRoute } from '../services/itinerary-generator'
import { getTimeEstimate } from '../services/time-allocation'

const places = establishments.map((place, index) => ({
  ...place,
  id: String(index),
  photo: photos.get(place.name),
  minutes: getTimeEstimate(place.category),
}))

function Demo() {
  const [choices, setChoices] = useState<boolean[]>([])
  const [hours, setHours] = useState(6)
  const [showRoute, setShowRoute] = useState(false)
  const selected = places.filter((_, index) => choices[index])
  const origin = selected[0]
  const route = origin && showRoute ? generateRoute(
    selected,
    { lat: origin.latitude, lng: origin.longitude },
    hours,
    new Date('2026-01-01T09:00:00-03:00'),
  ) : []

  return (
    <main className="wrapper mx-auto max-w-xl space-y-5 py-6">
      <header>
        <p className="font-bold text-primary">CWB Pocket</p>
        <h1 className="text-3xl font-bold">Monte seu roteiro em Curitiba</h1>
        <p>Demonstração sem cadastro. Deslize ou toque nos cartões para explorar.</p>
      </header>
      <PlaceDeck photoBase="./" places={places} choices={choices} disabled={false}
        onChange={next => { setChoices(next); setShowRoute(false) }} />
      <section className="space-y-3 rounded-2xl border bg-white p-4">
        <h2 className="text-xl font-bold">Meu passeio · {selected.length} lugares</h2>
        {origin && <p>Saída às 9h de {origin.name}</p>}
        <form className="flex flex-wrap items-end gap-3" onSubmit={event => {
          event.preventDefault()
          setShowRoute(true)
        }}>
          <label className="grid gap-1">
            Horas disponíveis
            <input type="number" min={1} max={16} required value={hours || ''}
              className="w-28 rounded-lg border p-2" onChange={event => {
                setHours(Number(event.target.value))
                setShowRoute(false)
              }} />
          </label>
          <button disabled={!origin} className="rounded-full bg-primary px-5 py-3 text-white disabled:opacity-50">
            Gerar roteiro
          </button>
        </form>
        {showRoute && <div aria-live="polite" className="space-y-2">
          {route.length > 0 && <ol className="list-decimal space-y-1 pl-6">
            {route.map(stop => {
              const place = places[Number(stop.establishment_id)]
              const directions = 'https://www.google.com/maps/dir/?api=1&travelmode=walking&destination='
              return <li key={place.id}>
                <a className="text-primary underline" href={directions + place.latitude + ',' + place.longitude}>{place.name}</a> · {place.minutes} min
              </li>
            })}
          </ol>}
          {route.length < selected.length && <p>Com esse tempo, cabem {route.length} de {selected.length} lugares. Aumente as horas para incluir mais paradas.</p>}
          <p className="text-sm">Caminhada estimada em linha reta. O roteiro fica nesta página.</p>
        </div>}
      </section>
      <footer className="text-sm">Fotos de <a className="underline" href="https://linhaturismo.curitiba.pr.gov.br/atracoes-turisticas">Linha Turismo de Curitiba</a>.</footer>
    </main>
  )
}

createRoot(document.getElementById('root')!).render(<Demo />)
