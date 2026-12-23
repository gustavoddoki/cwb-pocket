import { Navigation } from 'lucide-react'
import { photos } from '@/lib/place-photos'

export type Stop = {
  id: string
  order: number
  time_spent_estimate: number
  establishment: { name: string; address: string; latitude: number; longitude: number } | null
}

export default function Stops({ items }: { items: Stop[] }) {
  return (
    <ol className="divide-y">
      {items.map(({ id, order, establishment, time_spent_estimate }) => {
        const photo = establishment && photos.get(establishment.name)
        return (
          <li key={id} className="flex gap-3 py-4">
            {photo && <img className="size-16 rounded-xl object-cover" alt="" src={'/' + photo + '.webp'} />}
            <div className="min-w-0">
              <h3 className="font-semibold">{order}. {establishment?.name ?? 'Local indisponível'}</h3>
              <p className="text-sm text-muted-foreground">{establishment?.address}</p>
              <p className="text-sm">{time_spent_estimate} min de visita</p>
              {establishment && (
                <a className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${establishment.latitude},${establishment.longitude}&travelmode=walking`}
                  target="_blank" rel="noopener noreferrer">
                  <Navigation size={16} /> Como chegar
                </a>
              )}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
