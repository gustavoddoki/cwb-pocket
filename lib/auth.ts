import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'

export function isAuthConfigured(): boolean {
  return (process.env.JWT_SECRET?.trim().length ?? 0) >= 32
}

function signingSecret(): string {
  if (!isAuthConfigured()) throw new Error('JWT_SECRET requires at least 32 characters.')
  return process.env.JWT_SECRET!.trim()
}

const SALT_ROUNDS = 10

export function getAuthenticatedUserId(request: Request): string | null {
  const authorization = request.headers.get('authorization')
  if (!authorization?.startsWith('Bearer ')) return null
  try {
    const payload: unknown = verifyToken(authorization.slice('Bearer '.length))
    return payload && typeof payload === 'object' && 'userId' in payload && typeof payload.userId === 'string'
      ? payload.userId
      : null
  } catch {
    return null
  }
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS)
}

export async function comparePassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

export function generateToken(payload: { userId: string }): string {
  return jwt.sign(payload, signingSecret(), { algorithm: 'HS256', expiresIn: '7d' })
}

function verifyToken(token: string) {
  return jwt.verify(token, signingSecret(), { algorithms: ['HS256'] })
}
