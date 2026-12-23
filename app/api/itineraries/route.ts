import { NextRequest, NextResponse } from 'next/server'
import { EstablishmentCategory, Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { getAuthenticatedUserId } from '@/lib/auth'
import { CURITIBA, curitibaCatalogFilter } from '@/lib/curitiba'
import { geocodeAddress } from '@/services/geocoding'
import { generateRoute } from '@/services/itinerary-generator'

const VALID_CATEGORIES = new Set(Object.values(EstablishmentCategory))

const itineraryDetails = {
  items: {
    orderBy: { order: 'asc' },
    include: {
      establishment: {
        select: { id: true, name: true, category: true, address: true, latitude: true, longitude: true, region: true, city: true },
      },
    },
  },
} satisfies Prisma.ItineraryInclude

type ItineraryWithItems = Prisma.ItineraryGetPayload<{ include: typeof itineraryDetails }>

function findItineraries(userId: string) {
  return prisma.itinerary.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' as const },
    include: itineraryDetails,
  })
}

function serializeItinerary(itinerary: ItineraryWithItems) {
  const startLocation = itinerary.start_location as { address?: string }
  const city = itinerary.items.find((item) => item.establishment?.city)?.establishment?.city
    || itinerary.items.find((item) => item.establishment?.region)?.establishment?.region
    || startLocation.address?.split(',').at(-1)?.trim()
    || 'Destino'
  return { ...itinerary, city }
}

export async function GET(req: NextRequest) {
  const userId = getAuthenticatedUserId(req)
  if (!userId) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  try {
    const itineraries = await findItineraries(userId)
    return NextResponse.json({ itineraries: itineraries.map(serializeItinerary) })
  } catch (error) {
    console.error('Error fetching routes:', error)
    return NextResponse.json({ error: 'Não foi possível carregar seus roteiros.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const userId = getAuthenticatedUserId(req)
  if (!userId) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const body = await req.json()
    const placeIds: unknown = body.placeIds
    if (placeIds !== undefined && (!Array.isArray(placeIds) || !placeIds.length ||
      placeIds.some(id => typeof id !== 'string' || !id) || new Set(placeIds).size !== placeIds.length)) {
      return NextResponse.json({ error: 'Selecione pelo menos um lugar válido.' }, { status: 400 })
    }
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const startAddress = typeof body.start_address === 'string' ? body.start_address.trim() : ''
    const region = typeof body.region === 'string' ? body.region.trim() : ''
    const duration = Number(body.duration)
    const startTime = new Date(typeof body.start_time === 'string'
      ? body.start_time.replace(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})$/, '$1:00-03:00')
      : NaN)
    const categories = Array.isArray(body.categories)
      ? body.categories.filter((category: unknown): category is EstablishmentCategory =>
          typeof category === 'string' && VALID_CATEGORIES.has(category as EstablishmentCategory))
      : []

    if (title.length < 3 || !startAddress || !Number.isInteger(duration) || duration < 1 || duration > 12) {
      return NextResponse.json({ error: 'Informe um título, endereço inicial e duração entre 1 e 12 horas.' }, { status: 400 })
    }
    if (Number.isNaN(startTime.getTime())) {
      return NextResponse.json({ error: 'Informe uma data e hora válidas.' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
    if (!user) return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 401 })

    const establishments = await prisma.establishment.findMany({
      select: { id: true, name: true, address: true, category: true, latitude: true, longitude: true },
      where: {
        ...curitibaCatalogFilter,
        ...(Array.isArray(placeIds) ? { id: { in: placeIds } } : {}),
        ...(region ? { region: { contains: region, mode: 'insensitive' as const } } : {}),
        ...(categories.length ? { category: { in: categories } } : {}),
      },
    })

    if (Array.isArray(placeIds) && establishments.length !== placeIds.length) {
      return NextResponse.json({ error: 'Um dos locais está indisponível. Atualize a seleção.' }, { status: 422 })
    }
    if (!establishments.length) {
      return NextResponse.json({ error: 'Não encontramos locais aprovados para esses filtros.' }, { status: 422 })
    }

    const catalogStart = await prisma.establishment.findFirst({
      where: {
        ...curitibaCatalogFilter,
        OR: [
          { name: { equals: startAddress, mode: 'insensitive' } },
          { address: { equals: startAddress, mode: 'insensitive' } },
        ],
      },
      select: { latitude: true, longitude: true },
    })
    let startPoint: { lat: number; lng: number }
    let approximateStart = false
    if (catalogStart) {
      startPoint = { lat: catalogStart.latitude, lng: catalogStart.longitude }
    } else {
      try {
        startPoint = await geocodeAddress(`${startAddress}, ${CURITIBA}, PR, Brasil`)
      } catch (error) {
        console.warn('Geocoding unavailable, using catalog centroid.', error)
        approximateStart = true
        startPoint = {
          lat: establishments.reduce((sum, item) => sum + item.latitude, 0) / establishments.length,
          lng: establishments.reduce((sum, item) => sum + item.longitude, 0) / establishments.length,
        }
      }
    }

    const generatedItems = generateRoute(establishments, startPoint, duration, startTime)

    if (Array.isArray(placeIds) && generatedItems.length !== placeIds.length) {
      return NextResponse.json({
        error: 'O roteiro ultrapassa o tempo disponível. Aumente a duração ou remova uma parada.',
      }, { status: 422 })
    }
    if (!generatedItems.length) {
      return NextResponse.json({ error: 'Nenhum local cabe no tempo informado. Aumente a duração ou mude o ponto inicial.' }, { status: 422 })
    }

    const itinerary = await prisma.itinerary.create({
      data: {
        user_id: userId,
        title,
        duration,
        start_location: { ...startPoint, address: startAddress },
        items: {
          create: generatedItems.map((item) => ({
            establishment_id: item.establishment_id,
            order: item.order,
            time_spent_estimate: item.time_spent_estimate,
            transport_mode: item.transport_mode,
            estimated_cost: item.estimated_cost,
          })),
        },
      },
      include: itineraryDetails,
    })

    return NextResponse.json({ itinerary: serializeItinerary(itinerary), approximateStart }, { status: 201 })
  } catch (error) {
    console.error('Error creating route:', error)
    return NextResponse.json({ error: 'Não foi possível criar o roteiro. Tente novamente.' }, { status: 500 })
  }
}
