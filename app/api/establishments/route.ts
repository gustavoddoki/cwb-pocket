import { NextRequest, NextResponse } from 'next/server'
import { EstablishmentCategory, Prisma } from '@prisma/client'
import { curitibaCatalogFilter } from '@/lib/curitiba'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url)
    const category = searchParams.get('category')
    const region = searchParams.get('region')

    const where: Prisma.EstablishmentWhereInput = { ...curitibaCatalogFilter }

    if (category) {
      if (!Object.values(EstablishmentCategory).includes(category as EstablishmentCategory)) {
        return NextResponse.json({ error: 'Categoria inválida.' }, { status: 400 })
      }
      where.category = category as EstablishmentCategory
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
