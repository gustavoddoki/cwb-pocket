import { NextRequest, NextResponse } from 'next/server'
import { getAuthenticatedUserId } from '@/lib/auth'
import { curitibaCatalogFilter } from '@/lib/curitiba'
import { prisma } from '@/lib/prisma'
import { getGuideProvider } from '@/services/guide/provider'

export const runtime = 'nodejs'

let generatingGuide = false

export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const host = request.headers.get('host') ?? ''
  const isLocal = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host)
    && request.headers.get('origin') === `http://${host}`

  const provider = isLocal ? await getGuideProvider() : null
  if (!provider) {
    return NextResponse.json({ error: 'O guia do Codex está indisponível neste ambiente.' }, { status: 404 })
  }

  const userId = getAuthenticatedUserId(request)
  if (!userId) return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })

  try {
    const { id } = await params
    const itinerary = await prisma.itinerary.findFirst({
      where: { id, user_id: userId },
      select: {
        items: {
          where: { establishment: curitibaCatalogFilter },
          orderBy: { order: 'asc' },
          take: 12,
          select: {
            time_spent_estimate: true,
            establishment: { select: { name: true, region: true } },
          },
        },
      },
    })

    if (!itinerary?.items.length) {
      return NextResponse.json({ error: 'Nenhum roteiro de Curitiba encontrado.' }, { status: 404 })
    }

    if (generatingGuide) {
      return NextResponse.json({ error: 'O Codex está ocupado. Tente novamente em instantes.' }, { status: 429 })
    }

    const stops = itinerary.items.flatMap(({ establishment, time_spent_estimate }) => establishment ? [{
      name: establishment.name.slice(0, 120),
      neighborhood: establishment.region?.slice(0, 80) ?? null,
      visitMinutes: time_spent_estimate,
    }] : [])
    generatingGuide = true
    try {
      return NextResponse.json({ notes: await provider(stops) })
    } finally {
      generatingGuide = false
    }
  } catch (error) {
    console.error('Unable to generate itinerary notes:', error)
    return NextResponse.json({
      error: 'Não foi possível gerar as dicas. Verifique o login do Codex CLI e tente novamente.',
    }, { status: 503 })
  }
}
