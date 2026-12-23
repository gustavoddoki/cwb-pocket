import { NextRequest, NextResponse } from 'next/server'
import { Prisma } from '@prisma/client'
import { prisma } from '@/lib/prisma'
import { isAuthConfigured, generateToken, hashPassword } from '@/lib/auth'

const MIN_PASSWORD_LENGTH = 8

export async function POST(req: NextRequest) {
  if (!isAuthConfigured()) {
    return NextResponse.json({ error: 'Autenticação indisponível.' }, { status: 503 })
  }
  try {
    const body = await req.json()
    const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : ''
    const password = typeof body.password === 'string' ? body.password : ''
    const fullName = typeof body.full_name === 'string' ? body.full_name.trim() : ''

    if (!fullName || !email || !password) {
      return NextResponse.json({ error: 'Preencha nome, e-mail e senha.' }, { status: 400 })
    }
    if (!/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ error: 'Informe um e-mail válido.' }, { status: 400 })
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      return NextResponse.json(
        { error: `A senha deve ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.` },
        { status: 400 },
      )
    }

    const user = await prisma.user.create({
      data: {
        email,
        password_hash: await hashPassword(password),
        full_name: fullName,
      },
      select: {
        id: true,
        email: true,
        full_name: true,
        role: true,
        credits_balance: true,
      },
    })

    return NextResponse.json(
      { user, token: generateToken({ userId: user.id }) },
      { status: 201 },
    )
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
      return NextResponse.json({ error: 'Já existe uma conta com este e-mail.' }, { status: 409 })
    }

    console.error('Registration error:', error)
    return NextResponse.json(
      { error: 'Serviço de cadastro indisponível. Verifique a conexão com o banco de dados.' },
      { status: 503 },
    )
  }
}
