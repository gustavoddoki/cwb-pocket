import { connection } from 'next/server'
import { prisma } from '@/lib/prisma'
import { curitibaCatalogFilter } from '@/lib/curitiba'
import { getTimeEstimate } from '@/services/time-allocation'
import { photos } from './place-photos'

export async function loadCatalog() {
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
  return places ?? null
}

export type CatalogPlace = NonNullable<Awaited<ReturnType<typeof loadCatalog>>>[number]
