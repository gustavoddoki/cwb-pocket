import { connection } from 'next/server'
import { prisma } from '@/lib/prisma'
import { curitibaCatalogFilter } from '@/lib/curitiba'
import { getTimeEstimate } from '@/services/time-allocation'
import Explorer from './Explorer'

const photos = new Map([
  ['Museu Oscar Niemeyer', 'museum'],
  ['Parque Tanguá', 'tangua'],
  ['Ópera de Arame', 'opera'],
  ['Jardim Botânico de Curitiba', 'garden'],
  ['Mercado Municipal de Curitiba', 'market'],
  ['Café do Paço', 'palace'],
  ['Passeio Público', 'park'],
])

export default async function CityGuide({ featured = false }: { featured?: boolean }) {
  await connection()
  const records = await prisma.establishment.findMany({
    where: curitibaCatalogFilter,
    select: { id: true, name: true, category: true, region: true, address: true, description: true },
    orderBy: { name: 'asc' },
  }).catch((error) => {
    console.error('Unable to load the city guide', error)
    return null
  })
  const places = records?.map(place => ({
    ...place, photo: photos.get(place.name), minutes: getTimeEstimate(place.category),
  }))
  const order = [...photos.keys()]
  places?.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name))
  return <Explorer featured={featured} places={places ?? null} />
}
