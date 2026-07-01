import { NextRequest, NextResponse } from 'next/server'
import { JsonWebTokenError, TokenExpiredError } from 'jsonwebtoken'
import { prisma } from '@/lib/prisma'
import { verifyToken } from '@/lib/auth'

type AuthToken = { userId?: string }

export async function GET(req: NextRequest) {
  const authHeader = req.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) {
    return NextResponse.json({ error: 'Não autorizado.' }, { status: 401 })
  }

  try {
    const payload = verifyToken(authHeader.slice('Bearer '.length)) as AuthToken
    if (!payload.userId) {
      return NextResponse.json({ error: 'Sessão inválida.' }, { status: 401 })
    }

    const user = await prisma.user.findUnique({
      where: { id: payload.userId },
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
    if (error instanceof JsonWebTokenError || error instanceof TokenExpiredError) {
      return NextResponse.json({ error: 'Sessão expirada ou inválida.' }, { status: 401 })
    }
    console.error('Session error:', error)
    return NextResponse.json({ error: 'Serviço de sessão indisponível.' }, { status: 503 })
  }
}
