import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { isAuthConfigured, comparePassword, generateToken } from '@/lib/auth'

export async function POST(req: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json({ error: 'Autenticação indisponível.' }, { status: 503 })
  }
  try {
    const body = await req.json()
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''

    if (!email || !password) {
      return NextResponse.json({ error: 'Informe e-mail e senha.' }, { status: 400 })
    }

    const user = await prisma.user.findUnique({ where: { email } })
    const validPassword = user ? await comparePassword(password, user.password_hash) : false

    if (!user || !validPassword) {
      return NextResponse.json({ error: 'E-mail ou senha inválidos.' }, { status: 401 })
    }

    await prisma.user.update({ where: { id: user.id }, data: { last_login: new Date() } })

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        full_name: user.full_name,
        role: user.role,
        credits_balance: user.credits_balance,
      },
      token: generateToken({ userId: user.id }),
    })
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json(
      { error: 'Serviço de login indisponível. Verifique a conexão com o banco de dados.' },
      { status: 503 },
    )
  }
}
