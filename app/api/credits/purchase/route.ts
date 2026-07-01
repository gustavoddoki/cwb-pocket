import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'
import { addCredits } from '@/services/credits'

export async function POST(req: NextRequest) {
  try {
    const authHeader = req.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const token = authHeader.split(' ')[1]
    const decoded = verifyToken(token)
    const userId = decoded.userId

    const { packageType } = await req.json()

    const creditPackages: Record<string, { credits: number; price: number }> = {
      starter: { credits: 10, price: 9.90 },
      explorer: { credits: 50, price: 39.90 },
      vip: { credits: 200, price: 99.90 },
    }

    const selectedPackage = creditPackages[packageType]

    if (!selectedPackage) {
      return NextResponse.json({ error: 'Pacote inválido' }, { status: 400 })
    }

    await addCredits(userId, selectedPackage.credits, `Compra de pacote ${packageType}`)

    const updatedUser = await prisma.user.findUnique({
      where: { id: userId },
      select: { credits_balance: true },
    })

    return NextResponse.json({
      message: 'Créditos adicionados com sucesso',
      credits: selectedPackage.credits,
      balance: updatedUser?.credits_balance,
    })
  } catch (error) {
    console.error('Credit purchase error:', error)
    return NextResponse.json({ error: 'Erro ao adicionar créditos' }, { status: 500 })
  }
}
