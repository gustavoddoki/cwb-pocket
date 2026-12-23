import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { getAuthenticatedUserId } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const userId = getAuthenticatedUserId(req)
  if (!userId) return NextResponse.json({ error: 'Sessão inválida.' }, { status: 401 })

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        full_name: true,
        role: true,
        credits_balance: true,
      },
    })

    if (!user) {
      return NextResponse.json({ error: 'Usuário não encontrado.' }, { status: 401 })
    }
    return NextResponse.json({ user })
  } catch (error) {
    console.error('Session error:', error)
    return NextResponse.json({ error: 'Serviço de sessão indisponível.' }, { status: 503 })
  }
}
