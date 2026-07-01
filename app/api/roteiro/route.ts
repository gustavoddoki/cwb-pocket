import { NextRequest, NextResponse } from 'next/server'
import { EstablishmentCategory } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { geocodeAddress } from '@/services/geocoding'
import { generateRoute } from '@/services/roteiro-generator'
import type { Establishment } from '@/types'

type AuthToken = { userId?: string }
const VALID_CATEGORIES = new Set(Object.values(EstablishmentCategory))

function getUserId(req: NextRequest) {
  const authorization = req.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) return null
  try {
    const payload = verifyToken(authorization.slice('Bearer '.length)) as AuthToken
    return payload.userId || null
  } catch {
    return null
  }
}

type RouteWithItems = Awaited<ReturnType<typeof findRoutes>>[number]

function findRoutes(userId: string) {
  return prisma.roteiro.findMany({
    where: { user_id: userId },
    orderBy: { created_at: 'desc' as const },
    include: {
      items: {
        orderBy: { order: 'asc' as const },
        include: {
          establishment: {
            select: { id: true, name: true, category: true, address: true, latitude: true, longitude: true, region: true },
          },
        },
      },
    },
  })
}

function serializeRoteiro(roteiro: RouteWithItems) {
  const startLocation = roteiro.start_location as { address?: string }
  const city = roteiro.items.find((item) => item.establishment?.region)?.establishment?.region
    || startLocation.address?.split(',').at(-1)?.trim()
    || 'Destino'
  return { ...roteiro, city }
}

export async function GET(req: NextRequest) {
  const userId = getUserId(req)
  if (!userId) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  try {
    const roteiros = await findRoutes(userId)
    return NextResponse.json({ roteiros: roteiros.map(serializeRoteiro) })
  } catch (error) {
    console.error('Error fetching routes:', error)
    return NextResponse.json({ error: 'Não foi possível carregar seus roteiros.' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  const userId = getUserId(req)
  if (!userId) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const body = await req.json()
    const title = typeof body.title === 'string' ? body.title.trim() : ''
    const startAddress = typeof body.start_address === 'string' ? body.start_address.trim() : ''
    const region = typeof body.region === 'string' ? body.region.trim() : ''
    const duration = Number(body.duration)
    const startTime = new Date(body.start_time)
    const categories = Array.isArray(body.categories)
      ? body.categories.filter((category: unknown): category is EstablishmentCategory =>
          typeof category === 'string' && VALID_CATEGORIES.has(category as EstablishmentCategory))
      : []

    if (title.length < 3 || !startAddress || !Number.isFinite(duration) || duration < 1 || duration > 12) {
      return NextResponse.json({ error: 'Informe um título, endereço inicial e duração entre 1 e 12 horas.' }, { status: 400 })
    }
    if (Number.isNaN(startTime.getTime())) {
      return NextResponse.json({ error: 'Informe uma data e hora válidas.' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true } })
    if (!user) return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 401 })

    const establishments = await prisma.establishment.findMany({
      where: {
        is_active: true,
        is_approved: true,
        ...(region ? { region: { contains: region, mode: 'insensitive' as const } } : {}),
        ...(categories.length ? { category: { in: categories } } : {}),
      },
    })

    if (!establishments.length) {
      return NextResponse.json({ error: 'Não encontramos locais aprovados para esses filtros.' }, { status: 422 })
    }

    let startPoint: { lat: number; lng: number }
    try {
      startPoint = await geocodeAddress(startAddress)
    } catch (error) {
      console.warn('Geocoding unavailable, using route centroid:', error)
      startPoint = {
        lat: establishments.reduce((sum, item) => sum + item.latitude, 0) / establishments.length,
        lng: establishments.reduce((sum, item) => sum + item.longitude, 0) / establishments.length,
      }
    }

    const generatedItems = generateRoute(
      establishments.map((establishment) => ({
        ...establishment,
        description: establishment.description ?? undefined,
        region: establishment.region ?? undefined,
        average_price_range: establishment.average_price_range ?? undefined,
        cuisine_type: establishment.cuisine_type ?? undefined,
        photos: Array.isArray(establishment.photos) ? establishment.photos as string[] : [],
        opening_hours: typeof establishment.opening_hours === 'object' && establishment.opening_hours
          ? establishment.opening_hours as Establishment['opening_hours'] : {},
      })), startPoint, duration, startTime)

    if (!generatedItems.length) {
      return NextResponse.json({ error: 'Nenhum local cabe no tempo informado. Aumente a duração ou mude o ponto inicial.' }, { status: 422 })
    }

    const roteiro = await prisma.roteiro.create({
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
      include: {
        items: {
          orderBy: { order: 'asc' },
          include: { establishment: { select: { id: true, name: true, category: true, address: true, latitude: true, longitude: true, region: true } } },
        },
      },
    })

    return NextResponse.json({ roteiro: serializeRoteiro(roteiro) }, { status: 201 })
  } catch (error) {
    console.error('Error creating route:', error)
    return NextResponse.json({ error: 'Não foi possível criar o roteiro. Tente novamente.' }, { status: 500 })
  }
}
