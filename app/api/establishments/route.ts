import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const region = searchParams.get('region')

    const where: any = {
      is_active: true,
      is_approved: true,
    }

    if (category) {
      where.category = category
    }

    if (region) {
      where.region = region
    }

    const establishments = await prisma.establishment.findMany({
      where,
      orderBy: { name: 'asc' },
    })

    return NextResponse.json({ establishments })
  } catch (error) {
    console.error('Error fetching establishments:', error)
    return NextResponse.json({ error: 'Erro ao buscar estabelecimentos' }, { status: 500 })
  }
}
